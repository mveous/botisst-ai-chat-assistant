import { __ } from '@wordpress/i18n';

/**
 * Page numbers to show, with '…' where a run of pages is skipped.
 *
 * @param {number} current Current page (1-based).
 * @param {number} total   Total pages.
 * @return {Array<number|string>} Page numbers and ellipses.
 */
export function buildPageNumbers( current, total ) {
	if ( total <= 7 ) {
		return Array.from( { length: total }, ( _, i ) => i + 1 );
	}
	const pages = new Set( [ 1, total, current ] );
	if ( current > 2 ) {
		pages.add( current - 1 );
	}
	if ( current < total - 1 ) {
		pages.add( current + 1 );
	}
	const sorted = [ ...pages ].sort( ( a, b ) => a - b );
	const result = [];
	for ( let i = 0; i < sorted.length; i++ ) {
		if ( i > 0 && sorted[ i ] - sorted[ i - 1 ] > 1 ) {
			result.push( '…' );
		}
		result.push( sorted[ i ] );
	}
	return result;
}

/**
 * Previous / page numbers / next control. Renders nothing for a single page.
 *
 * @param {Object}   props
 * @param {number}   props.current  Current page (1-based).
 * @param {number}   props.total    Total pages.
 * @param {Function} props.onChange Called with the new page number.
 * @param {string}   props.label    Accessible name for the navigation.
 */
export default function Pagination( { current, total, onChange, label } ) {
	if ( total <= 1 ) {
		return null;
	}
	return (
		<nav className="baca-sessions-pagination" aria-label={ label }>
			<button
				type="button"
				className="baca-sessions-page-btn"
				disabled={ current <= 1 }
				onClick={ () => onChange( Math.max( 1, current - 1 ) ) }
				aria-label={ __( 'Previous page', 'botisst-ai-chat-assistant' ) }
			>
				<span className="dashicons dashicons-arrow-left-alt2" aria-hidden="true" />
			</button>
			{ buildPageNumbers( current, total ).map( ( page, idx ) =>
				page === '…' ? (
					<span key={ `ellipsis-${ idx }` } className="baca-sessions-page-ellipsis">
						…
					</span>
				) : (
					<button
						key={ page }
						type="button"
						className={ `baca-sessions-page-num ${ current === page ? 'is-active' : '' }` }
						onClick={ () => onChange( page ) }
						aria-current={ current === page ? 'page' : undefined }
					>
						{ page }
					</button>
				)
			) }
			<button
				type="button"
				className="baca-sessions-page-btn"
				disabled={ current >= total }
				onClick={ () => onChange( Math.min( total, current + 1 ) ) }
				aria-label={ __( 'Next page', 'botisst-ai-chat-assistant' ) }
			>
				<span className="dashicons dashicons-arrow-right-alt2" aria-hidden="true" />
			</button>
		</nav>
	);
}
