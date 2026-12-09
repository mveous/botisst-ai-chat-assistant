/**
 * Client-side canvas helpers for image editing (masks, outpainting).
 * Everything runs in the browser; only the final PNG/JPEG bytes are sent
 * to the server, which validates them again.
 */

export const loadImage = ( src ) =>
	new Promise( ( resolve, reject ) => {
		const img = new window.Image();
		img.crossOrigin = 'anonymous';
		img.onload = () => resolve( img );
		img.onerror = () => reject( new Error( 'Could not load the image.' ) );
		img.src = src;
	} );

export const canvasToBase64 = ( canvas, type = 'image/png' ) =>
	new Promise( ( resolve, reject ) => {
		canvas.toBlob( ( blob ) => {
			if ( ! blob ) {
				reject( new Error( 'Could not export the image.' ) );
				return;
			}
			const r = new window.FileReader();
			r.onload = () => resolve( String( r.result ).split( ',' )[ 1 ] );
			r.onerror = reject;
			r.readAsDataURL( blob );
		}, type );
	} );

/** Scale so the longest side is at most `max` (providers cap edit sizes). */
export function fitSize( w, h, max = 1024 ) {
	const s = Math.min( 1, max / Math.max( w, h ) );
	return { w: Math.round( w * s ), h: Math.round( h * s ) };
}

/** Draw an image to a canvas at a given size. */
export function imageToCanvas( img, w, h ) {
	const c = document.createElement( 'canvas' );
	c.width = w;
	c.height = h;
	c.getContext( '2d' ).drawImage( img, 0, 0, w, h );
	return c;
}

/**
 * Build an outpainting pair: an enlarged canvas with the original placed on
 * it (new area transparent) and a matching mask (transparent = generate).
 *
 * @param {HTMLImageElement} img       Source.
 * @param {string}           direction left|right|top|bottom|all.
 * @param {number}           amount    Extra fraction of the side (0.25 = +25%).
 */
export function buildOutpaint( img, direction, amount ) {
	const base = fitSize( img.naturalWidth, img.naturalHeight, 768 );
	const addX = Math.round( base.w * amount );
	const addY = Math.round( base.h * amount );
	const left = direction === 'left' || direction === 'all' ? addX : 0;
	const right = direction === 'right' || direction === 'all' ? addX : 0;
	const top = direction === 'top' || direction === 'all' ? addY : 0;
	const bottom = direction === 'bottom' || direction === 'all' ? addY : 0;
	const w = base.w + left + right;
	const h = base.h + top + bottom;

	const image = document.createElement( 'canvas' );
	image.width = w;
	image.height = h;
	image.getContext( '2d' ).drawImage( img, left, top, base.w, base.h );

	const mask = document.createElement( 'canvas' );
	mask.width = w;
	mask.height = h;
	const mctx = mask.getContext( '2d' );
	mctx.fillStyle = '#000';
	mctx.fillRect( left, top, base.w, base.h ); // Opaque = keep.
	return { image, mask };
}

/**
 * Convert a painted overlay (opaque where the user painted) into an
 * OpenAI-style edit mask: painted area transparent, everything else opaque.
 */
export function overlayToMask( overlay ) {
	const mask = document.createElement( 'canvas' );
	mask.width = overlay.width;
	mask.height = overlay.height;
	const ctx = mask.getContext( '2d' );
	ctx.fillStyle = '#000';
	ctx.fillRect( 0, 0, mask.width, mask.height );
	ctx.globalCompositeOperation = 'destination-out';
	ctx.drawImage( overlay, 0, 0 );
	return mask;
}
