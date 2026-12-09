<?php
/**
 * BACA AI Settings
 *
 * Global settings and module toggles for the AI Toolkit (Playground, Image
 * Generator, Workspace, Gutenberg Copilot). Stored inside the existing
 * `baca_chat_assistant_settings` option under the `ai` key, so no extra
 * option or duplicate settings screen is introduced. Provider API keys are
 * NOT stored here: every module reuses BACA_Key_Store.
 *
 * @package Botisst
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Class BACA_AI_Settings
 */
class BACA_AI_Settings {
	public const TEMPERATURE = 0.7;
	public const OUTPUT_TOKENS = 2048;
	public const OUTPUT_TOKEN_LIMIT = 8192;
	public const REQUEST_TIMEOUT = 90;
	public const IMAGE_LIMIT = 4;
	public const UPLOAD_LIMIT_MB = 8;
	public const REQUESTS_PER_MINUTE = 30;

	/**
	 * Default settings.
	 *
	 * @return array
	 */
	public static function defaults() {
		return [
			'retention_days'         => 0,
			'delete_on_uninstall'    => false,
			'debug_logging'          => false,
		];
	}

	/**
	 * Get merged AI settings.
	 *
	 * @return array
	 */
	public static function get() {
		$all      = get_option( 'baca_chat_assistant_settings', [] );
		$saved    = isset( $all['ai'] ) && is_array( $all['ai'] ) ? $all['ai'] : [];
		$defaults = self::defaults();
		$merged   = array_replace( $defaults, array_intersect_key( $saved, $defaults ) );
		return $merged;
	}

	/**
	 * Get one setting value.
	 *
	 * @param string $key     Setting key.
	 * @param mixed  $default Fallback.
	 * @return mixed
	 */
	public static function value( $key, $default = null ) {
		$settings = self::get();
		return array_key_exists( $key, $settings ) ? $settings[ $key ] : $default;
	}

	/**
	 * Is a module enabled? Every module is always on; the filter lets code turn one off.
	 *
	 * @param string $module Module id.
	 * @return bool
	 */
	public static function module_enabled( $module ) {
		$enabled = true;
		/**
		 * Filter whether an AI Toolkit module is enabled.
		 *
		 * @param bool   $enabled Whether the module is enabled.
		 * @param string $module  Module id.
		 */
		return (bool) apply_filters( 'baca_ai_module_enabled', $enabled, $module );
	}

	/**
	 * Capability required for a module.
	 *
	 * @param string $module Module id.
	 * @return string
	 */
	public static function capability( $module ) {
		$capabilities = [
			'images'    => 'upload_files',
			'workspace' => 'edit_posts',
			'copilot'   => 'edit_posts',
		];
		$cap = $capabilities[ $module ] ?? 'manage_options';

		/**
		 * Filter the capability required to use an AI Toolkit module.
		 *
		 * @param string $cap    Capability.
		 * @param string $module Module id.
		 */
		return (string) apply_filters( 'baca_ai_module_capability', $cap, $module );
	}

	/**
	 * Can the current user use a module (enabled + capability)?
	 *
	 * @param string $module Module id.
	 * @return bool
	 */
	public static function user_can( $module ) {
		return self::module_enabled( $module ) && current_user_can( self::capability( $module ) );
	}

	/**
	 * Sanitize and persist settings coming from the REST API.
	 *
	 * @param array $input Raw input.
	 * @return array Saved settings.
	 */
	public static function save( $input ) {
		$out = self::get();
		if ( isset( $input['retention_days'] ) ) {
			$out['retention_days'] = max( 0, min( 3650, (int) $input['retention_days'] ) );
		}

		foreach ( [ 'delete_on_uninstall', 'debug_logging' ] as $key ) {
			if ( isset( $input[ $key ] ) ) {
				$out[ $key ] = (bool) $input[ $key ];
			}
		}
		$all       = get_option( 'baca_chat_assistant_settings', [] );
		$all['ai'] = array_replace( is_array( $all['ai'] ?? null ) ? $all['ai'] : [], $out );
		update_option( 'baca_chat_assistant_settings', $all, false );

		return $out;
	}
}
