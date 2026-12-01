import '../shared/ai.css';
import { render } from '@wordpress/element';
import Workspace from './Workspace';

document.addEventListener( 'DOMContentLoaded', () => {
	const root = document.getElementById( 'baca-ai-root' );
	if ( root ) {
		render( <Workspace />, root );
	}
} );
