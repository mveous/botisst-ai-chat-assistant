import apiFetch from '@wordpress/api-fetch';

export const SETUP_COMPLETED = 'baca-setup-completed';

export async function saveSetupStatus( status ) {
	await apiFetch( { path: '/baca/v1/setup-wizard', method: 'POST', data: { status } } );
	if ( status === 'completed' ) {
		if ( window.baca_data ) {
			window.baca_data.offer_setup = false;
		}
		document.dispatchEvent( new Event( SETUP_COMPLETED ) );
	}
}
