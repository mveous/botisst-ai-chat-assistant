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

	const MODULES = [ 'chatbot', 'playground', 'images', 'workspace', 'copilot' ];

	/**
	 * Default settings.
	 *
	 * @return array
	 */
	public static function defaults() {
		return [
			'modules'                => [
				'chatbot'    => true,
				'playground' => true,
				'images'     => true,
				'workspace'  => true,
				'copilot'    => true,
			],
			'default_provider'       => '',
			'default_text_model'     => '',
			'default_image_model'    => '',
			'default_vision_model'   => '',
			'default_system_prompt'  => '',
			'temperature'            => 0.7,
			'max_tokens'             => 2048,
			'max_tokens_limit'       => 8192,
			'language'               => 'en',
			'timeout'                => 90,
			'max_images'             => 4,
			'max_upload_mb'          => 8,
			'rate_limit_per_minute'  => 30,
			'retention_days'         => 0,
			'delete_on_uninstall'    => false,
			'debug_logging'          => false,
			'capabilities'           => [
				'playground' => 'manage_options',
				'images'     => 'upload_files',
				'workspace'  => 'edit_posts',
				'copilot'    => 'edit_posts',
			],
			'copilot'                => [
				'default_tone'          => 'professional',
				'default_language'      => '',
				'send_full_post'        => false,
				'seo_plugin_detection'  => true,
			],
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
		$merged   = array_replace_recursive( $defaults, $saved );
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
	 * Is a module enabled?
	 *
	 * @param string $module Module id.
	 * @return bool
	 */
	public static function module_enabled( $module ) {
		$settings = self::get();
		$enabled  = ! isset( $settings['modules'][ $module ] ) || (bool) $settings['modules'][ $module ];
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
		$settings = self::get();
		$cap      = isset( $settings['capabilities'][ $module ] ) ? $settings['capabilities'][ $module ] : 'manage_options';
		$allowed  = [ 'manage_options', 'edit_others_posts', 'edit_posts', 'upload_files' ];
		if ( ! in_array( $cap, $allowed, true ) ) {
			$cap = 'manage_options';
		}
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
		$current  = self::get();
		$defaults = self::defaults();
		$out      = $current;

		if ( isset( $input['modules'] ) && is_array( $input['modules'] ) ) {
			foreach ( self::MODULES as $module ) {
				if ( array_key_exists( $module, $input['modules'] ) ) {
					$out['modules'][ $module ] = (bool) $input['modules'][ $module ];
				}
			}
		}

		foreach ( [ 'default_provider', 'default_text_model', 'default_image_model', 'default_vision_model', 'language' ] as $key ) {
			if ( isset( $input[ $key ] ) ) {
				$out[ $key ] = sanitize_text_field( (string) $input[ $key ] );
			}
		}
		if ( isset( $input['default_system_prompt'] ) ) {
			$out['default_system_prompt'] = sanitize_textarea_field( (string) $input['default_system_prompt'] );
		}
		if ( isset( $input['temperature'] ) ) {
			$out['temperature'] = max( 0, min( 2, (float) $input['temperature'] ) );
		}
		$ints = [
			'max_tokens'            => [ 16, 200000 ],
			'max_tokens_limit'      => [ 16, 200000 ],
			'timeout'               => [ 10, 600 ],
			'max_images'            => [ 1, 10 ],
			'max_upload_mb'         => [ 1, 64 ],
			'rate_limit_per_minute' => [ 0, 1000 ],
			'retention_days'        => [ 0, 3650 ],
		];
		foreach ( $ints as $key => $range ) {
			if ( isset( $input[ $key ] ) ) {
				$out[ $key ] = max( $range[0], min( $range[1], (int) $input[ $key ] ) );
			}
		}
		foreach ( [ 'delete_on_uninstall', 'debug_logging' ] as $key ) {
			if ( isset( $input[ $key ] ) ) {
				$out[ $key ] = (bool) $input[ $key ];
			}
		}
		if ( isset( $input['capabilities'] ) && is_array( $input['capabilities'] ) ) {
			$allowed = [ 'manage_options', 'edit_others_posts', 'edit_posts', 'upload_files' ];
			foreach ( array_keys( $defaults['capabilities'] ) as $module ) {
				if ( isset( $input['capabilities'][ $module ] ) && in_array( $input['capabilities'][ $module ], $allowed, true ) ) {
					$out['capabilities'][ $module ] = $input['capabilities'][ $module ];
				}
			}
		}
		if ( isset( $input['copilot'] ) && is_array( $input['copilot'] ) ) {
			$c = $input['copilot'];
			if ( isset( $c['default_tone'] ) ) {
				$out['copilot']['default_tone'] = sanitize_text_field( (string) $c['default_tone'] );
			}
			if ( isset( $c['default_language'] ) ) {
				$out['copilot']['default_language'] = sanitize_text_field( (string) $c['default_language'] );
			}
			foreach ( [ 'send_full_post', 'seo_plugin_detection' ] as $flag ) {
				if ( isset( $c[ $flag ] ) ) {
					$out['copilot'][ $flag ] = (bool) $c[ $flag ];
				}
			}
		}

		$all       = get_option( 'baca_chat_assistant_settings', [] );
		$all['ai'] = $out;
		update_option( 'baca_chat_assistant_settings', $all, false );

		return $out;
	}
}
