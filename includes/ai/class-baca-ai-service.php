<?php
/**
 * BACA AI Service
 *
 * Central AI service layer shared by Playground, Image Generator, Workspace
 * and Gutenberg Copilot: provider registry, dynamic model discovery with
 * capability detection, text generation (blocking and streaming), usage
 * tracking, cost estimation, rate limiting and standardized errors.
 *
 * @package Botisst
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Standardized AI error.
 */
class BACA_AI_Exception extends Exception {

	/**
	 * Machine readable code.
	 *
	 * @var string
	 */
	public $error_code = 'ai_error';

	/**
	 * HTTP status.
	 *
	 * @var int
	 */
	public $http_status = 500;

	/**
	 * Constructor.
	 *
	 * @param string $code    Error code.
	 * @param string $message Safe message.
	 * @param int    $status  HTTP status.
	 */
	public function __construct( $code, $message, $status = 500 ) {
		parent::__construct( $message );
		$this->error_code  = $code;
		$this->http_status = $status;
	}
}

/**
 * Class BACA_AI_Service
 */
class BACA_AI_Service {

	/**
	 * Registered adapters.
	 *
	 * @var BACA_AI_Provider_Adapter[]|null
	 */
	private static $adapters = null;

	/**
	 * Get registered provider adapters.
	 *
	 * @return BACA_AI_Provider_Adapter[]
	 */
	public static function adapters() {
		if ( null === self::$adapters ) {
			$list = [ new BACA_AI_Provider_OpenAI(), new BACA_AI_Provider_Google() ];
			/**
			 * Register additional text providers.
			 *
			 * @param BACA_AI_Provider_Adapter[] $list Adapters.
			 */
			$list = apply_filters( 'baca_ai_register_providers', $list );
			self::$adapters = [];
			foreach ( $list as $adapter ) {
				if ( $adapter instanceof BACA_AI_Provider_Adapter ) {
					self::$adapters[ $adapter->id() ] = $adapter;
				}
			}
		}
		return self::$adapters;
	}

	/**
	 * Get a single adapter.
	 *
	 * @param string $provider Provider id.
	 * @return BACA_AI_Provider_Adapter
	 * @throws BACA_AI_Exception When unknown.
	 */
	public static function adapter( $provider ) {
		$adapters = self::adapters();
		if ( ! isset( $adapters[ $provider ] ) ) {
			// phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- Exception message; not rendered as HTML.
			throw new BACA_AI_Exception( 'unknown_provider', __( 'Unknown AI provider.', 'botisst-ai-chat-assistant' ), 400 );
		}
		return $adapters[ $provider ];
	}

	/**
	 * Providers with configuration status. API keys are never returned.
	 *
	 * @return array
	 */
	public static function providers() {
		$out = [];
		foreach ( self::adapters() as $id => $adapter ) {
			$out[] = [
				'id'         => $id,
				'label'      => $adapter->label(),
				'configured' => '' !== (string) BACA_Key_Store::get_provider_key( $id ),
			];
		}
		return $out;
	}

	/**
	 * Raw API key (server side only).
	 *
	 * @param string $provider Provider id.
	 * @return string
	 * @throws BACA_AI_Exception When missing.
	 */
	public static function api_key( $provider ) {
		$key = (string) BACA_Key_Store::get_provider_key( $provider );
		if ( '' === $key ) {
			// phpcs:disable WordPress.Security.EscapeOutput.ExceptionNotEscaped -- Exception message; not rendered as HTML.
			throw new BACA_AI_Exception(
				'missing_api_key',
				sprintf(
					/* translators: %s: provider name. */
					__( 'No API key is configured for %s. Add one under Botisst → API Keys.', 'botisst-ai-chat-assistant' ),
					$provider
				),
				400
			);
			// phpcs:enable WordPress.Security.EscapeOutput.ExceptionNotEscaped
		}
		return $key;
	}

	/**
	 * Models for a provider, with detected capabilities.
	 *
	 * Capabilities come from the provider SDK's model metadata. Text
	 * parameter support is refined per model by the adapter.
	 *
	 * @param string $provider Provider id.
	 * @return array[]
	 */
	public static function models( $provider ) {
		$key = (string) BACA_Key_Store::get_provider_key( $provider );
		if ( '' === $key || ! class_exists( '\WordPress\AiClient\AiClient' ) ) {
			return [];
		}
		$cache_key = 'baca_ai_models_v1_' . $provider . '_' . md5( $key );
		$cached    = get_transient( $cache_key );
		if ( is_array( $cached ) ) {
			return $cached;
		}

		$adapters = self::adapters();
		$models   = [];
		if ( isset( $adapters[ $provider ] ) ) {
			$custom = $adapters[ $provider ]->list_models( $key );
			if ( is_array( $custom ) ) {
				foreach ( $custom as $m ) {
					$models[] = array_merge( [ 'provider' => $provider, 'text' => true, 'image' => false, 'vision' => false, 'text_params' => null, 'image_caps' => null, 'name' => $m['id'] ], $m );
				}
				set_transient( $cache_key, $models, HOUR_IN_SECONDS );
				return $models;
			}
		}
		try {
			$registry = \WordPress\AiClient\AiClient::defaultRegistry();
			$class    = $registry->getProviderClassName( $provider );
			$registry->setProviderRequestAuthentication(
				$provider,
				new \WordPress\AiClient\Providers\Http\DTO\ApiKeyRequestAuthentication( $key )
			);
			foreach ( $class::modelMetadataDirectory()->listModelMetadata() as $meta ) {
				$id    = $meta->getId();
				// Google lists these under generateContent, but they reject plain chat calls
				// (Interactions-API-only agents, speech and music models).
				if ( 'google' === $provider && preg_match( '/^(antigravity|deep-research|lyria)|-tts(-|$)/', $id ) ) {
					continue;
				}
				$caps  = [];
				foreach ( $meta->getSupportedCapabilities() as $cap ) {
					$caps[] = $cap->value;
				}
				$options = [];
				foreach ( $meta->getSupportedOptions() as $opt ) {
					$options[ $opt->getName()->value ] = $opt->getSupportedValues();
				}
				$is_text  = in_array( 'text_generation', $caps, true );
				$is_image = in_array( 'image_generation', $caps, true );
				$vision   = false;
				if ( $is_text && ! empty( $options['inputModalities'] ) ) {
					foreach ( (array) $options['inputModalities'] as $combo ) {
						foreach ( (array) $combo as $modality ) {
							$value = is_object( $modality ) && isset( $modality->value ) ? $modality->value : $modality;
							if ( 'image' === $value ) {
								$vision = true;
							}
						}
					}
				}
				// Google image-capable Gemini models report text+image output.
				if ( ! $is_image && false !== strpos( $id, 'image' ) && 'google' === $provider ) {
					$is_image = true;
				}
				$entry = [
					'id'           => $id,
					'name'         => $meta->getName(),
					'provider'     => $provider,
					'text'         => $is_text && ! $is_image,
					'image'        => $is_image,
					'vision'       => $vision,
					'text_params'  => $is_text && isset( $adapters[ $provider ] ) ? $adapters[ $provider ]->text_params( $id ) : null,
					'image_caps'   => $is_image ? BACA_AI_Images::model_capabilities( $provider, $id ) : null,
				];
				if ( $entry['text'] || $entry['image'] ) {
					$models[] = $entry;
				}
			}
		} catch ( \Throwable $e ) {
			self::debug( 'Model discovery failed for ' . $provider . ': ' . $e->getMessage() );
			$msg = self::redact( $e->getMessage() );
			if ( false !== strpos( $e->getMessage(), '401' ) || false !== strpos( $e->getMessage(), '403' ) || false !== stripos( $e->getMessage(), 'api key' ) ) {
				$msg = __( 'The provider rejected the API key. Check it under Botisst → API Keys.', 'botisst-ai-chat-assistant' );
			}
			// Cache the failure briefly so every page load does not hammer the provider.
			set_transient( 'baca_ai_models_err_' . $provider . '_' . md5( $key ), $msg, 5 * MINUTE_IN_SECONDS );
			set_transient( $cache_key, [], 5 * MINUTE_IN_SECONDS );
			return [];
		}

		usort(
			$models,
			static function ( $a, $b ) {
				return strcmp( $a['id'], $b['id'] );
			}
		);
		set_transient( $cache_key, $models, HOUR_IN_SECONDS );
		return $models;
	}

	/**
	 * Models for every configured provider.
	 *
	 * @return array provider => models
	 */
	public static function all_models() {
		$out = [];
		foreach ( self::providers() as $p ) {
			$out[ $p['id'] ] = $p['configured'] ? self::models( $p['id'] ) : [];
		}
		return $out;
	}

	/**
	 * Last model-discovery error for a provider (empty when none).
	 *
	 * @param string $provider Provider id.
	 * @return string
	 */
	public static function models_error( $provider ) {
		$key = (string) BACA_Key_Store::get_provider_key( $provider );
		if ( '' === $key ) {
			return '';
		}
		$err = get_transient( 'baca_ai_models_err_' . $provider . '_' . md5( $key ) );
		return is_string( $err ) ? $err : '';
	}

	/**
	 * Find model metadata.
	 *
	 * @param string $provider Provider.
	 * @param string $model    Model id.
	 * @return array|null
	 */
	public static function find_model( $provider, $model ) {
		foreach ( self::models( $provider ) as $m ) {
			if ( $m['id'] === $model ) {
				return $m;
			}
		}
		return null;
	}

	/**
	 * Normalise and validate text-generation args.
	 *
	 * Unsupported parameters are dropped (never silently sent), and values
	 * are clamped to the configured limits.
	 *
	 * @param array $raw Raw args.
	 * @return array
	 * @throws BACA_AI_Exception On invalid input.
	 */
	public static function normalize_args( array $raw ) {
		$provider = sanitize_key( $raw['provider'] ?? '' );
		if ( '' === $provider ) {
			foreach ( self::providers() as $p ) {
				if ( $p['configured'] ) {
					$provider = $p['id'];
					break;
				}
			}
		}
		if ( '' === $provider ) {
			// phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- Exception message; not rendered as HTML.
			throw new BACA_AI_Exception( 'missing_api_key', __( 'No AI provider is configured. Add an API key under Botisst → API Keys.', 'botisst-ai-chat-assistant' ), 400 );
		}
		$adapter = self::adapter( $provider );
		$model   = sanitize_text_field( $raw['model'] ?? '' );
		if ( '' === $model ) {
			// phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- Exception message; not rendered as HTML.
			throw new BACA_AI_Exception( 'missing_model', __( 'Select a model.', 'botisst-ai-chat-assistant' ), 400 );
		}
		if ( ! preg_match( '/^[A-Za-z0-9._:\/-]{1,120}$/', $model ) ) {
			// phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- Exception message; not rendered as HTML.
			throw new BACA_AI_Exception( 'invalid_model', __( 'Invalid model identifier.', 'botisst-ai-chat-assistant' ), 400 );
		}

		$messages = [];
		foreach ( (array) ( $raw['messages'] ?? [] ) as $m ) {
			if ( ! is_array( $m ) ) {
				continue;
			}
			$role    = ( isset( $m['role'] ) && 'assistant' === $m['role'] ) ? 'assistant' : 'user';
			$content = isset( $m['content'] ) ? (string) $m['content'] : '';
			$atts    = 'user' === $role ? self::sanitize_attachments( (array) ( $m['attachments'] ?? [] ) ) : [];
			if ( '' === trim( $content ) && ! $atts ) {
				continue;
			}
			$messages[] = [ 'role' => $role, 'content' => $content, 'attachments' => $atts ];
		}
		if ( ! $messages || 'user' !== $messages[ count( $messages ) - 1 ]['role'] ) {
			// phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- Exception message; not rendered as HTML.
			throw new BACA_AI_Exception( 'empty_prompt', __( 'Enter a message to send.', 'botisst-ai-chat-assistant' ), 400 );
		}

		$supports = $adapter->text_params( $model );
		$in       = isset( $raw['params'] ) && is_array( $raw['params'] ) ? $raw['params'] : [];
		$params   = [];
		$params['max_tokens'] = max( 16, min( BACA_AI_Settings::OUTPUT_TOKEN_LIMIT, (int) ( $in['max_tokens'] ?? BACA_AI_Settings::OUTPUT_TOKENS ) ) );
		if ( $supports['temperature'] && isset( $in['temperature'] ) && '' !== $in['temperature'] ) {
			$params['temperature'] = max( 0, min( 2, (float) $in['temperature'] ) );
		}
		if ( $supports['top_p'] && isset( $in['top_p'] ) && '' !== $in['top_p'] ) {
			$params['top_p'] = max( 0, min( 1, (float) $in['top_p'] ) );
		}
		foreach ( [ 'frequency_penalty', 'presence_penalty' ] as $k ) {
			if ( $supports[ $k ] && isset( $in[ $k ] ) && '' !== $in[ $k ] ) {
				$params[ $k ] = max( -2, min( 2, (float) $in[ $k ] ) );
			}
		}
		if ( $supports['reasoning_effort'] && isset( $in['reasoning_effort'] ) && in_array( $in['reasoning_effort'], [ 'low', 'medium', 'high' ], true ) ) {
			$params['reasoning_effort'] = $in['reasoning_effort'];
		}

		$system = (string) ( $raw['system'] ?? '' );

		return [
			'provider' => $provider,
			'model'    => $model,
			'system'   => $system,
			'messages' => $messages,
			'params'   => $params,
			'timeout'  => BACA_AI_Settings::REQUEST_TIMEOUT,
			'module'   => isset( $raw['module'] ) ? sanitize_key( $raw['module'] ) : '',
			'dropped'  => self::dropped_params( $in, $params ),
		];
	}

	/**
	 * Parameters the client sent that were not forwarded.
	 *
	 * @param array $in     Requested.
	 * @param array $params Accepted.
	 * @return string[]
	 */
	private static function dropped_params( array $in, array $params ) {
		$dropped = [];
		foreach ( [ 'temperature', 'top_p', 'frequency_penalty', 'presence_penalty', 'reasoning_effort' ] as $k ) {
			if ( isset( $in[ $k ] ) && '' !== $in[ $k ] && ! isset( $params[ $k ] ) ) {
				$dropped[] = $k;
			}
		}
		return $dropped;
	}

	/**
	 * Validate attachments (size, MIME sniffed from content, base64 integrity).
	 *
	 * @param array $items Raw attachments.
	 * @return array
	 * @throws BACA_AI_Exception On invalid attachments.
	 */
	public static function sanitize_attachments( array $items ) {
		$max_bytes = BACA_AI_Settings::UPLOAD_LIMIT_MB * MB_IN_BYTES;
		$images    = [ 'image/png', 'image/jpeg', 'image/webp', 'image/gif' ];
		$text_ext  = [ 'txt', 'md', 'csv', 'json', 'html', 'xml', 'log', 'js', 'css', 'php', 'py', 'yml', 'yaml' ];
		$out       = [];
		$total     = 0;

		foreach ( array_slice( $items, 0, 6 ) as $item ) {
			if ( ! is_array( $item ) ) {
				continue;
			}
			$name = isset( $item['name'] ) ? sanitize_file_name( $item['name'] ) : 'attachment';
			$ext  = strtolower( pathinfo( $name, PATHINFO_EXTENSION ) );

			if ( isset( $item['text'] ) && in_array( $ext, $text_ext, true ) ) {
				$text = (string) $item['text'];
				if ( strlen( $text ) > 200000 ) {
					// phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- Exception message; not rendered as HTML.
					throw new BACA_AI_Exception( 'attachment_too_large', __( 'A text attachment is too large (limit 200 KB of text).', 'botisst-ai-chat-assistant' ), 413 );
				}
				if ( ! wp_check_invalid_utf8( $text, true ) && '' !== $text ) {
					// phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- Exception message; not rendered as HTML.
					throw new BACA_AI_Exception( 'invalid_attachment', __( 'Attachment is not valid UTF-8 text.', 'botisst-ai-chat-assistant' ), 400 );
				}
				$out[] = [ 'type' => 'text', 'name' => $name, 'text' => $text, 'mime' => 'text/plain' ];
				continue;
			}

			$data = isset( $item['data'] ) ? preg_replace( '/\s+/', '', (string) $item['data'] ) : '';
			if ( '' === $data ) {
				continue;
			}
			$bin = base64_decode( $data, true ); // phpcs:ignore WordPress.PHP.DiscouragedPHPFunctions.obfuscation_base64_decode -- Validating user-supplied upload payload.
			if ( false === $bin ) {
				// phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- Exception message; not rendered as HTML.
				throw new BACA_AI_Exception( 'invalid_attachment', __( 'Attachment could not be decoded.', 'botisst-ai-chat-assistant' ), 400 );
			}
			$total += strlen( $bin );
			if ( strlen( $bin ) > $max_bytes || $total > $max_bytes * 2 ) {
				// phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- Exception message; not rendered as HTML.
				throw new BACA_AI_Exception( 'attachment_too_large', __( 'Attachment exceeds the maximum upload size.', 'botisst-ai-chat-assistant' ), 413 );
			}
			$mime = '';
			if ( function_exists( 'finfo_open' ) ) {
				$finfo = finfo_open( FILEINFO_MIME_TYPE );
				$mime  = (string) finfo_buffer( $finfo, $bin );
				finfo_close( $finfo );
			}
			if ( in_array( $mime, $images, true ) ) {
				$out[] = [ 'type' => 'image', 'name' => $name, 'mime' => $mime, 'data' => $data ];
			} elseif ( 'application/pdf' === $mime ) {
				$out[] = [ 'type' => 'file', 'name' => $name, 'mime' => $mime, 'data' => $data ];
			} else {
				// phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- Exception message; not rendered as HTML.
				throw new BACA_AI_Exception( 'unsupported_attachment', __( 'Unsupported attachment type. Allowed: images (PNG, JPEG, WebP, GIF), PDF and plain-text files.', 'botisst-ai-chat-assistant' ), 415 );
			}
		}
		return $out;
	}

	/**
	 * Trim history to an approximate token budget (oldest messages first).
	 *
	 * @param array $messages Messages.
	 * @param int   $budget   Approximate token budget for the input.
	 * @return array{messages:array,dropped:int}
	 */
	public static function fit_context( array $messages, $budget ) {
		$estimate = static function ( $m ) {
			$chars = strlen( $m['content'] );
			foreach ( (array) ( $m['attachments'] ?? [] ) as $a ) {
				$chars += 'text' === $a['type'] ? strlen( $a['text'] ) : 4000;
			}
			return (int) ceil( $chars / 4 );
		};
		$dropped = 0;
		$total   = array_sum( array_map( $estimate, $messages ) );
		while ( count( $messages ) > 1 && $total > $budget ) {
			$total -= $estimate( array_shift( $messages ) );
			++$dropped;
		}
		// A conversation must start with a user turn.
		while ( count( $messages ) > 1 && 'user' !== $messages[0]['role'] ) {
			array_shift( $messages );
			++$dropped;
		}
		return [ 'messages' => $messages, 'dropped' => $dropped ];
	}

	/**
	 * Blocking text generation.
	 *
	 * @param array $args Normalised args from normalize_args().
	 * @return array Result.
	 * @throws BACA_AI_Exception On failure.
	 */
	public static function generate_text( array $args ) {
		self::check_rate_limit();
		$adapter         = self::adapter( $args['provider'] );
		$args['api_key'] = self::api_key( $args['provider'] );
		$req             = $adapter->build_chat_request( $args, false );
		$start           = microtime( true );

		$response = wp_remote_post(
			$req['url'],
			[
				'headers'     => $req['headers'],
				'body'        => wp_json_encode( $req['body'] ),
				'timeout'     => $args['timeout'],
				'redirection' => 0,
			]
		);
		$ms = (int) round( ( microtime( true ) - $start ) * 1000 );

		if ( is_wp_error( $response ) ) {
			self::log_usage( $args, null, $ms, 'error' );
			// phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- Exception message; not rendered as HTML.
			throw self::network_error( $response->get_error_message() );
		}
		$status = (int) wp_remote_retrieve_response_code( $response );
		$data   = json_decode( wp_remote_retrieve_body( $response ), true );
		$data   = is_array( $data ) ? $data : [];
		if ( $status < 200 || $status >= 300 ) {
			self::log_usage( $args, null, $ms, 'error' );
			// phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- Exception message; not rendered as HTML.
			throw self::http_error( $status, $adapter->parse_error( $data ), $args );
		}

		$parsed = $adapter->parse_chat_response( $data );
		if ( '' === trim( $parsed['text'] ) ) {
			self::log_usage( $args, $parsed['usage'], $ms, 'empty' );
			// phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- Exception message; not rendered as HTML.
			throw self::empty_error( $parsed['finish'] );
		}
		self::log_usage( $args, $parsed['usage'], $ms, 'ok' );

		return [
			'text'        => $parsed['text'],
			'usage'       => $parsed['usage'],
			'cost'        => self::estimate_cost( $args['provider'], $args['model'], $parsed['usage'] ),
			'duration_ms' => $ms,
			'finish'      => $parsed['finish'],
			'provider'    => $args['provider'],
			'model'       => $args['model'],
			'dropped'     => $args['dropped'] ?? [],
		];
	}

	/**
	 * Streaming text generation. Calls $emit( 'delta'|'done', array ).
	 *
	 * @param array    $args Normalised args.
	 * @param callable $emit Emitter.
	 * @return array Final result (same shape as generate_text()).
	 * @throws BACA_AI_Exception On failure before streaming starts.
	 */
	public static function stream_text( array $args, callable $emit ) {
		self::check_rate_limit();
		if ( ! function_exists( 'curl_init' ) ) {
			$result = self::generate_text( $args );
			$emit( 'delta', [ 'text' => $result['text'] ] );
			return $result;
		}
		$adapter         = self::adapter( $args['provider'] );
		$args['api_key'] = self::api_key( $args['provider'] );
		$req             = $adapter->build_chat_request( $args, true );

		$headers = [];
		foreach ( $req['headers'] as $k => $v ) {
			$headers[] = $k . ': ' . $v;
		}

		$buffer  = '';
		$raw     = '';
		$text    = '';
		$usage   = null;
		$finish  = '';
		$started = false;
		$ended   = false; // True once the provider signalled a normal end of stream.
		$start   = microtime( true );
		$status  = 0;

		$ch = curl_init( $req['url'] ); // phpcs:ignore WordPress.WP.AlternativeFunctions.curl_curl_init -- SSE streaming is not possible with wp_remote_post.
		/**
		 * Filter the cURL options used for streaming requests (proxies, custom CA bundles).
		 * Never loosen TLS verification in production.
		 *
		 * @param array  $options  cURL options.
		 * @param string $provider Provider id.
		 */
		$options = apply_filters(
			'baca_ai_stream_curl_options',
			[
				CURLOPT_POST           => true,
				CURLOPT_POSTFIELDS     => wp_json_encode( $req['body'] ),
				CURLOPT_HTTPHEADER     => $headers,
				CURLOPT_TIMEOUT        => $args['timeout'],
				CURLOPT_CONNECTTIMEOUT => 15,
				CURLOPT_FOLLOWLOCATION => false,
				CURLOPT_PROTOCOLS      => CURLPROTO_HTTPS,
				CURLOPT_SSL_VERIFYPEER => true,
			],
			$args['provider']
		);
		curl_setopt_array( // phpcs:ignore WordPress.WP.AlternativeFunctions.curl_curl_setopt_array
			$ch,
			$options + [
				CURLOPT_WRITEFUNCTION  => function ( $ch, $chunk ) use ( &$buffer, &$raw, &$text, &$usage, &$finish, &$started, &$ended, &$status, $adapter, $emit ) {
					$status = (int) curl_getinfo( $ch, CURLINFO_RESPONSE_CODE ); // phpcs:ignore WordPress.WP.AlternativeFunctions.curl_curl_getinfo
					if ( $status < 200 || $status >= 300 ) {
						$raw .= $chunk;
						return strlen( $chunk );
					}
					$started = true;
					$buffer .= str_replace( "\r\n", "\n", $chunk );
					while ( false !== ( $pos = strpos( $buffer, "\n" ) ) ) {
						$line   = trim( substr( $buffer, 0, $pos ) );
						$buffer = substr( $buffer, $pos + 1 );
						if ( 0 !== strpos( $line, 'data:' ) ) {
							continue;
						}
						$json = trim( substr( $line, 5 ) );
						if ( '[DONE]' === $json ) {
							$ended = true;
							continue;
						}
						if ( '' === $json ) {
							continue;
						}
						$event = json_decode( $json, true );
						if ( ! is_array( $event ) ) {
							continue;
						}
						$parsed = $adapter->parse_stream_event( $event );
						if ( '' !== $parsed['delta'] ) {
							$text .= $parsed['delta'];
							$emit( 'delta', [ 'text' => $parsed['delta'] ] );
						}
						if ( $parsed['usage'] ) {
							$usage = $parsed['usage'];
						}
						if ( '' !== $parsed['finish'] ) {
							$finish = $parsed['finish'];
							$ended  = true;
						}
					}
					if ( connection_aborted() ) {
						return 0; // Client stopped generation: abort the upstream request.
					}
					return strlen( $chunk );
				},
			]
		);
		curl_exec( $ch ); // phpcs:ignore WordPress.WP.AlternativeFunctions.curl_curl_exec
		$errno  = curl_errno( $ch ); // phpcs:ignore WordPress.WP.AlternativeFunctions.curl_curl_errno
		$error  = curl_error( $ch ); // phpcs:ignore WordPress.WP.AlternativeFunctions.curl_curl_error
		$status = (int) curl_getinfo( $ch, CURLINFO_RESPONSE_CODE ); // phpcs:ignore WordPress.WP.AlternativeFunctions.curl_curl_getinfo
		curl_close( $ch ); // phpcs:ignore WordPress.WP.AlternativeFunctions.curl_curl_close
		$ms = (int) round( ( microtime( true ) - $start ) * 1000 );

		if ( $status >= 400 ) {
			$data = json_decode( $raw, true );
			self::log_usage( $args, null, $ms, 'error' );
			// phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- Exception message; not rendered as HTML.
			throw self::http_error( $status, is_array( $data ) ? $adapter->parse_error( $data ) : '', $args );
		}
		if ( $errno && ! connection_aborted() ) {
			self::log_usage( $args, $usage, $ms, 'error' );
			if ( $started && '' !== $text ) {
				// phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- Exception message; not rendered as HTML.
				throw new BACA_AI_Exception( 'stream_interrupted', __( 'The response stream was interrupted. Partial output was kept.', 'botisst-ai-chat-assistant' ), 502 );
			}
			// phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- Exception message; not rendered as HTML.
			throw self::network_error( $error );
		}
		if ( ! $ended && ! connection_aborted() && $started ) {
			// The connection closed without a finish reason / [DONE]: the output is truncated.
			self::log_usage( $args, $usage, $ms, 'error' );
			// phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- Exception message; not rendered as HTML.
			throw new BACA_AI_Exception( 'stream_interrupted', __( 'The response stream was cut off before it finished. Partial output was kept.', 'botisst-ai-chat-assistant' ), 502 );
		}
		if ( '' === trim( $text ) && ! connection_aborted() ) {
			self::log_usage( $args, $usage, $ms, 'empty' );
			// phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- Exception message; not rendered as HTML.
			throw self::empty_error( $finish );
		}
		self::log_usage( $args, $usage, $ms, connection_aborted() ? 'cancelled' : 'ok' );

		return [
			'text'        => $text,
			'usage'       => $usage,
			'cost'        => self::estimate_cost( $args['provider'], $args['model'], $usage ),
			'duration_ms' => $ms,
			'finish'      => $finish,
			'provider'    => $args['provider'],
			'model'       => $args['model'],
			'dropped'     => $args['dropped'] ?? [],
		];
	}

	/**
	 * Estimated cost in USD, or null when pricing / usage is unavailable.
	 *
	 * Prices are per 1M tokens. The table is deliberately small and
	 * filterable; unknown models return null (shown as "unavailable").
	 *
	 * @param string     $provider Provider.
	 * @param string     $model    Model.
	 * @param array|null $usage    Usage.
	 * @return float|null
	 */
	public static function estimate_cost( $provider, $model, $usage ) {
		if ( ! $usage || null === $usage['input_tokens'] || null === $usage['output_tokens'] ) {
			return null;
		}
		$table = [
			'gpt-4o-mini'      => [ 0.15, 0.60 ],
			'gpt-4o'           => [ 2.50, 10.00 ],
			'gpt-4.1-mini'     => [ 0.40, 1.60 ],
			'gpt-4.1'          => [ 2.00, 8.00 ],
			'gemini-2.5-flash' => [ 0.30, 2.50 ],
			'gemini-2.5-pro'   => [ 1.25, 10.00 ],
		];
		/**
		 * Filter the per-1M-token price table (USD): model => [ input, output ].
		 *
		 * @param array  $table    Prices.
		 * @param string $provider Provider id.
		 */
		$table = apply_filters( 'baca_ai_pricing', $table, $provider );
		if ( ! isset( $table[ $model ] ) ) {
			return null;
		}
		return round( ( $usage['input_tokens'] * $table[ $model ][0] + $usage['output_tokens'] * $table[ $model ][1] ) / 1000000, 6 );
	}

	/**
	 * Per-user (and per-IP fallback) request rate limit.
	 *
	 * @return void
	 * @throws BACA_AI_Exception When exceeded.
	 */
	public static function check_rate_limit() {
		$limit = BACA_AI_Settings::REQUESTS_PER_MINUTE;
		$id    = get_current_user_id() ? 'u' . get_current_user_id() : 'ip' . md5( isset( $_SERVER['REMOTE_ADDR'] ) ? sanitize_text_field( wp_unslash( $_SERVER['REMOTE_ADDR'] ) ) : '' );
		$key   = 'baca_ai_rl_' . $id;
		$count = (int) get_transient( $key );
		if ( $count >= $limit ) {
			// phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- Exception message; not rendered as HTML.
			throw new BACA_AI_Exception( 'rate_limited', __( 'You are sending requests too quickly. Please wait a moment and try again.', 'botisst-ai-chat-assistant' ), 429 );
		}
		set_transient( $key, $count + 1, MINUTE_IN_SECONDS );
	}

	/**
	 * Record usage (no prompt content is stored).
	 *
	 * @param array      $args  Args.
	 * @param array|null $usage Usage.
	 * @param int        $ms    Duration.
	 * @param string     $status Status.
	 * @param string     $kind  text|image.
	 * @return void
	 */
	public static function log_usage( array $args, $usage, $ms, $status, $kind = 'text' ) {
		global $wpdb;
		$cost = self::estimate_cost( $args['provider'], $args['model'], $usage );
		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- Plugin table.
		$wpdb->insert(
			BACA_AI_Schema::table( 'ai_usage' ),
			[
				'user_id'       => get_current_user_id(),
				'module'        => $args['module'] ?? '',
				'provider'      => $args['provider'],
				'model'         => $args['model'],
				'kind'          => $kind,
				'input_tokens'  => $usage['input_tokens'] ?? null,
				'output_tokens' => $usage['output_tokens'] ?? null,
				'cost_estimate' => $cost,
				'duration_ms'   => $ms,
				'status'        => $status,
				'created_at'    => current_time( 'mysql', true ),
			]
		);
	}

	/**
	 * Build a network error.
	 *
	 * @param string $message Raw message.
	 * @return BACA_AI_Exception
	 */
	public static function network_error( $message ) {
		self::debug( 'Network error: ' . $message );
		if ( false !== stripos( $message, 'timed out' ) || false !== stripos( $message, 'timeout' ) ) {
			return new BACA_AI_Exception( 'timeout', __( 'The AI provider took too long to respond. Try a shorter prompt or increase the request timeout in AI settings.', 'botisst-ai-chat-assistant' ), 504 );
		}
		return new BACA_AI_Exception( 'network_error', __( 'Could not reach the AI provider. Check your server\'s internet connection.', 'botisst-ai-chat-assistant' ), 502 );
	}

	/**
	 * Build an error for an empty response.
	 *
	 * @param string $finish Finish reason.
	 * @return BACA_AI_Exception
	 */
	public static function empty_error( $finish ) {
		$f = strtolower( (string) $finish );
		if ( in_array( $f, [ 'length', 'max_tokens' ], true ) ) {
			return new BACA_AI_Exception( 'empty_response', __( 'The model used its whole output limit before producing an answer. Increase "Max output tokens" or lower the reasoning effort.', 'botisst-ai-chat-assistant' ), 422 );
		}
		if ( in_array( $f, [ 'safety', 'prohibited_content', 'blocklist', 'content_filter', 'other' ], true ) ) {
			return new BACA_AI_Exception( 'content_blocked', __( 'The provider blocked this request or response (safety filter).', 'botisst-ai-chat-assistant' ), 422 );
		}
		return new BACA_AI_Exception( 'empty_response', __( 'The AI provider returned an empty response.', 'botisst-ai-chat-assistant' ), 502 );
	}

	/**
	 * Map an upstream HTTP error to a standardized, sanitized exception.
	 *
	 * @param int    $status  HTTP status.
	 * @param string $message Provider message.
	 * @param array  $args    Request args.
	 * @return BACA_AI_Exception
	 */
	public static function http_error( $status, $message, array $args = [] ) {
		$clean = self::redact( $message );
		self::debug( sprintf( 'HTTP %d from %s: %s', $status, $args['provider'] ?? '?', $clean ) );
		$billing_issue = preg_match( '/\bbilling\b|outstanding balance|insufficient (?:funds|credits)|payment required/i', $message );
		// Admins also see the provider's own (redacted) reason so the cause is diagnosable.
		// Only the first line: providers put the summary there and append long detail lists.
		$first  = self::redact( (string) strtok( (string) $message, "\n" ) );
		$detail = ( '' !== $first && current_user_can( 'manage_options' ) ) ? ' ' . $first : '';

		if ( 402 === $status || ( in_array( $status, [ 403, 429 ], true ) && $billing_issue ) ) {
			return new BACA_AI_Exception( 'insufficient_credits', __( 'Check your AI provider’s billing or credit balance.', 'botisst-ai-chat-assistant' ) . $detail, 402 );
		}
		if ( 401 === $status || 403 === $status ) {
			return new BACA_AI_Exception( 'invalid_api_key', __( 'Check your provider key under Botisst → API Keys.', 'botisst-ai-chat-assistant' ) . $detail, $status );
		}
		if ( 429 === $status ) {
			if ( preg_match( '/quota|billing|credit|insufficient/i', $message ) ) {
				return new BACA_AI_Exception( 'insufficient_credits', __( 'Check your AI provider’s credits or usage quota.', 'botisst-ai-chat-assistant' ) . $detail, 402 );
			}
			return new BACA_AI_Exception( 'provider_rate_limited', __( 'The AI provider rate limit was reached. Wait a moment and retry.', 'botisst-ai-chat-assistant' ) . $detail, 429 );
		}
		if ( 404 === $status ) {
			return new BACA_AI_Exception( 'model_not_found', __( 'This model is unavailable. Choose another model.', 'botisst-ai-chat-assistant' ) . $detail, 404 );
		}
		if ( 400 === $status || 422 === $status ) {
			return new BACA_AI_Exception( 'bad_request', __( 'The provider rejected this request.', 'botisst-ai-chat-assistant' ) . $detail, 400 );
		}
		return new BACA_AI_Exception( 'provider_error', __( 'The AI provider returned an error. Try again shortly.', 'botisst-ai-chat-assistant' ) . $detail, 502 );
	}

	/**
	 * Remove anything key-like from a message and cap its length.
	 *
	 * @param string $message Message.
	 * @return string
	 */
	public static function redact( $message ) {
		$message = (string) $message;
		// Known key formats and auth headers.
		$message = preg_replace( '/\b(sk-[A-Za-z0-9_\-]{8,}|AIza[0-9A-Za-z_\-]{20,}|(?:Bearer|Basic)\s+[A-Za-z0-9._~+\/=\-]{8,})/i', '[redacted]', $message );
		// Credentials passed as query/body parameters (key=, api_key=, token=, …).
		$message = preg_replace( '/\b((?:api[_-]?)?key|access[_-]?token|token|secret|password|signature|sig)(\s*[=:]\s*)["\']?[^\s&"\',;]+["\']?/i', '$1$2[redacted]', $message );
		// Any other long opaque token (32+ chars of key-like characters).
		$message = preg_replace( '/\b[A-Za-z0-9_]{32,}\b/', '[redacted]', $message );
		$message = wp_strip_all_tags( $message );
		return mb_substr( trim( $message ), 0, 300 );
	}

	/**
	 * Debug logging (only when enabled, redacted).
	 *
	 * @param string $message Message.
	 * @return void
	 */
	public static function debug( $message ) {
		if ( ! BACA_AI_Settings::value( 'debug_logging', false ) ) {
			return;
		}
		error_log( 'Botisst AI: ' . self::redact( $message ) ); // phpcs:ignore WordPress.PHP.DevelopmentFunctions.error_log_error_log -- Opt-in debug log.
	}
}
