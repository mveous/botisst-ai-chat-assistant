/**
 * REST + SSE client shared by every AI Toolkit module.
 * The nonce and REST root come from the localized `baca_ai` object.
 * API keys are never present in the browser.
 */
const boot = () => window.baca_ai || {};

export class ApiError extends Error {
	constructor( message, code, status ) {
		super( message );
		this.code = code || 'error';
		this.status = status || 0;
	}
}

const headers = ( json = true ) => {
	const h = { 'X-WP-Nonce': boot().nonce };
	if ( json ) {
		h[ 'Content-Type' ] = 'application/json';
	}
	return h;
};

const toError = async ( res ) => {
	let data = {};
	try {
		data = await res.json();
	} catch ( e ) {
		// Non-JSON body (e.g. a security plugin or proxy page).
	}
	return new ApiError(
		data.message || `Request failed (${ res.status }).`,
		data.code,
		res.status
	);
};

/**
 * JSON request to baca/v1/{path}.
 *
 * @param {string} path    Path, e.g. "ai/presets".
 * @param {Object} options { method, data, query, signal }.
 */
export async function request( path, { method = 'GET', data, query, signal } = {} ) {
	let url = boot().rest_url + path;
	if ( query ) {
		const qs = new URLSearchParams();
		Object.entries( query ).forEach( ( [ k, v ] ) => {
			if ( v !== undefined && v !== null && v !== '' ) {
				qs.append( k, v );
			}
		} );
		const s = qs.toString();
		if ( s ) {
			url += ( url.includes( '?' ) ? '&' : '?' ) + s;
		}
	}
	let res;
	try {
		// Some hosts / WAFs block PUT, PATCH and DELETE; WordPress honours the
		// method-override header on POST, so tunnel those verbs through POST.
		const tunnel = ! [ 'GET', 'POST' ].includes( method );
		const h = headers( data !== undefined || tunnel );
		if ( tunnel ) {
			h[ 'X-HTTP-Method-Override' ] = method;
		}
		res = await fetch( url, {
			method: tunnel ? 'POST' : method,
			headers: h,
			body: data !== undefined ? JSON.stringify( data ) : tunnel ? '{}' : undefined,
			credentials: 'same-origin',
			signal,
		} );
	} catch ( e ) {
		if ( e.name === 'AbortError' ) {
			throw e;
		}
		throw new ApiError( 'Network error. Check your connection and try again.', 'network_error', 0 );
	}
	if ( ! res.ok ) {
		throw await toError( res );
	}
	return res.json();
}

/**
 * Chat request. If `body.stream` is true the response is consumed as
 * Server-Sent Events and handlers fire as data arrives; otherwise a single
 * JSON response resolves.
 *
 * @param {Object} body     Request body.
 * @param {Object} handlers { onMeta, onDelta, signal }.
 * @return {Promise<Object>} Final result ({ text, usage, cost, duration_ms, ... }).
 */
export async function chat( body, { onMeta, onDelta, signal } = {} ) {
	if ( ! body.stream ) {
		const out = await request( 'ai/chat', { method: 'POST', data: body, signal } );
		onMeta?.( out );
		return out;
	}

	let res;
	try {
		res = await fetch( boot().rest_url + 'ai/chat', {
			method: 'POST',
			headers: { ...headers(), Accept: 'text/event-stream' },
			body: JSON.stringify( body ),
			credentials: 'same-origin',
			signal,
		} );
	} catch ( e ) {
		if ( e.name === 'AbortError' ) {
			throw e;
		}
		throw new ApiError( 'Network error. Check your connection and try again.', 'network_error', 0 );
	}
	if ( ! res.ok ) {
		throw await toError( res );
	}
	const type = res.headers.get( 'Content-Type' ) || '';
	if ( ! type.includes( 'text/event-stream' ) ) {
		// A cache / security layer replaced the stream with a normal response.
		const data = await res.json().catch( () => ( {} ) );
		if ( data && data.text ) {
			onMeta?.( data );
			onDelta?.( data.text );
			return data;
		}
		throw new ApiError( data.message || 'Streaming is not available on this server.', data.code || 'stream_unavailable', res.status );
	}

	const reader = res.body.getReader();
	const decoder = new TextDecoder();
	let buffer = '';
	let result = null;
	let text = '';
	let meta = {};

	const dispatch = ( raw ) => {
		let event = 'message';
		let dataLine = '';
		raw.split( '\n' ).forEach( ( line ) => {
			if ( line.startsWith( 'event:' ) ) {
				event = line.slice( 6 ).trim();
			} else if ( line.startsWith( 'data:' ) ) {
				dataLine += line.slice( 5 ).trim();
			}
		} );
		if ( ! dataLine ) {
			return;
		}
		let data;
		try {
			data = JSON.parse( dataLine );
		} catch ( e ) {
			return;
		}
		if ( event === 'meta' ) {
			meta = data;
			onMeta?.( data );
		} else if ( event === 'delta' ) {
			text += data.text;
			onDelta?.( data.text );
		} else if ( event === 'done' ) {
			result = { ...meta, ...data };
		} else if ( event === 'error' ) {
			throw new ApiError( data.message, data.code, 0 );
		}
	};

	try {
		for ( ;; ) {
			const { done, value } = await reader.read();
			if ( done ) {
				break;
			}
			buffer += decoder.decode( value, { stream: true } );
			let idx;
			while ( ( idx = buffer.indexOf( '\n\n' ) ) !== -1 ) {
				dispatch( buffer.slice( 0, idx ) );
				buffer = buffer.slice( idx + 2 );
			}
		}
	} catch ( e ) {
		if ( e.name === 'AbortError' ) {
			throw e;
		}
		if ( e instanceof ApiError ) {
			e.partial = text;
			throw e;
		}
		const err = new ApiError( 'The response stream was interrupted.', 'stream_interrupted', 0 );
		err.partial = text;
		throw err;
	}
	if ( ! result ) {
		const err = new ApiError( 'The response stream ended unexpectedly.', 'stream_interrupted', 0 );
		err.partial = text;
		throw err;
	}
	return result;
}

/** Read a File as base64 (no data: prefix). */
export const fileToBase64 = ( file ) =>
	new Promise( ( resolve, reject ) => {
		const r = new window.FileReader();
		r.onload = () => resolve( String( r.result ).split( ',' )[ 1 ] || '' );
		r.onerror = () => reject( new Error( 'Could not read file.' ) );
		r.readAsDataURL( file );
	} );

export const fileToText = ( file ) =>
	new Promise( ( resolve, reject ) => {
		const r = new window.FileReader();
		r.onload = () => resolve( String( r.result ) );
		r.onerror = () => reject( new Error( 'Could not read file.' ) );
		r.readAsText( file );
	} );

const TEXT_EXT = [ 'txt', 'md', 'csv', 'json', 'html', 'xml', 'log', 'js', 'css', 'php', 'py', 'yml', 'yaml' ];

/**
 * Convert a File to a chat attachment payload, validating type and size
 * client-side (the server validates again).
 */
export async function toAttachment( file, maxMb = 8 ) {
	if ( file.size > maxMb * 1024 * 1024 ) {
		throw new Error( `${ file.name } is larger than ${ maxMb } MB.` );
	}
	const ext = ( file.name.split( '.' ).pop() || '' ).toLowerCase();
	if ( TEXT_EXT.includes( ext ) ) {
		return { type: 'text', name: file.name, text: await fileToText( file ) };
	}
	if ( [ 'image/png', 'image/jpeg', 'image/webp', 'image/gif' ].includes( file.type ) ) {
		return { type: 'image', name: file.name, mime: file.type, data: await fileToBase64( file ), preview: URL.createObjectURL( file ) };
	}
	if ( file.type === 'application/pdf' ) {
		return { type: 'file', name: file.name, mime: file.type, data: await fileToBase64( file ) };
	}
	throw new Error( `${ file.name }: unsupported file type.` );
}

/** The payload form of an attachment (drops UI-only fields). */
export const attachmentPayload = ( a ) => {
	if ( a.type === 'text' ) {
		return { name: a.name, text: a.text };
	}
	return { name: a.name, data: a.data };
};
