<?php
/**
 * BACA AI REST API
 *
 * All AI Toolkit endpoints live under `baca/v1/ai/*`. Every route has a
 * permission callback tied to the module's configurable capability, and
 * cookie-authenticated requests are CSRF-protected by the core REST nonce.
 *
 * @package Botisst
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Class BACA_AI_REST
 */
class BACA_AI_REST {

	const NS = 'baca/v1';

	/**
	 * Register hooks.
	 *
	 * @return void
	 */
	public static function init() {
		add_action( 'rest_api_init', [ __CLASS__, 'routes' ] );
	}

	/**
	 * Permission callback factory.
	 *
	 * @param string|string[] $modules Module(s); any match grants access.
	 * @return callable
	 */
	private static function can( $modules ) {
		$modules = (array) $modules;
		return static function () use ( $modules ) {
			foreach ( $modules as $module ) {
				if ( BACA_AI_Settings::user_can( $module ) ) {
					return true;
				}
			}
			return false;
		};
	}

	/**
	 * Admin-only permission.
	 *
	 * @return bool
	 */
	public static function admin_only() {
		return current_user_can( 'manage_options' );
	}

	/**
	 * Register a route.
	 *
	 * @param string   $route   Route.
	 * @param string   $methods Methods.
	 * @param string   $handler Method name on this class.
	 * @param callable $perm    Permission callback.
	 * @param array    $args    Extra args.
	 * @return void
	 */
	private static function add( $route, $methods, $handler, $perm, array $args = [] ) {
		register_rest_route(
			self::NS,
			$route,
			[
				'methods'             => $methods,
				'callback'            => [ __CLASS__, $handler ],
				'permission_callback' => $perm,
				'args'                => $args,
			]
		);
	}

	/**
	 * Register all routes.
	 *
	 * @return void
	 */
	public static function routes() {
		$R = WP_REST_Server::READABLE;
		$C = WP_REST_Server::CREATABLE;
		$E = WP_REST_Server::EDITABLE;
		$D = WP_REST_Server::DELETABLE;

		$any_modules = self::can( [ 'playground', 'workspace', 'images', 'copilot' ] );
		$any         = static function () use ( $any_modules ) {
			return current_user_can( 'manage_options' ) || $any_modules();
		};
		$pg     = self::can( 'playground' );
		$ws     = self::can( 'workspace' );
		$img    = self::can( 'images' );
		$cop    = self::can( 'copilot' );
		$chat   = self::can( [ 'playground', 'workspace' ] );
		$text   = self::can( [ 'playground', 'workspace', 'copilot', 'images' ] );
		$id     = [ 'id' => [ 'validate_callback' => static function ( $value ) { return is_numeric( $value ); } ] ];

		self::add( '/ai/bootstrap', $R, 'bootstrap', $any );
		self::add( '/ai/settings', $R, 'get_settings', [ __CLASS__, 'admin_only' ] );
		self::add( '/ai/settings', $C, 'save_settings', [ __CLASS__, 'admin_only' ] );
		self::add( '/ai/usage', $R, 'usage', [ __CLASS__, 'admin_only' ] );

		self::add( '/ai/chat', $C, 'chat', $chat );
		self::add( '/ai/retrieve', $C, 'retrieve', $chat );
		self::add( '/ai/chatbot-config', $R, 'chatbot_config', $pg );

		self::add( '/ai/prompts', $R, 'prompts_list', $text );
		self::add( '/ai/prompts', $C, 'prompts_save', $text );
		self::add( '/ai/prompts/import', $C, 'prompts_import', $text );
		self::add( '/ai/prompts/(?P<id>\d+)', $E, 'prompts_update', $text, $id );
		self::add( '/ai/prompts/(?P<id>\d+)', $D, 'prompts_delete', $text, $id );
		self::add( '/ai/presets', $R, 'presets_list', $chat );
		self::add( '/ai/presets', $C, 'presets_save', $chat );
		self::add( '/ai/presets/(?P<id>\d+)', $D, 'presets_delete', $chat, $id );

		self::add( '/ai/images/generate', $C, 'images_generate', self::can( [ 'images', 'copilot' ] ) );
		self::add( '/ai/images/history', $R, 'images_history', self::can( [ 'images', 'copilot' ] ) );
		self::add( '/ai/images/styles', $R, 'images_styles', self::can( [ 'images', 'copilot' ] ) );
		self::add( '/ai/images/styles', $C, 'images_styles_save', $img );
		self::add( '/ai/images/enhance', $C, 'images_enhance', self::can( [ 'images', 'copilot' ] ) );
		self::add( '/ai/images/(?P<id>\d+)/favorite', $C, 'images_favorite', $img, $id );
		self::add( '/ai/images/(?P<id>\d+)/save', $C, 'images_save', self::can( [ 'images', 'copilot' ] ), $id );
		self::add( '/ai/images/(?P<id>\d+)/describe', $C, 'images_describe', self::can( [ 'images', 'copilot' ] ), $id );
		self::add( '/ai/images/(?P<id>\d+)/featured', $C, 'images_featured', self::can( [ 'images', 'copilot' ] ), $id );
		self::add( '/ai/images/(?P<id>\d+)', $D, 'images_delete', self::can( [ 'images', 'copilot' ] ), $id );

		self::add( '/ai/conversations', $R, 'conv_list', $chat );
		self::add( '/ai/conversations', $C, 'conv_create', $chat );
		self::add( '/ai/conversations/(?P<id>\d+)', $R, 'conv_get', $chat, $id );
		self::add( '/ai/conversations/(?P<id>\d+)', $E, 'conv_update', $chat, $id );
		self::add( '/ai/conversations/(?P<id>\d+)', $D, 'conv_delete', $chat, $id );
		self::add( '/ai/conversations/(?P<id>\d+)/duplicate', $C, 'conv_duplicate', $chat, $id );
		self::add( '/ai/conversations/(?P<id>\d+)/export', $R, 'conv_export', $chat, $id );
		self::add( '/ai/conversations/(?P<id>\d+)/title', $C, 'conv_title', $chat, $id );
		self::add( '/ai/folders', $R, 'folders_list', $ws );
		self::add( '/ai/folders', $C, 'folders_save', $ws );
		self::add( '/ai/folders/(?P<id>\d+)', $E, 'folders_update', $ws, $id );
		self::add( '/ai/folders/(?P<id>\d+)', $D, 'folders_delete', $ws, $id );
		self::add( '/ai/assistants', $R, 'assistants_list', $ws );
		self::add( '/ai/assistants', $C, 'assistants_save', $ws );
		self::add( '/ai/assistants/(?P<id>\d+)', $E, 'assistants_update', $ws, $id );
		self::add( '/ai/assistants/(?P<id>\d+)', $D, 'assistants_delete', $ws, $id );
		self::add( '/ai/content/search', $R, 'content_search', $ws );
		self::add( '/ai/content/(?P<id>\d+)', $R, 'content_get', $ws, $id );

		self::add( '/ai/copilot/config', $R, 'copilot_config', $cop );
		self::add( '/ai/copilot/run', $C, 'copilot_run', $cop );
	}

	/* ------------------------------------------------------------------ */
	/* Helpers                                                            */
	/* ------------------------------------------------------------------ */

	/**
	 * Wrap a standardized exception as a REST response.
	 *
	 * @param BACA_AI_Exception $e Exception.
	 * @return WP_REST_Response
	 */
	private static function fail( BACA_AI_Exception $e ) {
		return new WP_REST_Response( [ 'success' => false, 'code' => $e->error_code, 'message' => $e->getMessage() ], $e->http_status );
	}

	/**
	 * Not found response.
	 *
	 * @return WP_REST_Response
	 */
	private static function not_found() {
		return new WP_REST_Response( [ 'success' => false, 'code' => 'not_found', 'message' => __( 'Not found.', 'botisst-ai-chat-assistant' ) ], 404 );
	}

	/**
	 * Body params.
	 *
	 * @param WP_REST_Request $r Request.
	 * @return array
	 */
	private static function body( WP_REST_Request $r ) {
		$b = $r->get_json_params();
		return is_array( $b ) ? $b : [];
	}

	/**
	 * Module the request is for, verified against the user's capability.
	 *
	 * @param array $body Body.
	 * @return string
	 */
	private static function module_of( array $body ) {
		$module = isset( $body['module'] ) && 'workspace' === $body['module'] ? 'workspace' : 'playground';
		return $module;
	}

	/* ------------------------------------------------------------------ */
	/* Core                                                               */
	/* ------------------------------------------------------------------ */

	/**
	 * Bootstrap data for every module UI.
	 *
	 * @return WP_REST_Response
	 */
	public static function bootstrap() {
		$s = BACA_AI_Settings::get();
		return new WP_REST_Response(
			[
				'providers' => BACA_AI_Service::providers(),
				'models'    => BACA_AI_Service::all_models(),
				'model_errors' => array_filter( array_combine( array_column( BACA_AI_Service::providers(), 'id' ), array_map( [ 'BACA_AI_Service', 'models_error' ], array_column( BACA_AI_Service::providers(), 'id' ) ) ) ),
				'defaults'  => [
					'provider'      => $s['default_provider'],
					'text_model'    => $s['default_text_model'],
					'image_model'   => $s['default_image_model'],
					'vision_model'  => $s['default_vision_model'],
					'system'        => $s['default_system_prompt'],
					'temperature'   => $s['temperature'],
					'max_tokens'    => $s['max_tokens'],
					'language'      => $s['language'],
				],
				'limits'    => [
					'max_tokens'  => $s['max_tokens_limit'],
					'max_images'  => $s['max_images'],
					'max_upload'  => $s['max_upload_mb'],
				],
				'modules'   => $s['modules'],
				'can'       => [
					'playground' => BACA_AI_Settings::user_can( 'playground' ),
					'images'     => BACA_AI_Settings::user_can( 'images' ),
					'workspace'  => BACA_AI_Settings::user_can( 'workspace' ),
					'copilot'    => BACA_AI_Settings::user_can( 'copilot' ),
					'admin'      => current_user_can( 'manage_options' ),
				],
				'knowledge' => BACA_AI_Knowledge::sources(),
			],
			200
		);
	}

	/**
	 * Get AI settings.
	 *
	 * @return WP_REST_Response
	 */
	public static function get_settings() {
		return new WP_REST_Response( BACA_AI_Settings::get(), 200 );
	}

	/**
	 * Save AI settings.
	 *
	 * @param WP_REST_Request $r Request.
	 * @return WP_REST_Response
	 */
	public static function save_settings( WP_REST_Request $r ) {
		return new WP_REST_Response( [ 'success' => true, 'settings' => BACA_AI_Settings::save( self::body( $r ) ) ], 200 );
	}

	/**
	 * Aggregated usage (admin only).
	 *
	 * @return WP_REST_Response
	 */
	public static function usage() {
		global $wpdb;
		$t = BACA_AI_Schema::table( 'ai_usage' );
		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching, WordPress.DB.PreparedSQL.InterpolatedNotPrepared -- Plugin table.
		$rows = $wpdb->get_results( $wpdb->prepare( "SELECT module, provider, model, kind, COUNT(*) AS requests, SUM(input_tokens) AS input_tokens, SUM(output_tokens) AS output_tokens, SUM(cost_estimate) AS cost FROM `{$t}` WHERE created_at >= %s GROUP BY module, provider, model, kind ORDER BY requests DESC LIMIT 100", gmdate( 'Y-m-d H:i:s', time() - 30 * DAY_IN_SECONDS ) ), ARRAY_A );
		return new WP_REST_Response( [ 'days' => 30, 'rows' => $rows ], 200 );
	}

	/* ------------------------------------------------------------------ */
	/* Chat                                                               */
	/* ------------------------------------------------------------------ */

	/**
	 * Chatbot configuration, so the Playground can load it.
	 *
	 * @return WP_REST_Response
	 */
	public static function chatbot_config() {
		$all = BACA_Settings_Handler::baca_get_all_settings();
		$bot = $all['chatbot'];
		$p   = ! empty( $bot['default_provider'] ) ? $bot['default_provider'] : 'openai';
		return new WP_REST_Response(
			[
				'provider'    => $p,
				'model'       => $all['models'][ $p ] ?? '',
				'system'      => (string) $bot['system_prompt'],
				'temperature' => (float) $bot['temperature'],
				'max_tokens'  => (int) $bot['max_tokens'],
			],
			200
		);
	}

	/**
	 * Knowledge retrieval test (Playground).
	 *
	 * @param WP_REST_Request $r Request.
	 * @return WP_REST_Response
	 */
	public static function retrieve( WP_REST_Request $r ) {
		$b = self::body( $r );
		$q = trim( (string) ( $b['query'] ?? '' ) );
		if ( '' === $q ) {
			return self::fail( new BACA_AI_Exception( 'empty_prompt', __( 'Enter a query to test.', 'botisst-ai-chat-assistant' ), 400 ) );
		}
		try {
			BACA_AI_Service::check_rate_limit();
		} catch ( BACA_AI_Exception $e ) {
			return self::fail( $e );
		}
		$res = BACA_AI_Knowledge::retrieve( mb_substr( $q, 0, 1000 ), (array) ( $b['knowledge'] ?? [] ) );
		return new WP_REST_Response( $res, 200 );
	}

	/**
	 * Chat completion (streaming or blocking).
	 *
	 * @param WP_REST_Request $r Request.
	 * @return WP_REST_Response|void
	 */
	public static function chat( WP_REST_Request $r ) {
		$b      = self::body( $r );
		$module = self::module_of( $b );
		if ( ! BACA_AI_Settings::user_can( $module ) ) {
			return new WP_REST_Response( [ 'success' => false, 'code' => 'forbidden', 'message' => __( 'You are not allowed to use this module.', 'botisst-ai-chat-assistant' ) ], 403 );
		}

		try {
			$b['module'] = $module;
			$args        = BACA_AI_Service::normalize_args( $b );

			// Conversation persistence (own conversations only).
			$conv_id = isset( $b['conversation_id'] ) ? absint( $b['conversation_id'] ) : 0;
			if ( $conv_id && ! BACA_AI_Store::conversation( $conv_id ) ) {
				throw new BACA_AI_Exception( 'not_found', __( 'Conversation not found.', 'botisst-ai-chat-assistant' ), 404 );
			}
			if ( $conv_id && ! empty( $b['truncate_from'] ) ) {
				BACA_AI_Store::truncate_from( $conv_id, absint( $b['truncate_from'] ) );
			}

			// Knowledge retrieval.
			$retrieval = null;
			$kb        = isset( $b['knowledge'] ) && is_array( $b['knowledge'] ) ? $b['knowledge'] : [];
			if ( ! empty( $kb['enabled'] ) ) {
				$last      = end( $args['messages'] );
				$retrieval = BACA_AI_Knowledge::retrieve( mb_substr( (string) $last['content'], 0, 1000 ), $kb );
				$args['system'] .= BACA_AI_Knowledge::format_context( $retrieval['chunks'] );
			}

			// Context window management.
			$budget = (int) apply_filters( 'baca_ai_context_budget', 24000, $args['provider'], $args['model'] );
			$fit    = BACA_AI_Service::fit_context( $args['messages'], $budget );
			$args['messages'] = $fit['messages'];

			// Persist the user turn.
			$user_msg_id = null;
			if ( $conv_id ) {
				$last        = end( $args['messages'] );
				$user_msg_id = BACA_AI_Store::add_message( $conv_id, 'user', $last['content'], [ 'attachments' => $last['attachments'] ] );
			}
		} catch ( BACA_AI_Exception $e ) {
			return self::fail( $e );
		}

		$meta = [
			'conversation_id' => $conv_id,
			'user_message_id' => $user_msg_id,
			'context_trimmed' => $fit['dropped'],
			'dropped_params'  => $args['dropped'],
			'sources'         => $retrieval ? array_map( [ __CLASS__, 'public_chunk' ], $retrieval['chunks'] ) : [],
			'retrieval'       => $retrieval ? [ 'time_ms' => $retrieval['time_ms'], 'count' => count( $retrieval['chunks'] ), 'message' => $retrieval['message'] ] : null,
		];

		$save = static function ( array $result ) use ( $conv_id, $meta ) {
			if ( ! $conv_id ) {
				return null;
			}
			return BACA_AI_Store::add_message(
				$conv_id,
				'assistant',
				$result['text'],
				[
					'provider'    => $result['provider'],
					'model'       => $result['model'],
					'usage'       => $result['usage'],
					'cost'        => $result['cost'],
					'duration_ms' => $result['duration_ms'],
					'sources'     => $meta['sources'],
				]
			);
		};

		$stream = ! empty( $b['stream'] ) && BACA_AI_Service::adapter( $args['provider'] )->text_params( $args['model'] )['streaming'];

		if ( ! $stream ) {
			try {
				$result = BACA_AI_Service::generate_text( $args );
			} catch ( BACA_AI_Exception $e ) {
				return self::fail( $e );
			}
			$result['assistant_message_id'] = $save( $result );
			return new WP_REST_Response( array_merge( [ 'success' => true ], $result, $meta ), 200 );
		}

		// Server-Sent Events.
		self::sse_start();
		$emit = static function ( $event, array $data ) {
			self::sse_send( $event, $data );
		};
		$emit( 'meta', $meta );
		try {
			$result = BACA_AI_Service::stream_text(
				$args,
				static function ( $type, array $data ) use ( $emit ) {
					$emit( $type, $data );
				}
			);
			$result['assistant_message_id'] = $save( $result );
			$emit( 'done', $result );
		} catch ( BACA_AI_Exception $e ) {
			$emit( 'error', [ 'code' => $e->error_code, 'message' => $e->getMessage() ] );
		} catch ( \Throwable $e ) {
			BACA_AI_Service::debug( 'Stream failure: ' . $e->getMessage() );
			$emit( 'error', [ 'code' => 'ai_error', 'message' => __( 'An unexpected error occurred while streaming.', 'botisst-ai-chat-assistant' ) ] );
		}
		exit;
	}

	/**
	 * Start an SSE response.
	 *
	 * @return void
	 */
	private static function sse_start() {
		// phpcs:disable WordPress.PHP.NoSilencedErrors.Discouraged, Squiz.PHP.DiscouragedFunctions.Discouraged
		@ini_set( 'zlib.output_compression', '0' );
		@set_time_limit( 0 );
		// phpcs:enable
		while ( ob_get_level() > 0 ) {
			ob_end_clean();
		}
		header( 'Content-Type: text/event-stream; charset=utf-8' );
		header( 'Cache-Control: no-cache, no-transform' );
		header( 'X-Accel-Buffering: no' );
		header( 'Connection: keep-alive' );
		echo ':' . str_repeat( ' ', 2048 ) . "\n\n"; // Defeat proxy buffering.
		flush();
	}

	/**
	 * Send one SSE event.
	 *
	 * @param string $event Event name.
	 * @param array  $data  Payload.
	 * @return void
	 */
	private static function sse_send( $event, array $data ) {
		echo 'event: ' . $event . "\n"; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Fixed event names.
		echo 'data: ' . wp_json_encode( $data ) . "\n\n"; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- JSON payload.
		flush();
	}

	/**
	 * Public chunk representation.
	 *
	 * @param array $c Chunk.
	 * @return array
	 */
	private static function public_chunk( array $c ) {
		return [
			'title'   => $c['title'],
			'url'     => $c['url'],
			'content' => mb_substr( $c['content'], 0, 800 ),
			'score'   => $c['score'],
			'source'  => $c['source'],
		];
	}

	/* ------------------------------------------------------------------ */
	/* Prompts & presets                                                  */
	/* ------------------------------------------------------------------ */

	/**
	 * List prompts.
	 *
	 * @param WP_REST_Request $r Request.
	 * @return WP_REST_Response
	 */
	public static function prompts_list( WP_REST_Request $r ) {
		return new WP_REST_Response( BACA_AI_Store::prompts( sanitize_text_field( (string) $r->get_param( 'search' ) ), sanitize_key( (string) $r->get_param( 'category' ) ) ), 200 );
	}

	/**
	 * Create prompt.
	 *
	 * @param WP_REST_Request $r Request.
	 * @return WP_REST_Response
	 */
	public static function prompts_save( WP_REST_Request $r ) {
		$p = BACA_AI_Store::save_prompt( self::body( $r ) );
		return $p ? new WP_REST_Response( $p, 201 ) : new WP_REST_Response( [ 'message' => __( 'Title and prompt text are required.', 'botisst-ai-chat-assistant' ) ], 400 );
	}

	/**
	 * Update prompt.
	 *
	 * @param WP_REST_Request $r Request.
	 * @return WP_REST_Response
	 */
	public static function prompts_update( WP_REST_Request $r ) {
		$p = BACA_AI_Store::save_prompt( self::body( $r ), (int) $r['id'] );
		return $p ? new WP_REST_Response( $p, 200 ) : self::not_found();
	}

	/**
	 * Delete prompt.
	 *
	 * @param WP_REST_Request $r Request.
	 * @return WP_REST_Response
	 */
	public static function prompts_delete( WP_REST_Request $r ) {
		return BACA_AI_Store::delete_prompt( (int) $r['id'] ) ? new WP_REST_Response( [ 'success' => true ], 200 ) : self::not_found();
	}

	/**
	 * Import prompts.
	 *
	 * @param WP_REST_Request $r Request.
	 * @return WP_REST_Response
	 */
	public static function prompts_import( WP_REST_Request $r ) {
		$b     = self::body( $r );
		$items = isset( $b['prompts'] ) && is_array( $b['prompts'] ) ? array_slice( $b['prompts'], 0, 200 ) : [];
		$count = 0;
		foreach ( $items as $item ) {
			if ( is_array( $item ) && BACA_AI_Store::save_prompt( $item ) ) {
				++$count;
			}
		}
		return new WP_REST_Response( [ 'success' => true, 'imported' => $count ], 200 );
	}

	/**
	 * List presets.
	 *
	 * @param WP_REST_Request $r Request.
	 * @return WP_REST_Response
	 */
	public static function presets_list( WP_REST_Request $r ) {
		return new WP_REST_Response( BACA_AI_Store::presets( sanitize_key( (string) ( $r->get_param( 'module' ) ?: 'playground' ) ) ), 200 );
	}

	/**
	 * Save preset.
	 *
	 * @param WP_REST_Request $r Request.
	 * @return WP_REST_Response
	 */
	public static function presets_save( WP_REST_Request $r ) {
		$b = self::body( $r );
		if ( '' === trim( (string) ( $b['name'] ?? '' ) ) ) {
			return new WP_REST_Response( [ 'message' => __( 'Give the preset a name.', 'botisst-ai-chat-assistant' ) ], 400 );
		}
		return new WP_REST_Response( BACA_AI_Store::save_preset( (string) ( $b['module'] ?? 'playground' ), (string) $b['name'], (array) ( $b['config'] ?? [] ) ), 201 );
	}

	/**
	 * Delete preset.
	 *
	 * @param WP_REST_Request $r Request.
	 * @return WP_REST_Response
	 */
	public static function presets_delete( WP_REST_Request $r ) {
		return BACA_AI_Store::delete_preset( (int) $r['id'] ) ? new WP_REST_Response( [ 'success' => true ], 200 ) : self::not_found();
	}

	/* ------------------------------------------------------------------ */
	/* Images                                                             */
	/* ------------------------------------------------------------------ */

	/**
	 * Generate images.
	 *
	 * @param WP_REST_Request $r Request.
	 * @return WP_REST_Response
	 */
	public static function images_generate( WP_REST_Request $r ) {
		try {
			$b           = self::body( $r );
			$b['module'] = BACA_AI_Settings::user_can( 'images' ) ? 'images' : 'copilot';
			return new WP_REST_Response( array_merge( [ 'success' => true ], BACA_AI_Images::generate( $b ) ), 200 );
		} catch ( BACA_AI_Exception $e ) {
			return self::fail( $e );
		}
	}

	/**
	 * Image history.
	 *
	 * @param WP_REST_Request $r Request.
	 * @return WP_REST_Response
	 */
	public static function images_history( WP_REST_Request $r ) {
		return new WP_REST_Response( BACA_AI_Images::history( $r->get_query_params() ), 200 );
	}

	/**
	 * Style presets.
	 *
	 * @return WP_REST_Response
	 */
	public static function images_styles() {
		return new WP_REST_Response( BACA_AI_Images::styles(), 200 );
	}

	/**
	 * Save style presets.
	 *
	 * @param WP_REST_Request $r Request.
	 * @return WP_REST_Response
	 */
	public static function images_styles_save( WP_REST_Request $r ) {
		$b = self::body( $r );
		if ( ! empty( $b['reset'] ) ) {
			delete_user_meta( get_current_user_id(), 'baca_ai_image_styles' );
			return new WP_REST_Response( BACA_AI_Images::default_styles(), 200 );
		}
		return new WP_REST_Response( BACA_AI_Images::save_styles( (array) ( $b['styles'] ?? [] ) ), 200 );
	}

	/**
	 * Prompt enhancement.
	 *
	 * @param WP_REST_Request $r Request.
	 * @return WP_REST_Response
	 */
	public static function images_enhance( WP_REST_Request $r ) {
		$b = self::body( $r );
		try {
			$args = BACA_AI_Service::normalize_args(
				[
					'provider' => $b['provider'] ?? '',
					'model'    => $b['model'] ?? BACA_AI_Settings::value( 'default_text_model', '' ),
					'system'   => 'You improve prompts for AI image generators. Rewrite the user\'s idea as one vivid, specific prompt (subject, setting, lighting, composition, mood) in under 80 words. Reply with ONLY the improved prompt, no quotes.',
					'messages' => [ [ 'role' => 'user', 'content' => mb_substr( (string) ( $b['prompt'] ?? '' ), 0, 2000 ) ] ],
					'params'   => [ 'max_tokens' => 250, 'temperature' => 0.8 ],
					'module'   => 'images',
				]
			);
			$res = BACA_AI_Service::generate_text( $args );
			return new WP_REST_Response( [ 'success' => true, 'prompt' => trim( $res['text'], " \t\n\r\0\x0B\"" ) ], 200 );
		} catch ( BACA_AI_Exception $e ) {
			return self::fail( $e );
		}
	}

	/**
	 * Toggle favourite.
	 *
	 * @param WP_REST_Request $r Request.
	 * @return WP_REST_Response
	 */
	public static function images_favorite( WP_REST_Request $r ) {
		$b = self::body( $r );
		return BACA_AI_Images::set_favorite( (int) $r['id'], ! empty( $b['favorite'] ) ) ? new WP_REST_Response( [ 'success' => true ], 200 ) : self::not_found();
	}

	/**
	 * Save to media library.
	 *
	 * @param WP_REST_Request $r Request.
	 * @return WP_REST_Response
	 */
	public static function images_save( WP_REST_Request $r ) {
		if ( ! current_user_can( 'upload_files' ) ) {
			return new WP_REST_Response( [ 'message' => __( 'You are not allowed to upload files.', 'botisst-ai-chat-assistant' ) ], 403 );
		}
		$res = BACA_AI_Images::save_to_library( (int) $r['id'], self::body( $r ) );
		if ( is_wp_error( $res ) ) {
			return new WP_REST_Response( [ 'message' => $res->get_error_message() ], (int) ( $res->get_error_data()['status'] ?? 500 ) );
		}
		return new WP_REST_Response( array_merge( [ 'success' => true ], $res ), 200 );
	}

	/**
	 * Generate attachment metadata.
	 *
	 * @param WP_REST_Request $r Request.
	 * @return WP_REST_Response
	 */
	public static function images_describe( WP_REST_Request $r ) {
		$row = BACA_AI_Images::get_row( (int) $r['id'] );
		if ( ! $row ) {
			return self::not_found();
		}
		$b = self::body( $r );
		try {
			$meta = BACA_AI_Images::describe( $row['prompt'], sanitize_key( $b['provider'] ?? '' ), sanitize_text_field( $b['model'] ?? BACA_AI_Settings::value( 'default_text_model', '' ) ) );
			return new WP_REST_Response( [ 'success' => true, 'meta' => $meta ], 200 );
		} catch ( BACA_AI_Exception $e ) {
			return self::fail( $e );
		}
	}

	/**
	 * Set featured image on a post.
	 *
	 * @param WP_REST_Request $r Request.
	 * @return WP_REST_Response
	 */
	public static function images_featured( WP_REST_Request $r ) {
		$b       = self::body( $r );
		$post_id = absint( $b['post_id'] ?? 0 );
		$row     = BACA_AI_Images::get_row( (int) $r['id'] );
		if ( ! $row || ! $post_id || ! current_user_can( 'edit_post', $post_id ) ) {
			return new WP_REST_Response( [ 'message' => __( 'You cannot set the featured image for this post.', 'botisst-ai-chat-assistant' ) ], 403 );
		}
		if ( ! (int) $row['attachment_id'] ) {
			return new WP_REST_Response( [ 'message' => __( 'Save the image to the Media Library first.', 'botisst-ai-chat-assistant' ) ], 400 );
		}
		set_post_thumbnail( $post_id, (int) $row['attachment_id'] );
		return new WP_REST_Response( [ 'success' => true ], 200 );
	}

	/**
	 * Delete history entry (never the Media Library attachment).
	 *
	 * @param WP_REST_Request $r Request.
	 * @return WP_REST_Response
	 */
	public static function images_delete( WP_REST_Request $r ) {
		return BACA_AI_Images::delete_history( (int) $r['id'] ) ? new WP_REST_Response( [ 'success' => true ], 200 ) : self::not_found();
	}

	/* ------------------------------------------------------------------ */
	/* Conversations, folders, assistants                                 */
	/* ------------------------------------------------------------------ */

	/**
	 * List conversations.
	 *
	 * @param WP_REST_Request $r Request.
	 * @return WP_REST_Response
	 */
	public static function conv_list( WP_REST_Request $r ) {
		$q = $r->get_query_params();
		if ( empty( $q['module'] ) || ! BACA_AI_Settings::user_can( 'workspace' === $q['module'] ? 'workspace' : 'playground' ) ) {
			$q['module'] = BACA_AI_Settings::user_can( 'workspace' ) ? 'workspace' : 'playground';
		}
		return new WP_REST_Response( BACA_AI_Store::conversations( $q ), 200 );
	}

	/**
	 * Create conversation.
	 *
	 * @param WP_REST_Request $r Request.
	 * @return WP_REST_Response
	 */
	public static function conv_create( WP_REST_Request $r ) {
		$b      = self::body( $r );
		$module = self::module_of( $b );
		if ( ! BACA_AI_Settings::user_can( $module ) ) {
			return new WP_REST_Response( [ 'message' => __( 'Not allowed.', 'botisst-ai-chat-assistant' ) ], 403 );
		}
		return new WP_REST_Response( BACA_AI_Store::create_conversation( $module, $b ), 201 );
	}

	/**
	 * Get conversation.
	 *
	 * @param WP_REST_Request $r Request.
	 * @return WP_REST_Response
	 */
	public static function conv_get( WP_REST_Request $r ) {
		$c = BACA_AI_Store::conversation( (int) $r['id'] );
		return $c ? new WP_REST_Response( $c, 200 ) : self::not_found();
	}

	/**
	 * Update conversation.
	 *
	 * @param WP_REST_Request $r Request.
	 * @return WP_REST_Response
	 */
	public static function conv_update( WP_REST_Request $r ) {
		$c = BACA_AI_Store::update_conversation( (int) $r['id'], self::body( $r ) );
		return $c ? new WP_REST_Response( $c, 200 ) : self::not_found();
	}

	/**
	 * Delete conversation.
	 *
	 * @param WP_REST_Request $r Request.
	 * @return WP_REST_Response
	 */
	public static function conv_delete( WP_REST_Request $r ) {
		return BACA_AI_Store::delete_conversation( (int) $r['id'] ) ? new WP_REST_Response( [ 'success' => true ], 200 ) : self::not_found();
	}

	/**
	 * Duplicate conversation.
	 *
	 * @param WP_REST_Request $r Request.
	 * @return WP_REST_Response
	 */
	public static function conv_duplicate( WP_REST_Request $r ) {
		$c = BACA_AI_Store::duplicate_conversation( (int) $r['id'] );
		return $c ? new WP_REST_Response( $c, 201 ) : self::not_found();
	}

	/**
	 * Export conversation.
	 *
	 * @param WP_REST_Request $r Request.
	 * @return WP_REST_Response
	 */
	public static function conv_export( WP_REST_Request $r ) {
		$format = in_array( $r->get_param( 'format' ), [ 'txt', 'md', 'json' ], true ) ? $r->get_param( 'format' ) : 'md';
		$e      = BACA_AI_Store::export_conversation( (int) $r['id'], $format );
		return $e ? new WP_REST_Response( $e, 200 ) : self::not_found();
	}

	/**
	 * Generate an AI title for a conversation.
	 *
	 * @param WP_REST_Request $r Request.
	 * @return WP_REST_Response
	 */
	public static function conv_title( WP_REST_Request $r ) {
		$c = BACA_AI_Store::conversation( (int) $r['id'] );
		if ( ! $c || count( $c['messages'] ) < 2 ) {
			return self::not_found();
		}
		$b = self::body( $r );
		try {
			$args = BACA_AI_Service::normalize_args(
				[
					'provider' => $b['provider'] ?? '',
					'model'    => $b['model'] ?? BACA_AI_Settings::value( 'default_text_model', '' ),
					'system'   => 'Write a short title (max 6 words, no quotes, no trailing punctuation) for this conversation. Reply with ONLY the title.',
					'messages' => [ [ 'role' => 'user', 'content' => mb_substr( $c['messages'][0]['content'], 0, 600 ) . "\n\n" . mb_substr( $c['messages'][1]['content'], 0, 600 ) ] ],
					'params'   => [ 'max_tokens' => 40, 'temperature' => 0.3 ],
					'module'   => 'workspace',
				]
			);
			$title = trim( BACA_AI_Service::generate_text( $args )['text'], " \t\n\r\0\x0B\"'." );
			$c     = BACA_AI_Store::update_conversation( (int) $r['id'], [ 'title' => $title ] );
			return new WP_REST_Response( $c, 200 );
		} catch ( BACA_AI_Exception $e ) {
			return self::fail( $e );
		}
	}

	/**
	 * List folders.
	 *
	 * @return WP_REST_Response
	 */
	public static function folders_list() {
		return new WP_REST_Response( BACA_AI_Store::folders(), 200 );
	}

	/**
	 * Create folder.
	 *
	 * @param WP_REST_Request $r Request.
	 * @return WP_REST_Response
	 */
	public static function folders_save( WP_REST_Request $r ) {
		$b = self::body( $r );
		$f = BACA_AI_Store::save_folder( (string) ( $b['name'] ?? '' ) );
		return $f ? new WP_REST_Response( $f, 201 ) : new WP_REST_Response( [ 'message' => __( 'Folder name is required.', 'botisst-ai-chat-assistant' ) ], 400 );
	}

	/**
	 * Rename folder.
	 *
	 * @param WP_REST_Request $r Request.
	 * @return WP_REST_Response
	 */
	public static function folders_update( WP_REST_Request $r ) {
		$b = self::body( $r );
		$f = BACA_AI_Store::save_folder( (string) ( $b['name'] ?? '' ), (int) $r['id'] );
		return $f ? new WP_REST_Response( $f, 200 ) : self::not_found();
	}

	/**
	 * Delete folder.
	 *
	 * @param WP_REST_Request $r Request.
	 * @return WP_REST_Response
	 */
	public static function folders_delete( WP_REST_Request $r ) {
		return BACA_AI_Store::delete_folder( (int) $r['id'] ) ? new WP_REST_Response( [ 'success' => true ], 200 ) : self::not_found();
	}

	/**
	 * List assistants.
	 *
	 * @return WP_REST_Response
	 */
	public static function assistants_list() {
		return new WP_REST_Response( BACA_AI_Store::assistants(), 200 );
	}

	/**
	 * Create assistant.
	 *
	 * @param WP_REST_Request $r Request.
	 * @return WP_REST_Response
	 */
	public static function assistants_save( WP_REST_Request $r ) {
		$a = BACA_AI_Store::save_assistant( self::body( $r ) );
		return $a ? new WP_REST_Response( $a, 201 ) : new WP_REST_Response( [ 'message' => __( 'Name and instructions are required.', 'botisst-ai-chat-assistant' ) ], 400 );
	}

	/**
	 * Update assistant.
	 *
	 * @param WP_REST_Request $r Request.
	 * @return WP_REST_Response
	 */
	public static function assistants_update( WP_REST_Request $r ) {
		$a = BACA_AI_Store::save_assistant( self::body( $r ), (int) $r['id'] );
		return $a ? new WP_REST_Response( $a, 200 ) : self::not_found();
	}

	/**
	 * Delete assistant.
	 *
	 * @param WP_REST_Request $r Request.
	 * @return WP_REST_Response
	 */
	public static function assistants_delete( WP_REST_Request $r ) {
		return BACA_AI_Store::delete_assistant( (int) $r['id'] ) ? new WP_REST_Response( [ 'success' => true ], 200 ) : self::not_found();
	}

	/**
	 * Search WordPress content the user may attach.
	 *
	 * @param WP_REST_Request $r Request.
	 * @return WP_REST_Response
	 */
	public static function content_search( WP_REST_Request $r ) {
		$types = get_post_types( [ 'show_ui' => true ], 'names' );
		unset( $types['wp_block'], $types['wp_navigation'], $types['wp_template'], $types['wp_template_part'], $types['wp_global_styles'] );
		$req = sanitize_key( (string) $r->get_param( 'type' ) );
		$use = $req && isset( $types[ $req ] ) ? [ $req ] : array_values( $types );
		$q   = new WP_Query(
			[
				'post_type'      => $use,
				'post_status'    => [ 'publish', 'draft', 'pending', 'private', 'inherit' ],
				's'              => sanitize_text_field( (string) $r->get_param( 's' ) ),
				'posts_per_page' => 20,
				'no_found_rows'  => true,
			]
		);
		$out = [];
		foreach ( $q->posts as $p ) {
			if ( ! current_user_can( 'read_post', $p->ID ) && ! self::can_read( $p ) ) {
				continue;
			}
			$out[] = [ 'id' => $p->ID, 'title' => get_the_title( $p ) ?: '#' . $p->ID, 'type' => $p->post_type, 'status' => $p->post_status ];
		}
		return new WP_REST_Response( $out, 200 );
	}

	/**
	 * Read access to a post for attaching to a chat.
	 *
	 * @param WP_Post $p Post.
	 * @return bool
	 */
	private static function can_read( $p ) {
		return current_user_can( 'edit_post', $p->ID ) || BACA_AI_Knowledge::can_access_post( $p->ID );
	}

	/**
	 * Get a content item's text (or image) for attaching to a chat.
	 *
	 * @param WP_REST_Request $r Request.
	 * @return WP_REST_Response
	 */
	public static function content_get( WP_REST_Request $r ) {
		$p = get_post( (int) $r['id'] );
		if ( ! $p || ! self::can_read( $p ) ) {
			return self::not_found();
		}
		if ( 'attachment' === $p->post_type ) {
			$file = get_attached_file( $p->ID );
			$mime = get_post_mime_type( $p );
			if ( $file && is_file( $file ) && in_array( $mime, [ 'image/png', 'image/jpeg', 'image/webp', 'image/gif' ], true ) && filesize( $file ) <= BACA_AI_Settings::value( 'max_upload_mb', 8 ) * MB_IN_BYTES ) {
				return new WP_REST_Response(
					[
						'id'    => $p->ID,
						'title' => get_the_title( $p ),
						'type'  => 'image',
						'name'  => basename( $file ),
						'mime'  => $mime,
						'data'  => base64_encode( file_get_contents( $file ) ), // phpcs:ignore WordPress.WP.AlternativeFunctions.file_get_contents_file_get_contents, WordPress.PHP.DiscouragedPHPFunctions.obfuscation_base64_encode
					],
					200
				);
			}
			return new WP_REST_Response( [ 'id' => $p->ID, 'title' => get_the_title( $p ), 'type' => 'text', 'name' => 'attachment.txt', 'text' => trim( get_the_title( $p ) . "\n" . $p->post_excerpt . "\n" . $p->post_content ) ], 200 );
		}
		$text = trim( preg_replace( '/\n{3,}/', "\n\n", wp_strip_all_tags( strip_shortcodes( $p->post_content ) ) ) );
		return new WP_REST_Response(
			[
				'id'    => $p->ID,
				'title' => get_the_title( $p ),
				'type'  => 'text',
				'name'  => sanitize_file_name( get_the_title( $p ) ?: 'content' ) . '.txt',
				'text'  => mb_substr( get_the_title( $p ) . "\n\n" . $text, 0, 150000 ),
			],
			200
		);
	}

	/* ------------------------------------------------------------------ */
	/* Copilot                                                            */
	/* ------------------------------------------------------------------ */

	/**
	 * Copilot configuration.
	 *
	 * @return WP_REST_Response
	 */
	public static function copilot_config() {
		$s = BACA_AI_Settings::get();
		return new WP_REST_Response(
			[
				'actions'    => BACA_AI_Copilot::catalogue(),
				'tones'      => BACA_AI_Copilot::TONES,
				'seo_plugin' => $s['copilot']['seo_plugin_detection'] ? BACA_AI_Copilot::seo_plugin() : '',
				'copilot'    => $s['copilot'],
				'can_upload' => current_user_can( 'upload_files' ),
			],
			200
		);
	}

	/**
	 * Run a Copilot action.
	 *
	 * @param WP_REST_Request $r Request.
	 * @return WP_REST_Response
	 */
	public static function copilot_run( WP_REST_Request $r ) {
		try {
			return new WP_REST_Response( array_merge( [ 'success' => true ], BACA_AI_Copilot::run( self::body( $r ) ) ), 200 );
		} catch ( BACA_AI_Exception $e ) {
			return self::fail( $e );
		}
	}
}
