<?php
/**
 * BACA AI Images
 *
 * Image generation / editing backend shared by the Image Generator module
 * and the Gutenberg Copilot (there is no separate Gutenberg backend).
 * Capabilities are derived per model; unsupported features are rejected
 * server-side, not just hidden in the UI.
 *
 * @package Botisst
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Class BACA_AI_Images
 */
class BACA_AI_Images {

	const ALLOWED_MIMES = [ 'image/png', 'image/jpeg', 'image/webp' ];

	/**
	 * Capabilities of an image model.
	 *
	 * @param string $provider Provider.
	 * @param string $id       Model id.
	 * @return array
	 */
	public static function model_capabilities( $provider, $id ) {
		$base = [
			'kind'         => 'unknown',
			'aspect_ratios' => [ '1:1' ],
			'qualities'    => [],
			'formats'      => [ 'image/png' ],
			'max_n'        => 1,
			'edit'         => false,
			'mask'         => false,
			'transparent'  => false,
			'seed'         => false,
		];
		if ( 'openai' === $provider ) {
			if ( 0 === strpos( $id, 'gpt-image' ) ) {
				return array_merge(
					$base,
					[
						'kind'          => 'gpt-image',
						'aspect_ratios' => [ '1:1', '3:2', '2:3' ],
						'qualities'     => [ 'auto', 'low', 'medium', 'high' ],
						'formats'       => [ 'image/png', 'image/jpeg', 'image/webp' ],
						'max_n'         => 10,
						'edit'          => true,
						'mask'          => true,
						'transparent'   => true,
					]
				);
			}
			if ( 0 === strpos( $id, 'dall-e-3' ) ) {
				return array_merge(
					$base,
					[
						'kind'          => 'dalle3',
						'aspect_ratios' => [ '1:1', '7:4', '4:7' ],
						'qualities'     => [ 'standard', 'hd' ],
						'max_n'         => 4,
					]
				);
			}
			if ( 0 === strpos( $id, 'dall-e-2' ) ) {
				return array_merge( $base, [ 'kind' => 'dalle2', 'max_n' => 10 ] );
			}
		}
		if ( 'google' === $provider ) {
			if ( 0 === strpos( $id, 'imagen' ) ) {
				return array_merge(
					$base,
					[
						'kind'          => 'imagen',
						'aspect_ratios' => [ '1:1', '3:4', '4:3', '9:16', '16:9' ],
						'formats'       => [ 'image/png', 'image/jpeg' ],
						'max_n'         => 4,
					]
				);
			}
			return array_merge(
				$base,
				[
					'kind'          => 'gemini-image',
					'aspect_ratios' => [ '1:1', '2:3', '3:2', '3:4', '4:3', '4:5', '5:4', '9:16', '16:9', '21:9' ],
					'max_n'         => 4,
					'edit'          => true,
					'seed'          => true,
				]
			);
		}
		return $base;
	}

	/**
	 * Default style presets (editable per user).
	 *
	 * @return array
	 */
	public static function default_styles() {
		return [
			[ 'id' => 'photorealistic', 'label' => __( 'Photorealistic', 'botisst-ai-chat-assistant' ), 'suffix' => 'photorealistic, natural lighting, high detail, sharp focus' ],
			[ 'id' => 'digital-art', 'label' => __( 'Digital art', 'botisst-ai-chat-assistant' ), 'suffix' => 'digital art, detailed, vibrant colors, polished' ],
			[ 'id' => 'illustration', 'label' => __( 'Illustration', 'botisst-ai-chat-assistant' ), 'suffix' => 'hand-drawn illustration, clean shapes, expressive' ],
			[ 'id' => '3d-render', 'label' => __( '3D render', 'botisst-ai-chat-assistant' ), 'suffix' => '3D render, soft studio lighting, realistic materials' ],
			[ 'id' => 'minimalist', 'label' => __( 'Minimalist', 'botisst-ai-chat-assistant' ), 'suffix' => 'minimalist composition, lots of negative space, simple shapes, limited palette' ],
			[ 'id' => 'product-photography', 'label' => __( 'Product photography', 'botisst-ai-chat-assistant' ), 'suffix' => 'professional product photography, clean background, softbox lighting, crisp detail' ],
			[ 'id' => 'cinematic', 'label' => __( 'Cinematic', 'botisst-ai-chat-assistant' ), 'suffix' => 'cinematic still, dramatic lighting, shallow depth of field, film grain' ],
			[ 'id' => 'watercolor', 'label' => __( 'Watercolor', 'botisst-ai-chat-assistant' ), 'suffix' => 'watercolor painting, soft washes, visible paper texture' ],
			[ 'id' => 'line-art', 'label' => __( 'Line art', 'botisst-ai-chat-assistant' ), 'suffix' => 'clean line art, black outlines on white, no shading' ],
			[ 'id' => 'abstract', 'label' => __( 'Abstract', 'botisst-ai-chat-assistant' ), 'suffix' => 'abstract art, bold shapes and color, expressive composition' ],
			[ 'id' => 'vector', 'label' => __( 'Vector-style', 'botisst-ai-chat-assistant' ), 'suffix' => 'flat vector-style artwork, crisp edges, solid colors' ],
			[ 'id' => 'isometric', 'label' => __( 'Isometric', 'botisst-ai-chat-assistant' ), 'suffix' => 'isometric view, clean geometry, soft shadows' ],
			[ 'id' => 'social-media', 'label' => __( 'Social media graphic', 'botisst-ai-chat-assistant' ), 'suffix' => 'eye-catching social media graphic, bold composition, room for text overlay' ],
			[ 'id' => 'blog-featured', 'label' => __( 'Blog featured image', 'botisst-ai-chat-assistant' ), 'suffix' => 'editorial blog header image, clear focal subject, balanced composition, wide framing' ],
			[ 'id' => 'website-banner', 'label' => __( 'Website banner', 'botisst-ai-chat-assistant' ), 'suffix' => 'website hero banner, wide composition, clean space on one side for headline text' ],
		];
	}

	/**
	 * User style presets (defaults merged with user overrides).
	 *
	 * @return array
	 */
	public static function styles() {
		$saved = get_user_meta( get_current_user_id(), 'baca_ai_image_styles', true );
		return is_array( $saved ) && $saved ? $saved : self::default_styles();
	}

	/**
	 * Save user style presets.
	 *
	 * @param array $styles Styles.
	 * @return array
	 */
	public static function save_styles( array $styles ) {
		$clean = [];
		foreach ( array_slice( $styles, 0, 40 ) as $s ) {
			if ( empty( $s['label'] ) ) {
				continue;
			}
			$clean[] = [
				'id'     => sanitize_key( $s['id'] ?? sanitize_title( $s['label'] ) ),
				'label'  => sanitize_text_field( $s['label'] ),
				'suffix' => sanitize_text_field( $s['suffix'] ?? '' ),
			];
		}
		update_user_meta( get_current_user_id(), 'baca_ai_image_styles', $clean );
		return $clean;
	}

	/**
	 * Generate (or edit) images.
	 *
	 * @param array $raw Request: provider, model, prompt, negative_prompt, style, aspect_ratio, quality, n, format, transparent, seed, images[] (base64), mask (base64), mode.
	 * @return array{items:array,duration_ms:int}
	 * @throws BACA_AI_Exception On failure.
	 */
	public static function generate( array $raw ) {
		BACA_AI_Service::check_rate_limit();
		$provider = sanitize_key( $raw['provider'] ?? '' );
		$model    = sanitize_text_field( $raw['model'] ?? '' );
		BACA_AI_Service::adapter( $provider );
		$meta = BACA_AI_Service::find_model( $provider, $model );
		if ( ! $meta || empty( $meta['image'] ) ) {
			// phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- Exception message; not rendered as HTML.
			throw new BACA_AI_Exception( 'unsupported_model', __( 'The selected model does not support image generation.', 'botisst-ai-chat-assistant' ), 400 );
		}
		$caps   = $meta['image_caps'];
		$prompt = trim( (string) ( $raw['prompt'] ?? '' ) );
		if ( '' === $prompt ) {
			// phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- Exception message; not rendered as HTML.
			throw new BACA_AI_Exception( 'empty_prompt', __( 'Enter a prompt.', 'botisst-ai-chat-assistant' ), 400 );
		}
		if ( strlen( $prompt ) > 8000 ) {
			// phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- Exception message; not rendered as HTML.
			throw new BACA_AI_Exception( 'prompt_too_long', __( 'The prompt is too long.', 'botisst-ai-chat-assistant' ), 400 );
		}

		$style_suffix = '';
		if ( ! empty( $raw['style'] ) ) {
			foreach ( self::styles() as $s ) {
				if ( $s['id'] === sanitize_key( $raw['style'] ) ) {
					$style_suffix = $s['suffix'];
				}
			}
		}
		$full_prompt = $prompt . ( $style_suffix ? ', ' . $style_suffix : '' );
		$negative    = trim( (string) ( $raw['negative_prompt'] ?? '' ) );
		if ( '' !== $negative ) {
			$full_prompt .= '. Avoid: ' . $negative . '.';
		}

		$n = max( 1, min( BACA_AI_Settings::IMAGE_LIMIT, (int) $caps['max_n'], (int) ( $raw['n'] ?? 1 ) ) );

		$ratio = in_array( $raw['aspect_ratio'] ?? '', $caps['aspect_ratios'], true ) ? $raw['aspect_ratio'] : $caps['aspect_ratios'][0];
		$qual  = in_array( $raw['quality'] ?? '', $caps['qualities'], true ) ? $raw['quality'] : ( $caps['qualities'][0] ?? '' );
		$fmt   = in_array( $raw['format'] ?? '', $caps['formats'], true ) ? $raw['format'] : $caps['formats'][0];
		$trans = ! empty( $raw['transparent'] ) && $caps['transparent'];
		if ( $trans && 'image/jpeg' === $fmt ) {
			$fmt = 'image/png';
		}
		$seed = ( $caps['seed'] && isset( $raw['seed'] ) && '' !== $raw['seed'] ) ? (int) $raw['seed'] : null;

		$refs = self::decode_images( (array) ( $raw['images'] ?? [] ) );
		$mask = null;
		if ( ! empty( $raw['mask'] ) ) {
			$decoded = self::decode_images( [ $raw['mask'] ] );
			$mask    = $decoded[0] ?? null;
		}
		if ( ( $refs || $mask ) && ! $caps['edit'] ) {
			// phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- Exception message; not rendered as HTML.
			throw new BACA_AI_Exception( 'unsupported_feature', __( 'The selected model does not support image editing or reference images.', 'botisst-ai-chat-assistant' ), 400 );
		}
		if ( $mask && ! $caps['mask'] ) {
			// phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- Exception message; not rendered as HTML.
			throw new BACA_AI_Exception( 'unsupported_feature', __( 'The selected model does not support masked editing (inpainting / outpainting).', 'botisst-ai-chat-assistant' ), 400 );
		}

		$key = BACA_AI_Service::api_key( $provider );
		// phpcs:ignore Squiz.PHP.DiscouragedFunctions.Discouraged -- Image generation can exceed the default PHP limit.
		@set_time_limit( max( 120, BACA_AI_Settings::REQUEST_TIMEOUT * 2 ) );
		$start = microtime( true );
		$args  = [
			'provider' => $provider,
			'model'    => $model,
			'module'   => sanitize_key( $raw['module'] ?? 'images' ),
		];

		try {
			$files = self::call_provider( $key, $provider, $model, $caps, [
				'prompt' => $full_prompt,
				'n'      => $n,
				'ratio'  => $ratio,
				'quality' => $qual,
				'format' => $fmt,
				'transparent' => $trans,
				'seed'   => $seed,
				'refs'   => $refs,
				'mask'   => $mask,
				'timeout' => BACA_AI_Settings::REQUEST_TIMEOUT,
			] );
		} catch ( BACA_AI_Exception $e ) {
			BACA_AI_Service::log_usage( $args, null, (int) round( ( microtime( true ) - $start ) * 1000 ), 'error', 'image' );
			throw $e;
		}
		$ms = (int) round( ( microtime( true ) - $start ) * 1000 );
		BACA_AI_Service::log_usage( $args, null, $ms, 'ok', 'image' );

		$batch = wp_generate_password( 12, false );
		$items = [];
		foreach ( $files as $file ) {
			$stored = self::store_file( $file['bytes'], $file['mime'] );
			$id     = self::insert_history(
				[
					'batch_id'        => $batch,
					'provider'        => $provider,
					'model'           => $model,
					'prompt'          => $prompt,
					'negative_prompt' => $negative,
					'style'           => sanitize_key( $raw['style'] ?? '' ),
					'params'          => wp_json_encode( [ 'aspect_ratio' => $ratio, 'quality' => $qual, 'format' => $fmt, 'transparent' => $trans, 'seed' => $seed, 'edit' => (bool) $refs ] ),
					'file_path'       => $stored['rel'],
					'mime_type'       => $file['mime'],
					'width'           => $stored['width'],
					'height'          => $stored['height'],
					'duration_ms'     => (int) round( $ms / max( 1, count( $files ) ) ),
					'cost_estimate'   => self::estimate_cost( $provider, $model, $qual ),
				]
			);
			$items[] = self::row_to_item( self::get_row( $id ) );
		}
		return [ 'items' => $items, 'duration_ms' => $ms ];
	}

	/**
	 * Dispatch to the right provider call.
	 *
	 * @param string $key      API key.
	 * @param string $provider Provider.
	 * @param string $model    Model.
	 * @param array  $caps     Capabilities.
	 * @param array  $o        Options.
	 * @return array<int,array{bytes:string,mime:string}>
	 * @throws BACA_AI_Exception On failure.
	 */
	private static function call_provider( $key, $provider, $model, array $caps, array $o ) {
		switch ( $caps['kind'] ) {
			case 'gpt-image':
				return self::openai_gpt_image( $key, $model, $o );
			case 'dalle3':
			case 'dalle2':
				return self::openai_dalle( $key, $model, $caps['kind'], $o );
			case 'imagen':
				return self::google_imagen( $key, $model, $o );
			case 'gemini-image':
				return self::google_gemini_image( $key, $model, $o );
		}
		// phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- Exception message; not rendered as HTML.
		throw new BACA_AI_Exception( 'unsupported_model', __( 'This image model is not supported yet.', 'botisst-ai-chat-assistant' ), 400 );
	}

	/**
	 * POST JSON and decode.
	 *
	 * @param string $url     URL.
	 * @param array  $headers Headers.
	 * @param mixed  $body    Array (JSON) or string (raw).
	 * @param int    $timeout Timeout.
	 * @param string $name    Provider name for errors.
	 * @return array
	 * @throws BACA_AI_Exception On failure.
	 */
	private static function post( $url, array $headers, $body, $timeout, $name ) {
		$response = wp_remote_post(
			$url,
			[
				'headers'     => $headers,
				'body'        => is_array( $body ) ? wp_json_encode( $body ) : $body,
				'timeout'     => max( 30, $timeout * 2 ),
				'redirection' => 0,
			]
		);
		if ( is_wp_error( $response ) ) {
			// phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- Exception message; not rendered as HTML.
			throw BACA_AI_Service::network_error( $response->get_error_message() );
		}
		$status = (int) wp_remote_retrieve_response_code( $response );
		$data   = json_decode( wp_remote_retrieve_body( $response ), true );
		$data   = is_array( $data ) ? $data : [];
		if ( $status < 200 || $status >= 300 ) {
			$msg = isset( $data['error']['message'] ) ? (string) $data['error']['message'] : '';
			// phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- Exception message; not rendered as HTML.
			throw BACA_AI_Service::http_error( $status, $msg, [ 'provider' => $name ] );
		}
		return $data;
	}

	/**
	 * OpenAI gpt-image-* (generate or edit).
	 *
	 * @param string $key   Key.
	 * @param string $model Model.
	 * @param array  $o     Options.
	 * @return array
	 */
	private static function openai_gpt_image( $key, $model, array $o ) {
		$sizes  = [ '1:1' => '1024x1024', '3:2' => '1536x1024', '2:3' => '1024x1536' ];
		$fields = [
			'model'  => $model,
			'prompt' => $o['prompt'],
			'n'      => $o['n'],
			'size'   => $sizes[ $o['ratio'] ] ?? '1024x1024',
		];
		if ( $o['quality'] ) {
			$fields['quality'] = $o['quality'];
		}
		$fields['output_format'] = str_replace( 'image/', '', $o['format'] );
		if ( $o['transparent'] ) {
			$fields['background'] = 'transparent';
		}

		if ( $o['refs'] ) {
			$boundary = 'baca' . wp_generate_password( 16, false );
			$body     = '';
			foreach ( $fields as $name => $value ) {
				$body .= "--{$boundary}\r\nContent-Disposition: form-data; name=\"{$name}\"\r\n\r\n{$value}\r\n";
			}
			foreach ( $o['refs'] as $i => $img ) {
				$ext   = 'image/jpeg' === $img['mime'] ? 'jpg' : str_replace( 'image/', '', $img['mime'] );
				$body .= "--{$boundary}\r\nContent-Disposition: form-data; name=\"image[]\"; filename=\"image{$i}.{$ext}\"\r\nContent-Type: {$img['mime']}\r\n\r\n{$img['bytes']}\r\n";
			}
			if ( $o['mask'] ) {
				$body .= "--{$boundary}\r\nContent-Disposition: form-data; name=\"mask\"; filename=\"mask.png\"\r\nContent-Type: image/png\r\n\r\n{$o['mask']['bytes']}\r\n";
			}
			$body .= "--{$boundary}--\r\n";
			// phpcs:disable PluginCheck.CodeAnalysis.AIProvider.DirectIntegration -- Plugin provides direct AI provider integration by design.
			$data  = self::post(
				'https://api.openai.com/v1/images/edits',
				[ 'Authorization' => 'Bearer ' . $key, 'Content-Type' => 'multipart/form-data; boundary=' . $boundary ],
				$body,
				$o['timeout'],
				'openai'
			);
		} else {
			$data = self::post(
				'https://api.openai.com/v1/images/generations',
				[ 'Authorization' => 'Bearer ' . $key, 'Content-Type' => 'application/json' ],
				$fields,
				$o['timeout'],
				'openai'
			);
		}
		// phpcs:enable PluginCheck.CodeAnalysis.AIProvider.DirectIntegration
		return self::collect_b64( $data['data'] ?? [], 'b64_json', $o['format'] );
	}

	/**
	 * OpenAI DALL-E 2/3 (generation only).
	 *
	 * @param string $key   Key.
	 * @param string $model Model.
	 * @param string $kind  dalle2|dalle3.
	 * @param array  $o     Options.
	 * @return array
	 */
	private static function openai_dalle( $key, $model, $kind, array $o ) {
		$sizes = 'dalle3' === $kind
			? [ '1:1' => '1024x1024', '7:4' => '1792x1024', '4:7' => '1024x1792' ]
			: [ '1:1' => '1024x1024' ];
		$out = [];
		$calls = 'dalle3' === $kind ? $o['n'] : 1;
		for ( $i = 0; $i < $calls; $i++ ) {
			$body = [
				'model'           => $model,
				'prompt'          => $o['prompt'],
				'n'               => 'dalle3' === $kind ? 1 : $o['n'],
				'size'            => $sizes[ $o['ratio'] ] ?? '1024x1024',
				'response_format' => 'b64_json',
			];
			if ( 'dalle3' === $kind && $o['quality'] ) {
				$body['quality'] = $o['quality'];
			}
			// phpcs:disable PluginCheck.CodeAnalysis.AIProvider.DirectIntegration -- Plugin provides direct AI provider integration by design.
			$data = self::post(
				'https://api.openai.com/v1/images/generations',
				[ 'Authorization' => 'Bearer ' . $key, 'Content-Type' => 'application/json' ],
				$body,
				$o['timeout'],
				'openai'
			);
			// phpcs:enable PluginCheck.CodeAnalysis.AIProvider.DirectIntegration
			$out = array_merge( $out, self::collect_b64( $data['data'] ?? [], 'b64_json', 'image/png' ) );
		}
		return $out;
	}

	/**
	 * Google Imagen (predict).
	 *
	 * @param string $key   Key.
	 * @param string $model Model.
	 * @param array  $o     Options.
	 * @return array
	 */
	private static function google_imagen( $key, $model, array $o ) {
		// phpcs:disable PluginCheck.CodeAnalysis.AIProvider.DirectIntegration -- Plugin provides direct AI provider integration by design.
		$data = self::post(
			'https://generativelanguage.googleapis.com/v1beta/models/' . rawurlencode( $model ) . ':predict',
			[ 'x-goog-api-key' => $key, 'Content-Type' => 'application/json' ],
			[
				'instances'  => [ [ 'prompt' => $o['prompt'] ] ],
				'parameters' => [
					'sampleCount'  => $o['n'],
					'aspectRatio'  => $o['ratio'],
					'outputOptions' => [ 'mimeType' => $o['format'] ],
				],
			],
			$o['timeout'],
			'google'
		);
		// phpcs:enable PluginCheck.CodeAnalysis.AIProvider.DirectIntegration
		return self::collect_b64( $data['predictions'] ?? [], 'bytesBase64Encoded', $o['format'] );
	}

	/**
	 * Google Gemini image models (generateContent; also used for editing).
	 *
	 * @param string $key   Key.
	 * @param string $model Model.
	 * @param array  $o     Options.
	 * @return array
	 */
	private static function google_gemini_image( $key, $model, array $o ) {
		$out = [];
		for ( $i = 0; $i < $o['n']; $i++ ) {
			$parts = [ [ 'text' => $o['prompt'] ] ];
			foreach ( $o['refs'] as $img ) {
				$parts[] = [ 'inlineData' => [ 'mimeType' => $img['mime'], 'data' => base64_encode( $img['bytes'] ) ] ]; // phpcs:ignore WordPress.PHP.DiscouragedPHPFunctions.obfuscation_base64_encode
			}
			$gen = [
				'responseModalities' => [ 'IMAGE', 'TEXT' ],
				'imageConfig'        => [ 'aspectRatio' => $o['ratio'] ],
			];
			if ( null !== $o['seed'] ) {
				$gen['seed'] = $o['seed'] + $i;
			}
			// phpcs:disable PluginCheck.CodeAnalysis.AIProvider.DirectIntegration -- Plugin provides direct AI provider integration by design.
			$data = self::post(
				'https://generativelanguage.googleapis.com/v1beta/models/' . rawurlencode( $model ) . ':generateContent',
				[ 'x-goog-api-key' => $key, 'Content-Type' => 'application/json' ],
				[ 'contents' => [ [ 'parts' => $parts ] ], 'generationConfig' => $gen ],
				$o['timeout'],
				'google'
			);
			// phpcs:enable PluginCheck.CodeAnalysis.AIProvider.DirectIntegration
			$found = false;
			foreach ( (array) ( $data['candidates'][0]['content']['parts'] ?? [] ) as $part ) {
				$inline = $part['inlineData'] ?? ( $part['inline_data'] ?? null );
				if ( $inline && ! empty( $inline['data'] ) ) {
					$bytes = base64_decode( $inline['data'], true ); // phpcs:ignore WordPress.PHP.DiscouragedPHPFunctions.obfuscation_base64_decode
					if ( false !== $bytes ) {
						$out[] = [ 'bytes' => $bytes, 'mime' => $inline['mimeType'] ?? ( $inline['mime_type'] ?? 'image/png' ) ];
						$found = true;
					}
				}
			}
			if ( ! $found ) {
				$reason = (string) ( $data['candidates'][0]['finishReason'] ?? ( $data['promptFeedback']['blockReason'] ?? '' ) );
				if ( ! $out ) {
					// phpcs:disable WordPress.Security.EscapeOutput.ExceptionNotEscaped -- Exception message; not rendered as HTML.
					throw new BACA_AI_Exception(
						'image_failed',
						$reason ? sprintf( /* translators: %s: provider reason. */ __( 'No image was returned (%s). Try rephrasing the prompt.', 'botisst-ai-chat-assistant' ), BACA_AI_Service::redact( $reason ) ) : __( 'No image was returned. Try rephrasing the prompt.', 'botisst-ai-chat-assistant' ),
						422
					);
					// phpcs:enable WordPress.Security.EscapeOutput.ExceptionNotEscaped
				}
			}
		}
		return $out;
	}

	/**
	 * Collect base64 image payloads.
	 *
	 * @param array  $rows  Provider rows.
	 * @param string $field Field name.
	 * @param string $mime  Default mime.
	 * @return array
	 * @throws BACA_AI_Exception When nothing returned.
	 */
	private static function collect_b64( array $rows, $field, $mime ) {
		$out = [];
		foreach ( $rows as $row ) {
			if ( empty( $row[ $field ] ) ) {
				continue;
			}
			$bytes = base64_decode( $row[ $field ], true ); // phpcs:ignore WordPress.PHP.DiscouragedPHPFunctions.obfuscation_base64_decode
			if ( false !== $bytes ) {
				$out[] = [ 'bytes' => $bytes, 'mime' => $row['mimeType'] ?? $mime ];
			}
		}
		if ( ! $out ) {
			// phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- Exception message; not rendered as HTML.
			throw new BACA_AI_Exception( 'image_failed', __( 'The provider did not return an image. Try rephrasing the prompt.', 'botisst-ai-chat-assistant' ), 502 );
		}
		return $out;
	}

	/**
	 * Decode and validate client-supplied images (base64, optionally data URI).
	 *
	 * @param array $items Base64 strings.
	 * @return array<int,array{bytes:string,mime:string}>
	 * @throws BACA_AI_Exception On invalid image.
	 */
	private static function decode_images( array $items ) {
		$max = BACA_AI_Settings::UPLOAD_LIMIT_MB * MB_IN_BYTES;
		$out = [];
		foreach ( array_slice( $items, 0, 4 ) as $item ) {
			$item = preg_replace( '#^data:[^;]+;base64,#', '', (string) $item );
			$item = preg_replace( '/\s+/', '', $item );
			$bin  = base64_decode( $item, true ); // phpcs:ignore WordPress.PHP.DiscouragedPHPFunctions.obfuscation_base64_decode
			if ( false === $bin || '' === $bin || strlen( $bin ) > $max ) {
				// phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- Exception message; not rendered as HTML.
				throw new BACA_AI_Exception( 'invalid_image', __( 'A supplied image is invalid or larger than the upload limit.', 'botisst-ai-chat-assistant' ), 400 );
			}
			$mime = function_exists( 'finfo_buffer' ) ? ( new finfo( FILEINFO_MIME_TYPE ) )->buffer( $bin ) : ''; // phpcs:ignore
			if ( ! in_array( $mime, self::ALLOWED_MIMES, true ) || ! @getimagesizefromstring( $bin ) ) { // phpcs:ignore WordPress.PHP.NoSilencedErrors.Discouraged
				// phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- Exception message; not rendered as HTML.
				throw new BACA_AI_Exception( 'invalid_image', __( 'Only PNG, JPEG and WebP images are supported.', 'botisst-ai-chat-assistant' ), 415 );
			}
			$out[] = [ 'bytes' => $bin, 'mime' => $mime ];
		}
		return $out;
	}

	/**
	 * Estimated image cost (null = unavailable). Filterable.
	 *
	 * @param string $provider Provider.
	 * @param string $model    Model.
	 * @param string $quality  Quality.
	 * @return float|null
	 */
	private static function estimate_cost( $provider, $model, $quality ) {
		/**
		 * Filter the estimated USD cost per generated image. Return null if unknown.
		 *
		 * @param float|null $cost     Cost.
		 * @param string     $provider Provider.
		 * @param string     $model    Model.
		 * @param string     $quality  Quality.
		 */
		$cost = apply_filters( 'baca_ai_image_cost', null, $provider, $model, $quality );
		return is_numeric( $cost ) ? (float) $cost : null;
	}

	/**
	 * History directory (path + url).
	 *
	 * @return array{dir:string,url:string}
	 */
	private static function history_dir() {
		$u   = wp_upload_dir();
		$dir = trailingslashit( $u['basedir'] ) . 'botisst-ai';
		if ( ! file_exists( $dir ) ) {
			wp_mkdir_p( $dir );
			// Prevent directory listing; file names are unguessable.
			file_put_contents( $dir . '/index.php', "<?php\n// Silence is golden.\n" ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_file_put_contents
		}
		return [ 'dir' => $dir, 'url' => trailingslashit( $u['baseurl'] ) . 'botisst-ai' ];
	}

	/**
	 * Store image bytes.
	 *
	 * @param string $bytes Bytes.
	 * @param string $mime  Mime.
	 * @return array{rel:string,width:int,height:int}
	 * @throws BACA_AI_Exception On failure.
	 */
	private static function store_file( $bytes, $mime ) {
		$info = @getimagesizefromstring( $bytes ); // phpcs:ignore WordPress.PHP.NoSilencedErrors.Discouraged
		if ( ! $info || ! in_array( $info['mime'], self::ALLOWED_MIMES, true ) ) {
			// phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- Exception message; not rendered as HTML.
			throw new BACA_AI_Exception( 'image_failed', __( 'The provider returned an invalid image.', 'botisst-ai-chat-assistant' ), 502 );
		}
		$ext  = [ 'image/png' => 'png', 'image/jpeg' => 'jpg', 'image/webp' => 'webp' ][ $info['mime'] ];
		$hist = self::history_dir();
		$rel  = gmdate( 'Y-m' ) . '/' . wp_generate_password( 24, false ) . '.' . $ext;
		wp_mkdir_p( dirname( $hist['dir'] . '/' . $rel ) );
		if ( false === file_put_contents( $hist['dir'] . '/' . $rel, $bytes ) ) { // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_file_put_contents
			// phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- Exception message; not rendered as HTML.
			throw new BACA_AI_Exception( 'storage_failed', __( 'Could not save the generated image to disk.', 'botisst-ai-chat-assistant' ), 500 );
		}
		return [ 'rel' => $rel, 'width' => (int) $info[0], 'height' => (int) $info[1] ];
	}

	/**
	 * Delete a stored history file.
	 *
	 * @param string $rel Relative path.
	 * @return void
	 */
	public static function delete_history_file( $rel ) {
		if ( '' === $rel || false !== strpos( $rel, '..' ) ) {
			return;
		}
		$path = self::history_dir()['dir'] . '/' . $rel;
		if ( is_file( $path ) ) {
			wp_delete_file( $path );
		}
	}

	/**
	 * Insert a history row.
	 *
	 * @param array $row Row.
	 * @return int
	 */
	private static function insert_history( array $row ) {
		global $wpdb;
		$row['user_id']    = get_current_user_id();
		$row['created_at'] = current_time( 'mysql', true );
		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- Plugin table.
		$wpdb->insert( BACA_AI_Schema::table( 'ai_images' ), $row );
		return (int) $wpdb->insert_id;
	}

	/**
	 * Fetch a row visible to the current user.
	 *
	 * @param int $id Row id.
	 * @return array|null
	 */
	public static function get_row( $id ) {
		global $wpdb;
		$t = BACA_AI_Schema::table( 'ai_images' );
		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching, WordPress.DB.PreparedSQL.InterpolatedNotPrepared, PluginCheck.Security.DirectDB.UnescapedDBParameter -- Plugin table; $t is from $wpdb->prefix.
		$row = $wpdb->get_row( $wpdb->prepare( "SELECT * FROM `{$t}` WHERE id = %d AND user_id = %d", $id, get_current_user_id() ), ARRAY_A );
		return $row ?: null;
	}

	/**
	 * Public representation of a row.
	 *
	 * @param array|null $r Row.
	 * @return array|null
	 */
	public static function row_to_item( $r ) {
		if ( ! $r ) {
			return null;
		}
		$hist = self::history_dir();
		return [
			'id'            => (int) $r['id'],
			'batch_id'      => $r['batch_id'],
			'provider'      => $r['provider'],
			'model'         => $r['model'],
			'prompt'        => $r['prompt'],
			'negative_prompt' => (string) $r['negative_prompt'],
			'style'         => $r['style'],
			'params'        => json_decode( (string) $r['params'], true ),
			'url'           => $r['attachment_id'] ? wp_get_attachment_url( (int) $r['attachment_id'] ) : $hist['url'] . '/' . $r['file_path'],
			'history_url'   => $hist['url'] . '/' . $r['file_path'],
			'mime'          => $r['mime_type'],
			'width'         => (int) $r['width'],
			'height'        => (int) $r['height'],
			'attachment_id' => (int) $r['attachment_id'],
			'favorite'      => (bool) $r['is_favorite'],
			'duration_ms'   => (int) $r['duration_ms'],
			'cost'          => null === $r['cost_estimate'] ? null : (float) $r['cost_estimate'],
			'created_at'    => mysql2date( 'c', $r['created_at'], false ),
		];
	}

	/**
	 * Paginated, filtered history for the current user.
	 *
	 * @param array $q search, provider, model, from, to, favorite, saved, page, per_page.
	 * @return array{items:array,total:int,pages:int}
	 */
	public static function history( array $q ) {
		global $wpdb;
		$t     = BACA_AI_Schema::table( 'ai_images' );
		$where = [ 'user_id = %d' ];
		$args  = [ get_current_user_id() ];
		$search = sanitize_text_field( $q['search'] ?? '' );
		if ( '' !== $search ) {
			$where[] = 'prompt LIKE %s';
			$args[]  = '%' . $wpdb->esc_like( $search ) . '%';
		}
		foreach ( [ 'provider', 'model' ] as $f ) {
			if ( ! empty( $q[ $f ] ) ) {
				$where[] = "$f = %s";
				$args[]  = sanitize_text_field( $q[ $f ] );
			}
		}
		if ( ! empty( $q['from'] ) ) {
			$where[] = 'created_at >= %s';
			$args[]  = gmdate( 'Y-m-d 00:00:00', strtotime( sanitize_text_field( $q['from'] ) ) );
		}
		if ( ! empty( $q['to'] ) ) {
			$where[] = 'created_at <= %s';
			$args[]  = gmdate( 'Y-m-d 23:59:59', strtotime( sanitize_text_field( $q['to'] ) ) );
		}
		if ( ! empty( $q['favorite'] ) ) {
			$where[] = 'is_favorite = 1';
		}
		if ( ! empty( $q['saved'] ) ) {
			$where[] = 'attachment_id > 0';
		}
		$per   = max( 1, min( 60, (int) ( $q['per_page'] ?? 24 ) ) );
		$page  = max( 1, (int) ( $q['page'] ?? 1 ) );
		$clause = implode( ' AND ', $where );
		// phpcs:disable WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching, WordPress.DB.PreparedSQL.InterpolatedNotPrepared, WordPress.DB.PreparedSQL.NotPrepared, WordPress.DB.PreparedSQLPlaceholders, PluginCheck.Security.DirectDB.UnescapedDBParameter -- Plugin table; clause built from fixed fragments with prepare().
		$total = (int) $wpdb->get_var( $wpdb->prepare( "SELECT COUNT(*) FROM `{$t}` WHERE {$clause}", $args ) );
		$rows  = $wpdb->get_results(
			$wpdb->prepare( "SELECT * FROM `{$t}` WHERE {$clause} ORDER BY id DESC LIMIT %d OFFSET %d", array_merge( $args, [ $per, ( $page - 1 ) * $per ] ) ),
			ARRAY_A
		);
		// phpcs:enable
		return [
			'items' => array_map( [ __CLASS__, 'row_to_item' ], (array) $rows ),
			'total' => $total,
			'pages' => (int) ceil( $total / $per ),
		];
	}

	/**
	 * Toggle favourite.
	 *
	 * @param int  $id  Row.
	 * @param bool $fav Value.
	 * @return bool
	 */
	public static function set_favorite( $id, $fav ) {
		global $wpdb;
		if ( ! self::get_row( $id ) ) {
			return false;
		}
		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- Plugin table.
		$wpdb->update( BACA_AI_Schema::table( 'ai_images' ), [ 'is_favorite' => $fav ? 1 : 0 ], [ 'id' => (int) $id ] );
		return true;
	}

	/**
	 * Delete history row (and its history file). Media Library attachments are
	 * NEVER deleted here.
	 *
	 * @param int $id Row.
	 * @return bool
	 */
	public static function delete_history( $id ) {
		global $wpdb;
		$row = self::get_row( $id );
		if ( ! $row ) {
			return false;
		}
		if ( ! (int) $row['attachment_id'] ) {
			self::delete_history_file( $row['file_path'] );
		}
		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- Plugin table.
		$wpdb->delete( BACA_AI_Schema::table( 'ai_images' ), [ 'id' => (int) $id ], [ '%d' ] );
		return true;
	}

	/**
	 * Save a history image into the Media Library.
	 *
	 * @param int   $id   History row.
	 * @param array $meta title, alt, caption, description, post_id.
	 * @return array|WP_Error
	 */
	public static function save_to_library( $id, array $meta ) {
		global $wpdb;
		$row = self::get_row( $id );
		if ( ! $row ) {
			return new WP_Error( 'not_found', __( 'Image not found.', 'botisst-ai-chat-assistant' ), [ 'status' => 404 ] );
		}
		if ( (int) $row['attachment_id'] && get_post( (int) $row['attachment_id'] ) ) {
			return self::attachment_payload( (int) $row['attachment_id'], $id );
		}
		$source = self::history_dir()['dir'] . '/' . $row['file_path'];
		if ( ! is_file( $source ) ) {
			return new WP_Error( 'file_missing', __( 'The image file is no longer available.', 'botisst-ai-chat-assistant' ), [ 'status' => 410 ] );
		}
		require_once ABSPATH . 'wp-admin/includes/file.php';
		require_once ABSPATH . 'wp-admin/includes/image.php';
		require_once ABSPATH . 'wp-admin/includes/media.php';

		$title = isset( $meta['title'] ) && '' !== trim( $meta['title'] ) ? sanitize_text_field( $meta['title'] ) : wp_trim_words( $row['prompt'], 8, '' );
		$slug  = sanitize_file_name( sanitize_title( $title ) . '-' . $id . '.' . pathinfo( $row['file_path'], PATHINFO_EXTENSION ) );
		$tmp   = wp_tempnam( $slug );
		copy( $source, $tmp );
		$sideload = wp_handle_sideload(
			[ 'name' => $slug, 'tmp_name' => $tmp, 'type' => $row['mime_type'], 'error' => 0, 'size' => filesize( $tmp ) ],
			[ 'test_form' => false ]
		);
		if ( isset( $sideload['error'] ) ) {
			wp_delete_file( $tmp );
			return new WP_Error( 'sideload_failed', $sideload['error'], [ 'status' => 500 ] );
		}
		$parent = isset( $meta['post_id'] ) ? absint( $meta['post_id'] ) : 0;
		if ( $parent && ! current_user_can( 'edit_post', $parent ) ) {
			$parent = 0;
		}
		$att_id = wp_insert_attachment(
			[
				'post_mime_type' => $sideload['type'],
				'post_title'     => $title,
				'post_excerpt'   => sanitize_text_field( $meta['caption'] ?? '' ),
				'post_content'   => sanitize_textarea_field( $meta['description'] ?? '' ),
				'post_status'    => 'inherit',
			],
			$sideload['file'],
			$parent,
			true
		);
		if ( is_wp_error( $att_id ) ) {
			return $att_id;
		}
		wp_update_attachment_metadata( $att_id, wp_generate_attachment_metadata( $att_id, $sideload['file'] ) );
		update_post_meta( $att_id, '_wp_attachment_image_alt', sanitize_text_field( $meta['alt'] ?? '' ) );
		update_post_meta( $att_id, '_baca_ai_generated', 1 );
		update_post_meta( $att_id, '_baca_ai_model', $row['provider'] . '/' . $row['model'] );

		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- Plugin table.
		$wpdb->update( BACA_AI_Schema::table( 'ai_images' ), [ 'attachment_id' => $att_id ], [ 'id' => (int) $id ] );
		// The original history file is now redundant; the attachment is the source of truth.
		self::delete_history_file( $row['file_path'] );
		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- Plugin table.
		$wpdb->update( BACA_AI_Schema::table( 'ai_images' ), [ 'file_path' => '' ], [ 'id' => (int) $id ] );

		return self::attachment_payload( $att_id, $id );
	}

	/**
	 * Attachment payload.
	 *
	 * @param int $att_id Attachment id.
	 * @param int $id     History id.
	 * @return array
	 */
	private static function attachment_payload( $att_id, $id ) {
		return [
			'history_id'    => (int) $id,
			'attachment_id' => (int) $att_id,
			'url'           => wp_get_attachment_url( $att_id ),
			'edit_url'      => get_edit_post_link( $att_id, 'raw' ),
			'alt'           => (string) get_post_meta( $att_id, '_wp_attachment_image_alt', true ),
		];
	}

	/**
	 * Generate title / alt / caption / description with the text model.
	 *
	 * @param string $prompt   Image prompt.
	 * @param string $provider Provider.
	 * @param string $model    Text model.
	 * @return array
	 * @throws BACA_AI_Exception On failure.
	 */
	public static function describe( $prompt, $provider, $model ) {
		$args = BACA_AI_Service::normalize_args(
			[
				'provider' => $provider,
				'model'    => $model,
				'system'   => 'You write WordPress media metadata. Reply with ONLY a JSON object with keys "title" (max 8 words), "alt" (descriptive alt text, max 125 characters, no "image of"), "caption" (one sentence) and "description" (1-2 sentences). No markdown.',
				'messages' => [ [ 'role' => 'user', 'content' => 'This AI-generated image was created from the prompt: ' . $prompt ] ],
				'params'   => [ 'max_tokens' => 400, 'temperature' => 0.4 ],
				'module'   => 'images',
			]
		);
		$result = BACA_AI_Service::generate_text( $args );
		$json   = BACA_AI_Copilot::extract_json( $result['text'] );
		return [
			'title'       => sanitize_text_field( $json['title'] ?? '' ),
			'alt'         => sanitize_text_field( $json['alt'] ?? '' ),
			'caption'     => sanitize_text_field( $json['caption'] ?? '' ),
			'description' => sanitize_textarea_field( $json['description'] ?? '' ),
		];
	}
}
