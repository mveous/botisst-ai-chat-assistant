/**
 * Shared chat engine + UI used by both the Playground and the Workspace.
 */
import { useState, useRef, useCallback, useEffect } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { chat as chatRequest, attachmentPayload, toAttachment } from './api';
import { Markdown, copyText } from './markdown';
import { Button, IconButton, cx, fmtTokens, fmtMs, fmtCost } from './ui';

let keySeq = 0;
const newKey = () => `m${ ++keySeq }`;

/**
 * Chat state machine.
 *
 * @param {Object}   opts
 * @param {Function} opts.getRequest  () => request fields (provider, model, system, params, knowledge, stream, module, conversation_id).
 * @param {Function} opts.beforeSend  async () => conversationId | null (lazily create a conversation).
 * @param {Function} opts.onDone      ( result, assistantMessage ) => void.
 * @param {Function} opts.onError     ( error ) => void.
 */
export function useChat( { getRequest, beforeSend, onDone, onError } = {} ) {
	const [ messages, setMessages ] = useState( [] );
	const [ busy, setBusy ] = useState( false );
	const abortRef = useRef( null );
	const messagesRef = useRef( messages );
	messagesRef.current = messages;

	const patch = useCallback( ( key, fn ) => {
		setMessages( ( list ) => list.map( ( m ) => ( m.key === key ? { ...m, ...fn( m ) } : m ) ) );
	}, [] );

	const run = useCallback(
		async ( history, truncateFrom ) => {
			const key = newKey();
			setMessages( [ ...history, { key, role: 'assistant', content: '', streaming: true, meta: {} } ] );
			setBusy( true );
			const controller = new AbortController();
			abortRef.current = controller;
			const req = getRequest();
			let lastUserKey = null;
			for ( let i = history.length - 1; i >= 0; i-- ) {
				if ( history[ i ].role === 'user' ) {
					lastUserKey = history[ i ].key;
					break;
				}
			}
			try {
				let conversationId = req.conversation_id;
				if ( beforeSend ) {
					conversationId = ( await beforeSend() ) || conversationId;
				}
				const body = {
					...req,
					conversation_id: conversationId || undefined,
					truncate_from: truncateFrom || undefined,
					messages: history
						.filter( ( m ) => ! m.error )
						.map( ( m ) => ( {
							role: m.role,
							content: m.content,
							attachments: m.role === 'user' && m.attachments ? m.attachments.map( attachmentPayload ) : undefined,
						} ) ),
				};
				let acc = '';
				const result = await chatRequest( body, {
					signal: controller.signal,
					onMeta: ( meta ) => {
						patch( key, ( m ) => ( { meta: { ...m.meta, ...meta } } ) );
						if ( meta.user_message_id && lastUserKey ) {
							patch( lastUserKey, () => ( { id: meta.user_message_id } ) );
						}
					},
					onDelta: ( text ) => {
						acc += text;
						patch( key, () => ( { content: acc } ) );
					},
				} );
				const finalText = result.text ?? acc;
				patch( key, ( m ) => ( {
					id: result.assistant_message_id,
					content: finalText,
					streaming: false,
					meta: { ...m.meta, ...result },
				} ) );
				onDone?.( result, { key, content: finalText } );
			} catch ( e ) {
				if ( e.name === 'AbortError' ) {
					patch( key, ( m ) => ( { streaming: false, stopped: true, content: m.content } ) );
				} else {
					patch( key, ( m ) => ( {
						streaming: false,
						error: e.message,
						content: e.partial || m.content,
						meta: { ...m.meta, status: 'error', code: e.code },
					} ) );
					onError?.( e );
				}
			} finally {
				setBusy( false );
				abortRef.current = null;
			}
		},
		[ getRequest, beforeSend, onDone, onError, patch ]
	);

	const send = useCallback(
		( text, attachments = [] ) => {
			if ( busy || ( ! text.trim() && ! attachments.length ) ) {
				return;
			}
			run( [ ...messagesRef.current.filter( ( m ) => ! m.error || m.role === 'user' ), { key: newKey(), role: 'user', content: text, attachments } ] );
		},
		[ busy, run ]
	);

	const stop = useCallback( () => abortRef.current?.abort(), [] );

	const regenerate = useCallback( () => {
		if ( busy ) {
			return;
		}
		const list = messagesRef.current;
		let idx = list.length - 1;
		while ( idx >= 0 && list[ idx ].role !== 'user' ) {
			idx--;
		}
		if ( idx < 0 ) {
			return;
		}
		const history = list.slice( 0, idx + 1 );
		run( history, list[ idx ].id );
	}, [ busy, run ] );

	const editAndResend = useCallback(
		( index, text ) => {
			if ( busy ) {
				return;
			}
			const list = messagesRef.current;
			const target = list[ index ];
			if ( ! target || target.role !== 'user' || ! text.trim() ) {
				return;
			}
			run( [ ...list.slice( 0, index ), { ...target, content: text } ], target.id );
		},
		[ busy, run ]
	);

	const reset = useCallback( () => {
		abortRef.current?.abort();
		setMessages( [] );
	}, [] );

	const load = useCallback( ( list ) => {
		setMessages(
			( list || [] ).map( ( m ) => ( {
				key: newKey(),
				id: m.id,
				role: m.role,
				content: m.content,
				meta: m.meta && Object.keys( m.meta ).length ? m.meta : {},
				attachments: ( m.meta?.attachments || [] ).map( ( a ) => ( { ...a, restored: true } ) ),
			} ) )
		);
	}, [] );

	return { messages, busy, send, stop, regenerate, editAndResend, reset, load, setMessages };
}

/* ------------------------------- Thread ------------------------------- */

function AssistantMeta( { meta } ) {
	if ( ! meta || ( ! meta.model && ! meta.usage ) ) {
		return null;
	}
	const parts = [];
	if ( meta.model ) {
		parts.push( meta.model );
	}
	if ( meta.usage?.total_tokens !== undefined && meta.usage?.total_tokens !== null ) {
		/* translators: %s: token count */
		parts.push( `${ fmtTokens( meta.usage.total_tokens ) } ${ __( 'tokens', 'botisst-ai-chat-assistant' ) }` );
	}
	if ( meta.duration_ms ) {
		parts.push( fmtMs( meta.duration_ms ) );
	}
	return <div className="baca-msg__meta">{ parts.join( ' · ' ) }</div>;
}

function Sources( { sources } ) {
	const [ open, setOpen ] = useState( false );
	if ( ! sources?.length ) {
		return null;
	}
	return (
		<div className="baca-msg__sources">
			<button type="button" onClick={ () => setOpen( ! open ) } aria-expanded={ open }>
				<span className={ `dashicons dashicons-arrow-${ open ? 'down' : 'right' }-alt2` } aria-hidden="true" />
				{ /* translators: %d: number of sources */ }
				{ sources.length } { sources.length === 1 ? __( 'source', 'botisst-ai-chat-assistant' ) : __( 'sources', 'botisst-ai-chat-assistant' ) }
			</button>
			{ open && (
				<ul>
					{ sources.map( ( s, i ) => (
						<li key={ i }>
							{ s.url ? (
								<a href={ s.url } target="_blank" rel="noopener noreferrer">
									{ s.title || s.url }
								</a>
							) : (
								<strong>{ s.title }</strong>
							) }
						</li>
					) ) }
				</ul>
			) }
		</div>
	);
}

function UserMessage( { message, index, onEdit, disabled } ) {
	const [ editing, setEditing ] = useState( false );
	const [ draft, setDraft ] = useState( message.content );
	if ( editing ) {
		return (
			<div className="baca-msg baca-msg--user is-editing">
				<textarea className="baca-input baca-textarea" rows={ 3 } value={ draft } onChange={ ( e ) => setDraft( e.target.value ) } aria-label={ __( 'Edit message', 'botisst-ai-chat-assistant' ) } />
				<div className="baca-msg__actions is-visible">
					<Button size="sm" onClick={ () => setEditing( false ) }>
						{ __( 'Cancel', 'botisst-ai-chat-assistant' ) }
					</Button>
					<Button
						size="sm"
						variant="primary"
						onClick={ () => {
							setEditing( false );
							onEdit( index, draft );
						} }
					>
						{ __( 'Save & resend', 'botisst-ai-chat-assistant' ) }
					</Button>
				</div>
			</div>
		);
	}
	return (
		<div className="baca-msg baca-msg--user">
			{ message.attachments?.length > 0 && (
				<div className="baca-msg__atts">
					{ message.attachments.map( ( a, i ) => (
						<span key={ i } className="baca-chip">
							{ a.preview ? <img src={ a.preview } alt="" /> : <span className="dashicons dashicons-media-default" aria-hidden="true" /> }
							{ a.name }
						</span>
					) ) }
				</div>
			) }
			<div className="baca-msg__bubble">{ message.content }</div>
			<div className="baca-msg__actions">
				<IconButton icon="admin-page" label={ __( 'Copy message', 'botisst-ai-chat-assistant' ) } onClick={ () => copyText( message.content ) } />
				<IconButton icon="edit" label={ __( 'Edit and resend', 'botisst-ai-chat-assistant' ) } disabled={ disabled } onClick={ () => { setDraft( message.content ); setEditing( true ); } } />
			</div>
		</div>
	);
}

/**
 * Message list with stick-to-bottom scrolling.
 */
export function ChatThread( { chat, empty, showSources = true } ) {
	const { messages, busy, regenerate, editAndResend } = chat;
	const endRef = useRef();
	const boxRef = useRef();
	const stick = useRef( true );

	useEffect( () => {
		if ( stick.current ) {
			endRef.current?.scrollIntoView( { block: 'end' } );
		}
	}, [ messages ] );

	const lastAssistant = [ ...messages ].reverse().findIndex( ( m ) => m.role === 'assistant' );
	const lastIdx = lastAssistant === -1 ? -1 : messages.length - 1 - lastAssistant;

	return (
		<div
			className="baca-thread"
			ref={ boxRef }
			role="log"
			aria-live="polite"
			aria-label={ __( 'Conversation', 'botisst-ai-chat-assistant' ) }
			onScroll={ ( e ) => {
				const el = e.currentTarget;
				stick.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
			} }
		>
			{ ! messages.length && empty }
			{ messages.map( ( m, i ) =>
				m.role === 'user' ? (
					<UserMessage key={ m.key } message={ m } index={ i } onEdit={ editAndResend } disabled={ busy } />
				) : (
					<div key={ m.key } className={ cx( 'baca-msg baca-msg--assistant', m.error && 'has-error' ) }>
						{ m.content ? <Markdown>{ m.content }</Markdown> : m.streaming ? <span className="baca-typing" aria-label={ __( 'Generating', 'botisst-ai-chat-assistant' ) }><i /><i /><i /></span> : null }
						{ m.streaming && m.content && <span className="baca-caret" aria-hidden="true" /> }
						{ m.stopped && <div className="baca-msg__note">{ __( 'Generation stopped.', 'botisst-ai-chat-assistant' ) }</div> }
						{ m.error && (
							<div className="baca-msg__error" role="alert">
								<span className="dashicons dashicons-warning" aria-hidden="true" /> { m.error }
							</div>
						) }
						{ showSources && <Sources sources={ m.meta?.sources } /> }
						{ m.meta?.context_trimmed > 0 && (
							<div className="baca-msg__note">
								{ __( 'Older messages were left out to fit the context window.', 'botisst-ai-chat-assistant' ) }
							</div>
						) }
						{ m.meta?.dropped_params?.length > 0 && (
							<div className="baca-msg__note">
								{ __( 'Not supported by this model and not sent:', 'botisst-ai-chat-assistant' ) } { m.meta.dropped_params.join( ', ' ) }
							</div>
						) }
						{ ! m.streaming && <AssistantMeta meta={ m.meta } /> }
						{ ! m.streaming && (
							<div className="baca-msg__actions">
								{ m.content && <IconButton icon="admin-page" label={ __( 'Copy response', 'botisst-ai-chat-assistant' ) } onClick={ () => copyText( m.content ) } /> }
								{ i === lastIdx && <IconButton icon="update" label={ __( 'Regenerate response', 'botisst-ai-chat-assistant' ) } disabled={ busy } onClick={ regenerate } /> }
							</div>
						) }
					</div>
				)
			) }
			<div ref={ endRef } />
		</div>
	);
}

/* ------------------------------- Composer ------------------------------- */

const ACCEPT = 'image/png,image/jpeg,image/webp,image/gif,application/pdf,.txt,.md,.csv,.json,.html,.xml,.log,.js,.css,.php,.py,.yml,.yaml';

export function Composer( { onSend, busy, onStop, canAttach = true, maxMb = 8, placeholder, toolbar, extraAttachments = [], onRemoveExtra, notify, disabled } ) {
	const [ text, setText ] = useState( '' );
	const [ atts, setAtts ] = useState( [] );
	const [ drag, setDrag ] = useState( false );
	const fileRef = useRef();
	const taRef = useRef();

	const addFiles = useCallback(
		async ( files ) => {
			for ( const f of Array.from( files ) ) {
				try {
					const att = await toAttachment( f, maxMb );
					setAtts( ( a ) => [ ...a, att ].slice( 0, 6 ) );
				} catch ( e ) {
					notify?.( e.message, 'error' );
				}
			}
		},
		[ maxMb, notify ]
	);

	useEffect( () => {
		const ta = taRef.current;
		if ( ta ) {
			ta.style.height = 'auto';
			ta.style.height = Math.min( ta.scrollHeight, 220 ) + 'px';
		}
	}, [ text ] );

	const submit = () => {
		if ( busy || disabled ) {
			return;
		}
		const all = [ ...extraAttachments, ...atts ];
		if ( ! text.trim() && ! all.length ) {
			return;
		}
		onSend( text, all );
		setText( '' );
		setAtts( [] );
	};

	return (
		<div
			className={ cx( 'baca-composer', drag && 'is-drag' ) }
			onDragOver={ ( e ) => {
				if ( canAttach ) {
					e.preventDefault();
					setDrag( true );
				}
			} }
			onDragLeave={ () => setDrag( false ) }
			onDrop={ ( e ) => {
				setDrag( false );
				if ( canAttach && e.dataTransfer.files?.length ) {
					e.preventDefault();
					addFiles( e.dataTransfer.files );
				}
			} }
		>
			{ ( atts.length > 0 || extraAttachments.length > 0 ) && (
				<div className="baca-composer__atts">
					{ extraAttachments.map( ( a, i ) => (
						<span key={ 'x' + i } className="baca-chip">
							<span className="dashicons dashicons-admin-page" aria-hidden="true" />
							{ a.name }
							<button type="button" aria-label={ __( 'Remove attachment', 'botisst-ai-chat-assistant' ) } onClick={ () => onRemoveExtra?.( i ) }>×</button>
						</span>
					) ) }
					{ atts.map( ( a, i ) => (
						<span key={ i } className="baca-chip">
							{ a.preview ? <img src={ a.preview } alt="" /> : <span className="dashicons dashicons-media-default" aria-hidden="true" /> }
							{ a.name }
							<button type="button" aria-label={ __( 'Remove attachment', 'botisst-ai-chat-assistant' ) } onClick={ () => setAtts( ( x ) => x.filter( ( _, j ) => j !== i ) ) }>×</button>
						</span>
					) ) }
				</div>
			) }
			<textarea
				ref={ taRef }
				className="baca-composer__input"
				rows={ 1 }
				value={ text }
				disabled={ disabled }
				placeholder={ placeholder || __( 'Type a message… (Enter to send, Shift+Enter for a new line)', 'botisst-ai-chat-assistant' ) }
				aria-label={ __( 'Message', 'botisst-ai-chat-assistant' ) }
				onChange={ ( e ) => setText( e.target.value ) }
				onKeyDown={ ( e ) => {
					if ( e.key === 'Enter' && ! e.shiftKey && ! e.nativeEvent.isComposing ) {
						e.preventDefault();
						submit();
					}
				} }
				onPaste={ ( e ) => {
					const files = Array.from( e.clipboardData?.files || [] );
					if ( canAttach && files.length ) {
						e.preventDefault();
						addFiles( files );
					}
				} }
			/>
			<div className="baca-composer__bar">
				<div className="baca-composer__tools">
					{ canAttach && (
						<>
							<input ref={ fileRef } type="file" multiple hidden accept={ ACCEPT } onChange={ ( e ) => { addFiles( e.target.files ); e.target.value = ''; } } />
							<IconButton icon="paperclip" label={ __( 'Attach files or images', 'botisst-ai-chat-assistant' ) } onClick={ () => fileRef.current?.click() } />
						</>
					) }
					{ toolbar }
				</div>
				{ busy ? (
					<Button variant="secondary" icon="controls-pause" onClick={ onStop }>
						{ __( 'Stop', 'botisst-ai-chat-assistant' ) }
					</Button>
				) : (
					<Button variant="primary" icon="arrow-up-alt2" onClick={ submit } disabled={ disabled || ( ! text.trim() && ! atts.length && ! extraAttachments.length ) }>
						{ __( 'Send', 'botisst-ai-chat-assistant' ) }
					</Button>
				) }
			</div>
		</div>
	);
}

/** Compact token / cost / timing summary for a message. */
export function UsageSummary( { meta } ) {
	if ( ! meta ) {
		return null;
	}
	return (
		<dl className="baca-stats">
			<div><dt>{ __( 'Input tokens', 'botisst-ai-chat-assistant' ) }</dt><dd>{ fmtTokens( meta.usage?.input_tokens ) }</dd></div>
			<div><dt>{ __( 'Output tokens', 'botisst-ai-chat-assistant' ) }</dt><dd>{ fmtTokens( meta.usage?.output_tokens ) }</dd></div>
			<div><dt>{ __( 'Total tokens', 'botisst-ai-chat-assistant' ) }</dt><dd>{ fmtTokens( meta.usage?.total_tokens ) }</dd></div>
			<div><dt>{ __( 'Estimated cost', 'botisst-ai-chat-assistant' ) }</dt><dd>{ fmtCost( meta.cost ) }</dd></div>
			<div><dt>{ __( 'Response time', 'botisst-ai-chat-assistant' ) }</dt><dd>{ fmtMs( meta.duration_ms ) }</dd></div>
		</dl>
	);
}
