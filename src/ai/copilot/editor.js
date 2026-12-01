/**
 * Editor helpers built only on official Gutenberg data / rich-text APIs
 * (no DOM scraping of the editor canvas).
 */
import { select, dispatch } from '@wordpress/data';
import { create, slice, getTextContent, insert, toHTMLString } from '@wordpress/rich-text';
import { serialize, rawHandler, createBlock } from '@wordpress/blocks';
import { markdownToHtml } from '../shared/markdown';

const be = () => select( 'core/block-editor' );

/** Plain text of an HTML string (DOMParser never runs scripts or loads images). */
export function htmlToText( html ) {
	const doc = new window.DOMParser().parseFromString( String( html || '' ), 'text/html' );
	return ( doc.body.textContent || '' ).replace( /\u00a0/g, ' ' ).replace( /\n{3,}/g, '\n\n' ).trim();
}

const attrToString = ( v ) => ( typeof v === 'string' ? v : v && v.toString ? v.toString() : '' );

/** Text of a block (via its serialized markup). */
export function blockText( block ) {
	if ( ! block ) {
		return '';
	}
	try {
		return htmlToText( serialize( [ block ] ) );
	} catch ( e ) {
		return '';
	}
}

/** The currently selected text inside a single RichText, or null. */
export function getSelection() {
	const start = be().getSelectionStart();
	const end = be().getSelectionEnd();
	if ( ! start || ! end || start.clientId !== end.clientId || start.attributeKey !== end.attributeKey ) {
		return null;
	}
	if ( start.offset === end.offset ) {
		return null;
	}
	const block = be().getBlock( start.clientId );
	const html = attrToString( block?.attributes?.[ start.attributeKey ] );
	if ( ! html ) {
		return null;
	}
	const value = create( { html } );
	const text = getTextContent( slice( value, Math.min( start.offset, end.offset ), Math.max( start.offset, end.offset ) ) );
	return text.trim() ? { clientId: start.clientId, attributeKey: start.attributeKey, start: Math.min( start.offset, end.offset ), end: Math.max( start.offset, end.offset ), text, html } : null;
}

/** Replace the selected text (keeps surrounding formatting). */
export function replaceSelection( sel, newText ) {
	const value = create( { html: sel.html } );
	const next = insert( value, newText, sel.start, sel.end );
	dispatch( 'core/block-editor' ).updateBlockAttributes( sel.clientId, { [ sel.attributeKey ]: toHTMLString( { value: next } ) } );
}

/** Gather every context the user may choose to send. */
export function collectContext() {
	const ed = select( 'core/editor' );
	const sel = getSelection();
	const block = be().getSelectedBlock();
	return {
		selection: sel ? sel.text : '',
		block: blockText( block ),
		title: ed.getEditedPostAttribute( 'title' ) || '',
		excerpt: ed.getEditedPostAttribute( 'excerpt' ) || '',
		post: htmlToText( ed.getEditedPostContent() ),
		selectionInfo: sel,
		selectedBlock: block,
		postId: ed.getCurrentPostId(),
	};
}

/**
 * Markdown → valid native blocks via the official rawHandler.
 * Blocks that fail validation are dropped.
 */
export function markdownToBlocks( markdown ) {
	const blocks = rawHandler( { HTML: markdownToHtml( markdown ) } );
	return blocks.filter( ( b ) => b.isValid !== false );
}

/** Insert blocks relative to the selection (or at the end). */
export function insertBlocks( blocks, where = 'after' ) {
	const d = dispatch( 'core/block-editor' );
	const selected = be().getSelectedBlockClientId();
	if ( ! selected ) {
		d.insertBlocks( blocks );
		return;
	}
	const root = be().getBlockRootClientId( selected );
	const index = be().getBlockIndex( selected );
	d.insertBlocks( blocks, where === 'before' ? index : index + 1, root );
}

/** Replace the selected block with new blocks. */
export function replaceSelectedBlock( blocks ) {
	const selected = be().getSelectedBlockClientId();
	if ( selected ) {
		dispatch( 'core/block-editor' ).replaceBlocks( selected, blocks );
		return true;
	}
	return false;
}

export function applyImage( att, mode ) {
	if ( mode === 'featured' ) {
		dispatch( 'core/editor' ).editPost( { featured_media: att.attachment_id } );
		return;
	}
	const d = dispatch( 'core/block-editor' );
	const selected = be().getSelectedBlock();
	if ( mode === 'cover' ) {
		if ( selected?.name === 'core/cover' ) {
			d.updateBlockAttributes( selected.clientId, { url: att.url, id: att.attachment_id } );
		} else {
			insertBlocks( [ createBlock( 'core/cover', { url: att.url, id: att.attachment_id, dimRatio: 30 } ) ], 'after' );
		}
		return;
	}
	if ( selected?.name === 'core/image' && mode === 'replace' ) {
		d.updateBlockAttributes( selected.clientId, { url: att.url, id: att.attachment_id, alt: att.alt || '' } );
	} else {
		insertBlocks( [ createBlock( 'core/image', { url: att.url, id: att.attachment_id, alt: att.alt || '' } ) ], 'after' );
	}
}
