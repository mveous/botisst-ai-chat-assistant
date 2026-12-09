/**
 * Dependency-free, XSS-safe Markdown for AI output.
 *
 * AI responses are untrusted. This renderer never uses
 * dangerouslySetInnerHTML: it builds React elements from a small AST, only
 * allows http(s)/mailto links, and escapes everything else. A string/HTML
 * renderer (used by the Gutenberg Copilot to create blocks) escapes text
 * the same way.
 */
import { useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';

/* ------------------------------ Inline ------------------------------ */

const SAFE_URL = /^(https?:\/\/|mailto:)/i;

export function parseInline( text ) {
	const out = [];
	let rest = text;
	const rules = [
		{ re: /^`([^`\n]+)`/, make: ( m ) => ( { t: 'code', v: m[ 1 ] } ) },
		{ re: /^\*\*([^\n]+?)\*\*/, make: ( m ) => ( { t: 'b', c: parseInline( m[ 1 ] ) } ) },
		{ re: /^__([^\n]+?)__/, make: ( m ) => ( { t: 'b', c: parseInline( m[ 1 ] ) } ) },
		{ re: /^\*([^*\n]+?)\*/, make: ( m ) => ( { t: 'i', c: parseInline( m[ 1 ] ) } ) },
		{ re: /^_([^_\n]+?)_(?!\w)/, make: ( m ) => ( { t: 'i', c: parseInline( m[ 1 ] ) } ) },
		{ re: /^~~([^~\n]+?)~~/, make: ( m ) => ( { t: 's', c: parseInline( m[ 1 ] ) } ) },
		{ re: /^\[([^\]\n]+)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/, make: ( m ) => ( { t: 'a', href: m[ 2 ], c: parseInline( m[ 1 ] ) } ) },
		{ re: /^(https?:\/\/[^\s<>)]+[^\s<>).,;:!?])/, make: ( m ) => ( { t: 'a', href: m[ 1 ], c: [ { t: 'text', v: m[ 1 ] } ] } ) },
	];
	let buf = '';
	const flush = () => {
		if ( buf ) {
			out.push( { t: 'text', v: buf } );
			buf = '';
		}
	};
	while ( rest.length ) {
		if ( rest[ 0 ] === '\\' && rest.length > 1 ) {
			buf += rest[ 1 ];
			rest = rest.slice( 2 );
			continue;
		}
		let matched = false;
		for ( const rule of rules ) {
			const m = rest.match( rule.re );
			if ( m ) {
				flush();
				out.push( rule.make( m ) );
				rest = rest.slice( m[ 0 ].length );
				matched = true;
				break;
			}
		}
		if ( ! matched ) {
			buf += rest[ 0 ];
			rest = rest.slice( 1 );
		}
	}
	flush();
	return out;
}

/* ------------------------------ Blocks ------------------------------ */

const isTableSep = ( l ) => l.includes( '|' ) && /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/.test( l );
const splitRow = ( l ) => {
	let s = l.trim();
	if ( s.startsWith( '|' ) ) {
		s = s.slice( 1 );
	}
	if ( s.endsWith( '|' ) ) {
		s = s.slice( 0, -1 );
	}
	return s.split( /(?<!\\)\|/ ).map( ( c ) => c.trim().replace( /\\\|/g, '|' ) );
};
const LIST_RE = /^(\s*)([-*+]|\d+[.)])\s+(.*)$/;

export function parseBlocks( src ) {
	const lines = String( src ).replace( /\r\n?/g, '\n' ).split( '\n' );
	const blocks = [];
	let i = 0;
	while ( i < lines.length ) {
		const line = lines[ i ];
		if ( ! line.trim() ) {
			i++;
			continue;
		}
		const fence = line.match( /^\s*(```+|~~~+)\s*([\w+#.-]*)/ );
		if ( fence ) {
			const body = [];
			i++;
			while ( i < lines.length && ! lines[ i ].trim().startsWith( fence[ 1 ] ) ) {
				body.push( lines[ i ] );
				i++;
			}
			i++; // closing fence (absent while streaming).
			blocks.push( { t: 'code', lang: fence[ 2 ], text: body.join( '\n' ) } );
			continue;
		}
		const h = line.match( /^(#{1,6})\s+(.*?)\s*#*\s*$/ );
		if ( h ) {
			blocks.push( { t: 'h', l: h[ 1 ].length, c: parseInline( h[ 2 ] ) } );
			i++;
			continue;
		}
		if ( /^\s*([-*_])(\s*\1){2,}\s*$/.test( line ) ) {
			blocks.push( { t: 'hr' } );
			i++;
			continue;
		}
		if ( line.includes( '|' ) && i + 1 < lines.length && isTableSep( lines[ i + 1 ] ) ) {
			const head = splitRow( line );
			const align = splitRow( lines[ i + 1 ] ).map( ( c ) =>
				c.startsWith( ':' ) && c.endsWith( ':' ) ? 'center' : c.endsWith( ':' ) ? 'right' : undefined
			);
			const rows = [];
			i += 2;
			while ( i < lines.length && lines[ i ].trim() && lines[ i ].includes( '|' ) ) {
				rows.push( splitRow( lines[ i ] ) );
				i++;
			}
			blocks.push( { t: 'table', head: head.map( parseInline ), align, rows: rows.map( ( r ) => r.map( parseInline ) ) } );
			continue;
		}
		if ( /^\s*>/.test( line ) ) {
			const q = [];
			while ( i < lines.length && /^\s*>/.test( lines[ i ] ) ) {
				q.push( lines[ i ].replace( /^\s*>\s?/, '' ) );
				i++;
			}
			blocks.push( { t: 'quote', c: parseBlocks( q.join( '\n' ) ) } );
			continue;
		}
		const li = line.match( LIST_RE );
		if ( li ) {
			const baseIndent = li[ 1 ].length;
			const ordered = /\d/.test( li[ 2 ] );
			const items = [];
			while ( i < lines.length ) {
				const m = lines[ i ].match( LIST_RE );
				if ( m && m[ 1 ].length <= baseIndent ) {
					if ( /\d/.test( m[ 2 ] ) !== ordered ) {
						break;
					}
					items.push( { c: parseInline( m[ 3 ] ), sub: [] } );
					i++;
				} else if ( m && m[ 1 ].length > baseIndent && items.length ) {
					const subLines = [];
					while ( i < lines.length && ( LIST_RE.test( lines[ i ] ) && lines[ i ].match( LIST_RE )[ 1 ].length > baseIndent ) ) {
						subLines.push( lines[ i ] );
						i++;
					}
					items[ items.length - 1 ].sub = parseBlocks( subLines.join( '\n' ) );
				} else if ( lines[ i ].trim() && /^\s+\S/.test( lines[ i ] ) && items.length && ! m ) {
					items[ items.length - 1 ].c.push( { t: 'text', v: ' ' }, ...parseInline( lines[ i ].trim() ) );
					i++;
				} else {
					break;
				}
			}
			blocks.push( { t: ordered ? 'ol' : 'ul', items } );
			continue;
		}
		// Paragraph.
		const para = [ line ];
		i++;
		while (
			i < lines.length &&
			lines[ i ].trim() &&
			! /^\s*(```|~~~|#{1,6}\s|>|([-*_])(\s*\2){2,}\s*$)/.test( lines[ i ] ) &&
			! LIST_RE.test( lines[ i ] ) &&
			! ( lines[ i ].includes( '|' ) && i + 1 < lines.length && isTableSep( lines[ i + 1 ] ) )
		) {
			para.push( lines[ i ] );
			i++;
		}
		blocks.push( { t: 'p', c: parseInline( para.join( '\n' ) ) } );
	}
	return blocks;
}

/* ---------------------------- Highlighting ---------------------------- */

const KEYWORDS =
	'abstract|and|as|async|await|break|case|catch|class|const|continue|default|def|do|echo|elif|else|elseif|enum|export|extends|false|final|finally|fn|for|foreach|from|function|global|if|implements|import|in|instanceof|interface|is|let|namespace|new|nil|none|not|null|or|package|private|protected|public|return|self|static|struct|super|switch|this|throw|trait|true|try|type|use|var|void|while|with|yield|select|insert|update|delete|where|join|create|table|values|set|into|order|group|by|limit|having|and|int|string|bool|float|array';

export function highlight( code, lang = '' ) {
	lang = lang.toLowerCase();
	const hashComment = [ 'py', 'python', 'bash', 'sh', 'shell', 'yaml', 'yml', 'php', 'ruby', 'rb', 'toml', 'ini', 'r' ].includes( lang );
	const dashComment = [ 'sql', 'lua', 'mysql' ].includes( lang );
	const slashComment = ! hashComment || lang === 'php';
	const comment = [ slashComment ? '\\/\\*[\\s\\S]*?\\*\\/|\\/\\/[^\\n]*' : '', hashComment ? '#[^\\n]*' : '', dashComment ? '--[^\\n]*' : '' ]
		.filter( Boolean )
		.join( '|' );
	const re = new RegExp(
		`(${ comment || '(?!)' })|("(?:\\\\.|[^"\\\\\\n])*"|'(?:\\\\.|[^'\\\\\\n])*'|\`(?:\\\\.|[^\`\\\\])*\`)|(\\b\\d+(?:\\.\\d+)?\\b)|(\\b(?:${ KEYWORDS })\\b)`,
		'gi'
	);
	const out = [];
	let last = 0;
	let m;
	while ( ( m = re.exec( code ) ) !== null ) {
		if ( m.index > last ) {
			out.push( { v: code.slice( last, m.index ) } );
		}
		const cls = m[ 1 ] ? 'c' : m[ 2 ] ? 's' : m[ 3 ] ? 'n' : 'k';
		out.push( { cls, v: m[ 0 ] } );
		last = m.index + m[ 0 ].length;
		if ( m[ 0 ].length === 0 ) {
			re.lastIndex++;
		}
	}
	if ( last < code.length ) {
		out.push( { v: code.slice( last ) } );
	}
	return out;
}

/* ------------------------------ Rendering ------------------------------ */

async function copyText( text ) {
	try {
		await window.navigator.clipboard.writeText( text );
		return true;
	} catch ( e ) {
		const ta = document.createElement( 'textarea' );
		ta.value = text;
		ta.style.position = 'fixed';
		ta.style.opacity = '0';
		document.body.appendChild( ta );
		ta.select();
		let ok = false;
		try {
			ok = document.execCommand( 'copy' );
		} catch ( err ) {
			ok = false;
		}
		document.body.removeChild( ta );
		return ok;
	}
}
export { copyText };

function CodeBlock( { lang, text } ) {
	const [ copied, setCopied ] = useState( false );
	const tokens = highlight( text, lang );
	return (
		<div className="baca-md-code">
			<div className="baca-md-code__bar">
				<span>{ lang || 'code' }</span>
				<button
					type="button"
					className="baca-md-code__copy"
					onClick={ async () => {
						if ( await copyText( text ) ) {
							setCopied( true );
							setTimeout( () => setCopied( false ), 1500 );
						}
					} }
				>
					{ copied ? __( 'Copied', 'botisst-ai-chat-assistant' ) : __( 'Copy code', 'botisst-ai-chat-assistant' ) }
				</button>
			</div>
			<pre tabIndex={ 0 }>
				<code>
					{ tokens.map( ( t, i ) =>
						t.cls ? (
							<span key={ i } className={ `baca-tok-${ t.cls }` }>
								{ t.v }
							</span>
						) : (
							t.v
						)
					) }
				</code>
			</pre>
		</div>
	);
}

function renderInline( nodes, keyPrefix = '' ) {
	return nodes.map( ( n, i ) => {
		const key = keyPrefix + i;
		switch ( n.t ) {
			case 'text':
				return n.v.split( '\n' ).flatMap( ( part, j, arr ) => ( j < arr.length - 1 ? [ part, <br key={ key + 'br' + j } /> ] : [ part ] ) );
			case 'code':
				return <code key={ key }>{ n.v }</code>;
			case 'b':
				return <strong key={ key }>{ renderInline( n.c, key ) }</strong>;
			case 'i':
				return <em key={ key }>{ renderInline( n.c, key ) }</em>;
			case 's':
				return <s key={ key }>{ renderInline( n.c, key ) }</s>;
			case 'a':
				return SAFE_URL.test( n.href ) ? (
					<a key={ key } href={ n.href } target="_blank" rel="noopener noreferrer nofollow">
						{ renderInline( n.c, key ) }
					</a>
				) : (
					<span key={ key }>{ renderInline( n.c, key ) }</span>
				);
			default:
				return null;
		}
	} );
}

function renderBlocks( blocks, keyPrefix = '' ) {
	return blocks.map( ( b, i ) => {
		const key = keyPrefix + i;
		switch ( b.t ) {
			case 'h': {
				const Tag = `h${ Math.min( 6, b.l + 1 ) }`;
				return <Tag key={ key }>{ renderInline( b.c, key ) }</Tag>;
			}
			case 'p':
				return <p key={ key }>{ renderInline( b.c, key ) }</p>;
			case 'code':
				return <CodeBlock key={ key } lang={ b.lang } text={ b.text } />;
			case 'hr':
				return <hr key={ key } />;
			case 'quote':
				return <blockquote key={ key }>{ renderBlocks( b.c, key ) }</blockquote>;
			case 'ul':
			case 'ol': {
				const Tag = b.t;
				return (
					<Tag key={ key }>
						{ b.items.map( ( it, j ) => (
							<li key={ j }>
								{ renderInline( it.c, key + j ) }
								{ it.sub && it.sub.length ? renderBlocks( it.sub, key + j + '-' ) : null }
							</li>
						) ) }
					</Tag>
				);
			}
			case 'table':
				return (
					<div className="baca-md-table" key={ key }>
						<table>
							<thead>
								<tr>
									{ b.head.map( ( c, j ) => (
										<th key={ j } style={ { textAlign: b.align[ j ] } }>
											{ renderInline( c, key + 'h' + j ) }
										</th>
									) ) }
								</tr>
							</thead>
							<tbody>
								{ b.rows.map( ( r, j ) => (
									<tr key={ j }>
										{ r.map( ( c, k ) => (
											<td key={ k } style={ { textAlign: b.align[ k ] } }>
												{ renderInline( c, key + j + '-' + k ) }
											</td>
										) ) }
									</tr>
								) ) }
							</tbody>
						</table>
					</div>
				);
			default:
				return null;
		}
	} );
}

/** Render Markdown as React elements (safe). */
export function Markdown( { children } ) {
	return <div className="baca-md">{ renderBlocks( parseBlocks( children || '' ) ) }</div>;
}

/* --------------------------- HTML (for blocks) --------------------------- */

const esc = ( s ) => String( s ).replace( /&/g, '&amp;' ).replace( /</g, '&lt;' ).replace( />/g, '&gt;' ).replace( /"/g, '&quot;' );

function inlineHtml( nodes ) {
	return nodes
		.map( ( n ) => {
			switch ( n.t ) {
				case 'text':
					return esc( n.v ).replace( /\n/g, '<br>' );
				case 'code':
					return `<code>${ esc( n.v ) }</code>`;
				case 'b':
					return `<strong>${ inlineHtml( n.c ) }</strong>`;
				case 'i':
					return `<em>${ inlineHtml( n.c ) }</em>`;
				case 's':
					return `<s>${ inlineHtml( n.c ) }</s>`;
				case 'a':
					return SAFE_URL.test( n.href ) ? `<a href="${ esc( n.href ) }">${ inlineHtml( n.c ) }</a>` : inlineHtml( n.c );
				default:
					return '';
			}
		} )
		.join( '' );
}

function blocksHtml( blocks ) {
	return blocks
		.map( ( b ) => {
			switch ( b.t ) {
				case 'h':
					return `<h${ Math.min( 6, b.l ) }>${ inlineHtml( b.c ) }</h${ Math.min( 6, b.l ) }>`;
				case 'p':
					return `<p>${ inlineHtml( b.c ) }</p>`;
				case 'code':
					return `<pre class="wp-block-code"><code>${ esc( b.text ) }</code></pre>`;
				case 'hr':
					return '<hr>';
				case 'quote':
					return `<blockquote>${ blocksHtml( b.c ) }</blockquote>`;
				case 'ul':
				case 'ol':
					return `<${ b.t }>${ b.items.map( ( it ) => `<li>${ inlineHtml( it.c ) }${ it.sub && it.sub.length ? blocksHtml( it.sub ) : '' }</li>` ).join( '' ) }</${ b.t }>`;
				case 'table':
					return `<table><thead><tr>${ b.head.map( ( c ) => `<th>${ inlineHtml( c ) }</th>` ).join( '' ) }</tr></thead><tbody>${ b.rows
						.map( ( r ) => `<tr>${ r.map( ( c ) => `<td>${ inlineHtml( c ) }</td>` ).join( '' ) }</tr>` )
						.join( '' ) }</tbody></table>`;
				default:
					return '';
			}
		} )
		.join( '\n' );
}

/** Convert Markdown to escaped HTML (for wp.blocks.rawHandler). */
export const markdownToHtml = ( md ) => blocksHtml( parseBlocks( md || '' ) );

/** Strip Markdown to plain text. */
export function markdownToPlain( md ) {
	const plainInline = ( nodes ) =>
		nodes.map( ( n ) => ( n.t === 'text' || n.t === 'code' ? n.v : plainInline( n.c || [] ) ) ).join( '' );
	const plainBlocks = ( blocks ) =>
		blocks
			.map( ( b ) => {
				switch ( b.t ) {
					case 'h':
					case 'p':
						return plainInline( b.c );
					case 'code':
						return b.text;
					case 'quote':
						return plainBlocks( b.c );
					case 'ul':
					case 'ol':
						return b.items.map( ( it, i ) => `${ b.t === 'ol' ? i + 1 + '.' : '•' } ${ plainInline( it.c ) }` ).join( '\n' );
					case 'table':
						return [ b.head, ...b.rows ].map( ( r ) => r.map( plainInline ).join( ' | ' ) ).join( '\n' );
					default:
						return '';
				}
			} )
			.filter( Boolean )
			.join( '\n\n' );
	return plainBlocks( parseBlocks( md || '' ) );
}
