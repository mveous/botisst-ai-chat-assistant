/**
 * Tiny event bus so the block toolbar and the command palette can ask the
 * sidebar (which owns state and the preview) to run an action.
 */
const target = new EventTarget();

export const bus = {
	run: ( detail ) => target.dispatchEvent( new CustomEvent( 'run', { detail } ) ),
	onRun: ( fn ) => {
		const h = ( e ) => fn( e.detail );
		target.addEventListener( 'run', h );
		return () => target.removeEventListener( 'run', h );
	},
};

export const SIDEBAR = 'baca-ai-copilot/baca-copilot';
