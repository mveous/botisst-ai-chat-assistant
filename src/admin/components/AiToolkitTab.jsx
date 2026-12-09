import { useState, useEffect } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import apiFetch from '@wordpress/api-fetch';

function Card( { icon, title, children } ) {
	return (
		<article className="baca-instructions-card">
			<header className="baca-instructions-card__header">
				<span className="baca-instructions-card__icon" aria-hidden="true"><span className={ `dashicons ${ icon }` } /></span>
				<div className="baca-tk-card__heading">
					<h3 className="baca-instructions-card__title">{ title }</h3>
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
	const [ saving, setSaving ] = useState( false );
	const [ dirty, setDirty ] = useState( false );

	useEffect( () => {
		apiFetch( { path: '/baca/v1/ai/settings' } ).then( setS ).catch( ( e ) => showNotice( e.message, 'error' ) );
	}, [ showNotice ] );

	const set = ( k, v ) => {
		setS( ( p ) => ( { ...p, [ k ]: v } ) );
		setDirty( true );
	};
	if ( ! s ) {
		return <div className="baca-instructions-settings"><span className="baca-spinner baca-spinner--muted" /></div>;
	}

	const save = async ( e ) => {
		e.preventDefault();
		setSaving( true );
		try {
			const r = await apiFetch( {
				path: '/baca/v1/ai/settings',
				method: 'POST',
				data: {
					retention_days: s.retention_days,
					debug_logging: s.debug_logging,
					delete_on_uninstall: s.delete_on_uninstall,
				},
			} );
			setS( r.settings );
			setDirty( false );
			showNotice( __( 'AI Toolkit settings saved.', 'botisst-ai-chat-assistant' ) );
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

	return (
		<div className="baca-instructions-settings">
			<form onSubmit={ save } data-baca-unsaved={ dirty || undefined }>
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
