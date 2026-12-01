import { useState, useEffect, useCallback, useRef, useMemo } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { dispatch, select } from '@wordpress/data';
import {
	Button,
	PanelBody,
	SelectControl,
	TextControl,
	TextareaControl,
	CheckboxControl,
	Notice,
	Spinner,
} from '@wordpress/components';
import * as editorPkg from '@wordpress/editor';
import * as editPostPkg from '@wordpress/edit-post';
import { useCommand } from '@wordpress/commands';
import { request } from '../shared/api';
import { Markdown, markdownToPlain, copyText } from '../shared/markdown';
import { fmtTokens, fmtMs, fmtCost } from '../shared/ui';
import { bus } from './bus';
import { openSidebar } from './toolbar';
import { collectContext, markdownToBlocks, insertBlocks, replaceSelectedBlock, replaceSelection } from './editor';
import CopilotImages from './CopilotImages';

const PluginSidebar = editorPkg.PluginSidebar || editPostPkg.PluginSidebar;
const PluginSidebarMoreMenuItem = editorPkg.PluginSidebarMoreMenuItem || editPostPkg.PluginSidebarMoreMenuItem;

const QUICK_COMMANDS = [
	[ 'improve', __( 'Improve writing', 'botisst-ai-chat-assistant' ) ],
	[ 'fix_grammar', __( 'Fix grammar', 'botisst-ai-chat-assistant' ) ],
	[ 'shorter', __( 'Make text shorter', 'botisst-ai-chat-assistant' ) ],
	[ 'longer', __( 'Make text longer', 'botisst-ai-chat-assistant' ) ],
	[ 'simplify', __( 'Simplify text', 'botisst-ai-chat-assistant' ) ],
	[ 'continue', __( 'Continue writing', 'botisst-ai-chat-assistant' ) ],
	[ 'summarize', __( 'Summarize', 'botisst-ai-chat-assistant' ) ],
	[ 'outline', __( 'Generate article outline', 'botisst-ai-chat-assistant' ) ],
];

/** Registers AI commands in the editor command palette (Ctrl/Cmd+K). */
function CopilotCommands() {
	QUICK_COMMANDS.forEach( ( [ action, label ] ) => {
		// eslint-disable-next-line react-hooks/rules-of-hooks -- static list, stable order.
		useCommand( {
			name: `baca-ai/${ action }`,
			label: `${ __( 'AI:', 'botisst-ai-chat-assistant' ) } ${ label }`,
			icon: 'format-chat',
			callback: ( { close } ) => {
				close();
				openSidebar();
				setTimeout( () => bus.run( { action, source: 'command' } ), 80 );
			},
		} );
	} );
	return null;
}

const WRITING_GROUPS = ( cfg ) => {
	const by = ( g ) => cfg.actions.filter( ( a ) => a.group === g );
	return { writing: by( 'writing' ), seo: by( 'seo' ) };
};

export default function Copilot() {
	const [ boot, setBoot ] = useState( null );
	const [ cfg, setCfg ] = useState( null );
	const [ loadErr, setLoadErr ] = useState( '' );
	const [ sel, setSel ] = useState( { provider: '', model: '' } );
	const [ tone, setTone ] = useState( '' );
	const [ customTone, setCustomTone ] = useState( '' );
	const [ language, setLanguage ] = useState( '' );
	const [ prompt, setPrompt ] = useState( '' );
	const [ ctx, setCtx ] = useState( { selection: true, block: true, title: false, post: false, excerpt: false, knowledge: false } );
	const [ busy, setBusy ] = useState( false );
	const [ error, setError ] = useState( '' );
	const [ result, setResult ] = useState( null );
	const [ note, setNote ] = useState( '' );
	const lastRun = useRef( null );

	useEffect( () => {
		Promise.all( [ request( 'ai/bootstrap' ), request( 'ai/copilot/config' ) ] )
			.then( ( [ b, c ] ) => {
				setBoot( b );
				setCfg( c );
				setTone( c.copilot.default_tone || '' );
				setLanguage( c.copilot.default_language || '' );
				const configured = b.providers.filter( ( p ) => p.configured );
				const has = ( p ) => ( b.models[ p ] || [] ).some( ( m ) => m.text );
				const provider = configured.find( ( p ) => p.id === b.defaults.provider && has( p.id ) )?.id || configured.find( ( p ) => has( p.id ) )?.id || '';
				const models = ( b.models[ provider ] || [] ).filter( ( m ) => m.text );
				setSel( { provider, model: models.find( ( m ) => m.id === b.defaults.text_model )?.id || models[ 0 ]?.id || '' } );
			} )
			.catch( ( e ) => setLoadErr( e.message ) );
	}, [] );

	const run = useCallback(
		async ( action, opts = {} ) => {
			if ( ! sel.model ) {
				setError( __( 'Choose a provider and model first.', 'botisst-ai-chat-assistant' ) );
				return;
			}
			const c = collectContext();
			const choice = opts.forceCtx || ctx;
			const context = {};
			[ 'selection', 'block', 'title', 'post', 'excerpt' ].forEach( ( k ) => {
				if ( choice[ k ] && c[ k ] ) {
					context[ k ] = c[ k ];
				}
			} );
			// Toolbar / command invocations on a block always send that block.
			if ( opts.source === 'block' && c.block ) {
				context.block = c.block;
			}
			setBusy( true );
			setError( '' );
			setNote( '' );
			lastRun.current = { action, opts };
			try {
				const r = await request( 'ai/copilot/run', {
					method: 'POST',
					data: {
						action,
						prompt: opts.prompt ?? prompt,
						tone: tone === 'custom' ? 'custom' : tone,
						custom_tone: customTone,
						language,
						provider: sel.provider,
						model: sel.model,
						context,
						knowledge: ctx.knowledge ? { enabled: true, sources: [ 'rag', 'posts' ] } : undefined,
						post_id: c.postId,
					},
				} );
				setResult( {
					...r,
					action,
					usedSelection: !! context.selection && c.selectionInfo,
					blockId: c.selectedBlock?.clientId,
					sentContext: Object.keys( context ),
				} );
			} catch ( e ) {
				setError( e.message );
			} finally {
				setBusy( false );
			}
		},
		[ sel, ctx, prompt, tone, customTone, language ]
	);

	// Requests coming from the block toolbar / command palette.
	useEffect( () => {
		if ( ! cfg ) {
			return undefined;
		}
		return bus.onRun( ( d ) => {
			if ( d.images ) {
				document.querySelector( '.baca-cp-images-anchor' )?.scrollIntoView?.();
				return;
			}
			if ( d.action ) {
				run( d.action, { source: d.source } );
			}
		} );
	}, [ cfg, run ] );

	const textModels = useMemo( () => ( boot ? ( boot.models[ sel.provider ] || [] ).filter( ( m ) => m.text ) : [] ), [ boot, sel.provider ] );
	const configured = boot?.providers.filter( ( p ) => p.configured ) || [];

	/* ----------------------------- Insertion ----------------------------- */

	const blocks = () => markdownToBlocks( result.text );
	const guard = ( fn ) => () => {
		try {
			fn();
			setNote( '' );
		} catch ( e ) {
			setError( __( 'Could not insert the content. Please try again or copy it instead.', 'botisst-ai-chat-assistant' ) );
		}
	};
	const doReplace = guard( () => {
		if ( result.usedSelection ) {
			const cur = select( 'core/block-editor' ).getBlock( result.usedSelection.clientId );
			const html = String( cur?.attributes?.[ result.usedSelection.attributeKey ] ?? '' );
			if ( html !== result.usedSelection.html ) {
				throw new Error( 'stale' );
			}
			replaceSelection( result.usedSelection, markdownToPlain( result.text ) );
		} else if ( result.blockId && select( 'core/block-editor' ).getBlock( result.blockId ) ) {
			const b = blocks();
			if ( ! b.length ) {
				throw new Error( 'empty' );
			}
			dispatch( 'core/block-editor' ).selectBlock( result.blockId );
			replaceSelectedBlock( b );
		} else {
			throw new Error( 'nothing' );
		}
		setResult( null );
	} );
	const doInsert = ( where ) =>
		guard( () => {
			const b = blocks();
			if ( ! b.length ) {
				throw new Error( 'empty' );
			}
			if ( where === 'end' ) {
				dispatch( 'core/block-editor' ).insertBlocks( b );
			} else {
				insertBlocks( b, where );
			}
			setResult( null );
		} );

	const canReplace = result && ( result.usedSelection || ( result.blockId && select( 'core/block-editor' ).getBlock( result.blockId ) ) );
	const groups = cfg ? WRITING_GROUPS( cfg ) : null;

	const applyAs = ( kind, text ) => () => {
		const ed = dispatch( 'core/editor' );
		if ( kind === 'title' ) {
			ed.editPost( { title: text } );
		} else if ( kind === 'excerpt' ) {
			ed.editPost( { excerpt: text } );
		} else if ( kind === 'slug' ) {
			ed.editPost( { slug: text } );
		} else if ( kind === 'alt' ) {
			const b = select( 'core/block-editor' ).getSelectedBlock();
			if ( b && [ 'core/image', 'core/cover' ].includes( b.name ) ) {
				dispatch( 'core/block-editor' ).updateBlockAttributes( b.clientId, b.name === 'core/image' ? { alt: text } : { alt: text } );
			} else {
				setNote( __( 'Select an Image or Cover block first.', 'botisst-ai-chat-assistant' ) );
				return;
			}
		}
		setNote( __( 'Applied. Use Undo to revert.', 'botisst-ai-chat-assistant' ) );
	};

	const jsonActions = {
		seo_titles: [ [ 'title', __( 'Use as post title', 'botisst-ai-chat-assistant' ) ] ],
		seo_excerpt: [ [ 'excerpt', __( 'Use as excerpt', 'botisst-ai-chat-assistant' ) ] ],
		seo_slug: [ [ 'slug', __( 'Use as slug', 'botisst-ai-chat-assistant' ) ] ],
		seo_alt: [ [ 'alt', __( 'Apply to selected image', 'botisst-ai-chat-assistant' ) ] ],
	};

	return (
		<>
			<CopilotCommands />
			{ PluginSidebarMoreMenuItem && (
				<PluginSidebarMoreMenuItem target="baca-copilot" icon="format-chat">
					{ __( 'Botisst AI Copilot', 'botisst-ai-chat-assistant' ) }
				</PluginSidebarMoreMenuItem>
			) }
			<PluginSidebar name="baca-copilot" title={ __( 'Botisst AI Copilot', 'botisst-ai-chat-assistant' ) } icon="format-chat">
				<div className="baca-cp">
					{ loadErr && <Notice status="error" isDismissible={ false }>{ loadErr }</Notice> }
					{ ! cfg && ! loadErr && <div className="baca-cp-section"><Spinner /></div> }
					{ cfg && boot && (
						<>
							{ ! configured.length && (
								<div className="baca-cp-section">
									<Notice status="warning" isDismissible={ false }>
										{ __( 'No AI provider is configured.', 'botisst-ai-chat-assistant' ) } <a href={ window.baca_ai.providers_url }>{ __( 'Add an API key', 'botisst-ai-chat-assistant' ) }</a>
									</Notice>
								</div>
							) }

							<PanelBody title={ __( 'Model', 'botisst-ai-chat-assistant' ) } initialOpen={ false }>
								<SelectControl
									__nextHasNoMarginBottom
									label={ __( 'Provider', 'botisst-ai-chat-assistant' ) }
									value={ sel.provider }
									options={ configured.map( ( p ) => ( { value: p.id, label: p.label } ) ) }
									onChange={ ( p ) => setSel( { provider: p, model: ( boot.models[ p ] || [] ).find( ( m ) => m.text )?.id || '' } ) }
								/>
								<SelectControl
									__nextHasNoMarginBottom
									label={ __( 'Model', 'botisst-ai-chat-assistant' ) }
									value={ sel.model }
									options={ textModels.map( ( m ) => ( { value: m.id, label: m.name || m.id } ) ) }
									onChange={ ( m ) => setSel( { ...sel, model: m } ) }
								/>
							</PanelBody>

							<PanelBody title={ __( 'Context to send', 'botisst-ai-chat-assistant' ) } initialOpen={ false }>
								<p className="description">{ __( 'Only ticked items are sent to your AI provider.', 'botisst-ai-chat-assistant' ) }</p>
								<div className="baca-cp-ctx">
									{ [
										[ 'selection', __( 'Selected text', 'botisst-ai-chat-assistant' ) ],
										[ 'block', __( 'Current block', 'botisst-ai-chat-assistant' ) ],
										[ 'title', __( 'Post title', 'botisst-ai-chat-assistant' ) ],
										[ 'excerpt', __( 'Post excerpt', 'botisst-ai-chat-assistant' ) ],
										[ 'post', __( 'Entire post', 'botisst-ai-chat-assistant' ) ],
										[ 'knowledge', __( 'Knowledge base sources', 'botisst-ai-chat-assistant' ) ],
									].map( ( [ k, label ] ) => (
										<CheckboxControl key={ k } __nextHasNoMarginBottom label={ label } checked={ !! ctx[ k ] } onChange={ ( v ) => setCtx( { ...ctx, [ k ]: v } ) } />
									) ) }
								</div>
							</PanelBody>

							<PanelBody title={ __( 'Tone & language', 'botisst-ai-chat-assistant' ) } initialOpen={ false }>
								<SelectControl
									__nextHasNoMarginBottom
									label={ __( 'Tone', 'botisst-ai-chat-assistant' ) }
									value={ tone }
									options={ [ { value: '', label: __( 'Default', 'botisst-ai-chat-assistant' ) }, ...cfg.tones.map( ( t ) => ( { value: t, label: t.charAt( 0 ).toUpperCase() + t.slice( 1 ) } ) ), { value: 'custom', label: __( 'Custom…', 'botisst-ai-chat-assistant' ) } ] }
									onChange={ setTone }
								/>
								{ tone === 'custom' && <TextControl __nextHasNoMarginBottom label={ __( 'Custom tone', 'botisst-ai-chat-assistant' ) } value={ customTone } onChange={ setCustomTone } placeholder={ __( 'e.g. witty but respectful', 'botisst-ai-chat-assistant' ) } /> }
								<TextControl __nextHasNoMarginBottom label={ __( 'Language', 'botisst-ai-chat-assistant' ) } help={ __( 'Leave empty to match the content. Also used as the translation target.', 'botisst-ai-chat-assistant' ) } value={ language } onChange={ setLanguage } placeholder="English, Español, Deutsch…" />
							</PanelBody>

							<div className="baca-cp-section">
								<h3>{ __( 'Custom prompt', 'botisst-ai-chat-assistant' ) }</h3>
								<TextareaControl __nextHasNoMarginBottom rows={ 3 } value={ prompt } onChange={ setPrompt } placeholder={ __( 'Describe what to write, or add extra instructions…', 'botisst-ai-chat-assistant' ) } />
								<div className="baca-cp-btnrow">
									<Button variant="primary" isBusy={ busy } disabled={ busy || ! sel.model || ! prompt.trim() } onClick={ () => run( 'generate' ) }>{ __( 'Generate content', 'botisst-ai-chat-assistant' ) }</Button>
								</div>
							</div>

							<PanelBody title={ __( 'Writing tools', 'botisst-ai-chat-assistant' ) } initialOpen>
								<div className="baca-cp-actions">
									{ groups.writing.filter( ( a ) => a.id !== 'generate' ).map( ( a ) => (
										<Button key={ a.id } size="small" variant="secondary" disabled={ busy || ! sel.model } onClick={ () => run( a.id ) }>{ a.label }</Button>
									) ) }
								</div>
							</PanelBody>
							<PanelBody title={ __( 'SEO assistance', 'botisst-ai-chat-assistant' ) } initialOpen={ false }>
								{ cfg.seo_plugin && <p className="description">{ __( 'Detected:', 'botisst-ai-chat-assistant' ) } { cfg.seo_plugin }. { __( 'Suggestions never overwrite your SEO plugin fields — copy them in yourself.', 'botisst-ai-chat-assistant' ) }</p> }
								<div className="baca-cp-actions">
									{ groups.seo.map( ( a ) => (
										<Button key={ a.id } size="small" variant="secondary" disabled={ busy || ! sel.model } onClick={ () => run( a.id ) }>{ a.label }</Button>
									) ) }
								</div>
								<p className="description">{ __( 'Suggestions are ideas, not guarantees of search rankings.', 'botisst-ai-chat-assistant' ) }</p>
							</PanelBody>

							<div className="baca-cp-section" aria-live="polite">
								<h3>{ __( 'Result', 'botisst-ai-chat-assistant' ) }</h3>
								{ busy && <p><Spinner /> { __( 'Generating…', 'botisst-ai-chat-assistant' ) }</p> }
								{ error && <Notice status="error" onRemove={ () => setError( '' ) }>{ error }</Notice> }
								{ note && <Notice status="success" onRemove={ () => setNote( '' ) }>{ note }</Notice> }
								{ ! busy && ! result && ! error && <p className="description">{ __( 'Pick an action, or select text and use the AI button in the block toolbar. Results are previewed here before anything changes in your post.', 'botisst-ai-chat-assistant' ) }</p> }
								{ result && ! busy && (
									<>
										{ result.format === 'markdown' && (
											<>
												<div className="baca-cp-preview"><Markdown>{ result.text }</Markdown></div>
												<div className="baca-cp-btnrow">
													<Button variant="primary" size="small" disabled={ ! canReplace } onClick={ doReplace } title={ canReplace ? '' : __( 'Select text or a block to replace.', 'botisst-ai-chat-assistant' ) }>{ result.usedSelection ? __( 'Replace selected text', 'botisst-ai-chat-assistant' ) : __( 'Replace block', 'botisst-ai-chat-assistant' ) }</Button>
													<Button size="small" variant="secondary" onClick={ doInsert( 'before' ) }>{ __( 'Insert before', 'botisst-ai-chat-assistant' ) }</Button>
													<Button size="small" variant="secondary" onClick={ doInsert( 'after' ) }>{ __( 'Insert after', 'botisst-ai-chat-assistant' ) }</Button>
													<Button size="small" variant="secondary" onClick={ doInsert( 'end' ) }>{ __( 'Insert as new blocks', 'botisst-ai-chat-assistant' ) }</Button>
												</div>
												<div className="baca-cp-btnrow">
													<Button size="small" variant="tertiary" onClick={ async () => setNote( ( await copyText( result.text ) ) ? __( 'Copied.', 'botisst-ai-chat-assistant' ) : __( 'Could not copy.', 'botisst-ai-chat-assistant' ) ) }>{ __( 'Copy', 'botisst-ai-chat-assistant' ) }</Button>
													<Button size="small" variant="tertiary" onClick={ () => lastRun.current && run( lastRun.current.action, lastRun.current.opts ) }>{ __( 'Regenerate', 'botisst-ai-chat-assistant' ) }</Button>
													<Button size="small" variant="tertiary" isDestructive onClick={ () => setResult( null ) }>{ __( 'Discard', 'botisst-ai-chat-assistant' ) }</Button>
												</div>
											</>
										) }
										{ result.format === 'json' && (
											<>
												<ul className="baca-cp-list">
													{ result.items.map( ( it, i ) => (
														<li key={ i }>
															<span>{ it }</span>
															<span style={ { display: 'flex', gap: 4, flexShrink: 0, flexWrap: 'wrap', justifyContent: 'flex-end' } }>
																<Button size="small" variant="tertiary" onClick={ async () => setNote( ( await copyText( it ) ) ? __( 'Copied.', 'botisst-ai-chat-assistant' ) : '' ) }>{ __( 'Copy', 'botisst-ai-chat-assistant' ) }</Button>
																{ ( jsonActions[ result.action ] || [] ).map( ( [ k, label ] ) => <Button key={ k } size="small" variant="secondary" onClick={ applyAs( k, it ) }>{ label }</Button> ) }
															</span>
														</li>
													) ) }
												</ul>
												<div className="baca-cp-btnrow">
													<Button size="small" variant="tertiary" onClick={ () => lastRun.current && run( lastRun.current.action, lastRun.current.opts ) }>{ __( 'Regenerate', 'botisst-ai-chat-assistant' ) }</Button>
													<Button size="small" variant="tertiary" isDestructive onClick={ () => setResult( null ) }>{ __( 'Discard', 'botisst-ai-chat-assistant' ) }</Button>
												</div>
											</>
										) }
										{ result.format === 'links' && (
											<>
												{ ! result.items.length && <p className="description">{ __( 'No related published content was found.', 'botisst-ai-chat-assistant' ) }</p> }
												<ul className="baca-cp-list">
													{ result.items.map( ( it, i ) => (
														<li key={ i }>
															<a href={ it.url } target="_blank" rel="noopener noreferrer">{ it.title }</a>
															<Button size="small" variant="tertiary" onClick={ async () => setNote( ( await copyText( it.url ) ) ? __( 'Link copied.', 'botisst-ai-chat-assistant' ) : '' ) }>{ __( 'Copy link', 'botisst-ai-chat-assistant' ) }</Button>
														</li>
													) ) }
												</ul>
											</>
										) }
										<p className="description" style={ { marginTop: 8 } }>
											{ result.model && <>{ result.provider } / { result.model } · </> }
											{ result.usage ? `${ fmtTokens( result.usage.input_tokens ) } → ${ fmtTokens( result.usage.output_tokens ) } ${ __( 'tokens', 'botisst-ai-chat-assistant' ) } · ` : '' }
											{ fmtMs( result.duration_ms ) }
											{ result.cost !== null && result.cost !== undefined ? ` · ${ fmtCost( result.cost ) }` : '' }
											<br />
											{ __( 'Sent:', 'botisst-ai-chat-assistant' ) } { result.sentContext.length ? result.sentContext.join( ', ' ) : __( 'your prompt only', 'botisst-ai-chat-assistant' ) }
										</p>
										{ result.sources?.length > 0 && (
											<p className="description">{ __( 'Knowledge used:', 'botisst-ai-chat-assistant' ) } { result.sources.map( ( s ) => s.title ).join( ', ' ) }</p>
										) }
									</>
								) }
							</div>

							<div className="baca-cp-images-anchor" />
							<CopilotImages boot={ boot } cfg={ cfg } getContext={ collectContext } textSel={ sel } />
						</>
					) }
				</div>
			</PluginSidebar>
		</>
	);
}
