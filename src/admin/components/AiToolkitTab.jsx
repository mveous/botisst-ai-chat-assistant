import { useState, useEffect, useMemo } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import apiFetch from '@wordpress/api-fetch';

const CAP_OPTIONS = () => [
	[ 'manage_options', __( 'Administrators only', 'botisst-ai-chat-assistant' ) ],
	[ 'edit_others_posts', __( 'Editors and above', 'botisst-ai-chat-assistant' ) ],
	[ 'edit_posts', __( 'Authors, Editors, Administrators (edit posts)', 'botisst-ai-chat-assistant' ) ],
	[ 'upload_files', __( 'Anyone who can upload files', 'botisst-ai-chat-assistant' ) ],
];

const TOOL_LABELS = () => ( {
	playground: __( 'Playground', 'botisst-ai-chat-assistant' ),
	images: __( 'Image Generator', 'botisst-ai-chat-assistant' ),
	workspace: __( 'Workspace', 'botisst-ai-chat-assistant' ),
	copilot: __( 'Gutenberg Copilot', 'botisst-ai-chat-assistant' ),
} );

const TONES = [ 'professional', 'friendly', 'formal', 'casual', 'conversational', 'persuasive', 'educational', 'technical', 'creative', 'concise' ];

function Card( { icon, title, desc, children } ) {
	return (
		<article className="baca-instructions-card">
			<header className="baca-instructions-card__header">
				<span className="baca-instructions-card__icon" aria-hidden="true"><span className={ `dashicons ${ icon }` } /></span>
				<div className="baca-tk-card__heading">
					<h3 className="baca-instructions-card__title">{ title }</h3>
					{ desc && <p className="baca-tk-card__desc">{ desc }</p> }
				</div>
			</header>
			<div className="baca-instructions-card__body baca-tk-card__body">{ children }</div>
		</article>
	);
}

function ToggleRow( { id, label, desc, checked, onChange, warning } ) {
	return (
		<div className={ `baca-tk-toggle${ warning ? ' is-warning' : '' }` }>
			<div className="baca-tk-toggle__text">
				<label className="baca-tk-toggle__label" htmlFor={ id }>{ label }</label>
				{ desc && <p className="baca-bot-hint" id={ `${ id }-desc` }>{ desc }</p> }
			</div>
			<label className="baca-toggle" htmlFor={ id }>
				<input id={ id } type="checkbox" checked={ checked } aria-describedby={ desc ? `${ id }-desc` : undefined } onChange={ ( e ) => onChange( e.target.checked ) } />
				<span className="baca-toggle-slider" aria-hidden="true" />
			</label>
		</div>
	);
}

export default function AiToolkitTab( { showNotice } ) {
	const [ s, setS ] = useState( null );
	const [ boot, setBoot ] = useState( null );
	const [ saving, setSaving ] = useState( false );
	const [ dirty, setDirty ] = useState( false );

	useEffect( () => {
		apiFetch( { path: '/baca/v1/ai/settings' } ).then( setS ).catch( ( e ) => showNotice( e.message, 'error' ) );
		apiFetch( { path: '/baca/v1/ai/bootstrap' } ).then( setBoot ).catch( () => {} );
	}, [ showNotice ] );

	const set = ( k, v ) => {
		setS( ( p ) => ( { ...p, [ k ]: v } ) );
		setDirty( true );
	};
	const setIn = ( group, k, v ) => {
		setS( ( p ) => ( { ...p, [ group ]: { ...p[ group ], [ k ]: v } } ) );
		setDirty( true );
	};

	const providerModels = ( kind ) => ( boot && s ? ( boot.models[ s.default_provider ] || [] ).filter( ( m ) => ( kind === 'image' ? m.image : m.text ) ) : [] );
	const configured = useMemo( () => ( boot ? boot.providers.filter( ( p ) => p.configured ) : [] ), [ boot ] );

	if ( ! s ) {
		return <div className="baca-instructions-settings"><span className="baca-spinner baca-spinner--muted" /></div>;
	}

	const save = async ( e ) => {
		e.preventDefault();
		setSaving( true );
		try {
			const r = await apiFetch( { path: '/baca/v1/ai/settings', method: 'POST', data: s } );
			setS( r.settings );
			setDirty( false );
			showNotice( __( 'AI Toolkit settings saved. Reload the page to update the admin menu.', 'botisst-ai-chat-assistant' ) );
		} catch ( err ) {
			showNotice( err.message || __( 'Failed to save settings', 'botisst-ai-chat-assistant' ), 'error' );
		} finally {
			setSaving( false );
		}
	};

	const num = ( k, label, hint, min, max, step = 1 ) => (
		<div className="baca-instructions-param">
			<label className="baca-instructions-label" htmlFor={ `ai-${ k }` }>{ label }</label>
			<input id={ `ai-${ k }` } type="number" className="baca-bot-input" min={ min } max={ max } step={ step } value={ s[ k ] } aria-describedby={ hint ? `ai-${ k }-hint` : undefined } onChange={ ( e ) => set( k, e.target.value === '' ? '' : Number( e.target.value ) ) } />
			{ hint && <p className="baca-bot-hint" id={ `ai-${ k }-hint` }>{ hint }</p> }
		</div>
	);

	const select = ( label, value, onChange, options, id ) => (
		<div className="baca-instructions-param">
			<label className="baca-instructions-label" htmlFor={ id }>{ label }</label>
			<select id={ id } className="baca-bot-input" value={ value } onChange={ ( e ) => onChange( e.target.value ) }>
				{ options.map( ( [ v, l ] ) => <option key={ v } value={ v }>{ l }</option> ) }
			</select>
		</div>
	);

	const automatic = [ '', __( 'Automatic', 'botisst-ai-chat-assistant' ) ];
	const tools = TOOL_LABELS();

	return (
		<div className="baca-instructions-settings">
			<form onSubmit={ save }>
				<Card
					icon="dashicons-admin-generic"
					title={ __( 'Defaults', 'botisst-ai-chat-assistant' ) }
					desc={ <>{ __( 'What every tool starts with. API keys are shared with the chatbot and managed under', 'botisst-ai-chat-assistant' ) } <a href="#api-keys">{ __( 'API Keys', 'botisst-ai-chat-assistant' ) }</a>.</> }
				>
					<section className="baca-tk-section">
						<h4 className="baca-tk-section__title">{ __( 'Models', 'botisst-ai-chat-assistant' ) }</h4>
						<div className="baca-tk-grid baca-tk-grid--3">
							{ select( __( 'Provider', 'botisst-ai-chat-assistant' ), s.default_provider, ( v ) => set( 'default_provider', v ), [ automatic, ...configured.map( ( p ) => [ p.id, p.label ] ) ], 'ai-provider' ) }
							{ select( __( 'Text model', 'botisst-ai-chat-assistant' ), s.default_text_model, ( v ) => set( 'default_text_model', v ), [ automatic, ...providerModels( 'text' ).map( ( m ) => [ m.id, m.name || m.id ] ) ], 'ai-text-model' ) }
							{ select( __( 'Image model', 'botisst-ai-chat-assistant' ), s.default_image_model, ( v ) => set( 'default_image_model', v ), [ automatic, ...providerModels( 'image' ).map( ( m ) => [ m.id, m.name || m.id ] ) ], 'ai-image-model' ) }
						</div>
					</section>

					<section className="baca-tk-section">
						<h4 className="baca-tk-section__title">{ __( 'Generation', 'botisst-ai-chat-assistant' ) }</h4>
						<div className="baca-tk-grid baca-tk-grid--3">
							<div className="baca-instructions-param">
								<div className="baca-instructions-param__head">
									<label htmlFor="ai-temperature">{ __( 'Temperature', 'botisst-ai-chat-assistant' ) }</label>
									<span className="baca-instructions-value-badge">{ Number( s.temperature || 0 ).toFixed( 1 ) }</span>
								</div>
								<input id="ai-temperature" type="range" className="baca-instructions-range" min={ 0 } max={ 2 } step={ 0.1 } value={ s.temperature } onChange={ ( e ) => set( 'temperature', Number( e.target.value ) ) } />
								<div className="baca-instructions-range-labels" aria-hidden="true"><span>{ __( 'Precise', 'botisst-ai-chat-assistant' ) }</span><span>{ __( 'Creative', 'botisst-ai-chat-assistant' ) }</span></div>
							</div>
							{ num( 'max_tokens', __( 'Default output tokens', 'botisst-ai-chat-assistant' ), __( 'Reply length a tool asks for by default.', 'botisst-ai-chat-assistant' ), 16, 200000 ) }
							{ num( 'max_tokens_limit', __( 'Output token limit', 'botisst-ai-chat-assistant' ), __( 'The most any user can request.', 'botisst-ai-chat-assistant' ), 16, 200000 ) }
						</div>
						<div className="baca-instructions-param">
							<label className="baca-instructions-label" htmlFor="ai-system">{ __( 'System instructions', 'botisst-ai-chat-assistant' ) }</label>
							<textarea id="ai-system" className="baca-instructions-textarea baca-tk-textarea" rows={ 3 } value={ s.default_system_prompt } aria-describedby="ai-system-hint" placeholder={ __( 'You are a helpful assistant…', 'botisst-ai-chat-assistant' ) } onChange={ ( e ) => set( 'default_system_prompt', e.target.value ) } />
							<p className="baca-bot-hint" id="ai-system-hint">{ __( 'Starting instructions for new Playground and Workspace chats.', 'botisst-ai-chat-assistant' ) }</p>
						</div>
					</section>
				</Card>

				<Card icon="dashicons-dashboard" title={ __( 'Limits', 'botisst-ai-chat-assistant' ) } desc={ __( 'Keep requests fast and costs predictable.', 'botisst-ai-chat-assistant' ) }>
					<div className="baca-tk-grid baca-tk-grid--4">
						{ num( 'timeout', __( 'Request timeout (s)', 'botisst-ai-chat-assistant' ), '', 10, 600 ) }
						{ num( 'max_images', __( 'Images per request', 'botisst-ai-chat-assistant' ), '', 1, 10 ) }
						{ num( 'max_upload_mb', __( 'Max attachment (MB)', 'botisst-ai-chat-assistant' ), '', 1, 64 ) }
						{ num( 'rate_limit_per_minute', __( 'Requests per user / min', 'botisst-ai-chat-assistant' ), __( '0 turns the limit off.', 'botisst-ai-chat-assistant' ), 0, 1000 ) }
					</div>
				</Card>

				<Card icon="dashicons-shield" title={ __( 'Permissions', 'botisst-ai-chat-assistant' ) } desc={ __( 'Users only see their own conversations and image history, and the AI never receives content they are not allowed to read.', 'botisst-ai-chat-assistant' ) }>
					<div className="baca-tk-grid baca-tk-grid--2">
						{ [ 'playground', 'images', 'workspace', 'copilot' ].map( ( m ) => (
							<div key={ m }>{ select( tools[ m ], s.capabilities[ m ], ( v ) => setIn( 'capabilities', m, v ), CAP_OPTIONS(), `ai-cap-${ m }` ) }</div>
						) ) }
					</div>
				</Card>

				<Card icon="dashicons-edit-page" title={ __( 'Gutenberg Copilot', 'botisst-ai-chat-assistant' ) } desc={ __( 'Defaults for the AI sidebar in the block editor.', 'botisst-ai-chat-assistant' ) }>
					<div className="baca-tk-grid baca-tk-grid--2">
						{ select( __( 'Tone', 'botisst-ai-chat-assistant' ), s.copilot.default_tone, ( v ) => setIn( 'copilot', 'default_tone', v ), [ [ '', __( 'None', 'botisst-ai-chat-assistant' ) ], ...TONES.map( ( t ) => [ t, t.charAt( 0 ).toUpperCase() + t.slice( 1 ) ] ) ], 'ai-cp-tone' ) }
						<div className="baca-instructions-param">
							<label className="baca-instructions-label" htmlFor="ai-cp-lang">{ __( 'Output language', 'botisst-ai-chat-assistant' ) }</label>
							<input id="ai-cp-lang" className="baca-bot-input" placeholder={ __( 'Match the content', 'botisst-ai-chat-assistant' ) } value={ s.copilot.default_language } onChange={ ( e ) => setIn( 'copilot', 'default_language', e.target.value ) } />
						</div>
					</div>
					<div className="baca-tk-toggles">
						<ToggleRow
							id="ai-cp-seo"
							label={ __( 'Detect SEO plugins', 'botisst-ai-chat-assistant' ) }
							desc={ __( 'Shows guidance for Yoast, Rank Math, SEOPress and AIOSEO. Copilot never overwrites their fields.', 'botisst-ai-chat-assistant' ) }
							checked={ !! s.copilot.seo_plugin_detection }
							onChange={ ( v ) => setIn( 'copilot', 'seo_plugin_detection', v ) }
						/>
					</div>
				</Card>

				<Card icon="dashicons-database" title={ __( 'Data & logging', 'botisst-ai-chat-assistant' ) }>
					<div className="baca-tk-grid baca-tk-grid--2">
						{ num( 'retention_days', __( 'Keep conversations for (days)', 'botisst-ai-chat-assistant' ), __( '0 keeps them until you delete them. Pinned and favorite conversations, and Media Library images, are never deleted automatically.', 'botisst-ai-chat-assistant' ), 0, 3650 ) }
					</div>
					<div className="baca-tk-toggles">
						<ToggleRow
							id="ai-debug"
							label={ __( 'Debug logging', 'botisst-ai-chat-assistant' ) }
							desc={ __( 'Logs errors only. API keys and prompts are redacted.', 'botisst-ai-chat-assistant' ) }
							checked={ !! s.debug_logging }
							onChange={ ( v ) => set( 'debug_logging', v ) }
						/>
						<ToggleRow
							id="ai-delete-uninstall"
							label={ __( 'Delete toolkit data on uninstall', 'botisst-ai-chat-assistant' ) }
							desc={ __( 'Removes conversations, prompts and image history when the plugin is deleted. This cannot be undone.', 'botisst-ai-chat-assistant' ) }
							checked={ !! s.delete_on_uninstall }
							onChange={ ( v ) => set( 'delete_on_uninstall', v ) }
							warning
						/>
					</div>
				</Card>

				<footer className={ `baca-tk-savebar${ dirty ? ' is-dirty' : '' }` }>
					<span className="baca-tk-savebar__status" role="status">
						{ dirty ? __( 'You have unsaved changes.', 'botisst-ai-chat-assistant' ) : __( 'No unsaved changes.', 'botisst-ai-chat-assistant' ) }
					</span>
					<button type="submit" className="baca-btn baca-btn-primary" disabled={ saving || ! dirty }>
						{ saving ? <><span className="baca-spinner" aria-hidden="true" /> { __( 'Saving…', 'botisst-ai-chat-assistant' ) }</> : __( 'Save settings', 'botisst-ai-chat-assistant' ) }
					</button>
				</footer>
			</form>
		</div>
	);
}
