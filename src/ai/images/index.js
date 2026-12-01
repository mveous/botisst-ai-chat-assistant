import '../shared/ai.css';
import { render } from '@wordpress/element';
import ImageStudio from './ImageStudio';

document.addEventListener( 'DOMContentLoaded', () => {
	const root = document.getElementById( 'baca-ai-root' );
	if ( root ) {
		render( <ImageStudio />, root );
	}
} );
