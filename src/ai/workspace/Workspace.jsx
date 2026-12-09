import { useState, useEffect, useCallback, useMemo, useRef } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import AdminPageHeader from '../../admin/components/AdminPageHeader';
import { request } from '../shared/api';
import { useChat, ChatThread, Composer, UsageSummary } from '../shared/chat';
import useResponsivePanels from '../shared/useResponsivePanels';
import {
	Button,
	IconButton,
	Select,
	TextArea,
	TextInput,
	Toggle,
	Notice,
	Skeleton,
	EmptyState,
	Confirm,
	Modal,
	useBootstrap,
	useToasts,
	pickDefaults,
	downloadText,
	fmtTokens,
	fmtCost,
	cx,
} from '../shared/ui';
import { TOOLS } from './tools';

const WORKSPACE_STACKED_PANELS = '(max-width: 782px)';

export default function Workspace() {
	const { loading, data: boot, error, reload } = useBootstrap();
	if ( loading ) {
		return <div className="baca-ai-root" style={ { padding: 24 } }><Skeleton lines={ 6 } /></div>;
	}
	if ( error || ! boot ) {
		return (
			<div className="baca-ai-root" style={ { padding: 24 } }>
				<Notice type="error">{ error || __( 'Could not load the Workspace.', 'botisst-ai-chat-assistant' ) }</Notice>
				<Button onClick={ reload }>{ __( 'Retry', 'botisst-ai-chat-assistant' ) }</Button>
			</div>
		);
	}
	return <WorkspaceApp boot={ boot } />;
}

/** Small popup menu. */
function RowMenu( { items, label } ) {
	const [ open, setOpen ] = useState( false );
	const ref = useRef();
	useEffect( () => {
		if ( ! open ) {
			return undefined;
		}
		const close = ( e ) => {
			if ( ! ref.current?.contains( e.target ) ) {
				setOpen( false );
			}
		};
		const esc = ( e ) => e.key === 'Escape' && setOpen( false );
		document.addEventListener( 'mousedown', close );
		document.addEventListener( 'keydown', esc );
		return () => {
			document.removeEventListener( 'mousedown', close );
			document.removeEventListener( 'keydown', esc );
		};
	}, [ open ] );
	return (
		<span ref={ ref } style={ { position: 'relative' } }>
			<IconButton icon="ellipsis" label={ label } aria-haspopup="menu" aria-expanded={ open } onClick={ ( e ) => { e.stopPropagation(); setOpen( ! open ); } } />
			{ open && (
				<div role="menu" style={ { position: 'absolute', right: 0, top: 30, zIndex: 20, background: '#fff', border: '1px solid #e5e7eb', borderRadius: 10, boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', minWidth: 190, padding: 4, maxHeight: 320, overflow: 'auto' } }>
					{ items.filter( Boolean ).map( ( it, i ) =>
						it.sep ? <hr key={ i } style={ { margin: '4px 0', border: 0, borderTop: '1px solid #f1f5f9' } } /> : (
							<button key={ i } role="menuitem" type="button" className="baca-list__item" style={ it.danger ? { color: '#b91c1c' } : undefined } onClick={ ( e ) => { e.stopPropagation(); setOpen( false ); it.onClick(); } }>
								{ it.label }
							</button>
						)
					) }
				</div>
			) }
		</span>
	);
}

function WorkspaceApp( { boot } ) {
	const [ notify, toasts ] = useToasts();
	const init = useMemo( () => pickDefaults( boot, 'text' ), [ boot ] );
	const [ sel, setSel ] = useState( init );
	const [ assistants, setAssistants ] = useState( [] );
	const [ assistantId, setAssistantId ] = useState( 'builtin-general' );
	const [ folders, setFolders ] = useState( [] );
	const [ convs, setConvs ] = useState( { items: [], loading: true } );
	const [ search, setSearch ] = useState( '' );
	const [ archived, setArchived ] = useState( false );
	const [ current, setCurrent ] = useState( null );
	const [ kbOn, setKbOn ] = useState( false );
	const [ extras, setExtras ] = useState( [] );
	const { left: sidebar, right: details, setPanel } = useResponsivePanels( WORKSPACE_STACKED_PANELS );
	const [ modal, setModal ] = useState( null );
	const [ confirm, setConfirm ] = useState( null );
	const [ openFolders, setOpenFolders ] = useState( {} );
	const searchRef = useRef();
	const currentRef = useRef( null );
	currentRef.current = current?.id || null;
	const titledRef = useRef( new Set() );

	const assistant = useMemo( () => assistants.find( ( a ) => String( a.id ) === String( assistantId ) ) || assistants[ 0 ], [ assistants, assistantId ] );
	const model = ( boot.models[ sel.provider ] || [] ).find( ( m ) => m.id === sel.model );

	const loadAssistants = useCallback( () => request( 'ai/assistants' ).then( setAssistants ).catch( ( e ) => notify( e.message, 'error' ) ), [ notify ] );
	const loadFolders = useCallback( () => request( 'ai/folders' ).then( setFolders ).catch( () => {} ), [] );
	const loadConvs = useCallback( async () => {
		try {
			const r = await request( 'ai/conversations', { query: { module: 'workspace', search, archived: archived ? 1 : '', per_page: 100 } } );
			setConvs( { ...r, loading: false } );
		} catch ( e ) {
			setConvs( ( c ) => ( { ...c, loading: false } ) );
			notify( e.message, 'error' );
		}
	}, [ search, archived, notify ] );

	useEffect( () => {
		loadAssistants();
		loadFolders();
	}, [ loadAssistants, loadFolders ] );
	useEffect( () => {
		const t = setTimeout( loadConvs, 250 );
		return () => clearTimeout( t );
	}, [ loadConvs ] );

	const getRequest = useCallback(
		() => ( {
			module: 'workspace',
			provider: sel.provider,
			model: sel.model,
			system: assistant?.instructions || '',
			stream: true,
			params: { temperature: boot.defaults.temperature, max_tokens: boot.defaults.max_tokens },
			knowledge: kbOn ? { enabled: true, sources: [ 'rag', 'posts' ], limit: 5, threshold: 0, post_types: [ 'post', 'page' ] } : undefined,
			conversation_id: currentRef.current || undefined,
		} ),
		[ sel, assistant, kbOn, boot.defaults ]
	);

	const beforeSend = useCallback( async () => {
		if ( currentRef.current ) {
			return currentRef.current;
		}
		const c = await request( 'ai/conversations', { method: 'POST', data: { module: 'workspace', assistant_id: String( assistantId ), config: { provider: sel.provider, model: sel.model, knowledge: kbOn } } } );
		currentRef.current = c.id;
		setCurrent( c );
		return c.id;
	}, [ assistantId, sel, kbOn ] );

	const chat = useChat( {
		getRequest,
		beforeSend,
		onDone: async () => {
			const id = currentRef.current;
			if ( id && ! titledRef.current.has( id ) ) {
				titledRef.current.add( id );
				try {
					const c = await request( `ai/conversations/${ id }/title`, { method: 'POST', data: { provider: sel.provider, model: sel.model } } );
					setCurrent( ( cur ) => ( cur && cur.id === id ? { ...cur, title: c.title } : cur ) );
				} catch ( e ) {
					// Title generation is best-effort; the list falls back to "New chat".
				}
			}
			loadConvs();
		},
		// The error is already shown inside the failed assistant message; no toast.
	} );

	const newChat = useCallback(
		( assistantOverride ) => {
			chat.reset();
			setCurrent( null );
			currentRef.current = null;
			setExtras( [] );
			if ( assistantOverride ) {
				setAssistantId( assistantOverride.id );
				setKbOn( !! assistantOverride.use_knowledge );
				if ( assistantOverride.provider && assistantOverride.model && ( boot.models[ assistantOverride.provider ] || [] ).some( ( m ) => m.id === assistantOverride.model ) ) {
					setSel( { provider: assistantOverride.provider, model: assistantOverride.model } );
				}
			}
		},
		[ chat, boot.models ]
	);

	const openConv = async ( id ) => {
		try {
			const c = await request( `ai/conversations/${ id }` );
			chat.reset();
			setCurrent( c );
			currentRef.current = c.id;
			titledRef.current.add( c.id );
			chat.load( c.messages );
			if ( c.assistant_id ) {
				setAssistantId( /^\d+$/.test( c.assistant_id ) ? Number( c.assistant_id ) : c.assistant_id );
			}
			if ( c.config?.provider && ( boot.models[ c.config.provider ] || [] ).some( ( m ) => m.id === c.config.model ) ) {
				setSel( { provider: c.config.provider, model: c.config.model } );
			}
			setKbOn( !! c.config?.knowledge );
			setExtras( [] );
			if ( window.matchMedia( WORKSPACE_STACKED_PANELS ).matches ) {
				setPanel( 'left', false );
			}
		} catch ( e ) {
			notify( e.message, 'error' );
		}
	};

	const patchConv = async ( id, data, msg ) => {
		try {
			const c = await request( `ai/conversations/${ id }`, { method: 'PATCH', data } );
			if ( current?.id === id ) {
				setCurrent( { ...current, ...c, messages: undefined } );
			}
			loadConvs();
			if ( msg ) {
				notify( msg );
			}
		} catch ( e ) {
			notify( e.message, 'error' );
		}
	};

	const deleteConv = async ( id ) => {
		await request( `ai/conversations/${ id }`, { method: 'DELETE' } );
		if ( current?.id === id ) {
			newChat();
		}
		setConfirm( null );
		loadConvs();
		notify( __( 'Conversation deleted.', 'botisst-ai-chat-assistant' ) );
	};

	const duplicate = async ( id ) => {
		try {
			await request( `ai/conversations/${ id }/duplicate`, { method: 'POST', data: {} } );
			loadConvs();
			notify( __( 'Conversation duplicated.', 'botisst-ai-chat-assistant' ) );
		} catch ( e ) {
			notify( e.message, 'error' );
		}
	};

	const exportConv = async ( id, fmt ) => {
		try {
			const e = await request( `ai/conversations/${ id }/export`, { query: { format: fmt } } );
			downloadText( e.filename, e.content, e.mime );
		} catch ( err ) {
			notify( err.message, 'error' );
		}
	};

	// Keyboard shortcuts.
	useEffect( () => {
		const onKey = ( e ) => {
			const mod = e.ctrlKey || e.metaKey;
			if ( mod && e.key.toLowerCase() === 'k' ) {
				e.preventDefault();
				setPanel( 'left', true );
				setTimeout( () => searchRef.current?.focus(), 50 );
			} else if ( mod && e.shiftKey && e.key.toLowerCase() === 'o' ) {
				e.preventDefault();
				newChat();
			} else if ( mod && e.key.toLowerCase() === 'b' ) {
				e.preventDefault();
				setPanel( 'left' );
			} else if ( mod && e.key === '/' ) {
				e.preventDefault();
				setModal( 'shortcuts' );
			}
		};
		document.addEventListener( 'keydown', onKey );
		return () => document.removeEventListener( 'keydown', onKey );
	}, [ newChat, setPanel ] );

	const sendWithExtras = ( text, atts ) => {
		chat.send( text, atts );
		setExtras( [] );
	};

	const convRow = ( c ) => (
		<li key={ c.id } style={ { display: 'flex', alignItems: 'center' } }>
			<button type="button" className={ cx( 'baca-list__item', current?.id === c.id && 'is-active' ) } onClick={ () => openConv( c.id ) } title={ c.title }>
				{ c.pinned && <span className="dashicons dashicons-admin-post" style={ { fontSize: 14, width: 14, height: 14 } } aria-label={ __( 'Pinned', 'botisst-ai-chat-assistant' ) } /> }
				{ c.favorite && <span className="dashicons dashicons-star-filled" style={ { fontSize: 14, width: 14, height: 14, color: '#f59e0b' } } aria-label={ __( 'Favorite', 'botisst-ai-chat-assistant' ) } /> }
				<span className="baca-list__label">{ c.title || __( 'New chat', 'botisst-ai-chat-assistant' ) }</span>
			</button>
			<RowMenu
				label={ __( 'Conversation options', 'botisst-ai-chat-assistant' ) }
				items={ [
					{ label: __( 'Rename', 'botisst-ai-chat-assistant' ), onClick: () => setModal( { type: 'rename', conv: c } ) },
					{ label: c.pinned ? __( 'Unpin', 'botisst-ai-chat-assistant' ) : __( 'Pin', 'botisst-ai-chat-assistant' ), onClick: () => patchConv( c.id, { pinned: ! c.pinned } ) },
					{ label: c.favorite ? __( 'Remove from favorites', 'botisst-ai-chat-assistant' ) : __( 'Add to favorites', 'botisst-ai-chat-assistant' ), onClick: () => patchConv( c.id, { favorite: ! c.favorite } ) },
					{ label: __( 'Move to folder…', 'botisst-ai-chat-assistant' ), onClick: () => setModal( { type: 'move', conv: c } ) },
					{ label: __( 'Duplicate', 'botisst-ai-chat-assistant' ), onClick: () => duplicate( c.id ) },
					{ label: c.archived ? __( 'Unarchive', 'botisst-ai-chat-assistant' ) : __( 'Archive', 'botisst-ai-chat-assistant' ), onClick: () => patchConv( c.id, { archived: ! c.archived }, c.archived ? __( 'Conversation restored.', 'botisst-ai-chat-assistant' ) : __( 'Conversation archived.', 'botisst-ai-chat-assistant' ) ) },
					{ sep: true },
					{ label: __( 'Export as Markdown', 'botisst-ai-chat-assistant' ), onClick: () => exportConv( c.id, 'md' ) },
					{ label: __( 'Export as TXT', 'botisst-ai-chat-assistant' ), onClick: () => exportConv( c.id, 'txt' ) },
					{ label: __( 'Export as JSON', 'botisst-ai-chat-assistant' ), onClick: () => exportConv( c.id, 'json' ) },
					{ sep: true },
					{ label: __( 'Delete', 'botisst-ai-chat-assistant' ), danger: true, onClick: () => setConfirm( c ) },
				] }
			/>
		</li>
	);

	const items = convs.items || [];
	const searching = search.trim() !== '';
	const pinned = items.filter( ( c ) => c.pinned );
	const inFolder = ( fid ) => items.filter( ( c ) => c.folder_id === fid && ! c.pinned );
	const recent = items.filter( ( c ) => ! c.pinned && ! c.folder_id );

	const totals = chat.messages.reduce( ( acc, m ) => ( { tokens: acc.tokens + ( m.meta?.usage?.total_tokens || 0 ), cost: m.meta?.cost !== null && m.meta?.cost !== undefined ? ( acc.cost || 0 ) + m.meta.cost : acc.cost } ), { tokens: 0, cost: null } );
	const noModel = ! sel.model;

	return (
		<div className="baca-ai-root">
			<AdminPageHeader
				title={ __( 'AI Workspace', 'botisst-ai-chat-assistant' ) }
				description={ __( 'Work with assistants and organize your saved conversations.', 'botisst-ai-chat-assistant' ) }
			>
				<IconButton icon="menu" label={ __( 'Toggle conversations (Ctrl+B)', 'botisst-ai-chat-assistant' ) } onClick={ () => setPanel( 'left' ) } active={ sidebar } aria-controls="baca-ws-conversations" aria-expanded={ sidebar } />
				<IconButton icon="info-outline" label={ __( 'Conversation details', 'botisst-ai-chat-assistant' ) } active={ details } onClick={ () => setPanel( 'right' ) } aria-controls={ details ? 'baca-ws-details' : undefined } aria-expanded={ details } />
				<IconButton icon="editor-help" label={ __( 'Keyboard shortcuts (Ctrl+/)', 'botisst-ai-chat-assistant' ) } onClick={ () => setModal( 'shortcuts' ) } />
			</AdminPageHeader>

			<div className={ cx( 'baca-ws', ! sidebar && 'no-sidebar', details && 'has-details' ) }>
				<nav id="baca-ws-conversations" className="baca-ws__side" aria-label={ __( 'Conversations', 'botisst-ai-chat-assistant' ) }>
					<div style={ { padding: '0.75rem 0.6rem 0.4rem' } }>
						<Button variant="primary" icon="plus-alt2" style={ { width: '100%' } } onClick={ () => newChat() }>{ __( 'New chat', 'botisst-ai-chat-assistant' ) }</Button>
						<input ref={ searchRef } className="baca-input" style={ { marginTop: 8 } } type="search" placeholder={ __( 'Search conversations (Ctrl+K)', 'botisst-ai-chat-assistant' ) } aria-label={ __( 'Search conversations', 'botisst-ai-chat-assistant' ) } value={ search } onChange={ ( e ) => setSearch( e.target.value ) } />
					</div>
					<div className="baca-ws__side-scroll">
						<h4>{ __( 'Assistants', 'botisst-ai-chat-assistant' ) } <IconButton icon="admin-generic" label={ __( 'Manage assistants', 'botisst-ai-chat-assistant' ) } onClick={ () => setModal( { type: 'assistant', edit: null } ) } /></h4>
						<ul className="baca-list">
							{ assistants.map( ( a ) => (
								<li key={ a.id }>
									<button type="button" className={ cx( 'baca-list__item', String( a.id ) === String( assistantId ) && ! current && 'is-active' ) } onClick={ () => newChat( a ) } title={ a.description }>
										<span className="dashicons dashicons-businessperson" style={ { fontSize: 15, width: 15, height: 15 } } aria-hidden="true" />
										<span className="baca-list__label">{ a.name }</span>
									</button>
								</li>
							) ) }
						</ul>

						<h4>{ __( 'Folders', 'botisst-ai-chat-assistant' ) } <IconButton icon="plus" label={ __( 'New folder', 'botisst-ai-chat-assistant' ) } onClick={ () => setModal( { type: 'folder', edit: null } ) } /></h4>
						{ ! folders.length && <p className="baca-field__help" style={ { margin: '0 0.5rem' } }>{ __( 'Create folders to organize chats.', 'botisst-ai-chat-assistant' ) }</p> }
						<ul className="baca-list">
							{ folders.map( ( f ) => (
								<li key={ f.id }>
									<div style={ { display: 'flex', alignItems: 'center' } }>
										<button type="button" className="baca-list__item" aria-expanded={ searching || !! openFolders[ f.id ] } disabled={ searching } onClick={ () => setOpenFolders( { ...openFolders, [ f.id ]: ! openFolders[ f.id ] } ) }>
											<span className={ `dashicons dashicons-${ searching || openFolders[ f.id ] ? 'portfolio' : 'category' }` } style={ { fontSize: 15, width: 15, height: 15 } } aria-hidden="true" />
											<span className="baca-list__label">{ f.name }</span>
											<span className="baca-badge baca-badge--muted">{ inFolder( f.id ).length }</span>
										</button>
										<RowMenu label={ __( 'Folder options', 'botisst-ai-chat-assistant' ) } items={ [
											{ label: __( 'Rename', 'botisst-ai-chat-assistant' ), onClick: () => setModal( { type: 'folder', edit: f } ) },
											{ label: __( 'Delete folder', 'botisst-ai-chat-assistant' ), danger: true, onClick: () => setConfirm( { folder: f } ) },
										] } />
									</div>
									{ ( searching || openFolders[ f.id ] ) && <ul className="baca-list" style={ { paddingLeft: 14 } }>{ inFolder( f.id ).map( convRow ) }</ul> }
								</li>
							) ) }
						</ul>

						{ pinned.length > 0 && (
							<>
								<h4>{ __( 'Pinned', 'botisst-ai-chat-assistant' ) }</h4>
								<ul className="baca-list">{ pinned.map( convRow ) }</ul>
							</>
						) }
						<h4>
							{ archived ? __( 'Archived', 'botisst-ai-chat-assistant' ) : __( 'Recent', 'botisst-ai-chat-assistant' ) }
							<IconButton icon="archive" label={ archived ? __( 'Show active chats', 'botisst-ai-chat-assistant' ) : __( 'Show archived chats', 'botisst-ai-chat-assistant' ) } active={ archived } onClick={ () => setArchived( ! archived ) } />
						</h4>
						{ convs.loading && <Skeleton lines={ 4 } /> }
						{ ! convs.loading && ! items.length && <p className="baca-field__help" role="status" style={ { margin: '0 0.5rem' } }>{ searching ? __( 'No conversations match your search.', 'botisst-ai-chat-assistant' ) : __( 'No conversations yet. Start a new chat!', 'botisst-ai-chat-assistant' ) }</p> }
						<ul className="baca-list">{ recent.map( convRow ) }</ul>
					</div>
				</nav>

				<main className="baca-ws__main">
					{ noModel && (
						<div style={ { padding: '1rem' } }>
							<Notice type="warning">{ __( 'Configure an AI provider to start chatting.', 'botisst-ai-chat-assistant' ) } <a href={ window.baca_ai.providers_url }>{ __( 'Add an API key', 'botisst-ai-chat-assistant' ) }</a></Notice>
						</div>
					) }
					<ChatThread
						chat={ chat }
						empty={
							<div className="baca-welcome">
								<h2>{ assistant?.name || __( 'AI Workspace', 'botisst-ai-chat-assistant' ) }</h2>
								<p>{ assistant?.description || __( 'How can I help you today?', 'botisst-ai-chat-assistant' ) }</p>
								<div className="baca-starters">
									{ ( assistant?.starters || [] ).map( ( s, i ) => (
										<button key={ i } type="button" className="baca-starter" disabled={ noModel } onClick={ () => sendWithExtras( s, [] ) }>{ s }</button>
									) ) }
								</div>
								<div className="baca-actionbar">
									{ TOOLS().slice( 0, 6 ).map( ( t ) => <Button key={ t.id } size="sm" onClick={ () => setModal( { type: 'tool', tool: t.id } ) }>{ t.label }</Button> ) }
									<Button size="sm" onClick={ () => setModal( { type: 'tool', tool: null } ) }>{ __( 'More tools…', 'botisst-ai-chat-assistant' ) }</Button>
								</div>
							</div>
						}
					/>
					<Composer
						onSend={ sendWithExtras }
						busy={ chat.busy }
						onStop={ chat.stop }
						disabled={ noModel }
						maxMb={ boot.limits.max_upload }
						notify={ notify }
						extraAttachments={ extras }
						onRemoveExtra={ ( i ) => setExtras( extras.filter( ( _, j ) => j !== i ) ) }
						placeholder={ __( 'Message the assistant…', 'botisst-ai-chat-assistant' ) }
						toolbar={
							<>
								<IconButton icon="admin-page" label={ __( 'Attach WordPress content', 'botisst-ai-chat-assistant' ) } onClick={ () => setModal( 'attach' ) } />
								<IconButton icon="database" label={ __( 'Use website knowledge base', 'botisst-ai-chat-assistant' ) } active={ kbOn } onClick={ () => setKbOn( ! kbOn ) } />
								<IconButton icon="screenoptions" label={ __( 'Productivity tools', 'botisst-ai-chat-assistant' ) } onClick={ () => setModal( { type: 'tool', tool: null } ) } />
								<select className="baca-input baca-composer__model" aria-label={ __( 'Model', 'botisst-ai-chat-assistant' ) } value={ `${ sel.provider }|${ sel.model }` } onChange={ ( e ) => { const [ p, m ] = e.target.value.split( '|' ); setSel( { provider: p, model: m } ); } }>
									{ boot.providers.filter( ( p ) => p.configured ).flatMap( ( p ) => ( boot.models[ p.id ] || [] ).filter( ( m ) => m.text ).map( ( m ) => <option key={ `${ p.id }|${ m.id }` } value={ `${ p.id }|${ m.id }` }>{ m.name || m.id }</option> ) ) }
								</select>
							</>
						}
					/>
					{ kbOn && <p className="baca-field__help" style={ { textAlign: 'center', margin: '-0.5rem 0 0.6rem' } }>{ __( 'Answers may use your website content. Only content you have permission to read is included.', 'botisst-ai-chat-assistant' ) }</p> }
				</main>

				{ details && (
					<aside id="baca-ws-details" className="baca-ws__details" aria-label={ __( 'Details', 'botisst-ai-chat-assistant' ) } tabIndex={ 0 }>
						<div className="baca-section">
							<h2 className="baca-panel-title">{ __( 'Conversation', 'botisst-ai-chat-assistant' ) }</h2>
							<dl className="baca-stats">
								<div><dt>{ __( 'Title', 'botisst-ai-chat-assistant' ) }</dt><dd>{ current?.title || '—' }</dd></div>
								<div><dt>{ __( 'Assistant', 'botisst-ai-chat-assistant' ) }</dt><dd>{ assistant?.name }</dd></div>
								<div><dt>{ __( 'Messages', 'botisst-ai-chat-assistant' ) }</dt><dd>{ chat.messages.length }</dd></div>
								<div><dt>{ __( 'Total tokens', 'botisst-ai-chat-assistant' ) }</dt><dd>{ totals.tokens ? fmtTokens( totals.tokens ) : __( 'Unavailable', 'botisst-ai-chat-assistant' ) }</dd></div>
								<div><dt>{ __( 'Estimated cost', 'botisst-ai-chat-assistant' ) }</dt><dd>{ fmtCost( totals.cost ) }</dd></div>
							</dl>
						</div>
						<div className="baca-section">
							<h2 className="baca-panel-title">{ __( 'Model', 'botisst-ai-chat-assistant' ) }</h2>
							<dl className="baca-stats">
								<div><dt>{ __( 'Provider', 'botisst-ai-chat-assistant' ) }</dt><dd>{ sel.provider }</dd></div>
								<div><dt>{ __( 'Model', 'botisst-ai-chat-assistant' ) }</dt><dd>{ sel.model }</dd></div>
								<div><dt>{ __( 'Image understanding', 'botisst-ai-chat-assistant' ) }</dt><dd>{ model?.vision ? __( 'Yes', 'botisst-ai-chat-assistant' ) : __( 'Not reported', 'botisst-ai-chat-assistant' ) }</dd></div>
							</dl>
						</div>
						<div className="baca-section">
							<h2 className="baca-panel-title">{ __( 'Attached content', 'botisst-ai-chat-assistant' ) }</h2>
							{ ! extras.length && <p className="baca-field__help">{ __( 'Nothing attached to the next message.', 'botisst-ai-chat-assistant' ) }</p> }
							{ extras.map( ( a, i ) => <span key={ i } className="baca-chip">{ a.name }</span> ) }
						</div>
						{ chat.messages.length > 0 && [ ...chat.messages ].reverse().find( ( m ) => m.role === 'assistant' && m.meta?.usage ) && (
							<div className="baca-section">
								<h2 className="baca-panel-title">{ __( 'Last response', 'botisst-ai-chat-assistant' ) }</h2>
								<UsageSummary meta={ [ ...chat.messages ].reverse().find( ( m ) => m.role === 'assistant' && m.meta?.usage ).meta } />
							</div>
						) }
					</aside>
				) }
			</div>

			{ modal === 'attach' && <AttachDialog notify={ notify } maxImages={ !! model?.vision } onClose={ () => setModal( null ) } onAttach={ ( a ) => { setExtras( ( x ) => [ ...x, a ].slice( 0, 6 ) ); notify( __( 'Attached to your next message.', 'botisst-ai-chat-assistant' ) ); } } /> }
			{ modal?.type === 'tool' && <ToolDialog tool={ modal.tool } extras={ extras } disabled={ noModel } onClose={ () => setModal( null ) } onRun={ ( prompt ) => { setModal( null ); sendWithExtras( prompt, [ ...extras ] ); } } /> }
			{ modal === 'shortcuts' && <Modal title={ __( 'Keyboard shortcuts', 'botisst-ai-chat-assistant' ) } onClose={ () => setModal( null ) }>
				<dl className="baca-stats">
					<div><dt>{ __( 'New chat', 'botisst-ai-chat-assistant' ) }</dt><dd>Ctrl/⌘ + Shift + O</dd></div>
					<div><dt>{ __( 'Search conversations', 'botisst-ai-chat-assistant' ) }</dt><dd>Ctrl/⌘ + K</dd></div>
					<div><dt>{ __( 'Toggle conversations', 'botisst-ai-chat-assistant' ) }</dt><dd>Ctrl/⌘ + B</dd></div>
					<div><dt>{ __( 'Send message', 'botisst-ai-chat-assistant' ) }</dt><dd>Enter</dd></div>
					<div><dt>{ __( 'New line', 'botisst-ai-chat-assistant' ) }</dt><dd>Shift + Enter</dd></div>
					<div><dt>{ __( 'This help', 'botisst-ai-chat-assistant' ) }</dt><dd>Ctrl/⌘ + /</dd></div>
				</dl>
			</Modal> }
			{ modal?.type === 'rename' && <NameDialog title={ __( 'Rename conversation', 'botisst-ai-chat-assistant' ) } initial={ modal.conv.title } onClose={ () => setModal( null ) } onSave={ ( v ) => { patchConv( modal.conv.id, { title: v } ); setModal( null ); } } /> }
			{ modal?.type === 'folder' && <NameDialog title={ modal.edit ? __( 'Rename folder', 'botisst-ai-chat-assistant' ) : __( 'New folder', 'botisst-ai-chat-assistant' ) } initial={ modal.edit?.name || '' } onClose={ () => setModal( null ) } onSave={ async ( v ) => { try { if ( modal.edit ) { await request( `ai/folders/${ modal.edit.id }`, { method: 'PATCH', data: { name: v } } ); } else { await request( 'ai/folders', { method: 'POST', data: { name: v } } ); } loadFolders(); setModal( null ); } catch ( e ) { notify( e.message, 'error' ); } } } /> }
			{ modal?.type === 'move' && (
				<Modal title={ __( 'Move to folder', 'botisst-ai-chat-assistant' ) } onClose={ () => setModal( null ) }>
					<ul className="baca-list">
						<li><button type="button" className="baca-list__item" onClick={ () => { patchConv( modal.conv.id, { folder_id: 0 } ); setModal( null ); } }>{ __( 'No folder', 'botisst-ai-chat-assistant' ) }</button></li>
						{ folders.map( ( f ) => <li key={ f.id }><button type="button" className="baca-list__item" onClick={ () => { patchConv( modal.conv.id, { folder_id: f.id } ); setOpenFolders( { ...openFolders, [ f.id ]: true } ); setModal( null ); } }>{ f.name }</button></li> ) }
					</ul>
					{ ! folders.length && <p className="baca-field__help">{ __( 'Create a folder first.', 'botisst-ai-chat-assistant' ) }</p> }
				</Modal>
			) }
			{ modal?.type === 'assistant' && <AssistantManager boot={ boot } assistants={ assistants } notify={ notify } onChange={ loadAssistants } onClose={ () => setModal( null ) } /> }
			{ confirm && ! confirm.folder && <Confirm title={ __( 'Delete conversation?', 'botisst-ai-chat-assistant' ) } message={ __( 'This permanently deletes the conversation and its messages.', 'botisst-ai-chat-assistant' ) } confirmLabel={ __( 'Delete', 'botisst-ai-chat-assistant' ) } onCancel={ () => setConfirm( null ) } onConfirm={ () => deleteConv( confirm.id ) } /> }
			{ confirm?.folder && <Confirm title={ __( 'Delete folder?', 'botisst-ai-chat-assistant' ) } message={ __( 'Conversations inside the folder are kept and moved back to Recent.', 'botisst-ai-chat-assistant' ) } confirmLabel={ __( 'Delete folder', 'botisst-ai-chat-assistant' ) } onCancel={ () => setConfirm( null ) } onConfirm={ async () => { await request( `ai/folders/${ confirm.folder.id }`, { method: 'DELETE' } ); setConfirm( null ); loadFolders(); loadConvs(); } } /> }
			{ toasts }
		</div>
	);
}

function NameDialog( { title, initial, onSave, onClose } ) {
	const [ v, setV ] = useState( initial || '' );
	return (
		<Modal title={ title } onClose={ onClose } footer={ <><Button onClick={ onClose }>{ __( 'Cancel', 'botisst-ai-chat-assistant' ) }</Button><Button variant="primary" disabled={ ! v.trim() } onClick={ () => onSave( v.trim() ) }>{ __( 'Save', 'botisst-ai-chat-assistant' ) }</Button></> }>
			<TextInput label={ __( 'Name', 'botisst-ai-chat-assistant' ) } value={ v } maxLength={ 120 } onChange={ setV } onKeyDown={ ( e ) => e.key === 'Enter' && v.trim() && onSave( v.trim() ) } />
		</Modal>
	);
}

function ToolDialog( { tool, onRun, onClose, extras, disabled } ) {
	const tools = TOOLS();
	const [ id, setId ] = useState( tool || tools[ 0 ].id );
	const [ text, setText ] = useState( '' );
	const [ extra, setExtra ] = useState( '' );
	const t = tools.find( ( x ) => x.id === id );
	const hasAttach = extras.length > 0;
	return (
		<Modal title={ __( 'Productivity tools', 'botisst-ai-chat-assistant' ) } onClose={ onClose } footer={ <><Button onClick={ onClose }>{ __( 'Cancel', 'botisst-ai-chat-assistant' ) }</Button><Button variant="primary" disabled={ disabled || ( ! text.trim() && ! hasAttach ) } onClick={ () => onRun( t.build( text.trim(), extra.trim() ) ) }>{ __( 'Run', 'botisst-ai-chat-assistant' ) }</Button></> }>
			<Select label={ __( 'Action', 'botisst-ai-chat-assistant' ) } value={ id } onChange={ setId } options={ tools.map( ( x ) => ( { value: x.id, label: x.label } ) ) } />
			<TextArea label={ t.field } rows={ 6 } value={ text } onChange={ setText } />
			{ t.extra && <TextInput label={ t.extra } value={ extra } onChange={ setExtra } /> }
			{ hasAttach && <p className="baca-field__help">{ __( 'Attached content will be included with this request.', 'botisst-ai-chat-assistant' ) }</p> }
		</Modal>
	);
}

function AttachDialog( { onAttach, onClose, notify, maxImages } ) {
	const [ q, setQ ] = useState( '' );
	const [ type, setType ] = useState( '' );
	const [ items, setItems ] = useState( null );
	const [ busyId, setBusyId ] = useState( 0 );
	useEffect( () => {
		const t = setTimeout( () => request( 'ai/content/search', { query: { s: q, type } } ).then( setItems ).catch( ( e ) => notify( e.message, 'error' ) ), 250 );
		return () => clearTimeout( t );
	}, [ q, type, notify ] );
	const attach = async ( it ) => {
		setBusyId( it.id );
		try {
			const c = await request( `ai/content/${ it.id }` );
			if ( c.type === 'image' && ! maxImages ) {
				notify( __( 'The selected model does not report image understanding; attaching the image anyway.', 'botisst-ai-chat-assistant' ), 'error' );
			}
			onAttach( c.type === 'image' ? { type: 'image', name: c.name, mime: c.mime, data: c.data } : { type: 'text', name: c.name, text: c.text } );
			onClose();
		} catch ( e ) {
			notify( e.message, 'error' );
		} finally {
			setBusyId( 0 );
		}
	};
	return (
		<Modal title={ __( 'Attach WordPress content', 'botisst-ai-chat-assistant' ) } wide onClose={ onClose }>
			<p className="baca-field__help">{ __( 'Content is only added to your next message. The AI cannot publish, delete or modify anything on your site.', 'botisst-ai-chat-assistant' ) }</p>
			<div className="baca-filters">
				<input className="baca-input" style={ { flex: 1 } } type="search" value={ q } placeholder={ __( 'Search posts, pages, products, media…', 'botisst-ai-chat-assistant' ) } aria-label={ __( 'Search content', 'botisst-ai-chat-assistant' ) } onChange={ ( e ) => setQ( e.target.value ) } />
				<select className="baca-input" aria-label={ __( 'Content type', 'botisst-ai-chat-assistant' ) } value={ type } onChange={ ( e ) => setType( e.target.value ) }>
					<option value="">{ __( 'All types', 'botisst-ai-chat-assistant' ) }</option>
					<option value="post">{ __( 'Posts', 'botisst-ai-chat-assistant' ) }</option>
					<option value="page">{ __( 'Pages', 'botisst-ai-chat-assistant' ) }</option>
					<option value="product">{ __( 'Products', 'botisst-ai-chat-assistant' ) }</option>
					<option value="attachment">{ __( 'Media', 'botisst-ai-chat-assistant' ) }</option>
				</select>
			</div>
			{ ! items && <Skeleton lines={ 4 } /> }
			{ items && ! items.length && <EmptyState icon="search" title={ __( 'Nothing found', 'botisst-ai-chat-assistant' ) } /> }
			<ul className="baca-list">
				{ items?.map( ( it ) => (
					<li key={ it.id }>
						<button type="button" className="baca-list__item" disabled={ busyId === it.id } onClick={ () => attach( it ) }>
							<span className="baca-list__label">{ it.title }</span>
							<span className="baca-badge baca-badge--muted">{ it.type }</span>
							<span className="baca-badge baca-badge--muted">{ it.status }</span>
						</button>
					</li>
				) ) }
			</ul>
		</Modal>
	);
}

function AssistantManager( { boot, assistants, onChange, onClose, notify } ) {
	const blank = { name: '', description: '', instructions: '', provider: '', model: '', use_knowledge: false, starters: [ '', '', '' ] };
	const [ edit, setEdit ] = useState( null );
	const [ del, setDel ] = useState( null );
	const save = async () => {
		try {
			const data = { ...edit, starters: edit.starters.filter( Boolean ) };
			if ( edit.id ) {
				await request( `ai/assistants/${ edit.id }`, { method: 'PATCH', data } );
			} else {
				await request( 'ai/assistants', { method: 'POST', data } );
			}
			setEdit( null );
			onChange();
			notify( __( 'Assistant saved.', 'botisst-ai-chat-assistant' ) );
		} catch ( e ) {
			notify( e.message, 'error' );
		}
	};
	if ( edit ) {
		const models = ( boot.models[ edit.provider ] || [] ).filter( ( m ) => m.text );
		return (
			<Modal title={ edit.id ? __( 'Edit assistant', 'botisst-ai-chat-assistant' ) : __( 'New assistant', 'botisst-ai-chat-assistant' ) } wide onClose={ () => setEdit( null ) } footer={ <><Button onClick={ () => setEdit( null ) }>{ __( 'Back', 'botisst-ai-chat-assistant' ) }</Button><Button variant="primary" disabled={ ! edit.name.trim() || ! edit.instructions.trim() } onClick={ save }>{ __( 'Save', 'botisst-ai-chat-assistant' ) }</Button></> }>
				<TextInput label={ __( 'Name', 'botisst-ai-chat-assistant' ) } value={ edit.name } onChange={ ( v ) => setEdit( { ...edit, name: v } ) } />
				<TextInput label={ __( 'Description', 'botisst-ai-chat-assistant' ) } value={ edit.description } onChange={ ( v ) => setEdit( { ...edit, description: v } ) } />
				<TextArea label={ __( 'System instructions', 'botisst-ai-chat-assistant' ) } rows={ 6 } value={ edit.instructions } onChange={ ( v ) => setEdit( { ...edit, instructions: v } ) } />
				<div style={ { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 } }>
					<Select label={ __( 'Provider', 'botisst-ai-chat-assistant' ) } value={ edit.provider } placeholder={ __( 'Use my current selection', 'botisst-ai-chat-assistant' ) } options={ boot.providers.filter( ( p ) => p.configured ).map( ( p ) => ( { value: p.id, label: p.label } ) ) } onChange={ ( v ) => setEdit( { ...edit, provider: v, model: '' } ) } />
					<Select label={ __( 'Model', 'botisst-ai-chat-assistant' ) } value={ edit.model } disabled={ ! edit.provider } placeholder={ __( 'Select…', 'botisst-ai-chat-assistant' ) } options={ models.map( ( m ) => ( { value: m.id, label: m.name || m.id } ) ) } onChange={ ( v ) => setEdit( { ...edit, model: v } ) } />
				</div>
				<Toggle label={ __( 'Use website knowledge base', 'botisst-ai-chat-assistant' ) } checked={ edit.use_knowledge } onChange={ ( v ) => setEdit( { ...edit, use_knowledge: v } ) } />
				<div className="baca-field__label">{ __( 'Conversation starters', 'botisst-ai-chat-assistant' ) }</div>
				{ edit.starters.map( ( s, i ) => <input key={ i } className="baca-input" style={ { marginBottom: 6 } } aria-label={ `${ __( 'Starter', 'botisst-ai-chat-assistant' ) } ${ i + 1 }` } value={ s } onChange={ ( e ) => setEdit( { ...edit, starters: edit.starters.map( ( x, j ) => ( j === i ? e.target.value : x ) ) } ) } /> ) }
			</Modal>
		);
	}
	return (
		<Modal title={ __( 'Assistants', 'botisst-ai-chat-assistant' ) } wide onClose={ onClose } footer={ <Button variant="primary" icon="plus" onClick={ () => setEdit( blank ) }>{ __( 'New assistant', 'botisst-ai-chat-assistant' ) }</Button> }>
			{ assistants.map( ( a ) => (
				<div className="baca-source" key={ a.id }>
					<div className="baca-source__head">
						<span>{ a.name } { a.builtin && <span className="baca-badge baca-badge--muted">{ __( 'Preset', 'botisst-ai-chat-assistant' ) }</span> }</span>
						<span style={ { display: 'flex', gap: 2 } }>
							<IconButton icon="admin-page" label={ __( 'Duplicate as custom', 'botisst-ai-chat-assistant' ) } onClick={ () => setEdit( { ...a, id: undefined, builtin: false, name: `${ a.name } (${ __( 'copy', 'botisst-ai-chat-assistant' ) })`, starters: [ ...( a.starters || [] ), '', '', '' ].slice( 0, 3 ) } ) } />
							{ ! a.builtin && <IconButton icon="edit" label={ __( 'Edit', 'botisst-ai-chat-assistant' ) } onClick={ () => setEdit( { ...a, starters: [ ...( a.starters || [] ), '', '', '' ].slice( 0, 3 ) } ) } /> }
							{ ! a.builtin && <IconButton icon="trash" label={ __( 'Delete', 'botisst-ai-chat-assistant' ) } onClick={ () => setDel( a ) } /> }
						</span>
					</div>
					<p style={ { margin: '4px 0 0', color: '#6b7280' } }>{ a.description }</p>
				</div>
			) ) }
			{ del && <Confirm title={ __( 'Delete assistant?', 'botisst-ai-chat-assistant' ) } message={ del.name } confirmLabel={ __( 'Delete', 'botisst-ai-chat-assistant' ) } onCancel={ () => setDel( null ) } onConfirm={ async () => { await request( `ai/assistants/${ del.id }`, { method: 'DELETE' } ); setDel( null ); onChange(); } } /> }
		</Modal>
	);
}
