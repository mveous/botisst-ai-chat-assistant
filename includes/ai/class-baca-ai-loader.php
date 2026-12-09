<?php
/**
 * BACA AI Loader
 *
 * Boots the AI Toolkit: loads classes, runs schema migrations, registers
 * REST routes, the admin menu and conditionally enqueues each module's
 * assets ONLY on its own screen. Disabled modules register no menu, no
 * scripts and no styles.
 *
 * @package Botisst
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

require_once __DIR__ . '/class-baca-ai-settings.php';
require_once __DIR__ . '/class-baca-ai-schema.php';
require_once __DIR__ . '/class-baca-ai-providers.php';
require_once __DIR__ . '/class-baca-ai-service.php';
require_once __DIR__ . '/class-baca-ai-knowledge.php';
require_once __DIR__ . '/class-baca-ai-images.php';
require_once __DIR__ . '/class-baca-ai-store.php';
require_once __DIR__ . '/class-baca-ai-copilot.php';
require_once __DIR__ . '/class-baca-ai-rest.php';

/**
 * Class BACA_AI_Loader
 */
class BACA_AI_Loader {

	/**
	 * Hook suffix => page config for module screens and dashboard aliases.
	 *
	 * @var array
	 */
	private static $screens = [];

	/**
	 * Toolkit tabs available to the current admin user.
	 *
	 * @var array
	 */
	private static $toolkit_tabs = [];

	/**
	 * Boot.
	 *
	 * @return void
	 */
	public static function init() {
		add_action( 'init', [ 'BACA_AI_Schema', 'maybe_migrate' ], 20 );
		add_action( 'init', [ __CLASS__, 'schedule_cleanup' ] );
		add_action( 'baca_ai_daily_cleanup', [ 'BACA_AI_Schema', 'purge_expired' ] );
		BACA_AI_REST::init();

		// Priority 20 so the top-level "Botisst" menu (priority 10) exists first.
		add_action( 'admin_menu', [ __CLASS__, 'register_menu' ], 20 );
		add_action( 'admin_enqueue_scripts', [ __CLASS__, 'enqueue_navigation' ] );
		add_action( 'admin_enqueue_scripts', [ __CLASS__, 'enqueue_module_assets' ] );
		add_action( 'enqueue_block_editor_assets', [ __CLASS__, 'enqueue_copilot' ] );
		add_filter( 'admin_body_class', [ __CLASS__, 'body_class' ] );
		add_action( 'admin_notices', [ __CLASS__, 'begin_external_notices' ], PHP_INT_MIN );
		add_action( 'all_admin_notices', [ __CLASS__, 'end_external_notices' ], PHP_INT_MAX );
		add_filter( 'parent_file', [ __CLASS__, 'hide_internal_submenus' ] );
	}

	/**
	 * Schedule the daily retention cleanup.
	 *
	 * @return void
	 */
	public static function schedule_cleanup() {
		if ( ! wp_next_scheduled( 'baca_ai_daily_cleanup' ) ) {
			wp_schedule_event( time() + HOUR_IN_SECONDS, 'daily', 'baca_ai_daily_cleanup' );
		}
	}

	/**
	 * Hook suffixes of every screen that renders the existing dashboard app.
	 *
	 * @return string[]
	 */
	public static function dashboard_hooks() {
		$hooks = [];
		foreach ( self::$screens as $hook => $cfg ) {
			if ( 'dashboard' === $cfg['type'] ) {
				$hooks[] = $hook;
			}
		}
		return $hooks;
	}

	/**
	 * Initial dashboard tab for the current hook (for dashboard aliases).
	 *
	 * @param string $hook Hook suffix.
	 * @return string
	 */
	public static function initial_tab( $hook ) {
		return isset( self::$screens[ $hook ]['tab'] ) ? self::$screens[ $hook ]['tab'] : '';
	}

	/**
	 * Whether WordPress is rendering a Botisst admin page.
	 */
	public static function is_admin_screen() {
		$screen = get_current_screen();
		return $screen && isset( self::$screens[ $screen->id ] );
	}

	/**
	 * Keep WordPress notice callbacks running without displaying their output on Botisst pages.
	 */
	public static function begin_external_notices() {
		if ( self::is_admin_screen() && ! is_network_admin() && ! is_user_admin() ) {
			echo '<div class="baca-external-notices" hidden>';
		}
	}

	public static function end_external_notices() {
		if ( self::is_admin_screen() && ! is_network_admin() && ! is_user_admin() ) {
			echo '</div>';
		}
	}

	/**
	 * Register Botisst admin routes before WordPress checks page access.
	 *
	 * @return void
	 */
	public static function register_menu() {
		if ( empty( $GLOBALS['admin_page_hooks']['baca'] ) ) {
			return; // Parent menu missing (e.g. user lacks manage_options).
		}
		$settings = BACA_Settings_Handler::baca_get_all_settings();
		$save     = ! empty( $settings['chatbot']['save_chat'] );

		$items = [];
		// Dashboard (slug 'baca' keeps the original URL).
		$items[] = [ 'baca', __( 'Botisst', 'botisst-ai-chat-assistant' ), 'manage_options', 'dashboard', [ 'tab' => 'api-keys' ] ];
		if ( BACA_AI_Settings::module_enabled( 'chatbot' ) ) {
			$items[] = [ 'baca-chatbot', __( 'AI Chatbot', 'botisst-ai-chat-assistant' ), 'manage_options', 'dashboard', [ 'tab' => 'chatbot-settings' ] ];
		}
		foreach ( [
			'playground' => __( 'Playground', 'botisst-ai-chat-assistant' ),
			'images'     => __( 'Image Generator', 'botisst-ai-chat-assistant' ),
			'workspace'  => __( 'Workspace', 'botisst-ai-chat-assistant' ),
		] as $module => $label ) {
			if ( BACA_AI_Settings::user_can( $module ) ) {
				self::$toolkit_tabs[ $module ] = $label;
			}
		}
		if ( current_user_can( 'manage_options' ) ) {
			self::$toolkit_tabs['settings'] = __( 'Toolkit Settings', 'botisst-ai-chat-assistant' );
		}
		if ( self::$toolkit_tabs ) {
			// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- Read-only tab navigation.
			$requested = isset( $_GET['tool'] ) && is_string( $_GET['tool'] ) ? sanitize_key( wp_unslash( $_GET['tool'] ) ) : '';
			$module    = isset( self::$toolkit_tabs[ $requested ] ) ? $requested : array_key_first( self::$toolkit_tabs );
			$tab       = 'settings' === $module ? 'ai-toolkit' : '';
			$items[]   = [ 'baca-ai-toolkit', __( 'AI Toolkit', 'botisst-ai-chat-assistant' ), $tab ? 'manage_options' : 'read', $tab ? 'dashboard' : 'module', [ 'module' => $module, 'tab' => $tab ] ];
		}
		$items[] = [ 'baca-ai-usage', __( 'AI Usage', 'botisst-ai-chat-assistant' ), 'manage_options', 'dashboard', [ 'tab' => 'ai-usage' ] ];
		if ( $save ) {
			$items[] = [ 'baca-conversations', __( 'Conversations', 'botisst-ai-chat-assistant' ), 'manage_options', 'dashboard', [ 'tab' => 'chat-sessions' ] ];
		}

		foreach ( $items as $item ) {
			list( $slug, $title, $cap, $type, $cfg ) = $item;
			if ( 'baca' === $slug ) {
				$callback = ''; // The top-level page already renders the dashboard.
			} else {
				$callback = 'baca-ai-toolkit' === $slug ? [ __CLASS__, 'render_module_page' ] : [ 'BACA_Chat_Assistant', 'render_dashboard_proxy' ];
			}
			$hook     = add_submenu_page( 'baca', $title . ' ‹ Botisst', $title, $cap, $slug, $callback );
			if ( $hook ) {
				self::$screens[ $hook ] = array_merge( $cfg, [ 'type' => $type, 'slug' => $slug ] );
			}
		}
		// The top-level hook also renders the dashboard.
		self::$screens['toplevel_page_baca'] = [ 'type' => 'dashboard', 'tab' => 'api-keys', 'slug' => 'baca' ];

		if ( self::setup_is_pending() ) {
			$setup = __( 'Setup', 'botisst-ai-chat-assistant' );
			$hook  = add_submenu_page( 'baca', $setup . ' ‹ Botisst', $setup, 'manage_options', 'baca-setup', [ 'BACA_Chat_Assistant', 'render_dashboard_proxy' ] );
			if ( $hook ) {
				add_action( 'load-' . $hook, [ __CLASS__, 'open_setup_wizard' ] );
			}
		}

		// Resolve old bookmarks before WordPress checks access to the requested menu page.
		if ( 'admin.php' === $GLOBALS['pagenow'] ) {
			$page = $GLOBALS['plugin_page'] ?? '';
			if ( 'baca-ai-toolkit' === $page && 'usage' === ( $requested ?? '' ) && current_user_can( 'manage_options' ) ) {
				wp_safe_redirect( admin_url( 'admin.php?page=baca-ai-usage' ) );
				exit;
			}
			$dashboard_tabs = [
				'baca-knowledge' => 'knowledge-base',
				'baca-providers' => 'api-keys',
			];
			if ( isset( $dashboard_tabs[ $page ] ) && current_user_can( 'manage_options' ) ) {
				wp_safe_redirect( admin_url( 'admin.php?page=baca#' . $dashboard_tabs[ $page ] ) );
				exit;
			}
			foreach ( array_keys( self::$toolkit_tabs ) as $module ) {
				if ( 'baca-' . $module === $page ) {
					wp_safe_redirect( self::toolkit_url( $module ) );
					exit;
				}
			}
		}
	}

	private static function setup_is_pending() {
		return 'pending' === get_option( 'baca_setup_wizard_status', 'pending' );
	}

	/**
	 * Open the existing wizard from the first-run WordPress menu link.
	 */
	public static function open_setup_wizard() {
		wp_safe_redirect( admin_url( 'admin.php?page=baca&baca_open_wizard=true' ) );
		exit;
	}

	/**
	 * Hide internal routes after WordPress has resolved the screen and checked access.
	 *
	 * @param string $parent_file Current WordPress menu parent.
	 * @return string
	 */
	public static function hide_internal_submenus( $parent_file ) {
		foreach ( self::$screens as $cfg ) {
			if ( 'baca' !== $cfg['slug'] ) {
				remove_submenu_page( 'baca', $cfg['slug'] );
			}
		}
		if ( ! self::setup_is_pending() ) {
			remove_submenu_page( 'baca', 'baca-setup' );
			remove_submenu_page( 'baca', 'baca' );
		}
		return $parent_file;
	}

	private static function toolkit_url( $module ) {
		return add_query_arg( [ 'page' => 'baca-ai-toolkit', 'tool' => $module ], admin_url( 'admin.php' ) );
	}

	/**
	 * Render the shared navigation around a Botisst admin page.
	 *
	 * @param callable $render_content Renders the current page's content.
	 */
	public static function render_admin_layout( $render_content ) {
		$screen = get_current_screen();
		$cfg    = $screen ? ( self::$screens[ $screen->id ] ?? [] ) : [];
		$active = 'module' === ( $cfg['type'] ?? '' ) ? 'ai-toolkit' : ( $cfg['tab'] ?? 'api-keys' );
		?>
		<div class="baca-admin-layout is-navigation-collapsed">
			<?php self::render_admin_navigation( $active ); ?>
			<div class="baca-admin-layout__content">
				<?php $render_content(); ?>
			</div>
		</div>
		<?php
	}

	/**
	 * Render navigation for the plugin pages available to the current user.
	 *
	 * @param string $active Active page identifier.
	 */
	private static function render_admin_navigation( $active ) {
		$items     = [];
		$can_admin = current_user_can( 'manage_options' );
		if ( $can_admin ) {
			$items['api-keys'] = [ __( 'API Keys', 'botisst-ai-chat-assistant' ), 'rest-api', admin_url( 'admin.php?page=baca#api-keys' ) ];
			if ( BACA_AI_Settings::module_enabled( 'chatbot' ) ) {
				$items['chatbot-settings'] = [ __( 'AI Chatbot', 'botisst-ai-chat-assistant' ), 'format-chat', admin_url( 'admin.php?page=baca-chatbot' ) ];
			}
		}
		if ( self::$toolkit_tabs ) {
			$items['ai-toolkit'] = [ __( 'AI Toolkit', 'botisst-ai-chat-assistant' ), 'admin-tools', admin_url( 'admin.php?page=baca-ai-toolkit' ) ];
		}
		if ( $can_admin ) {
			$items['knowledge-base'] = [ __( 'Knowledge Base', 'botisst-ai-chat-assistant' ), 'database', admin_url( 'admin.php?page=baca#knowledge-base' ) ];
			$items['ai-usage']       = [ __( 'AI Usage', 'botisst-ai-chat-assistant' ), 'chart-bar', admin_url( 'admin.php?page=baca-ai-usage' ) ];
			$items['chat-sessions']  = [ __( 'Visitor Conversations', 'botisst-ai-chat-assistant' ), 'admin-comments', admin_url( 'admin.php?page=baca-conversations' ) ];
			$settings = BACA_Settings_Handler::baca_get_all_settings();
		}
		?>
		<aside class="baca-admin-sidebar">
			<div class="baca-admin-sidebar__inner">
				<div class="baca-admin-sidebar__header">
					<div class="baca-admin-brand">
						<span class="dashicons dashicons-format-chat" aria-hidden="true"></span>
						<?php esc_html_e( 'Botisst', 'botisst-ai-chat-assistant' ); ?>
					</div>
					<button class="baca-admin-rail-toggle" type="button" aria-expanded="false" aria-controls="baca-admin-menu"
						aria-label="<?php esc_attr_e( 'Expand Botisst navigation', 'botisst-ai-chat-assistant' ); ?>"
						title="<?php esc_attr_e( 'Expand Botisst navigation', 'botisst-ai-chat-assistant' ); ?>"
						data-label-expand="<?php esc_attr_e( 'Expand Botisst navigation', 'botisst-ai-chat-assistant' ); ?>"
						data-label-collapse="<?php esc_attr_e( 'Collapse Botisst navigation', 'botisst-ai-chat-assistant' ); ?>">
						<span class="dashicons dashicons-arrow-right-alt2" aria-hidden="true"></span>
					</button>
				</div>
				<button class="baca-admin-menu-toggle" type="button" aria-expanded="false" aria-controls="baca-admin-menu">
					<?php esc_html_e( 'Botisst menu', 'botisst-ai-chat-assistant' ); ?>
					<span class="dashicons dashicons-arrow-down-alt2" aria-hidden="true"></span>
				</button>
				<nav class="baca-admin-menu" id="baca-admin-menu" aria-label="<?php esc_attr_e( 'Botisst navigation', 'botisst-ai-chat-assistant' ); ?>">
					<?php foreach ( $items as $id => list( $label, $icon, $url ) ) : ?>
						<a class="baca-admin-menu__link" data-baca-section="<?php echo esc_attr( $id ); ?>" href="<?php echo esc_url( $url ); ?>"
							title="<?php echo esc_attr( $label ); ?>"
							<?php if ( $id === $active ) : ?>aria-current="page"<?php endif; ?>
							<?php if ( 'chat-sessions' === $id && empty( $settings['chatbot']['save_chat'] ) ) : ?>hidden<?php endif; ?>>
							<span class="dashicons dashicons-<?php echo esc_attr( $icon ); ?>" aria-hidden="true"></span>
							<span class="baca-admin-menu__label"><?php echo esc_html( $label ); ?></span>
						</a>
					<?php endforeach; ?>
				</nav>
			</div>
		</aside>
		<?php
	}

	/**
	 * Load navigation behavior on Botisst admin pages.
	 *
	 * @param string $hook Current admin page hook.
	 */
	public static function enqueue_navigation( $hook ) {
		if ( isset( self::$screens[ $hook ] ) ) {
			$path = 'admin/baca-admin-navigation.js';
			wp_enqueue_script( 'baca-admin-navigation', BACA_URL . $path, [], (string) filemtime( BACA_PATH . $path ), true );
		}
	}

	/**
	 * Render a module screen's mount point.
	 *
	 * @return void
	 */
	public static function render_module_page() {
		$hook = get_current_screen() ? get_current_screen()->id : '';
		$cfg  = self::$screens[ $hook ] ?? null;
		if ( ! $cfg || 'baca-ai-toolkit' !== $cfg['slug'] ) {
			return;
		}
		$is_settings = 'dashboard' === $cfg['type'];
		if ( ! ( $is_settings ? current_user_can( 'manage_options' ) : BACA_AI_Settings::user_can( $cfg['module'] ) ) ) {
			wp_die( esc_html__( 'You are not allowed to access this page.', 'botisst-ai-chat-assistant' ), 403 );
		}
		self::render_admin_layout( static function () use ( $cfg, $is_settings ) {
			?>
			<div class="baca-toolkit-screen">
				<nav class="baca-section-nav baca-toolkit-tabs" aria-label="<?php esc_attr_e( 'AI Toolkit tools', 'botisst-ai-chat-assistant' ); ?>">
					<?php foreach ( self::$toolkit_tabs as $module => $label ) : ?>
						<a href="<?php echo esc_url( self::toolkit_url( $module ) ); ?>"<?php if ( $cfg['module'] === $module ) : ?> aria-current="page"<?php endif; ?>>
							<?php echo esc_html( $label ); ?>
						</a>
					<?php endforeach; ?>
				</nav>
				<?php if ( $is_settings ) : ?>
					<?php require BACA_PATH . 'admin/baca-dashboard/baca-dashboard.php'; ?>
				<?php else : ?>
					<div id="baca-ai-root" data-module="<?php echo esc_attr( $cfg['module'] ); ?>"></div>
					<?php if ( current_user_can( 'manage_options' ) && 'completed' !== get_option( 'baca_setup_wizard_status' ) ) : ?>
						<div id="baca-wizard-standalone-root"></div>
					<?php endif; ?>
				<?php endif; ?>
			</div>
			<?php if ( ! $is_settings ) : ?>
				<noscript><div class="notice notice-error"><p><?php esc_html_e( 'Botisst requires JavaScript to be enabled in your browser.', 'botisst-ai-chat-assistant' ); ?></p></div></noscript>
			<?php endif; ?>
			<?php
		} );
	}

	/**
	 * Body class so the existing full-width admin CSS also applies to the
	 * dashboard aliases and module screens.
	 *
	 * @param string $classes Classes.
	 * @return string
	 */
	public static function body_class( $classes ) {
		$screen = function_exists( 'get_current_screen' ) ? get_current_screen() : null;
		if ( $screen && isset( self::$screens[ $screen->id ] ) ) {
			$classes .= ' baca-plugin-admin';
			if ( 'dashboard' === self::$screens[ $screen->id ]['type'] ) {
				$classes .= ' toplevel_page_baca';
			} else {
				$classes .= ' baca-ai-admin';
			}
		}
		return $classes;
	}

	/**
	 * Enqueue a module's assets only on its own screen.
	 *
	 * @param string $hook Hook suffix.
	 * @return void
	 */
	public static function enqueue_module_assets( $hook ) {
		$cfg = self::$screens[ $hook ] ?? null;
		if ( ! $cfg || 'module' !== $cfg['type'] || ! BACA_AI_Settings::user_can( $cfg['module'] ) ) {
			return;
		}
		$handle = 'baca-ai-' . $cfg['module'];
		$rel    = 'build/admin/baca-' . $cfg['module'];
		if ( ! file_exists( BACA_PATH . $rel . '.js' ) ) {
			return;
		}
		self::enqueue_bundle( $handle, $rel );
		self::enqueue_theme( $handle );
		wp_localize_script( $handle, 'baca_ai', self::boot_data( $cfg['module'] ) );
		if ( 'images' === $cfg['module'] ) {
			wp_enqueue_media();
		}
	}

	/**
	 * Enqueue the Gutenberg Copilot on supported post editor screens only.
	 *
	 * @return void
	 */
	public static function enqueue_copilot() {
		if ( ! BACA_AI_Settings::user_can( 'copilot' ) ) {
			return;
		}
		$screen = get_current_screen();
		if ( ! $screen || 'post' !== $screen->base || ! $screen->is_block_editor() || ! post_type_supports( $screen->post_type, 'editor' ) ) {
			return;
		}
		$rel = 'build/editor/baca-copilot';
		if ( ! file_exists( BACA_PATH . $rel . '.js' ) ) {
			return;
		}
		self::enqueue_bundle( 'baca-ai-copilot', $rel );
		self::enqueue_theme( 'baca-ai-copilot' );
		wp_localize_script( 'baca-ai-copilot', 'baca_ai', self::boot_data( 'copilot' ) );
	}

	/**
	 * Apply Botisst styling after the module's layout styles.
	 *
	 * @param string $handle Module asset handle.
	 */
	public static function enqueue_theme( $handle ) {
		$path = 'admin/baca-ai-theme.css';
		// The setup wizard can load on a toolkit screen alongside the module.
		$style = wp_styles()->registered['baca-ai-theme'] ?? null;
		if ( $style ) {
			$style->deps = array_unique( array_merge( $style->deps, [ $handle ] ) );
		} else {
			$deps = wp_style_is( $handle, 'registered' ) ? [ $handle ] : [];
			wp_register_style( 'baca-ai-theme', BACA_URL . $path, $deps, (string) filemtime( BACA_PATH . $path ) );
		}
		wp_enqueue_style( 'baca-ai-theme' );
	}

	/**
	 * Enqueue a built JS/CSS pair.
	 *
	 * @param string $handle Handle.
	 * @param string $rel    Relative path without extension.
	 * @return void
	 */
	private static function enqueue_bundle( $handle, $rel ) {
		$asset = file_exists( BACA_PATH . $rel . '.asset.php' )
			? require BACA_PATH . $rel . '.asset.php'
			: [ 'dependencies' => [ 'wp-element', 'wp-i18n', 'wp-api-fetch' ], 'version' => BACA_VERSION ];
		if ( file_exists( BACA_PATH . $rel . '.css' ) ) {
			wp_enqueue_style( $handle, BACA_URL . $rel . '.css', [ 'dashicons' ], $asset['version'] );
		}
		wp_enqueue_script( $handle, BACA_URL . $rel . '.js', $asset['dependencies'], $asset['version'], true );
		wp_set_script_translations( $handle, 'botisst-ai-chat-assistant' );
	}

	/**
	 * Boot data for the JS apps. Never includes API keys.
	 *
	 * @param string $module Module.
	 * @return array
	 */
	private static function boot_data( $module ) {
		$post_id = 0;
		if ( 'copilot' === $module ) {
			// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- Read-only editor context.
			$post_id = isset( $_GET['post'] ) ? absint( $_GET['post'] ) : 0;
		}
		return [
			'rest_url' => esc_url_raw( rest_url( 'baca/v1/' ) ),
			'nonce'    => wp_create_nonce( 'wp_rest' ),
			'module'   => $module,
			'post_id'  => $post_id,
			'settings_url' => self::toolkit_url( 'settings' ),
			'providers_url' => admin_url( 'admin.php?page=baca#api-keys' ),
			'knowledge_url' => admin_url( 'admin.php?page=baca#knowledge-base' ),
			'admin_url' => admin_url( '' ),
			'user_id'  => get_current_user_id(),
		];
	}
}
