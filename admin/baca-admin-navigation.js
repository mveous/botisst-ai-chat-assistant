(() => {
	const sidebar = document.querySelector('.baca-admin-sidebar');
	if (!sidebar) {
		return;
	}

	const toggle = sidebar.querySelector('.baca-admin-menu-toggle');
	const menu = sidebar.querySelector('.baca-admin-menu');
	sidebar.classList.add('is-collapsible');

	const railToggle = sidebar.querySelector('.baca-admin-rail-toggle');
	if (railToggle) {
		const layout = sidebar.closest('.baca-admin-layout');
		const preference = 'botisst-admin-navigation';
		const setExpanded = (expanded) => {
			const label = expanded ? railToggle.dataset.labelCollapse : railToggle.dataset.labelExpand;
			layout.classList.toggle('is-navigation-collapsed', !expanded);
			railToggle.setAttribute('aria-expanded', String(expanded));
			railToggle.setAttribute('aria-label', label);
			railToggle.title = label;
		};

		try {
			const saved = window.localStorage.getItem(preference) ?? window.localStorage.getItem('botisst-toolkit-navigation');
			setExpanded(saved === 'expanded');
		} catch {
			// The server renders the compact rail when storage is unavailable.
		}

		railToggle.addEventListener('click', () => {
			const expanded = railToggle.getAttribute('aria-expanded') !== 'true';
			setExpanded(expanded);
			try {
				window.localStorage.setItem(preference, expanded ? 'expanded' : 'collapsed');
			} catch {
				// The button still works for the current page.
			}
		});
	}

	const isOpen = () => toggle.getAttribute('aria-expanded') === 'true';
	const closeMenu = () => {
		toggle.setAttribute('aria-expanded', 'false');
		toggle.focus();
	};

	toggle.addEventListener('click', () => toggle.setAttribute('aria-expanded', String(!isOpen())));
	menu.addEventListener('keydown', (event) => {
		if (event.key === 'Escape' && isOpen() && toggle.getClientRects().length) {
			closeMenu();
		}
	});
	menu.addEventListener('click', (event) => {
		if (event.target.closest('a') && isOpen() && toggle.getClientRects().length) {
			closeMenu();
		}
	});
})();
