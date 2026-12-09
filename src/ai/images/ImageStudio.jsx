import { useState, useEffect, useCallback, useMemo, useRef } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import AdminPageHeader from '../../admin/components/AdminPageHeader';
import { request, fileToBase64 } from '../shared/api';
import { copyText } from '../shared/markdown';
import {
	Button,
	IconButton,
	Select,
	TextArea,
	TextInput,
	Toggle,
	Notice,
	Skeleton,
	EmptyState,
	Confirm,
	Modal,
	ModelPicker,
	useBootstrap,
	useToasts,
	pickDefaults,
	fmtMs,
	fmtCost,
} from '../shared/ui';
import { loadImage, canvasToBase64, fitSize, imageToCanvas, buildOutpaint, overlayToMask } from './imageTools';

export default function ImageStudio() {
	const { loading, data: boot, error, reload } = useBootstrap();
	if ( loading ) {
		return <div className="baca-ai-root" style={ { padding: 24 } }><Skeleton lines={ 6 } /></div>;
	}
	if ( error || ! boot ) {
		return (
			<div className="baca-ai-root" style={ { padding: 24 } }>
				<Notice type="error">{ error || __( 'Could not load the Image Generator.', 'botisst-ai-chat-assistant' ) }</Notice>
				<Button onClick={ reload }>{ __( 'Retry', 'botisst-ai-chat-assistant' ) }</Button>
			</div>
		);
	}
	return <Studio boot={ boot } />;
}

const downloadUrl = async ( url, name ) => {
	const res = await fetch( url );
	const blob = await res.blob();
	const a = document.createElement( 'a' );
	a.href = URL.createObjectURL( blob );
	a.download = name;
	document.body.appendChild( a );
	a.click();
	document.body.removeChild( a );
	setTimeout( () => URL.revokeObjectURL( a.href ), 1000 );
};

function Studio( { boot } ) {
	const [ notify, toasts ] = useToasts();
	const init = useMemo( () => pickDefaults( boot, 'image' ), [ boot ] );
	const textInit = useMemo( () => pickDefaults( boot, 'text' ), [ boot ] );
	const [ sel, setSel ] = useState( init );
	const [ prompt, setPrompt ] = useState( '' );
	const [ negative, setNegative ] = useState( '' );
	const [ style, setStyle ] = useState( '' );
	const [ styles, setStyles ] = useState( [] );
	const [ ratio, setRatio ] = useState( '' );
	const [ quality, setQuality ] = useState( '' );
	const [ format, setFormat ] = useState( '' );
	const [ count, setCount ] = useState( 1 );
	const [ transparent, setTransparent ] = useState( false );
	const [ seed, setSeed ] = useState( '' );
	const [ refs, setRefs ] = useState( [] );
	const [ busy, setBusy ] = useState( false );
	const [ enhancing, setEnhancing ] = useState( false );
	const [ error, setError ] = useState( null );
	const [ results, setResults ] = useState( [] );
	const [ pending, setPending ] = useState( 0 );
	const [ history, setHistory ] = useState( { items: [], total: 0, pages: 0, loading: true } );
	const [ filters, setFilters ] = useState( { search: '', provider: '', model: '', from: '', to: '', favorite: false, saved: false } );
	const [ page, setPage ] = useState( 1 );
	const [ historyRevision, setHistoryRevision ] = useState( 0 );
	const [ view, setView ] = useState( null );
	const [ saving, setSaving ] = useState( null );
	const [ editing, setEditing ] = useState( null );
	const [ delItem, setDelItem ] = useState( null );
	const [ styleEditor, setStyleEditor ] = useState( false );
	const abortRef = useRef( null );
	const historyRequest = useRef( null );
	const refInput = useRef();

	const meta = useMemo( () => ( boot.models[ sel.provider ] || [] ).find( ( m ) => m.id === sel.model ), [ boot, sel ] );
	const caps = meta?.image_caps;
	const hasOutputOptions = caps && ( caps.qualities.length > 0 || caps.formats.length > 1 || caps.transparent || caps.seed );
	const historyFiltered = Object.values( filters ).some( Boolean );
	const refreshHistory = () => setHistoryRevision( ( revision ) => revision + 1 );

	// Reset model-specific options when the model changes.
	useEffect( () => {
		if ( ! caps ) {
			return;
		}
		setRatio( ( r ) => ( caps.aspect_ratios.includes( r ) ? r : caps.aspect_ratios[ 0 ] ) );
		setQuality( ( q ) => ( caps.qualities.includes( q ) ? q : caps.qualities[ 0 ] || '' ) );
		setFormat( ( f ) => ( caps.formats.includes( f ) ? f : caps.formats[ 0 ] ) );
		setCount( ( c ) => Math.min( c, caps.max_n, boot.limits.max_images ) );
		if ( ! caps.transparent ) {
			setTransparent( false );
		}
		if ( ! caps.edit ) {
			setRefs( [] );
		}
	}, [ caps, boot.limits.max_images ] );

	useEffect( () => {
		request( 'ai/images/styles' ).then( setStyles ).catch( () => {} );
	}, [] );

	const loadHistory = useCallback( async () => {
		historyRequest.current?.abort();
		const controller = new AbortController();
		historyRequest.current = controller;
		try {
			const r = await request( 'ai/images/history', {
				query: { ...filters, search: filters.search.trim(), favorite: filters.favorite ? 1 : '', saved: filters.saved ? 1 : '', page, per_page: 24 },
				signal: controller.signal,
			} );
			if ( ! controller.signal.aborted ) {
				setHistory( { ...r, loading: false } );
			}
		} catch ( e ) {
			if ( ! controller.signal.aborted ) {
				setHistory( ( h ) => ( { ...h, loading: false } ) );
				notify( e.message, 'error' );
			}
		}
	}, [ filters, page, notify ] );
	useEffect( () => {
		const t = setTimeout( loadHistory, 250 );
		return () => {
			clearTimeout( t );
			historyRequest.current?.abort();
		};
	}, [ loadHistory, historyRevision ] );

	const generate = async ( override ) => {
		const body = override || {
			provider: sel.provider,
			model: sel.model,
			prompt,
			negative_prompt: negative,
			style,
			aspect_ratio: ratio,
			quality,
			format,
			n: count,
			transparent,
			seed: seed === '' ? undefined : Number( seed ),
			images: refs.map( ( r ) => r.data ),
		};
		if ( ! body.prompt.trim() ) {
			return;
		}
		setBusy( true );
		setError( null );
		setPending( body.n || 1 );
		const controller = new AbortController();
		abortRef.current = controller;
		try {
			const r = await request( 'ai/images/generate', { method: 'POST', data: body, signal: controller.signal } );
			setResults( ( list ) => [ ...r.items, ...list ] );
			setPage( 1 );
			refreshHistory();
			notify( __( 'Image generated.', 'botisst-ai-chat-assistant' ) );
			return r;
		} catch ( e ) {
			if ( e.name === 'AbortError' ) {
				setError( { message: __( 'Generation cancelled. The provider may still complete and bill the request.', 'botisst-ai-chat-assistant' ), retry: true, type: 'warning' } );
			} else {
				setError( { message: e.message, retry: true } );
			}
		} finally {
			setBusy( false );
			setPending( 0 );
			abortRef.current = null;
		}
	};

	const enhance = async () => {
		setEnhancing( true );
		try {
			const r = await request( 'ai/images/enhance', { method: 'POST', data: { prompt, provider: textInit.provider, model: textInit.model } } );
			setPrompt( r.prompt );
		} catch ( e ) {
			notify( e.message, 'error' );
		} finally {
			setEnhancing( false );
		}
	};

	const addRefs = async ( files ) => {
		for ( const f of Array.from( files ) ) {
			if ( ! [ 'image/png', 'image/jpeg', 'image/webp' ].includes( f.type ) ) {
				notify( __( 'Reference images must be PNG, JPEG or WebP.', 'botisst-ai-chat-assistant' ), 'error' );
				continue;
			}
			if ( f.size > boot.limits.max_upload * 1024 * 1024 ) {
				notify( `${ f.name }: ${ __( 'too large.', 'botisst-ai-chat-assistant' ) }`, 'error' );
				continue;
			}
			setRefs( ( r ) => [ ...r, { name: f.name, data: '', preview: URL.createObjectURL( f ), file: f } ].slice( 0, 4 ) );
			const data = await fileToBase64( f );
			setRefs( ( r ) => r.map( ( x ) => ( x.file === f ? { ...x, data } : x ) ) );
		}
	};

	const toggleFav = async ( item ) => {
		try {
			await request( `ai/images/${ item.id }/favorite`, { method: 'POST', data: { favorite: ! item.favorite } } );
			const upd = ( list ) => list.map( ( i ) => ( i.id === item.id ? { ...i, favorite: ! i.favorite } : i ) );
			setResults( upd );
			setHistory( ( h ) => ( { ...h, items: upd( h.items ) } ) );
			setView( ( v ) => ( v && v.id === item.id ? { ...v, favorite: ! v.favorite } : v ) );
		} catch ( e ) {
			notify( e.message, 'error' );
		}
	};

	const removeItem = async ( item ) => {
		await request( `ai/images/${ item.id }`, { method: 'DELETE' } );
		setResults( ( l ) => l.filter( ( i ) => i.id !== item.id ) );
		setView( null );
		setDelItem( null );
		refreshHistory();
		notify( item.attachment_id ? __( 'History entry deleted. The Media Library image was kept.', 'botisst-ai-chat-assistant' ) : __( 'Image deleted.', 'botisst-ai-chat-assistant' ) );
	};

	const download = ( item ) => {
		const ext = item.mime.split( '/' )[ 1 ];
		downloadUrl( item.url, `botisst-${ item.id }.${ ext === 'jpeg' ? 'jpg' : ext }` );
	};

	const copyUrl = async ( item ) => {
		const ok = await copyText( item.url );
		notify( ok ? __( 'URL copied.', 'botisst-ai-chat-assistant' ) : __( 'Could not copy.', 'botisst-ai-chat-assistant' ), ok ? 'success' : 'error' );
	};

	const reuse = ( item ) => {
		setPrompt( item.prompt );
		setNegative( item.negative_prompt || '' );
		setStyle( item.style || '' );
		setSel( { provider: item.provider, model: item.model } );
		if ( item.params?.aspect_ratio ) {
			setTimeout( () => setRatio( item.params.aspect_ratio ), 0 );
		}
		setView( null );
		window.scrollTo( { top: 0 } );
	};

	const regenerate = ( item ) =>
		generate( { provider: item.provider, model: item.model, prompt: item.prompt, negative_prompt: item.negative_prompt, style: item.style, aspect_ratio: item.params?.aspect_ratio, quality: item.params?.quality, format: item.params?.format, n: 1, transparent: item.params?.transparent } ).then( () => setView( null ) );

	// Minimal card: just the image and a favorite star. Every other action is in the details popup.
	const card = ( item ) => (
		<div className="baca-card" key={ item.id }>
			<button type="button" className="baca-card__open" onClick={ () => setView( item ) } aria-label={ __( 'View image details', 'botisst-ai-chat-assistant' ) } title={ item.prompt }>
				<img className="baca-card__img" src={ item.url } alt={ item.prompt } loading="lazy" />
			</button>
			{ item.attachment_id > 0 && (
				<span className="baca-card__saved" title={ __( 'In Media Library', 'botisst-ai-chat-assistant' ) }>
					<span className="dashicons dashicons-yes-alt" aria-hidden="true" />
					<span className="screen-reader-text">{ __( 'In Media Library', 'botisst-ai-chat-assistant' ) }</span>
				</span>
			) }
			<IconButton className="baca-card__fav" icon={ item.favorite ? 'star-filled' : 'star-empty' } label={ item.favorite ? __( 'Remove favorite', 'botisst-ai-chat-assistant' ) : __( 'Add to favorites', 'botisst-ai-chat-assistant' ) } onClick={ () => toggleFav( item ) } active={ item.favorite } />
		</div>
	);

	const noModel = ! sel.model || ! caps;

	return (
		<div className="baca-ai-root">
			<AdminPageHeader
				title={ __( 'AI Image Generator', 'botisst-ai-chat-assistant' ) }
				description={ __( 'Generate images and review results from your image history.', 'botisst-ai-chat-assistant' ) }
			/>
			<div className="baca-img">
				<aside className="baca-side baca-img__side" aria-label={ __( 'Image settings', 'botisst-ai-chat-assistant' ) }>
					<div className="baca-section">
						<TextArea label={ __( 'Prompt', 'botisst-ai-chat-assistant' ) } rows={ 4 } value={ prompt } onChange={ setPrompt } placeholder={ __( 'Describe the image you want to create…', 'botisst-ai-chat-assistant' ) } />
						<div style={ { display: 'flex', gap: 6, flexWrap: 'wrap' } }>
							<Button size="sm" icon="lightbulb" busy={ enhancing } disabled={ ! prompt.trim() || ! textInit.model } onClick={ enhance } title={ textInit.model ? '' : __( 'Needs a configured text model', 'botisst-ai-chat-assistant' ) }>{ __( 'Enhance prompt', 'botisst-ai-chat-assistant' ) }</Button>
						</div>
						<div style={ { marginTop: 10 } }>
							<TextInput label={ __( 'Exclude (optional)', 'botisst-ai-chat-assistant' ) } value={ negative } onChange={ setNegative } help={ __( 'Added to the prompt as “Avoid: …”. These models have no native negative-prompt field.', 'botisst-ai-chat-assistant' ) } />
						</div>
					</div>
					<div className="baca-section">
						<ModelPicker boot={ boot } kind="image" provider={ sel.provider } model={ sel.model } onChange={ setSel } />
					</div>
					<div className="baca-section">
						<div className="baca-field__row" style={ { marginBottom: 6 } }>
							<h2 className="baca-panel-title" style={ { margin: 0 } }>{ __( 'Style', 'botisst-ai-chat-assistant' ) }</h2>
							<Button size="sm" onClick={ () => setStyleEditor( true ) }>{ __( 'Edit presets', 'botisst-ai-chat-assistant' ) }</Button>
						</div>
						<div className="baca-styles" role="group" aria-label={ __( 'Style presets', 'botisst-ai-chat-assistant' ) }>
							{ styles.map( ( s ) => (
								<button key={ s.id } type="button" className="baca-style" aria-pressed={ style === s.id } title={ s.suffix } onClick={ () => setStyle( style === s.id ? '' : s.id ) }>{ s.label }</button>
							) ) }
						</div>
						<p className="baca-field__help">{ __( 'Styles add descriptive wording to your prompt; they are not native model modes.', 'botisst-ai-chat-assistant' ) }</p>
					</div>
					{ caps && (
						<div className="baca-section">
							<Select label={ __( 'Aspect ratio', 'botisst-ai-chat-assistant' ) } value={ ratio } onChange={ setRatio } options={ caps.aspect_ratios.map( ( r ) => ( { value: r, label: r } ) ) } />
							<Select label={ __( 'Number of images', 'botisst-ai-chat-assistant' ) } value={ String( count ) } onChange={ ( v ) => setCount( Number( v ) ) } options={ Array.from( { length: Math.min( caps.max_n, boot.limits.max_images ) }, ( _, i ) => ( { value: String( i + 1 ), label: String( i + 1 ) } ) ) } />
							{ hasOutputOptions && (
								<details className="baca-img__options">
									<summary>{ __( 'More output options', 'botisst-ai-chat-assistant' ) }</summary>
									{ caps.qualities.length > 0 && <Select label={ __( 'Quality', 'botisst-ai-chat-assistant' ) } value={ quality } onChange={ setQuality } options={ caps.qualities.map( ( q ) => ( { value: q, label: q } ) ) } /> }
									{ caps.formats.length > 1 && <Select label={ __( 'Output format', 'botisst-ai-chat-assistant' ) } value={ format } onChange={ setFormat } options={ caps.formats.map( ( f ) => ( { value: f, label: f.replace( 'image/', '' ).toUpperCase() } ) ) } /> }
									{ caps.transparent && <Toggle label={ __( 'Transparent background', 'botisst-ai-chat-assistant' ) } checked={ transparent } onChange={ setTransparent } /> }
									{ caps.seed && <TextInput label={ __( 'Seed (optional)', 'botisst-ai-chat-assistant' ) } type="number" value={ seed } onChange={ setSeed } /> }
								</details>
							) }
						</div>
					) }
					{ caps?.edit && (
						<div className="baca-section">
							<h2 className="baca-panel-title">{ __( 'Reference images', 'botisst-ai-chat-assistant' ) }</h2>
							<input ref={ refInput } type="file" hidden multiple accept="image/png,image/jpeg,image/webp" onChange={ ( e ) => { addRefs( e.target.files ); e.target.value = ''; } } />
							<div style={ { display: 'flex', gap: 6, flexWrap: 'wrap' } }>
								{ refs.map( ( r, i ) => (
									<span key={ i } className="baca-chip"><img src={ r.preview } alt="" />{ r.name }<button type="button" aria-label={ __( 'Remove reference image', 'botisst-ai-chat-assistant' ) } onClick={ () => setRefs( refs.filter( ( _, j ) => j !== i ) ) }>×</button></span>
								) ) }
							</div>
							<Button size="sm" icon="plus" onClick={ () => refInput.current?.click() } disabled={ refs.length >= 4 }>{ __( 'Add reference image', 'botisst-ai-chat-assistant' ) }</Button>
							<p className="baca-field__help">{ __( 'Reference images guide the result (image-to-image).', 'botisst-ai-chat-assistant' ) }</p>
						</div>
					) }
					<div className="baca-section">
						{ busy ? (
							<Button style={ { width: '100%' } } onClick={ () => abortRef.current?.abort() }>{ __( 'Cancel', 'botisst-ai-chat-assistant' ) }</Button>
						) : (
							<Button variant="primary" style={ { width: '100%' } } icon="images-alt2" disabled={ noModel || ! prompt.trim() || ( refs.some( ( r ) => ! r.data ) ) } onClick={ () => generate() }>{ __( 'Generate', 'botisst-ai-chat-assistant' ) }</Button>
						) }
					</div>
				</aside>

				<main className="baca-img__main">
					{ error && (
						<Notice type={ error.type || 'error' } onDismiss={ () => setError( null ) }>
							{ error.message } { error.retry && ! busy && <Button size="sm" onClick={ () => generate() }>{ __( 'Retry', 'botisst-ai-chat-assistant' ) }</Button> }
						</Notice>
					) }
					{ ! boot.providers.some( ( p ) => p.configured ) && <Notice type="warning">{ __( 'Add an API key to generate images.', 'botisst-ai-chat-assistant' ) } <a href={ window.baca_ai.providers_url }>{ __( 'Open AI Providers', 'botisst-ai-chat-assistant' ) }</a></Notice> }
					{ boot.providers.some( ( p ) => p.configured ) && ! Object.values( boot.models ).flat().some( ( m ) => m.image ) && <Notice type="warning">{ __( 'None of your configured providers offer an image model for this API key.', 'botisst-ai-chat-assistant' ) }</Notice> }

					<h2 className="baca-panel-title">{ __( 'Results', 'botisst-ai-chat-assistant' ) }</h2>
					{ ! results.length && ! pending && <EmptyState icon="format-image" title={ __( 'Your images appear here', 'botisst-ai-chat-assistant' ) }>{ __( 'Write a prompt, pick a style and press Generate.', 'botisst-ai-chat-assistant' ) }</EmptyState> }
					<div className="baca-grid baca-grid--results">
						{ pending > 0 && Array.from( { length: pending } ).map( ( _, i ) => <div className="baca-card" key={ 'p' + i } aria-busy="true"><div className="baca-card__skeleton" /><span className="baca-card__status">{ __( 'Generating…', 'botisst-ai-chat-assistant' ) }</span></div> ) }
						{ results.map( card ) }
					</div>

					<h2 className="baca-panel-title" style={ { marginTop: 28 } }>{ __( 'History', 'botisst-ai-chat-assistant' ) }</h2>
					<div className="baca-filters">
						<input className="baca-input" type="search" aria-label={ __( 'Search image prompts', 'botisst-ai-chat-assistant' ) } placeholder={ __( 'Search image prompts…', 'botisst-ai-chat-assistant' ) } value={ filters.search } onChange={ ( e ) => { setPage( 1 ); setFilters( { ...filters, search: e.target.value } ); } } />
						<select className="baca-input" aria-label={ __( 'Filter by provider', 'botisst-ai-chat-assistant' ) } value={ filters.provider } onChange={ ( e ) => { setPage( 1 ); setFilters( { ...filters, provider: e.target.value, model: '' } ); } }>
							<option value="">{ __( 'All providers', 'botisst-ai-chat-assistant' ) }</option>
							{ boot.providers.map( ( p ) => <option key={ p.id } value={ p.id }>{ p.label }</option> ) }
						</select>
						<select className="baca-input" aria-label={ __( 'Filter by model', 'botisst-ai-chat-assistant' ) } value={ filters.model } onChange={ ( e ) => { setPage( 1 ); setFilters( { ...filters, model: e.target.value } ); } }>
							<option value="">{ __( 'All models', 'botisst-ai-chat-assistant' ) }</option>
							{ Object.values( boot.models ).flat().filter( ( m ) => m.image && ( ! filters.provider || m.provider === filters.provider ) ).map( ( m ) => <option key={ m.provider + m.id } value={ m.id }>{ m.name || m.id }</option> ) }
						</select>
						<input className="baca-input" type="date" aria-label={ __( 'From date', 'botisst-ai-chat-assistant' ) } value={ filters.from } onChange={ ( e ) => { setPage( 1 ); setFilters( { ...filters, from: e.target.value } ); } } />
						<input className="baca-input" type="date" aria-label={ __( 'To date', 'botisst-ai-chat-assistant' ) } value={ filters.to } onChange={ ( e ) => { setPage( 1 ); setFilters( { ...filters, to: e.target.value } ); } } />
						<label><input type="checkbox" checked={ filters.favorite } onChange={ ( e ) => { setPage( 1 ); setFilters( { ...filters, favorite: e.target.checked } ); } } /> { __( 'Favorites', 'botisst-ai-chat-assistant' ) }</label>
						<label><input type="checkbox" checked={ filters.saved } onChange={ ( e ) => { setPage( 1 ); setFilters( { ...filters, saved: e.target.checked } ); } } /> { __( 'Saved to library', 'botisst-ai-chat-assistant' ) }</label>
					</div>
					{ history.loading && <Skeleton lines={ 4 } height={ 60 } /> }
					{ ! history.loading && ! history.items.length && (
						<EmptyState icon="images-alt2" title={ historyFiltered ? __( 'No matching images', 'botisst-ai-chat-assistant' ) : __( 'No images yet', 'botisst-ai-chat-assistant' ) }>
							{ historyFiltered ? __( 'Try a different search or change the filters.', 'botisst-ai-chat-assistant' ) : __( 'Generated images are listed here so you can reuse, favorite or save them.', 'botisst-ai-chat-assistant' ) }
						</EmptyState>
					) }
					<div className="baca-grid">{ history.items.map( card ) }</div>
					{ history.pages > 1 && (
						<div style={ { display: 'flex', justifyContent: 'center', gap: 8, marginTop: 16, alignItems: 'center' } }>
							<Button size="sm" disabled={ page <= 1 } onClick={ () => setPage( page - 1 ) }>{ __( 'Previous', 'botisst-ai-chat-assistant' ) }</Button>
							<span>{ page } / { history.pages }</span>
							<Button size="sm" disabled={ page >= history.pages } onClick={ () => setPage( page + 1 ) }>{ __( 'Next', 'botisst-ai-chat-assistant' ) }</Button>
						</div>
					) }
				</main>
			</div>

			{ view && (
				<Modal title={ __( 'Image details', 'botisst-ai-chat-assistant' ) } wide onClose={ () => setView( null ) }>
					<div className="baca-viewer">
						<img src={ view.url } alt={ view.prompt } />
						<div>
							<dl className="baca-stats">
								<div><dt>{ __( 'Model', 'botisst-ai-chat-assistant' ) }</dt><dd>{ view.provider } / { view.model }</dd></div>
								<div><dt>{ __( 'Dimensions', 'botisst-ai-chat-assistant' ) }</dt><dd>{ view.width }×{ view.height }</dd></div>
								<div><dt>{ __( 'Generation time', 'botisst-ai-chat-assistant' ) }</dt><dd>{ fmtMs( view.duration_ms ) }</dd></div>
								<div><dt>{ __( 'Estimated cost', 'botisst-ai-chat-assistant' ) }</dt><dd>{ fmtCost( view.cost ) }</dd></div>
								<div><dt>{ __( 'Created', 'botisst-ai-chat-assistant' ) }</dt><dd>{ new Date( view.created_at ).toLocaleString() }</dd></div>
							</dl>
							<h3 style={ { fontSize: 13 } }>{ __( 'Prompt', 'botisst-ai-chat-assistant' ) }</h3>
							<p style={ { whiteSpace: 'pre-wrap' } }>{ view.prompt }</p>
							<div className="baca-viewer__actions">
								{ view.attachment_id > 0 ? (
									<a className="baca-btn baca-btn-primary baca-btn-sm" href={ `${ window.baca_ai.admin_url }post.php?post=${ view.attachment_id }&action=edit` }>
										<span className="dashicons dashicons-admin-media" aria-hidden="true" />{ __( 'Open in Media Library', 'botisst-ai-chat-assistant' ) }
									</a>
								) : (
									<Button size="sm" variant="primary" icon="admin-media" onClick={ () => { setSaving( view ); setView( null ); } }>{ __( 'Save to Media Library', 'botisst-ai-chat-assistant' ) }</Button>
								) }
								<Button size="sm" icon="download" onClick={ () => download( view ) }>{ __( 'Download', 'botisst-ai-chat-assistant' ) }</Button>
								<Button size="sm" icon="admin-links" onClick={ () => copyUrl( view ) }>{ __( 'Copy URL', 'botisst-ai-chat-assistant' ) }</Button>
								<Button size="sm" icon={ view.favorite ? 'star-filled' : 'star-empty' } aria-pressed={ !! view.favorite } onClick={ () => toggleFav( view ) }>{ view.favorite ? __( 'Favorited', 'botisst-ai-chat-assistant' ) : __( 'Favorite', 'botisst-ai-chat-assistant' ) }</Button>
							</div>
							<div className="baca-viewer__actions">
								<Button size="sm" icon="controls-repeat" onClick={ () => reuse( view ) }>{ __( 'Reuse prompt', 'botisst-ai-chat-assistant' ) }</Button>
								<Button size="sm" icon="update" onClick={ () => regenerate( view ) } disabled={ busy }>{ __( 'Regenerate', 'botisst-ai-chat-assistant' ) }</Button>
								<Button size="sm" icon="edit" onClick={ () => { setEditing( view ); setView( null ); } }>{ __( 'Edit', 'botisst-ai-chat-assistant' ) }</Button>
								<Button size="sm" variant="danger" icon="trash" className="baca-viewer__delete" onClick={ () => setDelItem( view ) }>{ __( 'Delete', 'botisst-ai-chat-assistant' ) }</Button>
							</div>
						</div>
					</div>
				</Modal>
			) }
			{ saving && <SaveDialog item={ saving } textInit={ textInit } notify={ notify } onClose={ () => setSaving( null ) } onSaved={ ( r ) => { const upd = ( l ) => l.map( ( i ) => ( i.id === saving.id ? { ...i, attachment_id: r.attachment_id, url: r.url } : i ) ); setResults( upd ); setHistory( ( h ) => ( { ...h, items: upd( h.items ) } ) ); setSaving( null ); } } /> }
			{ editing && <EditDialog item={ editing } caps={ caps } sel={ sel } onClose={ () => setEditing( null ) } onDone={ ( items ) => { setResults( ( l ) => [ ...items, ...l ] ); setEditing( null ); refreshHistory(); notify( __( 'Edited image created.', 'botisst-ai-chat-assistant' ) ); } } /> }
			{ delItem && <Confirm title={ __( 'Delete from history?', 'botisst-ai-chat-assistant' ) } message={ delItem.attachment_id ? __( 'This removes the history entry only. The image stays in your Media Library.', 'botisst-ai-chat-assistant' ) : __( 'This permanently deletes the generated image.', 'botisst-ai-chat-assistant' ) } confirmLabel={ __( 'Delete', 'botisst-ai-chat-assistant' ) } onCancel={ () => setDelItem( null ) } onConfirm={ () => removeItem( delItem ) } /> }
			{ styleEditor && <StyleEditor styles={ styles } onClose={ () => setStyleEditor( false ) } onSave={ setStyles } notify={ notify } /> }
			{ toasts }
		</div>
	);
}

/* ---------------------- Save to Media Library ---------------------- */

function SaveDialog( { item, textInit, notify, onClose, onSaved } ) {
	const [ f, setF ] = useState( { title: '', alt: '', caption: '', description: '' } );
	const [ ai, setAi ] = useState( false );
	const [ busy, setBusy ] = useState( false );
	const gen = async () => {
		setAi( true );
		try {
			const r = await request( `ai/images/${ item.id }/describe`, { method: 'POST', data: { provider: textInit.provider, model: textInit.model } } );
			setF( r.meta );
		} catch ( e ) {
			notify( e.message, 'error' );
		} finally {
			setAi( false );
		}
	};
	const save = async () => {
		setBusy( true );
		try {
			const r = await request( `ai/images/${ item.id }/save`, { method: 'POST', data: f } );
			notify( __( 'Saved to the Media Library.', 'botisst-ai-chat-assistant' ) );
			onSaved( r );
		} catch ( e ) {
			notify( e.message, 'error' );
			setBusy( false );
		}
	};
	return (
		<Modal title={ __( 'Save to Media Library', 'botisst-ai-chat-assistant' ) } onClose={ onClose } footer={ <><Button onClick={ onClose }>{ __( 'Cancel', 'botisst-ai-chat-assistant' ) }</Button><Button variant="primary" busy={ busy } onClick={ save }>{ __( 'Save', 'botisst-ai-chat-assistant' ) }</Button></> }>
			<Button size="sm" icon="admin-customizer" busy={ ai } onClick={ gen } disabled={ ! textInit.model }>{ __( 'Generate title, alt text, caption & description with AI', 'botisst-ai-chat-assistant' ) }</Button>
			<div style={ { marginTop: 12 } }>
				<TextInput label={ __( 'Title', 'botisst-ai-chat-assistant' ) } value={ f.title } onChange={ ( v ) => setF( { ...f, title: v } ) } />
				<TextInput label={ __( 'Alt text', 'botisst-ai-chat-assistant' ) } value={ f.alt } onChange={ ( v ) => setF( { ...f, alt: v } ) } />
				<TextInput label={ __( 'Caption', 'botisst-ai-chat-assistant' ) } value={ f.caption } onChange={ ( v ) => setF( { ...f, caption: v } ) } />
				<TextArea label={ __( 'Description', 'botisst-ai-chat-assistant' ) } rows={ 3 } value={ f.description } onChange={ ( v ) => setF( { ...f, description: v } ) } />
			</div>
		</Modal>
	);
}

/* ------------------------------ Style editor ------------------------------ */

function StyleEditor( { styles, onClose, onSave, notify } ) {
	const [ list, setList ] = useState( styles.map( ( s ) => ( { ...s } ) ) );
	const save = async () => {
		try {
			onSave( await request( 'ai/images/styles', { method: 'POST', data: { styles: list } } ) );
			onClose();
		} catch ( e ) {
			notify( e.message, 'error' );
		}
	};
	const reset = async () => {
		onSave( await request( 'ai/images/styles', { method: 'POST', data: { reset: true } } ) );
		onClose();
	};
	return (
		<Modal title={ __( 'Edit style presets', 'botisst-ai-chat-assistant' ) } wide onClose={ onClose } footer={ <><Button onClick={ reset }>{ __( 'Reset to defaults', 'botisst-ai-chat-assistant' ) }</Button><Button variant="primary" onClick={ save }>{ __( 'Save', 'botisst-ai-chat-assistant' ) }</Button></> }>
			{ list.map( ( s, i ) => (
				<div key={ i } style={ { display: 'grid', gridTemplateColumns: '160px 1fr auto', gap: 6, marginBottom: 6 } }>
					<input className="baca-input" aria-label={ __( 'Style name', 'botisst-ai-chat-assistant' ) } value={ s.label } onChange={ ( e ) => setList( list.map( ( x, j ) => ( j === i ? { ...x, label: e.target.value, id: x.id || e.target.value.toLowerCase().replace( /\W+/g, '-' ) } : x ) ) ) } />
					<input className="baca-input" aria-label={ __( 'Prompt wording', 'botisst-ai-chat-assistant' ) } value={ s.suffix } onChange={ ( e ) => setList( list.map( ( x, j ) => ( j === i ? { ...x, suffix: e.target.value } : x ) ) ) } />
					<IconButton icon="trash" label={ __( 'Remove style', 'botisst-ai-chat-assistant' ) } onClick={ () => setList( list.filter( ( _, j ) => j !== i ) ) } />
				</div>
			) ) }
			<Button size="sm" icon="plus" onClick={ () => setList( [ ...list, { id: '', label: '', suffix: '' } ] ) }>{ __( 'Add style', 'botisst-ai-chat-assistant' ) }</Button>
		</Modal>
	);
}

/* ------------------------------ Image editing ------------------------------ */

function EditDialog( { item, caps, sel, onClose, onDone } ) {
	const modes = useMemo(
		() => [
			{ id: 'instruct', label: __( 'Edit with instructions', 'botisst-ai-chat-assistant' ), needs: 'edit', hint: __( 'Describe the change, e.g. “make it night time”.', 'botisst-ai-chat-assistant' ) },
			{ id: 'variation', label: __( 'Create variations', 'botisst-ai-chat-assistant' ), needs: 'edit', hint: __( 'Generates a new take on this image.', 'botisst-ai-chat-assistant' ), fixed: 'Create a variation of this image, keeping the same subject, style and composition but changing details.' },
			{ id: 'background', label: __( 'Replace background', 'botisst-ai-chat-assistant' ), needs: 'edit', hint: __( 'Describe the new background.', 'botisst-ai-chat-assistant' ), prefix: 'Keep the main subject exactly as is and replace the background with: ' },
			{ id: 'remove-bg', label: __( 'Remove background', 'botisst-ai-chat-assistant' ), needs: 'transparent', hint: __( 'Outputs the subject on a transparent background.', 'botisst-ai-chat-assistant' ), fixed: 'Remove the background completely. Keep the main subject unchanged on a fully transparent background.' },
			{ id: 'inpaint', label: __( 'Inpaint (paint over an area)', 'botisst-ai-chat-assistant' ), needs: 'mask', hint: __( 'Paint the area to change, then describe what should appear there.', 'botisst-ai-chat-assistant' ) },
			{ id: 'outpaint', label: __( 'Outpaint (extend the image)', 'botisst-ai-chat-assistant' ), needs: 'mask', hint: __( 'Extends the canvas and fills the new area.', 'botisst-ai-chat-assistant' ) },
			{ id: 'upscale', label: __( 'Upscale', 'botisst-ai-chat-assistant' ), needs: 'never', hint: '' },
		],
		[]
	);
	const supported = ( m ) => m.needs === 'never' ? false : m.needs === 'edit' ? !! caps?.edit : m.needs === 'mask' ? !! caps?.mask : m.needs === 'transparent' ? !! ( caps?.edit && caps?.transparent ) : false;
	const first = modes.find( supported );
	const [ mode, setMode ] = useState( first?.id || 'instruct' );
	const [ text, setText ] = useState( '' );
	const [ dir, setDir ] = useState( 'right' );
	const [ amount, setAmount ] = useState( 0.5 );
	const [ busy, setBusy ] = useState( false );
	const [ err, setErr ] = useState( '' );
	const [ img, setImg ] = useState( null );
	const [ brush, setBrush ] = useState( 40 );
	const view = useRef();
	const overlay = useRef();
	const drawing = useRef( false );
	const m = modes.find( ( x ) => x.id === mode );

	useEffect( () => {
		loadImage( item.url + ( item.url.includes( '?' ) ? '&' : '?' ) + 'cb=' + Date.now() ).then( setImg ).catch( ( e ) => setErr( e.message ) );
	}, [ item.url ] );

	// Prepare the inpaint painting surface.
	useEffect( () => {
		if ( mode !== 'inpaint' || ! img || ! view.current ) {
			return;
		}
		const { w, h } = fitSize( img.naturalWidth, img.naturalHeight, 768 );
		view.current.width = w;
		view.current.height = h;
		view.current.getContext( '2d' ).drawImage( img, 0, 0, w, h );
		overlay.current = document.createElement( 'canvas' );
		overlay.current.width = w;
		overlay.current.height = h;
	}, [ mode, img ] );

	const paint = ( e ) => {
		if ( ! drawing.current || ! overlay.current ) {
			return;
		}
		const rect = view.current.getBoundingClientRect();
		const x = ( ( e.clientX - rect.left ) / rect.width ) * view.current.width;
		const y = ( ( e.clientY - rect.top ) / rect.height ) * view.current.height;
		[ overlay.current.getContext( '2d' ), view.current.getContext( '2d' ) ].forEach( ( ctx, i ) => {
			ctx.fillStyle = i === 0 ? '#000' : 'rgba(99,102,241,0.55)';
			ctx.beginPath();
			ctx.arc( x, y, brush / 2, 0, Math.PI * 2 );
			ctx.fill();
		} );
	};

	const run = async () => {
		setBusy( true );
		setErr( '' );
		try {
			const base = { provider: sel.provider, model: sel.model, n: 1, style: '' };
			const pre = m.fixed || ( m.prefix || '' ) + text;
			let body;
			if ( mode === 'inpaint' ) {
				const { w, h } = { w: view.current.width, h: view.current.height };
				const original = imageToCanvas( img, w, h );
				body = { ...base, prompt: text, images: [ await canvasToBase64( original ) ], mask: await canvasToBase64( overlayToMask( overlay.current ) ) };
			} else if ( mode === 'outpaint' ) {
				const { image, mask } = buildOutpaint( img, dir, amount );
				body = { ...base, prompt: `Extend the image naturally into the transparent area. ${ text }`, images: [ await canvasToBase64( image ) ], mask: await canvasToBase64( mask ) };
			} else {
				const { w, h } = fitSize( img.naturalWidth, img.naturalHeight, 1024 );
				body = { ...base, prompt: pre, images: [ await canvasToBase64( imageToCanvas( img, w, h ) ) ], transparent: mode === 'remove-bg', format: mode === 'remove-bg' ? 'image/png' : undefined };
			}
			const r = await request( 'ai/images/generate', { method: 'POST', data: body } );
			onDone( r.items );
		} catch ( e ) {
			setErr( e.message );
			setBusy( false );
		}
	};

	const needsText = ! m.fixed && mode !== 'outpaint' ? true : false;
	const disabled = ! supported( m ) || ! img || ( needsText && ! text.trim() );

	return (
		<Modal title={ __( 'Edit image', 'botisst-ai-chat-assistant' ) } wide onClose={ onClose } footer={ <><Button onClick={ onClose }>{ __( 'Cancel', 'botisst-ai-chat-assistant' ) }</Button><Button variant="primary" busy={ busy } disabled={ disabled } onClick={ run }>{ __( 'Apply', 'botisst-ai-chat-assistant' ) }</Button></> }>
			{ ! caps?.edit && <Notice type="warning">{ __( 'The selected model does not support image editing. Choose an editing-capable model (for example gpt-image-1 or a Gemini image model) in the settings panel, then reopen this dialog.', 'botisst-ai-chat-assistant' ) }</Notice> }
			<Select label={ __( 'Edit type', 'botisst-ai-chat-assistant' ) } value={ mode } onChange={ setMode } options={ modes.map( ( x ) => ( { value: x.id, label: x.label + ( supported( x ) ? '' : ` — ${ __( 'not supported by this model', 'botisst-ai-chat-assistant' ) }` ), disabled: ! supported( x ) } ) ) } />
			{ m.hint && <p className="baca-field__help">{ m.hint }</p> }
			{ mode === 'inpaint' && (
				<>
					<canvas ref={ view } className="baca-maskcanvas" onPointerDown={ ( e ) => { drawing.current = true; e.currentTarget.setPointerCapture( e.pointerId ); paint( e ); } } onPointerMove={ paint } onPointerUp={ () => { drawing.current = false; } } aria-label={ __( 'Paint the area to change', 'botisst-ai-chat-assistant' ) } />
					<div className="baca-field" style={ { marginTop: 8 } }>
						<label className="baca-field__label" htmlFor="baca-brush">{ __( 'Brush size', 'botisst-ai-chat-assistant' ) }</label>
						<input id="baca-brush" className="baca-range" type="range" min={ 10 } max={ 120 } value={ brush } onChange={ ( e ) => setBrush( Number( e.target.value ) ) } />
					</div>
				</>
			) }
			{ mode === 'outpaint' && (
				<div style={ { display: 'flex', gap: 8 } }>
					<Select label={ __( 'Direction', 'botisst-ai-chat-assistant' ) } value={ dir } onChange={ setDir } options={ [ [ 'right', 'Right' ], [ 'left', 'Left' ], [ 'top', 'Top' ], [ 'bottom', 'Bottom' ], [ 'all', 'All sides' ] ].map( ( [ v, l ] ) => ( { value: v, label: l } ) ) } />
					<Select label={ __( 'Extend by', 'botisst-ai-chat-assistant' ) } value={ String( amount ) } onChange={ ( v ) => setAmount( Number( v ) ) } options={ [ [ '0.25', '25%' ], [ '0.5', '50%' ], [ '1', '100%' ] ].map( ( [ v, l ] ) => ( { value: v, label: l } ) ) } />
				</div>
			) }
			{ ! m.fixed && <TextArea label={ mode === 'outpaint' ? __( 'What should appear in the new area? (optional)', 'botisst-ai-chat-assistant' ) : __( 'Instructions', 'botisst-ai-chat-assistant' ) } rows={ 3 } value={ text } onChange={ setText } /> }
			{ err && <Notice type="error">{ err }</Notice> }
		</Modal>
	);
}
