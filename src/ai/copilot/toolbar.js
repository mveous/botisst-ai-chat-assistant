import { createElement, Fragment } from '@wordpress/element';
import { BlockControls } from '@wordpress/block-editor';
import { ToolbarGroup, ToolbarDropdownMenu } from '@wordpress/components';
import { createHigherOrderComponent } from '@wordpress/compose';
import { dispatch } from '@wordpress/data';
import { __ } from '@wordpress/i18n';
import { bus, SIDEBAR } from './bus';

const TEXT_BLOCKS = [ 'core/paragraph', 'core/heading', 'core/list', 'core/list-item', 'core/quote', 'core/pullquote', 'core/verse', 'core/preformatted', 'core/table', 'core/buttons', 'core/button', 'core/group', 'core/columns', 'core/column' ];
const IMAGE_BLOCKS = [ 'core/image', 'core/cover' ];

export function openSidebar() {
	const ed = dispatch( 'core/editor' );
	if ( ed?.openGeneralSidebar ) {
		ed.openGeneralSidebar( SIDEBAR );
	} else {
		dispatch( 'core/edit-post' )?.openGeneralSidebar?.( SIDEBAR );
	}
}

export const runFromEditor = ( action, extra = {} ) => {
	openSidebar();
	// Let the sidebar mount before dispatching.
	setTimeout( () => bus.run( { action, ...extra } ), 50 );
};

/** Adds an "AI" dropdown to the toolbar of supported blocks. */
export const withCopilotToolbar = createHigherOrderComponent(
	( BlockEdit ) => ( props ) => {
		const isText = TEXT_BLOCKS.includes( props.name );
		const isImage = IMAGE_BLOCKS.includes( props.name );
		if ( ! window.baca_ai || ( ! isText && ! isImage ) || ! props.isSelected ) {
			return createElement( BlockEdit, props );
		}
		const controls = [];
		const add = ( title, action, extra ) => controls.push( { title, onClick: () => runFromEditor( action, { source: 'block', ...extra } ) } );
		if ( isText ) {
			add( __( 'Improve writing', 'botisst-ai-chat-assistant' ), 'improve' );
			add( __( 'Fix grammar', 'botisst-ai-chat-assistant' ), 'fix_grammar' );
			add( __( 'Make shorter', 'botisst-ai-chat-assistant' ), 'shorter' );
			add( __( 'Make longer', 'botisst-ai-chat-assistant' ), 'longer' );
			add( __( 'Simplify', 'botisst-ai-chat-assistant' ), 'simplify' );
			add( __( 'Continue writing', 'botisst-ai-chat-assistant' ), 'continue' );
			add( __( 'Summarize', 'botisst-ai-chat-assistant' ), 'summarize' );
			add( __( 'Translate…', 'botisst-ai-chat-assistant' ), 'translate' );
		}
		if ( isImage ) {
			add( __( 'Suggest alt text', 'botisst-ai-chat-assistant' ), 'seo_alt' );
			controls.push( { title: __( 'Generate an image…', 'botisst-ai-chat-assistant' ), onClick: () => { openSidebar(); setTimeout( () => bus.run( { images: true } ), 50 ); } } );
		}
		return createElement(
			Fragment,
			null,
			createElement( BlockEdit, props ),
			createElement(
				BlockControls,
				{ group: 'other' },
				createElement(
					ToolbarGroup,
					null,
					createElement( ToolbarDropdownMenu, {
						icon: 'format-chat',
						label: __( 'Botisst AI', 'botisst-ai-chat-assistant' ),
						controls,
					} )
				)
			)
		);
	},
	'withCopilotToolbar'
);
