import { useCallback, useEffect, useMemo, useState } from '@wordpress/element';

export default function useResponsivePanels( overlayQuery ) {
	const overlay = useMemo( () => window.matchMedia( overlayQuery ), [ overlayQuery ] );
	const [ panels, setPanels ] = useState( () => ( {
		left: ! window.matchMedia( '(max-width: 782px)' ).matches,
		right: false,
		lastOpened: 'left',
	} ) );

	const setPanel = useCallback( ( side, nextOpen ) => {
		setPanels( ( previous ) => {
			const open = nextOpen ?? ! previous[ side ];
			const otherSide = side === 'left' ? 'right' : 'left';
			return {
				[ side ]: open,
				[ otherSide ]: open && overlay.matches ? false : previous[ otherSide ],
				lastOpened: open ? side : previous.lastOpened,
			};
		} );
	}, [ overlay ] );

	useEffect( () => {
		const handleResize = ( event ) => {
			if ( event.matches ) {
				setPanels( ( previous ) => previous.left && previous.right
					? { ...previous, left: previous.lastOpened === 'left', right: previous.lastOpened === 'right' }
					: previous );
			}
		};
		overlay.addEventListener( 'change', handleResize );
		return () => overlay.removeEventListener( 'change', handleResize );
	}, [ overlay ] );

	return { ...panels, setPanel };
}
