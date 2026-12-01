import '../shared/ai.css';
import { render } from '@wordpress/element';
import Playground from './Playground';

document.addEventListener( 'DOMContentLoaded', () => {
	const root = document.getElementById( 'baca-ai-root' );
	if ( root ) {
		render( <Playground />, root );
	}
} );
