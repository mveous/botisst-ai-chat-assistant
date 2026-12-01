import { useState, useMemo, useEffect } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { Button, PanelBody, SelectControl, TextareaControl, Notice, Spinner } from '@wordpress/components';
import { request } from '../shared/api';
import { applyImage } from './editor';

/**
 * Image generation inside the editor. Reuses the shared Image Generator
 * backend (ai/images/*): history, Media Library saving and cost tracking are
 * identical to the standalone studio.
 */
export default function CopilotImages( { boot, cfg, getContext, textSel } ) {
	const imageModels = useMemo(
		() => boot.providers.filter( ( p ) => p.configured ).flatMap( ( p ) => ( boot.models[ p.id ] || [] ).filter( ( m ) => m.image ).map( ( m ) => ( { ...m, provider: p.id, label: `${ p.label }: ${ m.name || m.id }` } ) ) ),
		[ boot ]
	);
	const [ key, setKey ] = useState( () => {
		const d = boot.defaults.image_model;
		const m = imageModels.find( ( x ) => x.id === d ) || imageModels[ 0 ];
		return m ? `${ m.provider }|${ m.id }` : '';
	} );
	const [ prompt, setPrompt ] = useState( '' );
	const [ ratio, setRatio ] = useState( '' );
	const [ n, setN ] = useState( '1' );
	const [ busy, setBusy ] = useState( false );
	const [ error, setError ] = useState( '' );
	const [ items, setItems ] = useState( [] );
	const [ saved, setSaved ] = useState( {} );
	const [ note, setNote ] = useState( '' );
	const [ working, setWorking ] = useState( 0 );

	const [ provider, model ] = key.split( '|' );
	const meta = imageModels.find( ( m ) => m.provider === provider && m.id === model );
	const caps = meta?.image_caps;

	useEffect( () => {
		if ( caps ) {
			setRatio( ( r ) => ( caps.aspect_ratios.includes( r ) ? r : caps.aspect_ratios[ 0 ] ) );
			setN( ( v ) => String( Math.min( Number( v ), caps.max_n, boot.limits.max_images ) ) );
		}
	}, [ caps, boot.limits.max_images ] );

	if ( ! imageModels.length ) {
		return (
			<PanelBody title={ __( 'AI Images', 'botisst-ai-chat-assistant' ) } initialOpen={ false }>
				<p className="description">{ __( 'No image-capable model is available for your configured providers.', 'botisst-ai-chat-assistant' ) }</p>
			</PanelBody>
		);
	}

	const fromText = ( source ) => {
		const c = getContext();
		const base = source === 'selection' ? c.selection || c.block : source === 'article' ? c.post : c.title;
		if ( ! base ) {
			setError( __( 'There is no text to use. Select some text or write something first.', 'botisst-ai-chat-assistant' ) );
			return;
		}
		setError( '' );
		setPrompt( `An illustration for this content (no text in the image): ${ base.slice( 0, 800 ) }` );
	};

	const generate = async () => {
		setBusy( true );
		setError( '' );
		try {
			const r = await request( 'ai/images/generate', { method: 'POST', data: { provider, model, prompt, aspect_ratio: ratio, n: Number( n ) } } );
			setItems( r.items );
		} catch ( e ) {
			setError( e.message );
		} finally {
			setBusy( false );
		}
	};

	const ensureSaved = async ( item ) => {
		if ( saved[ item.id ] ) {
			return saved[ item.id ];
		}
		const postId = getContext().postId;
		let meta2 = {};
		try {
			meta2 = ( await request( `ai/images/${ item.id }/describe`, { method: 'POST', data: { provider: textSel.provider, model: textSel.model } } ) ).meta;
		} catch ( e ) {
			// Alt text generation is best-effort; saving continues without it.
		}
		const r = await request( `ai/images/${ item.id }/save`, { method: 'POST', data: { ...meta2, post_id: postId } } );
		const att = { attachment_id: r.attachment_id, url: r.url, alt: r.alt || meta2.alt || '' };
		setSaved( ( s ) => ( { ...s, [ item.id ]: att } ) );
		return att;
	};

	const insert = async ( item, mode ) => {
		setWorking( item.id );
		setError( '' );
		try {
			const att = await ensureSaved( item );
			applyImage( att, mode );
			setNote( mode === 'featured' ? __( 'Featured image set. Use Undo to revert.', 'botisst-ai-chat-assistant' ) : __( 'Image added. It is saved in your Media Library.', 'botisst-ai-chat-assistant' ) );
		} catch ( e ) {
			setError( e.message );
		} finally {
			setWorking( 0 );
		}
	};

	return (
		<PanelBody title={ __( 'AI Images', 'botisst-ai-chat-assistant' ) } initialOpen={ false }>
			<SelectControl __nextHasNoMarginBottom label={ __( 'Image model', 'botisst-ai-chat-assistant' ) } value={ key } options={ imageModels.map( ( m ) => ( { value: `${ m.provider }|${ m.id }`, label: m.label } ) ) } onChange={ setKey } />
			<div className="baca-cp-btnrow">
				<Button size="small" variant="secondary" onClick={ () => fromText( 'selection' ) }>{ __( 'From selected text', 'botisst-ai-chat-assistant' ) }</Button>
				<Button size="small" variant="secondary" onClick={ () => fromText( 'article' ) }>{ __( 'From article', 'botisst-ai-chat-assistant' ) }</Button>
				<Button size="small" variant="secondary" onClick={ () => fromText( 'title' ) }>{ __( 'From title', 'botisst-ai-chat-assistant' ) }</Button>
			</div>
			<TextareaControl __nextHasNoMarginBottom rows={ 4 } label={ __( 'Image prompt', 'botisst-ai-chat-assistant' ) } value={ prompt } onChange={ setPrompt } placeholder={ __( 'Describe the image…', 'botisst-ai-chat-assistant' ) } />
			{ caps && (
				<>
					<SelectControl __nextHasNoMarginBottom label={ __( 'Aspect ratio', 'botisst-ai-chat-assistant' ) } value={ ratio } options={ caps.aspect_ratios.map( ( r ) => ( { value: r, label: r } ) ) } onChange={ setRatio } />
					<SelectControl __nextHasNoMarginBottom label={ __( 'Images', 'botisst-ai-chat-assistant' ) } value={ n } options={ Array.from( { length: Math.min( caps.max_n, boot.limits.max_images, 4 ) }, ( _, i ) => ( { value: String( i + 1 ), label: String( i + 1 ) } ) ) } onChange={ setN } />
				</>
			) }
			<div className="baca-cp-btnrow">
				<Button variant="primary" isBusy={ busy } disabled={ busy || ! prompt.trim() } onClick={ generate }>{ items.length ? __( 'Regenerate', 'botisst-ai-chat-assistant' ) : __( 'Generate image', 'botisst-ai-chat-assistant' ) }</Button>
			</div>
			{ busy && <p><Spinner /> { __( 'Generating…', 'botisst-ai-chat-assistant' ) }</p> }
			{ error && <Notice status="error" onRemove={ () => setError( '' ) }>{ error }</Notice> }
			{ note && <Notice status="success" onRemove={ () => setNote( '' ) }>{ note }</Notice> }
			<div className="baca-cp-images" style={ { marginTop: 8 } }>
				{ items.map( ( it ) => (
					<div key={ it.id }>
						<img src={ it.url } alt={ it.prompt } />
						<div className="baca-cp-btnrow">
							<Button size="small" variant="secondary" isBusy={ working === it.id } disabled={ !! working } onClick={ () => insert( it, 'image' ) }>{ __( 'Insert', 'botisst-ai-chat-assistant' ) }</Button>
							<Button size="small" variant="tertiary" disabled={ !! working } onClick={ () => insert( it, 'replace' ) }>{ __( 'Replace image', 'botisst-ai-chat-assistant' ) }</Button>
							<Button size="small" variant="tertiary" disabled={ !! working } onClick={ () => insert( it, 'cover' ) }>{ __( 'As cover', 'botisst-ai-chat-assistant' ) }</Button>
							<Button size="small" variant="tertiary" disabled={ !! working || ! cfg.can_upload } onClick={ () => insert( it, 'featured' ) }>{ __( 'Featured', 'botisst-ai-chat-assistant' ) }</Button>
						</div>
					</div>
				) ) }
			</div>
			<p className="description">{ __( 'Inserting saves the image to your Media Library with AI-generated alt text.', 'botisst-ai-chat-assistant' ) }</p>
		</PanelBody>
	);
}
