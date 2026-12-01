/**
 * Shared UI primitives for the AI Toolkit. Visual tokens mirror the Botisst
 * dashboard design system (see ai.css), so Playground / Images / Workspace /
 * Copilot look consistent with the rest of the plugin.
 */
import { useState, useEffect, useRef, useCallback, useId } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import { request } from './api';

export const cx = ( ...c ) => c.filter( Boolean ).join( ' ' );

/* ------------------------------ Formatting ------------------------------ */

export const fmtTokens = ( n ) => ( n === null || n === undefined ? __( 'Unavailable', 'botisst-ai-chat-assistant' ) : Number( n ).toLocaleString() );
export const fmtMs = ( ms ) => {
	if ( ms === null || ms === undefined ) {
		return __( 'Unavailable', 'botisst-ai-chat-assistant' );
	}
	return ms >= 1000 ? `${ ( ms / 1000 ).toFixed( 2 ) } s` : `${ ms } ms`;
};
export const fmtCost = ( c ) => {
	if ( c === null || c === undefined ) {
		return __( 'Unavailable', 'botisst-ai-chat-assistant' );
	}
	return c < 0.01 ? `$${ c.toFixed( 6 ).replace( /0+$/, '' ) }` : `$${ c.toFixed( 4 ) }`;
};

/* ------------------------------ Primitives ------------------------------ */

export function Button( { variant = 'secondary', size, icon, children, className, busy, ...rest } ) {
	return (
		<button
			type="button"
			{ ...rest }
			disabled={ rest.disabled || busy }
			className={ cx( 'baca-btn', `baca-btn-${ variant }`, size === 'sm' && 'baca-btn-sm', className ) }
		>
			{ busy ? <span className="baca-spinner" aria-hidden="true" /> : icon ? <span className={ `dashicons dashicons-${ icon }` } aria-hidden="true" /> : null }
			{ children }
		</button>
	);
}

export function IconButton( { icon, label, className, active, ...rest } ) {
	return (
		<button type="button" { ...rest } aria-label={ label } title={ label } aria-pressed={ active } className={ cx( 'baca-iconbtn', active && 'is-active', className ) }>
			<span className={ `dashicons dashicons-${ icon }` } aria-hidden="true" />
		</button>
	);
}

export function Field( { label, help, children, inline } ) {
	const id = useId();
	return (
		<div className={ cx( 'baca-field', inline && 'is-inline' ) }>
			{ label && (
				<label className="baca-field__label" htmlFor={ id }>
					{ label }
				</label>
			) }
			{ typeof children === 'function' ? children( id ) : children }
			{ help && <p className="baca-field__help">{ help }</p> }
		</div>
	);
}

export function Select( { label, help, value, onChange, options, disabled, placeholder } ) {
	return (
		<Field label={ label } help={ help }>
			{ ( id ) => (
				<select id={ id } className="baca-input" value={ value ?? '' } disabled={ disabled } onChange={ ( e ) => onChange( e.target.value ) }>
					{ placeholder && <option value="">{ placeholder }</option> }
					{ options.map( ( o ) => (
						<option key={ o.value } value={ o.value } disabled={ o.disabled }>
							{ o.label }
						</option>
					) ) }
				</select>
			) }
		</Field>
	);
}

export function TextInput( { label, help, value, onChange, ...rest } ) {
	return (
		<Field label={ label } help={ help }>
			{ ( id ) => <input id={ id } className="baca-input" type="text" value={ value ?? '' } onChange={ ( e ) => onChange( e.target.value ) } { ...rest } /> }
		</Field>
	);
}

export function TextArea( { label, help, value, onChange, rows = 4, ...rest } ) {
	return (
		<Field label={ label } help={ help }>
			{ ( id ) => <textarea id={ id } className="baca-input baca-textarea" rows={ rows } value={ value ?? '' } onChange={ ( e ) => onChange( e.target.value ) } { ...rest } /> }
		</Field>
	);
}

export function Range( { label, value, onChange, min, max, step = 0.1, help, disabled } ) {
	const id = useId();
	return (
		<div className={ cx( 'baca-field', disabled && 'is-disabled' ) }>
			<div className="baca-field__row">
				<label className="baca-field__label" htmlFor={ id }>
					{ label }
				</label>
				<input
					type="number"
					className="baca-input baca-input--num"
					aria-label={ label }
					min={ min }
					max={ max }
					step={ step }
					value={ value ?? '' }
					disabled={ disabled }
					onChange={ ( e ) => onChange( e.target.value === '' ? '' : Number( e.target.value ) ) }
				/>
			</div>
			<input id={ id } type="range" className="baca-range" min={ min } max={ max } step={ step } value={ value === '' || value === undefined ? min : value } disabled={ disabled } onChange={ ( e ) => onChange( Number( e.target.value ) ) } />
			{ help && <p className="baca-field__help">{ help }</p> }
		</div>
	);
}

export function Toggle( { label, checked, onChange, help, disabled } ) {
	const id = useId();
	return (
		<div className={ cx( 'baca-field baca-field--toggle', disabled && 'is-disabled' ) }>
			<div>
				<label className="baca-field__label" htmlFor={ id }>
					{ label }
				</label>
				{ help && <p className="baca-field__help">{ help }</p> }
			</div>
			<label className="baca-toggle">
				<input id={ id } type="checkbox" checked={ !! checked } disabled={ disabled } onChange={ ( e ) => onChange( e.target.checked ) } />
				<span className="baca-toggle-slider" />
			</label>
		</div>
	);
}

export const Spinner = () => <span className="baca-spinner baca-spinner--muted" role="status" aria-label={ __( 'Loading', 'botisst-ai-chat-assistant' ) } />;

export const Skeleton = ( { lines = 3, height = 14 } ) => (
	<div className="baca-skeleton" aria-hidden="true">
		{ Array.from( { length: lines } ).map( ( _, i ) => (
			<span key={ i } style={ { height, width: `${ 100 - ( i % 3 ) * 18 }%` } } />
		) ) }
	</div>
);

export function EmptyState( { icon = 'info-outline', title, children, action } ) {
	return (
		<div className="baca-empty">
			<span className={ `dashicons dashicons-${ icon }` } aria-hidden="true" />
			<h3>{ title }</h3>
			{ children && <p>{ children }</p> }
			{ action }
		</div>
	);
}

export function Notice( { type = 'info', children, onDismiss } ) {
	return (
		<div className={ `baca-notice baca-notice--${ type }` } role={ type === 'error' ? 'alert' : 'status' }>
			<span>{ children }</span>
			{ onDismiss && <IconButton icon="no-alt" label={ __( 'Dismiss', 'botisst-ai-chat-assistant' ) } onClick={ onDismiss } /> }
		</div>
	);
}

/* -------------------------------- Toasts -------------------------------- */

export function useToasts() {
	const [ toasts, setToasts ] = useState( [] );
	const notify = useCallback( ( message, type = 'success' ) => {
		const id = Date.now() + Math.random();
		setToasts( ( t ) => [ ...t, { id, message, type } ] );
		setTimeout( () => setToasts( ( t ) => t.filter( ( x ) => x.id !== id ) ), type === 'error' ? 9000 : 4000 );
	}, [] );
	const node = (
		<div className="baca-toasts" aria-live="polite">
			{ toasts.map( ( t ) => (
				<div key={ t.id } className={ `baca-toast-item baca-toast-item--${ t.type }` } role={ t.type === 'error' ? 'alert' : 'status' }>
					<span className={ `dashicons dashicons-${ t.type === 'error' ? 'warning' : 'yes-alt' }` } aria-hidden="true" />
					<span>{ t.message }</span>
					<IconButton icon="no-alt" label={ __( 'Dismiss', 'botisst-ai-chat-assistant' ) } onClick={ () => setToasts( ( x ) => x.filter( ( y ) => y.id !== t.id ) ) } />
				</div>
			) ) }
		</div>
	);
	return [ notify, node ];
}

/* -------------------------------- Dialogs -------------------------------- */

export function Modal( { title, onClose, children, footer, wide } ) {
	const ref = useRef();
	useEffect( () => {
		const doc = ref.current?.ownerDocument || window.document;
		const prev = doc.activeElement;
		ref.current?.focus();
		const onKey = ( e ) => {
			if ( e.key === 'Escape' ) {
				onClose();
			}
			if ( e.key === 'Tab' && ref.current ) {
				const f = ref.current.querySelectorAll( 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])' );
				if ( ! f.length ) {
					return;
				}
				const first = f[ 0 ];
				const last = f[ f.length - 1 ];
				if ( e.shiftKey && doc.activeElement === first ) {
					e.preventDefault();
					last.focus();
				} else if ( ! e.shiftKey && doc.activeElement === last ) {
					e.preventDefault();
					first.focus();
				}
			}
		};
		document.addEventListener( 'keydown', onKey );
		return () => {
			document.removeEventListener( 'keydown', onKey );
			prev?.focus?.();
		};
	}, [ onClose ] );
	return (
		<div className="baca-dialog">
			<div className="baca-dialog__overlay" role="presentation" aria-hidden="true" onClick={ onClose } onKeyDown={ () => {} } />
			<div className={ cx( 'baca-dialog__box', wide && 'is-wide' ) } role="dialog" aria-modal="true" aria-label={ title } tabIndex={ -1 } ref={ ref }>
				<header>
					<h3>{ title }</h3>
					<IconButton icon="no-alt" label={ __( 'Close', 'botisst-ai-chat-assistant' ) } onClick={ onClose } />
				</header>
				<div className="baca-dialog__body">{ children }</div>
				{ footer && <footer>{ footer }</footer> }
			</div>
		</div>
	);
}

export function Confirm( { title, message, confirmLabel, danger = true, onConfirm, onCancel } ) {
	const [ busy, setBusy ] = useState( false );
	return (
		<Modal
			title={ title }
			onClose={ onCancel }
			footer={
				<>
					<Button onClick={ onCancel } disabled={ busy }>
						{ __( 'Cancel', 'botisst-ai-chat-assistant' ) }
					</Button>
					<Button
						variant={ danger ? 'danger' : 'primary' }
						busy={ busy }
						onClick={ async () => {
							setBusy( true );
							try {
								await onConfirm();
							} finally {
								setBusy( false );
							}
						} }
					>
						{ confirmLabel || __( 'Confirm', 'botisst-ai-chat-assistant' ) }
					</Button>
				</>
			}
		>
			<p>{ message }</p>
		</Modal>
	);
}

/* ---------------------------- Data / providers ---------------------------- */

/** Load shared bootstrap data (providers, models, defaults, limits). */
export function useBootstrap() {
	const [ state, setState ] = useState( { loading: true, data: null, error: null } );
	const load = useCallback( async () => {
		setState( ( s ) => ( { ...s, loading: true, error: null } ) );
		try {
			setState( { loading: false, data: await request( 'ai/bootstrap' ), error: null } );
		} catch ( e ) {
			setState( { loading: false, data: null, error: e.message } );
		}
	}, [] );
	useEffect( () => {
		load();
	}, [ load ] );
	return { ...state, reload: load };
}

/** First configured provider that has a model of the requested kind. */
export function pickDefaults( boot, kind = 'text' ) {
	const d = boot.defaults;
	const configured = boot.providers.filter( ( p ) => p.configured );
	const modelKey = kind === 'image' ? 'image_model' : 'text_model';
	let provider = configured.find( ( p ) => p.id === d.provider )?.id || configured[ 0 ]?.id || '';
	const list = ( p ) => ( boot.models[ p ] || [] ).filter( ( m ) => ( kind === 'image' ? m.image : m.text ) );
	if ( provider && ! list( provider ).length ) {
		provider = configured.find( ( p ) => list( p.id ).length )?.id || provider;
	}
	const models = list( provider );
	const model = models.find( ( m ) => m.id === d[ modelKey ] )?.id || models[ 0 ]?.id || '';
	return { provider, model };
}

/**
 * Provider + model picker. Only configured providers and models that
 * support the requested kind are offered.
 */
export function ModelPicker( { boot, kind = 'text', provider, model, onChange, requireVision } ) {
	const configured = boot.providers.filter( ( p ) => p.configured );
	if ( ! configured.length ) {
		return (
			<Notice type="warning">
				{ __( 'No AI provider is configured yet.', 'botisst-ai-chat-assistant' ) }{ ' ' }
				<a href={ window.baca_ai?.providers_url }>{ __( 'Add an API key', 'botisst-ai-chat-assistant' ) }</a>
			</Notice>
		);
	}
	const models = ( boot.models[ provider ] || [] ).filter( ( m ) => ( kind === 'image' ? m.image : m.text ) && ( ! requireVision || m.vision ) );
	const modelError = boot.model_errors?.[ provider ];
	return (
		<>
			{ modelError && ! models.length && (
				<Notice type="error">
					{ modelError } <a href={ window.baca_ai?.providers_url }>{ __( 'Open API Keys', 'botisst-ai-chat-assistant' ) }</a>
				</Notice>
			) }
			<Select
				label={ __( 'Provider', 'botisst-ai-chat-assistant' ) }
				value={ provider }
				options={ configured.map( ( p ) => ( { value: p.id, label: p.label } ) ) }
				onChange={ ( p ) => {
					const first = ( boot.models[ p ] || [] ).find( ( m ) => ( kind === 'image' ? m.image : m.text ) );
					onChange( { provider: p, model: first?.id || '' } );
				} }
			/>
			<Select
				label={ __( 'Model', 'botisst-ai-chat-assistant' ) }
				value={ model }
				options={ models.length ? models.map( ( m ) => ( { value: m.id, label: m.name || m.id } ) ) : [ { value: '', label: __( 'No models available', 'botisst-ai-chat-assistant' ) } ] }
				onChange={ ( m ) => onChange( { provider, model: m } ) }
			/>
		</>
	);
}

export const downloadText = ( filename, content, mime = 'text/plain' ) => {
	const url = URL.createObjectURL( new Blob( [ content ], { type: mime } ) );
	const a = document.createElement( 'a' );
	a.href = url;
	a.download = filename;
	document.body.appendChild( a );
	a.click();
	document.body.removeChild( a );
	setTimeout( () => URL.revokeObjectURL( url ), 1000 );
};
