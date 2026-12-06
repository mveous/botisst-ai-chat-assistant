import { useState, useEffect, useCallback, useMemo, useRef } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { request } from '../shared/api';
import { useChat, ChatThread, Composer, UsageSummary } from '../shared/chat';
import { Markdown } from '../shared/markdown';
import {
	Button,
	IconButton,
	Select,
	TextArea,
	TextInput,
	Range,
	Toggle,
	Notice,
	Skeleton,
	EmptyState,
	Confirm,
	Modal,
	ModelPicker,
	useBootstrap,
	useToasts,
	pickDefaults,
	fmtMs,
	downloadText,
	cx,
} from '../shared/ui';

const DEFAULT_KB = { enabled: false, sources: [ 'rag' ], limit: 5, threshold: 0.0, post_types: [ 'post', 'page' ] };

export default function Playground() {
	const { loading, data: boot, error, reload } = useBootstrap();
	if ( loading ) {
		return (
			<div className="baca-ai-root" style={ { padding: 24 } }>
				<Skeleton lines={ 6 } />
			</div>
		);
	}
	if ( error || ! boot ) {
		return (
			<div className="baca-ai-root" style={ { padding: 24 } }>
				<Notice type="error">{ error || __( 'Could not load the Playground.', 'botisst-ai-chat-assistant' ) }</Notice>
				<Button onClick={ reload }>{ __( 'Retry', 'botisst-ai-chat-assistant' ) }</Button>
			</div>
		);
	}
	return <PlaygroundApp boot={ boot } />;
}

function PanelToggle( { panel, side, open, label, onClick } ) {
	return (
		<button
			type="button"
			className={ cx( 'baca-iconbtn', open && 'is-active' ) }
			aria-label={ label }
			title={ label }
			aria-controls={ panel }
			aria-expanded={ open }
			onClick={ onClick }
		>
			<svg width="21" height="21" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
				<g transform={ side === 'right' ? 'translate(24 0) scale(-1 1)' : undefined }>
					{ open && <path d="M4 3.5h5v17H4a2 2 0 0 1-2-2v-13a2 2 0 0 1 2-2Z" fill="currentColor" opacity="0.35" /> }
					<rect x="2" y="3.5" width="20" height="17" rx="2" fill="none" stroke="currentColor" strokeWidth="1.5" />
					<path d="M9 4v16" fill="none" stroke="currentColor" strokeWidth="1.5" />
				</g>
			</svg>
		</button>
	);
}

function PlaygroundApp( { boot } ) {
	const [ notify, toasts ] = useToasts();
	const init = useMemo( () => pickDefaults( boot, 'text' ), [ boot ] );
	const [ cfg, setCfg ] = useState( {
		provider: init.provider,
		model: init.model,
		system: boot.defaults.system || '',
		temperature: boot.defaults.temperature,
		max_tokens: boot.defaults.max_tokens,
		top_p: '',
		frequency_penalty: '',
		presence_penalty: '',
		reasoning_effort: '',
		stream: true,
	} );
	const [ kb, setKb ] = useState( DEFAULT_KB );
	const [ leftOpen, setLeftOpen ] = useState( true );
	const [ rightOpen, setRightOpen ] = useState( true );
	const [ last, setLast ] = useState( null ); // Last completed response metadata.
	const [ modal, setModal ] = useState( null ); // prompts | retrieval | compare
	const [ confirmReset, setConfirmReset ] = useState( false );
	const [ presets, setPresets ] = useState( [] );

	const model = useMemo( () => ( boot.models[ cfg.provider ] || [] ).find( ( m ) => m.id === cfg.model ), [ boot, cfg.provider, cfg.model ] );
	const params = model?.text_params || {};
	const set = ( k ) => ( v ) => setCfg( ( c ) => ( { ...c, [ k ]: v } ) );

	const getRequest = useCallback(
		() => ( {
			module: 'playground',
			provider: cfg.provider,
			model: cfg.model,
			system: cfg.system,
			stream: cfg.stream && params.streaming !== false,
			params: {
				temperature: cfg.temperature,
				max_tokens: cfg.max_tokens,
				top_p: cfg.top_p,
				frequency_penalty: cfg.frequency_penalty,
				presence_penalty: cfg.presence_penalty,
				reasoning_effort: cfg.reasoning_effort,
			},
			knowledge: kb.enabled ? kb : undefined,
		} ),
		[ cfg, kb, params.streaming ]
	);

	const chat = useChat( {
		getRequest,
		onDone: ( result ) => setLast( { ...result, status: 'success' } ),
		onError: ( e ) => setLast( ( l ) => ( { ...( l || {} ), status: 'error', error: e.message, code: e.code } ) ),
	} );

	const loadPresets = useCallback( () => request( 'ai/presets', { query: { module: 'playground' } } ).then( setPresets ).catch( () => {} ), [] );
	useEffect( () => {
		loadPresets();
	}, [ loadPresets ] );

	const applyConfig = ( c ) => {
		setCfg( ( old ) => ( {
			...old,
			...Object.fromEntries( Object.entries( c ).filter( ( [ k ] ) => k !== 'knowledge' ) ),
		} ) );
		if ( c.knowledge ) {
			setKb( ( k ) => ( { ...k, ...c.knowledge } ) );
		}
	};

	const loadChatbot = async () => {
		try {
			const c = await request( 'ai/chatbot-config' );
			applyConfig( c );
			notify( __( 'Loaded the chatbot configuration.', 'botisst-ai-chat-assistant' ) );
		} catch ( e ) {
			notify( e.message, 'error' );
		}
	};

	const reset = () => {
		const d = pickDefaults( boot, 'text' );
		setCfg( {
			provider: d.provider,
			model: d.model,
			system: boot.defaults.system || '',
			temperature: boot.defaults.temperature,
			max_tokens: boot.defaults.max_tokens,
			top_p: '',
			frequency_penalty: '',
			presence_penalty: '',
			reasoning_effort: '',
			stream: true,
		} );
		setKb( DEFAULT_KB );
	};

	const savePreset = async ( name ) => {
		try {
			await request( 'ai/presets', { method: 'POST', data: { module: 'playground', name, config: { ...cfg, knowledge: kb } } } );
			await loadPresets();
			setModal( null );
			notify( __( 'Preset saved.', 'botisst-ai-chat-assistant' ) );
		} catch ( e ) {
			notify( e.message, 'error' );
		}
	};

	const noModel = ! cfg.provider || ! cfg.model;
	const kbSource = boot.knowledge.find( ( s ) => s.id === 'rag' );

	return (
		<div className="baca-ai-root">
			<div className="baca-appbar">
				<h1>
					<span className="dashicons dashicons-admin-generic" aria-hidden="true" />
					{ __( 'AI Playground', 'botisst-ai-chat-assistant' ) }
				</h1>
				<span className="baca-appbar__spacer" />
				<Button size="sm" icon="book" onClick={ () => setModal( 'prompts' ) }>
					{ __( 'Prompt library', 'botisst-ai-chat-assistant' ) }
				</Button>
				<Button size="sm" icon="trash" onClick={ () => ( chat.messages.length ? setConfirmReset( true ) : null ) } disabled={ ! chat.messages.length }>
					{ __( 'Reset conversation', 'botisst-ai-chat-assistant' ) }
				</Button>
				<PanelToggle panel="baca-pg-configuration" side="left" label={ leftOpen ? __( 'Hide configuration', 'botisst-ai-chat-assistant' ) : __( 'Show configuration', 'botisst-ai-chat-assistant' ) } open={ leftOpen } onClick={ () => setLeftOpen( ( open ) => ! open ) } />
				<PanelToggle panel="baca-pg-analytics" side="right" label={ rightOpen ? __( 'Hide analytics', 'botisst-ai-chat-assistant' ) : __( 'Show analytics', 'botisst-ai-chat-assistant' ) } open={ rightOpen } onClick={ () => setRightOpen( ( open ) => ! open ) } />
			</div>

			<div className={ cx( 'baca-pg', ! leftOpen && 'no-left', ! rightOpen && 'no-right' ) }>
				<aside id="baca-pg-configuration" className={ cx( 'baca-side baca-pg__left', ! leftOpen && 'is-hidden' ) } aria-label={ __( 'Configuration', 'botisst-ai-chat-assistant' ) }>
					<details className="baca-section" open>
						<summary>{ __( 'Model', 'botisst-ai-chat-assistant' ) }</summary>
						<ModelPicker boot={ boot } kind="text" provider={ cfg.provider } model={ cfg.model } onChange={ ( v ) => setCfg( ( c ) => ( { ...c, ...v } ) ) } />
						{ model && (
							<p className="baca-field__help">
								{ model.vision ? <span className="baca-badge">{ __( 'Vision', 'botisst-ai-chat-assistant' ) }</span> : null }{ ' ' }
								{ params.reasoning_effort ? <span className="baca-badge">{ __( 'Reasoning', 'botisst-ai-chat-assistant' ) }</span> : null }
							</p>
						) }
					</details>
					<details className="baca-section" open>
						<summary>{ __( 'Parameters', 'botisst-ai-chat-assistant' ) }</summary>
						{ params.temperature && <Range label={ __( 'Temperature', 'botisst-ai-chat-assistant' ) } min={ 0 } max={ 2 } step={ 0.05 } value={ cfg.temperature } onChange={ set( 'temperature' ) } /> }
						<Range label={ __( 'Max output tokens', 'botisst-ai-chat-assistant' ) } min={ 16 } max={ boot.limits.max_tokens } step={ 16 } value={ cfg.max_tokens } onChange={ set( 'max_tokens' ) } />
						{ params.top_p && <Range label={ __( 'Top P', 'botisst-ai-chat-assistant' ) } min={ 0 } max={ 1 } step={ 0.05 } value={ cfg.top_p === '' ? 1 : cfg.top_p } onChange={ set( 'top_p' ) } /> }
						{ params.frequency_penalty && <Range label={ __( 'Frequency penalty', 'botisst-ai-chat-assistant' ) } min={ -2 } max={ 2 } step={ 0.1 } value={ cfg.frequency_penalty === '' ? 0 : cfg.frequency_penalty } onChange={ set( 'frequency_penalty' ) } /> }
						{ params.presence_penalty && <Range label={ __( 'Presence penalty', 'botisst-ai-chat-assistant' ) } min={ -2 } max={ 2 } step={ 0.1 } value={ cfg.presence_penalty === '' ? 0 : cfg.presence_penalty } onChange={ set( 'presence_penalty' ) } /> }
						{ params.reasoning_effort && (
							<Select
								label={ __( 'Reasoning effort', 'botisst-ai-chat-assistant' ) }
								value={ cfg.reasoning_effort }
								onChange={ set( 'reasoning_effort' ) }
								options={ [
									{ value: '', label: __( 'Model default', 'botisst-ai-chat-assistant' ) },
									{ value: 'low', label: __( 'Low', 'botisst-ai-chat-assistant' ) },
									{ value: 'medium', label: __( 'Medium', 'botisst-ai-chat-assistant' ) },
									{ value: 'high', label: __( 'High', 'botisst-ai-chat-assistant' ) },
								] }
							/>
						) }
						<Toggle label={ __( 'Stream response', 'botisst-ai-chat-assistant' ) } checked={ cfg.stream && params.streaming !== false } disabled={ params.streaming === false } onChange={ set( 'stream' ) } help={ params.streaming === false ? __( 'Not supported by this model.', 'botisst-ai-chat-assistant' ) : undefined } />
					</details>
					<details className="baca-section" open>
						<summary>{ __( 'Knowledge base', 'botisst-ai-chat-assistant' ) }</summary>
						<Toggle label={ __( 'Use knowledge retrieval', 'botisst-ai-chat-assistant' ) } checked={ kb.enabled } onChange={ ( v ) => setKb( { ...kb, enabled: v } ) } />
						{ kb.enabled && (
							<>
								{ boot.knowledge.map( ( s ) => (
									<Toggle
										key={ s.id }
										label={ s.label }
										disabled={ ! s.available }
										help={ ! s.available ? ( s.id === 'rag' ? __( 'Nothing indexed yet.', 'botisst-ai-chat-assistant' ) : __( 'Nothing to use.', 'botisst-ai-chat-assistant' ) ) : s.count ? `${ s.count } ${ __( 'documents', 'botisst-ai-chat-assistant' ) }` : undefined }
										checked={ kb.sources.includes( s.id ) }
										onChange={ ( on ) => setKb( { ...kb, sources: on ? [ ...kb.sources, s.id ] : kb.sources.filter( ( x ) => x !== s.id ) } ) }
									/>
								) ) }
								{ kb.sources.includes( 'posts' ) && (
									<Field2 label={ __( 'Post types to search', 'botisst-ai-chat-assistant' ) }>
										{ ( boot.knowledge.find( ( s ) => s.id === 'posts' )?.post_types || [] ).map( ( t ) => (
											<label key={ t.id } style={ { display: 'block' } }>
												<input type="checkbox" checked={ kb.post_types.includes( t.id ) } onChange={ ( e ) => setKb( { ...kb, post_types: e.target.checked ? [ ...kb.post_types, t.id ] : kb.post_types.filter( ( x ) => x !== t.id ) } ) } /> { t.label }
											</label>
										) ) }
									</Field2>
								) }
								<Range label={ __( 'Max sources', 'botisst-ai-chat-assistant' ) } min={ 1 } max={ 20 } step={ 1 } value={ kb.limit } onChange={ ( v ) => setKb( { ...kb, limit: v } ) } />
								<Range label={ __( 'Similarity threshold', 'botisst-ai-chat-assistant' ) } min={ 0 } max={ 1 } step={ 0.05 } value={ kb.threshold } onChange={ ( v ) => setKb( { ...kb, threshold: v } ) } help={ __( 'Applies to indexed (vector) sources only.', 'botisst-ai-chat-assistant' ) } />
								<Button size="sm" icon="search" onClick={ () => setModal( 'retrieval' ) }>
									{ __( 'Test retrieval', 'botisst-ai-chat-assistant' ) }
								</Button>
								{ kbSource && ! kbSource.available && <p className="baca-field__help">{ __( 'Index your content under Knowledge Base to enable vector retrieval.', 'botisst-ai-chat-assistant' ) }</p> }
							</>
						) }
					</details>
					<details className="baca-section">
						<summary>{ __( 'Presets', 'botisst-ai-chat-assistant' ) }</summary>
						<div style={ { display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 8 } }>
							<Button size="sm" onClick={ () => setModal( 'preset' ) }>{ __( 'Save preset', 'botisst-ai-chat-assistant' ) }</Button>
							<Button size="sm" onClick={ loadChatbot }>{ __( 'Load chatbot config', 'botisst-ai-chat-assistant' ) }</Button>
							<Button size="sm" onClick={ reset }>{ __( 'Reset config', 'botisst-ai-chat-assistant' ) }</Button>
						</div>
						{ ! presets.length && <p className="baca-field__help">{ __( 'No saved presets yet.', 'botisst-ai-chat-assistant' ) }</p> }
						<ul className="baca-list">
							{ presets.map( ( p ) => (
								<li key={ p.id } style={ { display: 'flex', alignItems: 'center' } }>
									<button type="button" className="baca-list__item" onClick={ () => applyConfig( p.config ) }>
										<span className="baca-list__label">{ p.name }</span>
									</button>
									<IconButton icon="trash" label={ __( 'Delete preset', 'botisst-ai-chat-assistant' ) } onClick={ async () => { await request( `ai/presets/${ p.id }`, { method: 'DELETE' } ); loadPresets(); } } />
								</li>
							) ) }
						</ul>
					</details>
				</aside>

				<section className="baca-pg__center">
					<div className="baca-pg__system">
						<TextArea label={ __( 'System instructions', 'botisst-ai-chat-assistant' ) } rows={ 2 } value={ cfg.system } onChange={ set( 'system' ) } placeholder={ __( 'You are a helpful assistant…', 'botisst-ai-chat-assistant' ) } />
					</div>
					{ noModel && (
						<div style={ { padding: '1rem' } }>
							<Notice type="warning">
								{ __( 'Configure an AI provider to start testing.', 'botisst-ai-chat-assistant' ) } <a href={ window.baca_ai.providers_url }>{ __( 'Add an API key', 'botisst-ai-chat-assistant' ) }</a>
							</Notice>
						</div>
					) }
					<ChatThread
						chat={ chat }
						empty={
							<EmptyState icon="format-chat" title={ __( 'Start a test conversation', 'botisst-ai-chat-assistant' ) }>
								{ __( 'Set your model and instructions on the left, then send a message. Use “Compare with / without knowledge” to see how retrieval changes answers.', 'botisst-ai-chat-assistant' ) }
							</EmptyState>
						}
					/>
					<Composer
						onSend={ chat.send }
						busy={ chat.busy }
						onStop={ chat.stop }
						disabled={ noModel }
						maxMb={ boot.limits.max_upload }
						canAttach
						notify={ notify }
						toolbar={
							kb.enabled && (
								<Button size="sm" icon="columns" onClick={ () => setModal( 'compare' ) }>
									{ __( 'Compare with / without knowledge', 'botisst-ai-chat-assistant' ) }
								</Button>
							)
						}
					/>
				</section>

				<aside id="baca-pg-analytics" className={ cx( 'baca-side baca-pg__right', ! rightOpen && 'is-hidden' ) } aria-label={ __( 'Response analytics', 'botisst-ai-chat-assistant' ) }>
					<Analytics last={ last } cfg={ cfg } kb={ kb } />
				</aside>
			</div>

			{ modal === 'prompts' && (
				<PromptLibrary
					notify={ notify }
					onClose={ () => setModal( null ) }
					onUse={ ( p, as ) => {
						if ( as === 'system' ) {
							setCfg( ( c ) => ( { ...c, system: p.content } ) );
						}
						setModal( null );
					} }
				/>
			) }
			{ modal === 'preset' && <PresetName onSave={ savePreset } onClose={ () => setModal( null ) } /> }
			{ modal === 'retrieval' && <RetrievalTest kb={ kb } onClose={ () => setModal( null ) } /> }
			{ modal === 'compare' && <Compare getRequest={ getRequest } onClose={ () => setModal( null ) } /> }
			{ confirmReset && (
				<Confirm
					title={ __( 'Reset conversation?', 'botisst-ai-chat-assistant' ) }
					message={ __( 'This clears the current test conversation. Your configuration is kept.', 'botisst-ai-chat-assistant' ) }
					confirmLabel={ __( 'Reset', 'botisst-ai-chat-assistant' ) }
					onCancel={ () => setConfirmReset( false ) }
					onConfirm={ () => { chat.reset(); setLast( null ); setConfirmReset( false ); } }
				/>
			) }
			{ toasts }
		</div>
	);
}

function PresetName( { onSave, onClose } ) {
	const [ name, setName ] = useState( '' );
	return (
		<Modal title={ __( 'Save preset', 'botisst-ai-chat-assistant' ) } onClose={ onClose } footer={ <><Button onClick={ onClose }>{ __( 'Cancel', 'botisst-ai-chat-assistant' ) }</Button><Button variant="primary" disabled={ ! name.trim() } onClick={ () => onSave( name.trim() ) }>{ __( 'Save', 'botisst-ai-chat-assistant' ) }</Button></> }>
			<TextInput label={ __( 'Preset name', 'botisst-ai-chat-assistant' ) } value={ name } onChange={ setName } onKeyDown={ ( e ) => e.key === 'Enter' && name.trim() && onSave( name.trim() ) } />
		</Modal>
	);
}

function Field2( { label, children } ) {
	return (
		<div className="baca-field">
			<div className="baca-field__label">{ label }</div>
			{ children }
		</div>
	);
}

/* ------------------------------ Analytics ------------------------------ */

function Analytics( { last, cfg, kb } ) {
	const sources = last?.sources || [];
	return (
		<>
			<div className="baca-section">
				<h2 className="baca-panel-title">{ __( 'Response analytics', 'botisst-ai-chat-assistant' ) }</h2>
				{ ! last && <p className="baca-field__help">{ __( 'Send a message to see token usage, cost and timing.', 'botisst-ai-chat-assistant' ) }</p> }
				{ last && (
					<>
						<dl className="baca-stats">
							<div><dt>{ __( 'Status', 'botisst-ai-chat-assistant' ) }</dt><dd>{ last.status === 'error' ? <span className="baca-badge" style={ { background: '#fee2e2', color: '#991b1b' } }>{ __( 'Error', 'botisst-ai-chat-assistant' ) }</span> : <span className="baca-badge">{ __( 'Success', 'botisst-ai-chat-assistant' ) }</span> }</dd></div>
							<div><dt>{ __( 'Provider', 'botisst-ai-chat-assistant' ) }</dt><dd>{ last.provider || cfg.provider }</dd></div>
							<div><dt>{ __( 'Model', 'botisst-ai-chat-assistant' ) }</dt><dd>{ last.model || cfg.model }</dd></div>
						</dl>
						{ last.status === 'error' ? (
							<Notice type="error">{ last.error }</Notice>
						) : (
							<UsageSummary meta={ last } />
						) }
						{ last.finish && <p className="baca-field__help">{ __( 'Finish reason:', 'botisst-ai-chat-assistant' ) } { last.finish }</p> }
					</>
				) }
			</div>
			<div className="baca-section">
				<h2 className="baca-panel-title">{ __( 'Knowledge retrieval', 'botisst-ai-chat-assistant' ) }</h2>
				{ ! kb.enabled && <p className="baca-field__help">{ __( 'Retrieval is off.', 'botisst-ai-chat-assistant' ) }</p> }
				{ kb.enabled && last?.retrieval && (
					<dl className="baca-stats">
						<div><dt>{ __( 'Retrieval time', 'botisst-ai-chat-assistant' ) }</dt><dd>{ fmtMs( last.retrieval.time_ms ) }</dd></div>
						<div><dt>{ __( 'Sources found', 'botisst-ai-chat-assistant' ) }</dt><dd>{ last.retrieval.count }</dd></div>
					</dl>
				) }
				{ kb.enabled && last?.retrieval?.message && <Notice type="warning">{ last.retrieval.message }</Notice> }
				{ sources.map( ( s, i ) => (
					<div className="baca-source" key={ i }>
						<div className="baca-source__head">
							<span>{ s.url ? <a href={ s.url } target="_blank" rel="noopener noreferrer">{ s.title }</a> : s.title }</span>
							<span className="baca-badge baca-badge--muted">{ s.score === null || s.score === undefined ? __( 'n/a', 'botisst-ai-chat-assistant' ) : s.score.toFixed( 3 ) }</span>
						</div>
						<pre>{ s.content }</pre>
					</div>
				) ) }
			</div>
		</>
	);
}

/* --------------------------- Retrieval tester --------------------------- */

function RetrievalTest( { kb, onClose } ) {
	const [ q, setQ ] = useState( '' );
	const [ res, setRes ] = useState( null );
	const [ busy, setBusy ] = useState( false );
	const [ err, setErr ] = useState( '' );
	const run = async () => {
		setBusy( true );
		setErr( '' );
		try {
			setRes( await request( 'ai/retrieve', { method: 'POST', data: { query: q, knowledge: kb } } ) );
		} catch ( e ) {
			setErr( e.message );
		} finally {
			setBusy( false );
		}
	};
	return (
		<Modal title={ __( 'Test knowledge retrieval', 'botisst-ai-chat-assistant' ) } onClose={ onClose } wide>
			<div style={ { display: 'flex', gap: 8 } }>
				<input className="baca-input" value={ q } placeholder={ __( 'Enter a question a visitor might ask…', 'botisst-ai-chat-assistant' ) } aria-label={ __( 'Test query', 'botisst-ai-chat-assistant' ) } onChange={ ( e ) => setQ( e.target.value ) } onKeyDown={ ( e ) => e.key === 'Enter' && q.trim() && run() } />
				<Button variant="primary" busy={ busy } disabled={ ! q.trim() } onClick={ run }>{ __( 'Search', 'botisst-ai-chat-assistant' ) }</Button>
			</div>
			{ err && <Notice type="error">{ err }</Notice> }
			{ res && (
				<div style={ { marginTop: 12 } }>
					<p className="baca-field__help">{ res.chunks.length } { __( 'results in', 'botisst-ai-chat-assistant' ) } { fmtMs( res.time_ms ) }</p>
					{ res.message && <Notice type="warning">{ res.message }</Notice> }
					{ res.chunks.map( ( c, i ) => (
						<div className="baca-source" key={ i }>
							<div className="baca-source__head">
								<span>{ c.url ? <a href={ c.url } target="_blank" rel="noopener noreferrer">{ c.title }</a> : c.title } <span className="baca-badge baca-badge--muted">{ c.source }</span></span>
								<span className="baca-badge">{ c.score === null ? __( 'no score', 'botisst-ai-chat-assistant' ) : c.score.toFixed( 3 ) }</span>
							</div>
							<pre>{ c.content }</pre>
						</div>
					) ) }
				</div>
			) }
		</Modal>
	);
}

/* ------------------------------- Compare ------------------------------- */

function Compare( { getRequest, onClose } ) {
	const [ q, setQ ] = useState( '' );
	const [ out, setOut ] = useState( { on: null, off: null } );
	const [ busy, setBusy ] = useState( false );
	const run = async () => {
		setBusy( true );
		setOut( { on: null, off: null } );
		const base = getRequest();
		const msgs = [ { role: 'user', content: q } ];
		const call = ( knowledge ) =>
			request( 'ai/chat', { method: 'POST', data: { ...base, stream: false, messages: msgs, knowledge } } ).catch( ( e ) => ( { error: e.message } ) );
		const [ on, off ] = await Promise.all( [ call( base.knowledge || { enabled: true, sources: [ 'rag' ], limit: 5 } ), call( undefined ) ] );
		setOut( { on, off } );
		setBusy( false );
	};
	const col = ( title, r ) => (
		<div>
			<h4 style={ { margin: '0 0 6px' } }>{ title }</h4>
			{ ! r && busy && <Skeleton lines={ 5 } /> }
			{ r?.error && <Notice type="error">{ r.error }</Notice> }
			{ r?.text && <Markdown>{ r.text }</Markdown> }
			{ r?.text && <p className="baca-msg__meta">{ r.usage?.total_tokens ?? '—' } { __( 'tokens', 'botisst-ai-chat-assistant' ) } · { fmtMs( r.duration_ms ) } { r.retrieval ? ` · ${ r.retrieval.count } ${ __( 'sources', 'botisst-ai-chat-assistant' ) }` : '' }</p> }
			{ r?.retrieval?.message && <Notice type="warning">{ r.retrieval.message }</Notice> }
		</div>
	);
	return (
		<Modal title={ __( 'Compare with and without knowledge', 'botisst-ai-chat-assistant' ) } onClose={ onClose } wide>
			<div style={ { display: 'flex', gap: 8 } }>
				<input className="baca-input" value={ q } aria-label={ __( 'Question', 'botisst-ai-chat-assistant' ) } placeholder={ __( 'Ask a question…', 'botisst-ai-chat-assistant' ) } onChange={ ( e ) => setQ( e.target.value ) } onKeyDown={ ( e ) => e.key === 'Enter' && q.trim() && run() } />
				<Button variant="primary" busy={ busy } disabled={ ! q.trim() } onClick={ run }>{ __( 'Compare', 'botisst-ai-chat-assistant' ) }</Button>
			</div>
			{ ( busy || out.on || out.off ) && (
				<div className="baca-compare" style={ { padding: '1rem 0 0' } }>
					{ col( __( 'With knowledge', 'botisst-ai-chat-assistant' ), out.on ) }
					{ col( __( 'Without knowledge', 'botisst-ai-chat-assistant' ), out.off ) }
				</div>
			) }
		</Modal>
	);
}

/* ---------------------------- Prompt library ---------------------------- */

const CATEGORIES = [
	[ 'customer-support', 'Customer support' ],
	[ 'content-writing', 'Content writing' ],
	[ 'seo', 'SEO' ],
	[ 'translation', 'Translation' ],
	[ 'summarization', 'Summarization' ],
	[ 'product-descriptions', 'Product descriptions' ],
	[ 'code-assistance', 'Code assistance' ],
	[ 'business-communication', 'Business communication' ],
	[ 'faq-generation', 'FAQ generation' ],
	[ 'marketing-content', 'Marketing content' ],
	[ 'general', 'General' ],
];

export function PromptLibrary( { onClose, onUse, notify } ) {
	const [ items, setItems ] = useState( null );
	const [ search, setSearch ] = useState( '' );
	const [ cat, setCat ] = useState( '' );
	const [ edit, setEdit ] = useState( null );
	const [ del, setDel ] = useState( null );
	const fileRef = useRef();

	const load = useCallback( () => request( 'ai/prompts', { query: { search, category: cat } } ).then( setItems ).catch( ( e ) => notify( e.message, 'error' ) ), [ search, cat, notify ] );
	useEffect( () => {
		const t = setTimeout( load, 200 );
		return () => clearTimeout( t );
	}, [ load ] );

	const save = async () => {
		try {
			if ( edit.id && ! edit.builtin ) {
				await request( `ai/prompts/${ edit.id }`, { method: 'PUT', data: edit } );
			} else {
				await request( 'ai/prompts', { method: 'POST', data: { ...edit, id: undefined } } );
			}
			setEdit( null );
			load();
			notify( __( 'Prompt saved.', 'botisst-ai-chat-assistant' ) );
		} catch ( e ) {
			notify( e.message, 'error' );
		}
	};
	const exportAll = () => downloadText( 'botisst-prompts.json', JSON.stringify( ( items || [] ).filter( ( p ) => ! p.builtin ).map( ( { title, category, content } ) => ( { title, category, content } ) ), null, 2 ), 'application/json' );
	const importFile = async ( f ) => {
		try {
			const parsed = JSON.parse( await f.text() );
			const r = await request( 'ai/prompts/import', { method: 'POST', data: { prompts: Array.isArray( parsed ) ? parsed : parsed.prompts } } );
			notify( `${ r.imported } ${ __( 'prompts imported.', 'botisst-ai-chat-assistant' ) }` );
			load();
		} catch ( e ) {
			notify( __( 'That file is not a valid prompt export.', 'botisst-ai-chat-assistant' ), 'error' );
		}
	};

	if ( edit ) {
		return (
			<Modal title={ edit.id && ! edit.builtin ? __( 'Edit prompt', 'botisst-ai-chat-assistant' ) : __( 'New prompt', 'botisst-ai-chat-assistant' ) } onClose={ () => setEdit( null ) } footer={ <><Button onClick={ () => setEdit( null ) }>{ __( 'Cancel', 'botisst-ai-chat-assistant' ) }</Button><Button variant="primary" disabled={ ! edit.title?.trim() || ! edit.content?.trim() } onClick={ save }>{ __( 'Save', 'botisst-ai-chat-assistant' ) }</Button></> }>
				<TextInput label={ __( 'Title', 'botisst-ai-chat-assistant' ) } value={ edit.title } onChange={ ( v ) => setEdit( { ...edit, title: v } ) } />
				<Select label={ __( 'Category', 'botisst-ai-chat-assistant' ) } value={ edit.category } onChange={ ( v ) => setEdit( { ...edit, category: v } ) } options={ CATEGORIES.map( ( [ v, l ] ) => ( { value: v, label: l } ) ) } />
				<TextArea label={ __( 'Prompt', 'botisst-ai-chat-assistant' ) } rows={ 8 } value={ edit.content } onChange={ ( v ) => setEdit( { ...edit, content: v } ) } />
			</Modal>
		);
	}

	return (
		<Modal title={ __( 'Prompt library', 'botisst-ai-chat-assistant' ) } onClose={ onClose } wide>
			<div className="baca-filters">
				<input className="baca-input" style={ { flex: 1 } } type="search" value={ search } placeholder={ __( 'Search prompts…', 'botisst-ai-chat-assistant' ) } aria-label={ __( 'Search prompts', 'botisst-ai-chat-assistant' ) } onChange={ ( e ) => setSearch( e.target.value ) } />
				<select className="baca-input" value={ cat } aria-label={ __( 'Category', 'botisst-ai-chat-assistant' ) } onChange={ ( e ) => setCat( e.target.value ) }>
					<option value="">{ __( 'All categories', 'botisst-ai-chat-assistant' ) }</option>
					{ CATEGORIES.map( ( [ v, l ] ) => <option key={ v } value={ v }>{ l }</option> ) }
				</select>
				<Button size="sm" icon="plus" onClick={ () => setEdit( { title: '', category: 'general', content: '' } ) }>{ __( 'New', 'botisst-ai-chat-assistant' ) }</Button>
				<Button size="sm" icon="upload" onClick={ () => fileRef.current?.click() }>{ __( 'Import', 'botisst-ai-chat-assistant' ) }</Button>
				<Button size="sm" icon="download" onClick={ exportAll }>{ __( 'Export', 'botisst-ai-chat-assistant' ) }</Button>
				<input ref={ fileRef } type="file" accept="application/json,.json" hidden onChange={ ( e ) => { if ( e.target.files[ 0 ] ) { importFile( e.target.files[ 0 ] ); } e.target.value = ''; } } />
			</div>
			{ ! items && <Skeleton lines={ 5 } /> }
			{ items && ! items.length && <EmptyState icon="book" title={ __( 'No prompts found', 'botisst-ai-chat-assistant' ) }>{ __( 'Try a different search or create a new prompt.', 'botisst-ai-chat-assistant' ) }</EmptyState> }
			{ items?.map( ( p ) => (
				<div className="baca-source" key={ p.id }>
					<div className="baca-source__head">
						<span>{ p.title } <span className="baca-badge baca-badge--muted">{ ( CATEGORIES.find( ( c ) => c[ 0 ] === p.category ) || [ 0, p.category ] )[ 1 ] }</span>{ p.builtin && <> <span className="baca-badge">{ __( 'Built-in', 'botisst-ai-chat-assistant' ) }</span></> }</span>
						<span style={ { display: 'flex', gap: 4 } }>
							<Button size="sm" variant="primary" onClick={ () => onUse( p, 'system' ) }>{ __( 'Use as system prompt', 'botisst-ai-chat-assistant' ) }</Button>
							<IconButton icon="admin-page" label={ __( 'Duplicate', 'botisst-ai-chat-assistant' ) } onClick={ () => setEdit( { ...p, id: undefined, builtin: false, title: `${ p.title } (${ __( 'copy', 'botisst-ai-chat-assistant' ) })` } ) } />
							{ ! p.builtin && <IconButton icon="edit" label={ __( 'Edit', 'botisst-ai-chat-assistant' ) } onClick={ () => setEdit( p ) } /> }
							{ ! p.builtin && <IconButton icon="trash" label={ __( 'Delete', 'botisst-ai-chat-assistant' ) } onClick={ () => setDel( p ) } /> }
						</span>
					</div>
					<pre>{ p.content }</pre>
				</div>
			) ) }
			{ del && <Confirm title={ __( 'Delete prompt?', 'botisst-ai-chat-assistant' ) } message={ del.title } confirmLabel={ __( 'Delete', 'botisst-ai-chat-assistant' ) } onCancel={ () => setDel( null ) } onConfirm={ async () => { await request( `ai/prompts/${ del.id }`, { method: 'DELETE' } ); setDel( null ); load(); } } /> }
		</Modal>
	);
}
