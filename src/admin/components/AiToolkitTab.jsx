import { useState, useEffect, useMemo } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import apiFetch from '@wordpress/api-fetch';

const MODULES = () => [
	[ 'chatbot', __( 'AI Chatbot', 'botisst-ai-chat-assistant' ), __( 'The floating / shortcode chatbot on your public site.', 'botisst-ai-chat-assistant' ) ],
	[ 'playground', __( 'AI Playground', 'botisst-ai-chat-assistant' ), __( 'Test models, prompts, parameters and your knowledge base.', 'botisst-ai-chat-assistant' ) ],
	[ 'images', __( 'AI Image Generator', 'botisst-ai-chat-assistant' ), __( 'Generate, edit and save images to the Media Library.', 'botisst-ai-chat-assistant' ) ],
	[ 'workspace', __( 'AI Workspace', 'botisst-ai-chat-assistant' ), __( 'A ChatGPT-style workspace inside WordPress admin.', 'botisst-ai-chat-assistant' ) ],
	[ 'copilot', __( 'Gutenberg AI Copilot', 'botisst-ai-chat-assistant' ), __( 'AI writing, SEO and image tools in the block editor.', 'botisst-ai-chat-assistant' ) ],
];

const CAP_OPTIONS = () => [
	[ 'manage_options', __( 'Administrators only', 'botisst-ai-chat-assistant' ) ],
	[ 'edit_others_posts', __( 'Editors and above', 'botisst-ai-chat-assistant' ) ],
	[ 'edit_posts', __( 'Authors, Editors, Administrators (edit posts)', 'botisst-ai-chat-assistant' ) ],
	[ 'upload_files', __( 'Anyone who can upload files', 'botisst-ai-chat-assistant' ) ],
];

export default function AiToolkitTab( { showNotice } ) {
	const [ s, setS ] = useState( null );
	const [ boot, setBoot ] = useState( null );
	const [ usage, setUsage ] = useState( null );
	const [ saving, setSaving ] = useState( false );
	const [ dirty, setDirty ] = useState( false );

	useEffect( () => {
		apiFetch( { path: '/baca/v1/ai/settings' } ).then( setS ).catch( ( e ) => showNotice( e.message, 'error' ) );
		apiFetch( { path: '/baca/v1/ai/bootstrap' } ).then( setBoot ).catch( () => {} );
		apiFetch( { path: '/baca/v1/ai/usage' } ).then( setUsage ).catch( () => {} );
	}, [ showNotice ] );

	const set = ( k, v ) => {
		setS( ( p ) => ( { ...p, [ k ]: v } ) );
		setDirty( true );
	};
	const setIn = ( group, k, v ) => {
		setS( ( p ) => ( { ...p, [ group ]: { ...p[ group ], [ k ]: v } } ) );
		setDirty( true );
	};

	const providerModels = ( kind ) => ( boot && s ? ( boot.models[ s.default_provider ] || [] ).filter( ( m ) => ( kind === 'image' ? m.image : kind === 'vision' ? m.vision : m.text ) ) : [] );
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
			<input id={ `ai-${ k }` } type="number" className="baca-bot-input" min={ min } max={ max } step={ step } value={ s[ k ] } onChange={ ( e ) => set( k, e.target.value === '' ? '' : Number( e.target.value ) ) } />
			{ hint && <p className="baca-bot-hint">{ hint }</p> }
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

	return (
		<div className="baca-instructions-settings">
			<form onSubmit={ save }>
				<article className="baca-instructions-card">
					<header className="baca-instructions-card__header">
						<span className="baca-instructions-card__icon" aria-hidden="true"><span className="dashicons dashicons-admin-plugins" /></span>
						<h3 className="baca-instructions-card__title">{ __( 'Modules', 'botisst-ai-chat-assistant' ) }</h3>
					</header>
					<div className="baca-instructions-card__body">
						<p className="baca-bot-hint">{ __( 'Disabled modules load no scripts, styles or menu items. All modules are free; you only pay your AI provider for usage.', 'botisst-ai-chat-assistant' ) }</p>
						{ MODULES().map( ( [ id, label, desc ] ) => (
							<div key={ id } style={ { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, padding: '10px 0', borderBottom: '1px solid #f1f5f9' } }>
								<div>
									<strong>{ label }</strong>
									<p className="baca-bot-hint" style={ { margin: 0 } }>{ desc }</p>
								</div>
								<label className="baca-toggle">
									<input type="checkbox" aria-label={ label } checked={ !! s.modules[ id ] } onChange={ ( e ) => setIn( 'modules', id, e.target.checked ) } />
									<span className="baca-toggle-slider" />
								</label>
							</div>
						) ) }
					</div>
				</article>

				<article className="baca-instructions-card">
					<header className="baca-instructions-card__header">
						<span className="baca-instructions-card__icon" aria-hidden="true"><span className="dashicons dashicons-admin-generic" /></span>
						<h3 className="baca-instructions-card__title">{ __( 'Defaults', 'botisst-ai-chat-assistant' ) }</h3>
					</header>
					<div className="baca-instructions-card__body">
						<p className="baca-bot-hint">{ __( 'Provider API keys are shared with the chatbot — manage them under AI Providers (API Keys).', 'botisst-ai-chat-assistant' ) }</p>
						<div className="baca-instructions-params-grid">
							{ select( __( 'Default provider', 'botisst-ai-chat-assistant' ), s.default_provider, ( v ) => set( 'default_provider', v ), [ [ '', __( 'Automatic', 'botisst-ai-chat-assistant' ) ], ...configured.map( ( p ) => [ p.id, p.label ] ) ], 'ai-provider' ) }
							{ select( __( 'Default text model', 'botisst-ai-chat-assistant' ), s.default_text_model, ( v ) => set( 'default_text_model', v ), [ [ '', __( 'Automatic', 'botisst-ai-chat-assistant' ) ], ...providerModels( 'text' ).map( ( m ) => [ m.id, m.name || m.id ] ) ], 'ai-text-model' ) }
							{ select( __( 'Default image model', 'botisst-ai-chat-assistant' ), s.default_image_model, ( v ) => set( 'default_image_model', v ), [ [ '', __( 'Automatic', 'botisst-ai-chat-assistant' ) ], ...providerModels( 'image' ).map( ( m ) => [ m.id, m.name || m.id ] ) ], 'ai-image-model' ) }
							{ select( __( 'Default vision model', 'botisst-ai-chat-assistant' ), s.default_vision_model, ( v ) => set( 'default_vision_model', v ), [ [ '', __( 'Automatic', 'botisst-ai-chat-assistant' ) ], ...providerModels( 'vision' ).map( ( m ) => [ m.id, m.name || m.id ] ) ], 'ai-vision-model' ) }
						</div>
						<label className="baca-instructions-label" htmlFor="ai-system">{ __( 'Default system instructions', 'botisst-ai-chat-assistant' ) }</label>
						<textarea id="ai-system" className="baca-instructions-textarea" rows={ 3 } value={ s.default_system_prompt } onChange={ ( e ) => set( 'default_system_prompt', e.target.value ) } />
						<div className="baca-instructions-params-grid">
							{ num( 'temperature', __( 'Default temperature', 'botisst-ai-chat-assistant' ), '', 0, 2, 0.1 ) }
							{ num( 'max_tokens', __( 'Default max output tokens', 'botisst-ai-chat-assistant' ), '', 16, 200000 ) }
							{ num( 'max_tokens_limit', __( 'Maximum token limit', 'botisst-ai-chat-assistant' ), __( 'Upper bound users can request.', 'botisst-ai-chat-assistant' ), 16, 200000 ) }
							<div className="baca-instructions-param">
								<label className="baca-instructions-label" htmlFor="ai-lang">{ __( 'Default language', 'botisst-ai-chat-assistant' ) }</label>
								<input id="ai-lang" className="baca-bot-input" value={ s.language } onChange={ ( e ) => set( 'language', e.target.value ) } />
							</div>
						</div>
					</div>
				</article>

				<article className="baca-instructions-card">
					<header className="baca-instructions-card__header">
						<span className="baca-instructions-card__icon" aria-hidden="true"><span className="dashicons dashicons-shield" /></span>
						<h3 className="baca-instructions-card__title">{ __( 'Limits & permissions', 'botisst-ai-chat-assistant' ) }</h3>
					</header>
					<div className="baca-instructions-card__body">
						<div className="baca-instructions-params-grid">
							{ num( 'timeout', __( 'API request timeout (seconds)', 'botisst-ai-chat-assistant' ), '', 10, 600 ) }
							{ num( 'max_images', __( 'Max images per request', 'botisst-ai-chat-assistant' ), '', 1, 10 ) }
							{ num( 'max_upload_mb', __( 'Max attachment size (MB)', 'botisst-ai-chat-assistant' ), '', 1, 64 ) }
							{ num( 'rate_limit_per_minute', __( 'Requests per user per minute', 'botisst-ai-chat-assistant' ), __( '0 disables the limit.', 'botisst-ai-chat-assistant' ), 0, 1000 ) }
							{ [ [ 'playground', __( 'Who can use the Playground', 'botisst-ai-chat-assistant' ) ], [ 'images', __( 'Who can use the Image Generator', 'botisst-ai-chat-assistant' ) ], [ 'workspace', __( 'Who can use the Workspace', 'botisst-ai-chat-assistant' ) ], [ 'copilot', __( 'Who can use the Copilot', 'botisst-ai-chat-assistant' ) ] ].map( ( [ m, label ] ) =>
								select( label, s.capabilities[ m ], ( v ) => setIn( 'capabilities', m, v ), CAP_OPTIONS(), `ai-cap-${ m }` )
							) }
						</div>
						<p className="baca-bot-hint">{ __( 'Users can only see their own conversations and image history, and the AI never receives content they are not allowed to read.', 'botisst-ai-chat-assistant' ) }</p>
					</div>
				</article>

				<article className="baca-instructions-card">
					<header className="baca-instructions-card__header">
						<span className="baca-instructions-card__icon" aria-hidden="true"><span className="dashicons dashicons-edit-page" /></span>
						<h3 className="baca-instructions-card__title">{ __( 'Gutenberg Copilot', 'botisst-ai-chat-assistant' ) }</h3>
					</header>
					<div className="baca-instructions-card__body">
						<div className="baca-instructions-params-grid">
							{ select( __( 'Default tone', 'botisst-ai-chat-assistant' ), s.copilot.default_tone, ( v ) => setIn( 'copilot', 'default_tone', v ), [ [ '', __( 'None', 'botisst-ai-chat-assistant' ) ], ...[ 'professional', 'friendly', 'formal', 'casual', 'conversational', 'persuasive', 'educational', 'technical', 'creative', 'concise' ].map( ( t ) => [ t, t.charAt( 0 ).toUpperCase() + t.slice( 1 ) ] ) ], 'ai-cp-tone' ) }
							<div className="baca-instructions-param">
								<label className="baca-instructions-label" htmlFor="ai-cp-lang">{ __( 'Default output language', 'botisst-ai-chat-assistant' ) }</label>
								<input id="ai-cp-lang" className="baca-bot-input" placeholder={ __( 'Match the content', 'botisst-ai-chat-assistant' ) } value={ s.copilot.default_language } onChange={ ( e ) => setIn( 'copilot', 'default_language', e.target.value ) } />
							</div>
						</div>
						<label style={ { display: 'flex', gap: 8, alignItems: 'center', marginTop: 8 } }>
							<input type="checkbox" checked={ !! s.copilot.seo_plugin_detection } onChange={ ( e ) => setIn( 'copilot', 'seo_plugin_detection', e.target.checked ) } />
							{ __( 'Detect SEO plugins (Yoast, Rank Math, SEOPress, AIOSEO) to show guidance. Copilot never overwrites their fields.', 'botisst-ai-chat-assistant' ) }
						</label>
					</div>
				</article>

				<article className="baca-instructions-card">
					<header className="baca-instructions-card__header">
						<span className="baca-instructions-card__icon" aria-hidden="true"><span className="dashicons dashicons-database" /></span>
						<h3 className="baca-instructions-card__title">{ __( 'Data & logging', 'botisst-ai-chat-assistant' ) }</h3>
					</header>
					<div className="baca-instructions-card__body">
						<div className="baca-instructions-params-grid">
							{ num( 'retention_days', __( 'Conversation retention (days)', 'botisst-ai-chat-assistant' ), __( '0 keeps data until you delete it. Pinned and favorite conversations are never auto-deleted. Media Library images are never deleted.', 'botisst-ai-chat-assistant' ), 0, 3650 ) }
						</div>
						<label style={ { display: 'flex', gap: 8, alignItems: 'center', margin: '8px 0' } }>
							<input type="checkbox" checked={ !! s.delete_on_uninstall } onChange={ ( e ) => set( 'delete_on_uninstall', e.target.checked ) } />
							{ __( 'Delete all AI Toolkit data (conversations, prompts, image history) when the plugin is uninstalled', 'botisst-ai-chat-assistant' ) }
						</label>
						<label style={ { display: 'flex', gap: 8, alignItems: 'center' } }>
							<input type="checkbox" checked={ !! s.debug_logging } onChange={ ( e ) => set( 'debug_logging', e.target.checked ) } />
							{ __( 'Debug logging (errors only, API keys and prompts are redacted)', 'botisst-ai-chat-assistant' ) }
						</label>
					</div>
				</article>

				{ usage && (
					<article className="baca-instructions-card">
						<header className="baca-instructions-card__header">
							<span className="baca-instructions-card__icon" aria-hidden="true"><span className="dashicons dashicons-chart-bar" /></span>
							<h3 className="baca-instructions-card__title">{ __( 'Usage (last 30 days)', 'botisst-ai-chat-assistant' ) }</h3>
						</header>
						<div className="baca-instructions-card__body">
							{ ! usage.rows.length ? <p className="baca-bot-hint">{ __( 'No AI Toolkit requests recorded yet.', 'botisst-ai-chat-assistant' ) }</p> : (
								<table className="widefat striped">
									<thead><tr><th>{ __( 'Module', 'botisst-ai-chat-assistant' ) }</th><th>{ __( 'Model', 'botisst-ai-chat-assistant' ) }</th><th>{ __( 'Requests', 'botisst-ai-chat-assistant' ) }</th><th>{ __( 'Input tokens', 'botisst-ai-chat-assistant' ) }</th><th>{ __( 'Output tokens', 'botisst-ai-chat-assistant' ) }</th><th>{ __( 'Est. cost', 'botisst-ai-chat-assistant' ) }</th></tr></thead>
									<tbody>
										{ usage.rows.map( ( r, i ) => (
											<tr key={ i }>
												<td>{ r.module }</td><td>{ r.provider } / { r.model }</td><td>{ r.requests }</td>
												<td>{ r.input_tokens ?? '—' }</td><td>{ r.output_tokens ?? '—' }</td>
												<td>{ r.cost === null ? __( 'Unavailable', 'botisst-ai-chat-assistant' ) : `$${ Number( r.cost ).toFixed( 4 ) }` }</td>
											</tr>
										) ) }
									</tbody>
								</table>
							) }
						</div>
					</article>
				) }

				<footer className="baca-instructions-footer">
					<button type="submit" className="baca-btn baca-btn-primary" disabled={ saving || ! dirty }>
						{ saving ? <><span className="baca-spinner" aria-hidden="true" /> { __( 'Saving…', 'botisst-ai-chat-assistant' ) }</> : __( 'Save settings', 'botisst-ai-chat-assistant' ) }
					</button>
				</footer>
			</form>
		</div>
	);
}
