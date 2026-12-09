import { useState, useEffect, useMemo } from '@wordpress/element';
import { __, sprintf } from '@wordpress/i18n';
import apiFetch from '@wordpress/api-fetch';
import Pagination from './Pagination';

const PER_PAGE = 20;

const TOOL_LABELS = () => ( {
	chatbot: __( 'AI Chatbot', 'botisst-ai-chat-assistant' ),
	playground: __( 'Playground', 'botisst-ai-chat-assistant' ),
	images: __( 'Image Generator', 'botisst-ai-chat-assistant' ),
	workspace: __( 'Workspace', 'botisst-ai-chat-assistant' ),
	copilot: __( 'Gutenberg Copilot', 'botisst-ai-chat-assistant' ),
} );

const formatNumber = ( n ) => ( n === null || n === undefined ? '—' : Number( n ).toLocaleString() );
const formatCost = ( n ) => `$${ Number( n ).toFixed( 4 ) }`;

/**
 * Sum a column, ignoring rows where the provider reported no value.
 *
 * @return {number|null} Null when no row has a value.
 */
const sumOf = ( rows, key ) => {
	const known = rows.filter( ( r ) => r[ key ] !== null && r[ key ] !== undefined );
	return known.length ? known.reduce( ( total, r ) => total + Number( r[ key ] ), 0 ) : null;
};

export default function AiUsageTab( { showNotice } ) {
	const [ rows, setRows ] = useState( null );
	const [ search, setSearch ] = useState( '' );
	const [ tool, setTool ] = useState( 'all' );
	const [ page, setPage ] = useState( 1 );

	useEffect( () => {
		apiFetch( { path: '/baca/v1/ai/usage' } )
			.then( ( r ) => setRows( r.rows || [] ) )
			.catch( ( e ) => {
				setRows( [] );
				showNotice( e.message || __( 'Could not load usage.', 'botisst-ai-chat-assistant' ), 'error' );
			} );
	}, [ showNotice ] );

	const tools = TOOL_LABELS();
	const toolName = ( module ) => tools[ module ] || module;

	// Only offer tools that appear in the data.
	const toolOptions = useMemo( () => [ ...new Set( ( rows || [] ).map( ( r ) => r.module ) ) ], [ rows ] );

	const filtered = useMemo( () => {
		const q = search.trim().toLowerCase();
		return ( rows || [] ).filter( ( r ) => {
			if ( tool !== 'all' && r.module !== tool ) {
				return false;
			}
			if ( ! q ) {
				return true;
			}
			return [ toolName( r.module ), r.model, r.provider ].some( ( v ) => String( v || '' ).toLowerCase().includes( q ) );
		} );
		// toolName depends only on translated labels, which do not change at runtime.
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [ rows, search, tool ] );

	// Go back to the first page whenever the filters change.
	useEffect( () => setPage( 1 ), [ search, tool ] );

	if ( ! rows ) {
		return <div className="baca-usage"><span className="baca-spinner baca-spinner--muted" /></div>;
	}

	const totalPages = Math.max( 1, Math.ceil( filtered.length / PER_PAGE ) );
	const current = Math.min( page, totalPages );
	const start = ( current - 1 ) * PER_PAGE;
	const pageRows = filtered.slice( start, start + PER_PAGE );
	const isFiltered = tool !== 'all' || search.trim() !== '';

	const inputTokens = sumOf( filtered, 'input_tokens' );
	const outputTokens = sumOf( filtered, 'output_tokens' );
	const tokens = inputTokens === null && outputTokens === null ? null : ( inputTokens || 0 ) + ( outputTokens || 0 );
	const cost = sumOf( filtered, 'cost' );

	return (
		<div className="baca-usage">
			<div className="baca-usage-stats">
				<div className="baca-usage-stat">
					<span className="baca-usage-stat__label">{ __( 'Requests', 'botisst-ai-chat-assistant' ) }</span>
					<span className="baca-usage-stat__value">{ formatNumber( sumOf( filtered, 'requests' ) ?? 0 ) }</span>
				</div>
				<div className="baca-usage-stat">
					<span className="baca-usage-stat__label">{ __( 'Tokens', 'botisst-ai-chat-assistant' ) }</span>
					<span className="baca-usage-stat__value">{ formatNumber( tokens ) }</span>
				</div>
				<div className="baca-usage-stat">
					<span className="baca-usage-stat__label">{ __( 'Estimated cost', 'botisst-ai-chat-assistant' ) }</span>
					<span className="baca-usage-stat__value">{ cost === null ? '—' : formatCost( cost ) }</span>
				</div>
			</div>

			<article className="baca-instructions-card">
				<header className="baca-instructions-card__header">
					<span className="baca-instructions-card__icon" aria-hidden="true"><span className="dashicons dashicons-chart-bar" /></span>
					<div className="baca-tk-card__heading">
						<h3 className="baca-instructions-card__title">{ __( 'By tool and model', 'botisst-ai-chat-assistant' ) }</h3>
						<p className="baca-tk-card__desc">{ __( 'Last 30 days. Costs are estimates; some providers do not report enough to estimate them.', 'botisst-ai-chat-assistant' ) }</p>
					</div>
				</header>
				<div className="baca-instructions-card__body baca-usage__body">
					{ ! rows.length ? (
						<p className="baca-tk-empty">{ __( 'No AI requests recorded yet.', 'botisst-ai-chat-assistant' ) }</p>
					) : (
						<>
							<div className="baca-usage-toolbar">
								<div className="baca-sessions-search">
									<span className="dashicons dashicons-search" aria-hidden="true" />
									<input
										type="search"
										className="baca-sessions-search__input"
										placeholder={ __( 'Search tool, model or provider…', 'botisst-ai-chat-assistant' ) }
										value={ search }
										onChange={ ( e ) => setSearch( e.target.value ) }
										aria-label={ __( 'Search usage', 'botisst-ai-chat-assistant' ) }
									/>
								</div>
								<select
									className="baca-api-select baca-usage-toolbar__filter"
									value={ tool }
									onChange={ ( e ) => setTool( e.target.value ) }
									aria-label={ __( 'Filter by tool', 'botisst-ai-chat-assistant' ) }
								>
									<option value="all">{ __( 'All tools', 'botisst-ai-chat-assistant' ) }</option>
									{ toolOptions.map( ( m ) => <option key={ m } value={ m }>{ toolName( m ) }</option> ) }
								</select>
							</div>

							{ ! filtered.length ? (
								<div className="baca-tk-empty">
									<p>{ __( 'No usage matches your search.', 'botisst-ai-chat-assistant' ) }</p>
									<button type="button" className="baca-btn baca-btn-secondary baca-btn-sm" onClick={ () => { setSearch( '' ); setTool( 'all' ); } }>
										{ __( 'Clear filters', 'botisst-ai-chat-assistant' ) }
									</button>
								</div>
							) : (
								<div className="baca-tk-usage">
									<table className="baca-tk-usage__table">
										<thead>
											<tr>
												<th scope="col">{ __( 'Tool', 'botisst-ai-chat-assistant' ) }</th>
												<th scope="col">{ __( 'Model', 'botisst-ai-chat-assistant' ) }</th>
												<th scope="col" className="is-num">{ __( 'Requests', 'botisst-ai-chat-assistant' ) }</th>
												<th scope="col" className="is-num">{ __( 'Input tokens', 'botisst-ai-chat-assistant' ) }</th>
												<th scope="col" className="is-num">{ __( 'Output tokens', 'botisst-ai-chat-assistant' ) }</th>
												<th scope="col" className="is-num">{ __( 'Est. cost', 'botisst-ai-chat-assistant' ) }</th>
											</tr>
										</thead>
										<tbody>
											{ pageRows.map( ( r ) => (
												<tr key={ `${ r.module }|${ r.provider }|${ r.model }|${ r.kind }` }>
													<td>{ toolName( r.module ) }</td>
													<td>
														<span className="baca-tk-usage__model">{ r.model }</span>
														<span className="baca-tk-usage__provider">{ r.provider }</span>
													</td>
													<td className="is-num">{ formatNumber( r.requests ) }</td>
													<td className="is-num">{ formatNumber( r.input_tokens ) }</td>
													<td className="is-num">{ formatNumber( r.output_tokens ) }</td>
													<td className="is-num">{ r.cost === null ? <span className="baca-tk-usage__muted">{ __( 'Unavailable', 'botisst-ai-chat-assistant' ) }</span> : formatCost( r.cost ) }</td>
												</tr>
											) ) }
										</tbody>
									</table>
								</div>
							) }

							{ filtered.length > 0 && (
								<footer className="baca-sessions-footer">
									<p className="baca-sessions-footer__count">
										{ sprintf(
											/* translators: 1: first row shown, 2: last row shown, 3: number of matching rows. */
											__( 'Showing %1$d–%2$d of %3$d', 'botisst-ai-chat-assistant' ),
											start + 1,
											start + pageRows.length,
											filtered.length
										) }
										{ isFiltered && sprintf(
											/* translators: %d: number of rows before filtering. */
											__( ' (filtered from %d)', 'botisst-ai-chat-assistant' ),
											rows.length
										) }
									</p>
									<Pagination
										current={ current }
										total={ totalPages }
										onChange={ setPage }
										label={ __( 'Usage pagination', 'botisst-ai-chat-assistant' ) }
									/>
								</footer>
							) }
						</>
					) }
				</div>
			</article>
		</div>
	);
}
