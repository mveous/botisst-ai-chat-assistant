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
		add_action( 'admin_enqueue_scripts', [ __CLASS__, 'enqueue_module_assets' ] );
		add_action( 'enqueue_block_editor_assets', [ __CLASS__, 'enqueue_copilot' ] );
		add_filter( 'admin_body_class', [ __CLASS__, 'body_class' ] );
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
	 * Register the Botisst submenu structure.
	 *
	 * Order: Dashboard, AI Chatbot, AI Playground, AI Image Generator,
	 * AI Workspace, Knowledge Base, Conversations, AI Providers, Settings.
	 * `admin.php?page=baca` keeps working exactly as before.
	 *
	 * @return void
	 */
	public static function register_menu() {
		if ( empty( $GLOBALS['admin_page_hooks']['baca'] ) ) {
			return; // Parent menu missing (e.g. user lacks manage_options).
		}
		$td       = 'botisst-ai-chat-assistant';
		$settings = BACA_Settings_Handler::baca_get_all_settings();
		$save     = ! empty( $settings['chatbot']['save_chat'] );

		$items = [];
		// Dashboard (slug 'baca' keeps the original URL).
		$items[] = [ 'baca', __( 'Dashboard', $td ), 'manage_options', 'dashboard', [ 'tab' => '' ], true ];
		if ( BACA_AI_Settings::module_enabled( 'chatbot' ) ) {
			$items[] = [ 'baca-chatbot', __( 'AI Chatbot', $td ), 'manage_options', 'dashboard', [ 'tab' => 'chatbot-settings' ], true ];
		}
		foreach ( [
			'playground' => [ 'baca-playground', __( 'AI Playground', $td ) ],
			'images'     => [ 'baca-images', __( 'AI Image Generator', $td ) ],
			'workspace'  => [ 'baca-workspace', __( 'AI Workspace', $td ) ],
		] as $module => $info ) {
			if ( BACA_AI_Settings::module_enabled( $module ) ) {
				$items[] = [ $info[0], $info[1], BACA_AI_Settings::capability( $module ), 'module', [ 'module' => $module ], true ];
			}
		}
		$items[] = [ 'baca-knowledge', __( 'Knowledge Base', $td ), 'manage_options', 'dashboard', [ 'tab' => 'knowledge-base' ], true ];
		if ( $save ) {
			$items[] = [ 'baca-conversations', __( 'Conversations', $td ), 'manage_options', 'dashboard', [ 'tab' => 'chat-sessions' ], true ];
		}
		$items[] = [ 'baca-providers', __( 'AI Providers', $td ), 'manage_options', 'dashboard', [ 'tab' => 'api-keys' ], true ];
		$items[] = [ 'baca-settings', __( 'Settings', $td ), 'manage_options', 'dashboard', [ 'tab' => 'ai-toolkit' ], true ];

		foreach ( $items as $item ) {
			list( $slug, $title, $cap, $type, $cfg ) = $item;
			if ( 'baca' === $slug ) {
				$callback = ''; // The top-level page already renders the dashboard.
			} else {
				$callback = 'module' === $type ? [ __CLASS__, 'render_module_page' ] : [ 'BACA_Chat_Assistant', 'render_dashboard_proxy' ];
			}
			$hook     = add_submenu_page( 'baca', $title . ' ‹ Botisst', $title, $cap, $slug, $callback );
			if ( $hook ) {
				self::$screens[ $hook ] = array_merge( $cfg, [ 'type' => $type, 'slug' => $slug ] );
			}
		}
		// The top-level hook also renders the dashboard.
		self::$screens['toplevel_page_baca'] = [ 'type' => 'dashboard', 'tab' => '', 'slug' => 'baca' ];
	}

	/**
	 * Render a module screen's mount point.
	 *
	 * @return void
	 */
	public static function render_module_page() {
		$hook = get_current_screen() ? get_current_screen()->id : '';
		$cfg  = self::$screens[ $hook ] ?? null;
		if ( ! $cfg || 'module' !== $cfg['type'] ) {
			return;
		}
		if ( ! BACA_AI_Settings::user_can( $cfg['module'] ) ) {
			wp_die( esc_html__( 'You are not allowed to access this page.', 'botisst-ai-chat-assistant' ), 403 );
		}
		echo '<div id="baca-ai-root" class="baca-ai-root" data-module="' . esc_attr( $cfg['module'] ) . '"></div>';
		?>
		<noscript><div class="notice notice-error"><p><?php esc_html_e( 'Botisst requires JavaScript to be enabled in your browser.', 'botisst-ai-chat-assistant' ); ?></p></div></noscript>
		<?php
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
			$classes .= ' baca-ai-admin';
			if ( 'dashboard' === self::$screens[ $screen->id ]['type'] ) {
				$classes .= ' toplevel_page_baca';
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
		wp_localize_script( 'baca-ai-copilot', 'baca_ai', self::boot_data( 'copilot' ) );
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
			'settings_url' => admin_url( 'admin.php?page=baca-settings' ),
			'providers_url' => admin_url( 'admin.php?page=baca-providers' ),
			'knowledge_url' => admin_url( 'admin.php?page=baca-knowledge' ),
			'admin_url' => admin_url( '' ),
			'user_id'  => get_current_user_id(),
		];
	}
}
