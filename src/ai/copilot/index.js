import '../shared/ai.css';
import { registerPlugin } from '@wordpress/plugins';
import { addFilter } from '@wordpress/hooks';
import Copilot from './Copilot';
import { withCopilotToolbar } from './toolbar';

// Block toolbar "AI" action via the documented editor.BlockEdit filter.
addFilter( 'editor.BlockEdit', 'botisst/copilot-toolbar', withCopilotToolbar );

registerPlugin( 'baca-ai-copilot', {
	render: Copilot,
	icon: 'format-chat',
} );
