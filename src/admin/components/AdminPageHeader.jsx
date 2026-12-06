import { useEffect, useState } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { saveSetupStatus, SETUP_COMPLETED } from '../setupStatus';

export default function AdminPageHeader( { title, description, children, onOpenSetup, showSetupShortcut } ) {
	const [ showSetup, setShowSetup ] = useState( () => !! window.baca_data?.offer_setup );
	const [ dismissing, setDismissing ] = useState( false );
	const [ dismissError, setDismissError ] = useState( false );
	const showShortcut = showSetupShortcut && ! showSetup;

	useEffect( () => {
		const hide = () => setShowSetup( false );
		document.addEventListener( SETUP_COMPLETED, hide );
		return () => document.removeEventListener( SETUP_COMPLETED, hide );
	}, [] );

	const dismissSetup = async () => {
		setDismissing( true );
		setDismissError( false );
		try {
			await saveSetupStatus( 'completed' );
		} catch {
			setDismissError( true );
		} finally {
			setDismissing( false );
		}
	};

	return (
		<>
			<header className="baca-page-header">
				<div className="baca-page-header__text">
					<h1>{ title }</h1>
					{ description && <p>{ description }</p> }
				</div>
				{ ( children || showShortcut ) && (
					<div className="baca-page-header__actions">
						{ children }
						{ showShortcut && (
							<button type="button" className="baca-btn baca-btn-secondary" onClick={ onOpenSetup }>
								{ __( 'Open setup guide', 'botisst-ai-chat-assistant' ) }
							</button>
						) }
					</div>
				) }
			</header>
			{ showSetup && (
				<section className="baca-setup-banner" aria-label={ __( 'Botisst setup', 'botisst-ai-chat-assistant' ) }>
					<div className="baca-setup-banner__text">
						<strong>{ __( 'Set up Botisst', 'botisst-ai-chat-assistant' ) }</strong>
						<p>{ __( 'Connect an AI provider and configure your chatbot.', 'botisst-ai-chat-assistant' ) }</p>
						{ dismissError && <p role="alert">{ __( 'Could not dismiss the setup notice. Please try again.', 'botisst-ai-chat-assistant' ) }</p> }
					</div>
					<div className="baca-setup-banner__actions">
						<button type="button" className={ `baca-btn baca-btn-primary${ onOpenSetup ? '' : ' baca-run-wizard-trigger' }` } onClick={ onOpenSetup }>
							{ __( 'Run setup', 'botisst-ai-chat-assistant' ) }
						</button>
						<button type="button" className="baca-setup-banner__dismiss" aria-label={ __( 'Dismiss setup notice', 'botisst-ai-chat-assistant' ) }
							disabled={ dismissing } onClick={ dismissSetup }>
							<span className="dashicons dashicons-no-alt" aria-hidden="true" />
						</button>
					</div>
				</section>
			) }
		</>
	);
}
