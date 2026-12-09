<?php
/**
 * BACA AI Provider Adapters (text)
 *
 * Provider adapter pattern. Each adapter knows how to build a chat request,
 * parse a response / stream event, and which parameters a given model
 * supports. Credentials always come from BACA_Key_Store (the same keys used
 * by the chatbot). Additional providers can be registered with the
 * `baca_ai_register_providers` filter without touching any module.
 *
 * @package Botisst
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Base adapter.
 */
abstract class BACA_AI_Provider_Adapter {

	/**
	 * Provider id.
	 *
	 * @return string
	 */
	abstract public function id();

	/**
	 * Provider label.
	 *
	 * @return string
	 */
	abstract public function label();

	/**
	 * Optional: supply the model list directly (for providers that are not
	 * registered in the AI client SDK). Return null to use SDK discovery.
	 *
	 * Each entry: id, name, text (bool), image (bool), vision (bool),
	 * text_params (array|null), image_caps (array|null).
	 *
	 * @param string $api_key API key.
	 * @return array[]|null
	 */
	public function list_models( $api_key ) {
		return null;
	}

	/**
	 * Which generation parameters does this model support?
	 *
	 * @param string $model Model id.
	 * @return array<string,bool>
	 */
	abstract public function text_params( $model );

	/**
	 * Build the HTTP request for a chat call.
	 *
	 * @param array $a      Normalised args (model, system, messages, params).
	 * @param bool  $stream Whether to request a stream.
	 * @return array{url:string,headers:array,body:array}
	 */
	abstract public function build_chat_request( array $a, $stream );

	/**
	 * Parse a complete (non-stream) response.
	 *
	 * @param array $data Decoded JSON.
	 * @return array{text:string,usage:array|null,finish:string}
	 */
	abstract public function parse_chat_response( array $data );

	/**
	 * Parse one decoded stream event.
	 *
	 * @param array $event Decoded JSON event.
	 * @return array{delta:string,usage:array|null,finish:string}
	 */
	abstract public function parse_stream_event( array $event );

	/**
	 * Extract a human readable error from a decoded error body.
	 *
	 * @param array $data Decoded body.
	 * @return string
	 */
	public function parse_error( array $data ) {
		if ( isset( $data['error']['message'] ) && is_string( $data['error']['message'] ) ) {
			return $data['error']['message'];
		}
		return '';
	}

	/**
	 * Normalise a usage array.
	 *
	 * @param int|null $in  Input tokens.
	 * @param int|null $out Output tokens.
	 * @param int|null $tot Total tokens.
	 * @return array|null
	 */
	protected function usage( $in, $out, $tot = null ) {
		if ( null === $in && null === $out && null === $tot ) {
			return null;
		}
		$in  = null === $in ? null : (int) $in;
		$out = null === $out ? null : (int) $out;
		if ( null === $tot && null !== $in && null !== $out ) {
			$tot = $in + $out;
		}
		return [
			'input_tokens'  => $in,
			'output_tokens' => $out,
			'total_tokens'  => null === $tot ? null : (int) $tot,
		];
	}
}

/**
 * OpenAI adapter (Chat Completions).
 */
class BACA_AI_Provider_OpenAI extends BACA_AI_Provider_Adapter {

	/**
	 * Provider id.
	 *
	 * @return string
	 */
	public function id() {
		return 'openai';
	}

	/**
	 * Label.
	 *
	 * @return string
	 */
	public function label() {
		return 'OpenAI';
	}

	/**
	 * Reasoning-family model?
	 *
	 * @param string $model Model id.
	 * @return bool
	 */
	public static function is_reasoning_model( $model ) {
		return (bool) preg_match( '/^(o\d|gpt-5)/', $model ) && false === strpos( $model, '-chat' );
	}

	/**
	 * Supported params.
	 *
	 * @param string $model Model id.
	 * @return array
	 */
	public function text_params( $model ) {
		$reasoning = self::is_reasoning_model( $model );
		return [
			'temperature'       => ! $reasoning,
			'top_p'             => ! $reasoning,
			'frequency_penalty' => ! $reasoning,
			'presence_penalty'  => ! $reasoning,
			'reasoning_effort'  => $reasoning,
			'max_tokens'        => true,
			'streaming'         => true,
		];
	}

	/**
	 * Build request.
	 *
	 * @param array $a      Args.
	 * @param bool  $stream Stream.
	 * @return array
	 */
	public function build_chat_request( array $a, $stream ) {
		$model     = $a['model'];
		$reasoning = self::is_reasoning_model( $model );
		$supports  = $this->text_params( $model );
		$p         = $a['params'];
		$messages  = [];

		if ( '' !== trim( (string) $a['system'] ) ) {
			$messages[] = [
				'role'    => $reasoning ? 'developer' : 'system',
				'content' => $a['system'],
			];
		}
		foreach ( $a['messages'] as $m ) {
			$messages[] = [
				'role'    => 'assistant' === $m['role'] ? 'assistant' : 'user',
				'content' => $this->content_parts( $m ),
			];
		}

		$body = [
			'model'    => $model,
			'messages' => $messages,
		];
		if ( isset( $p['max_tokens'] ) ) {
			$body[ $reasoning ? 'max_completion_tokens' : 'max_tokens' ] = (int) $p['max_tokens'];
		}
		foreach ( [ 'temperature', 'top_p', 'frequency_penalty', 'presence_penalty' ] as $k ) {
			if ( $supports[ $k ] && isset( $p[ $k ] ) ) {
				$body[ $k ] = (float) $p[ $k ];
			}
		}
		if ( $supports['reasoning_effort'] && ! empty( $p['reasoning_effort'] ) ) {
			$body['reasoning_effort'] = $p['reasoning_effort'];
		}
		if ( $stream ) {
			$body['stream']         = true;
			$body['stream_options'] = [ 'include_usage' => true ];
		}

		return [
			'url'     => 'https://api.openai.com/v1/chat/completions', // phpcs:ignore PluginCheck.CodeAnalysis.AIProvider.DirectIntegration -- Plugin provides direct AI provider integration by design.
			'headers' => [
				'Authorization' => 'Bearer ' . $a['api_key'],
				'Content-Type'  => 'application/json',
			],
			'body'    => $body,
		];
	}

	/**
	 * Build message content parts.
	 *
	 * @param array $m Message.
	 * @return string|array
	 */
	private function content_parts( array $m ) {
		if ( empty( $m['attachments'] ) ) {
			return (string) $m['content'];
		}
		$parts = [];
		$text  = (string) $m['content'];
		foreach ( $m['attachments'] as $att ) {
			if ( 'text' === $att['type'] ) {
				$text .= "\n\n[Attached file: " . $att['name'] . "]\n" . $att['text'];
			}
		}
		$parts[] = [ 'type' => 'text', 'text' => $text ];
		foreach ( $m['attachments'] as $att ) {
			if ( 'image' === $att['type'] ) {
				$parts[] = [
					'type'      => 'image_url',
					'image_url' => [ 'url' => 'data:' . $att['mime'] . ';base64,' . $att['data'] ],
				];
			} elseif ( 'file' === $att['type'] ) {
				$parts[] = [
					'type' => 'file',
					'file' => [
						'filename'  => $att['name'],
						'file_data' => 'data:' . $att['mime'] . ';base64,' . $att['data'],
					],
				];
			}
		}
		return $parts;
	}

	/**
	 * Parse response.
	 *
	 * @param array $data Data.
	 * @return array
	 */
	public function parse_chat_response( array $data ) {
		$text = '';
		if ( isset( $data['choices'][0]['message']['content'] ) && is_string( $data['choices'][0]['message']['content'] ) ) {
			$text = $data['choices'][0]['message']['content'];
		}
		$u = isset( $data['usage'] ) && is_array( $data['usage'] )
			? $this->usage( $data['usage']['prompt_tokens'] ?? null, $data['usage']['completion_tokens'] ?? null, $data['usage']['total_tokens'] ?? null )
			: null;
		return [
			'text'   => $text,
			'usage'  => $u,
			'finish' => (string) ( $data['choices'][0]['finish_reason'] ?? '' ),
		];
	}

	/**
	 * Parse stream event.
	 *
	 * @param array $event Event.
	 * @return array
	 */
	public function parse_stream_event( array $event ) {
		$delta = '';
		if ( isset( $event['choices'][0]['delta']['content'] ) && is_string( $event['choices'][0]['delta']['content'] ) ) {
			$delta = $event['choices'][0]['delta']['content'];
		}
		$u = isset( $event['usage'] ) && is_array( $event['usage'] )
			? $this->usage( $event['usage']['prompt_tokens'] ?? null, $event['usage']['completion_tokens'] ?? null, $event['usage']['total_tokens'] ?? null )
			: null;
		return [
			'delta'  => $delta,
			'usage'  => $u,
			'finish' => (string) ( $event['choices'][0]['finish_reason'] ?? '' ),
		];
	}
}

/**
 * Google Gemini adapter (generateContent).
 */
class BACA_AI_Provider_Google extends BACA_AI_Provider_Adapter {

	/**
	 * Provider id.
	 *
	 * @return string
	 */
	public function id() {
		return 'google';
	}

	/**
	 * Label.
	 *
	 * @return string
	 */
	public function label() {
		return 'Google Gemini';
	}

	/**
	 * Does the model support a thinking budget?
	 *
	 * @param string $model Model id.
	 * @return bool
	 */
	public static function has_thinking( $model ) {
		return (bool) preg_match( '/^gemini-2\.5-(flash|pro)/', $model ) && false === strpos( $model, 'image' );
	}

	/**
	 * Params.
	 *
	 * @param string $model Model id.
	 * @return array
	 */
	public function text_params( $model ) {
		return [
			'temperature'       => true,
			'top_p'             => true,
			'frequency_penalty' => false,
			'presence_penalty'  => false,
			'reasoning_effort'  => self::has_thinking( $model ),
			'max_tokens'        => true,
			'streaming'         => true,
		];
	}

	/**
	 * Build request.
	 *
	 * @param array $a      Args.
	 * @param bool  $stream Stream.
	 * @return array
	 */
	public function build_chat_request( array $a, $stream ) {
		$model    = $a['model'];
		$supports = $this->text_params( $model );
		$p        = $a['params'];
		$contents = [];

		foreach ( $a['messages'] as $m ) {
			$parts = [];
			$text  = (string) $m['content'];
			foreach ( (array) ( $m['attachments'] ?? [] ) as $att ) {
				if ( 'text' === $att['type'] ) {
					$text .= "\n\n[Attached file: " . $att['name'] . "]\n" . $att['text'];
				}
			}
			$parts[] = [ 'text' => '' === $text ? ' ' : $text ];
			foreach ( (array) ( $m['attachments'] ?? [] ) as $att ) {
				if ( in_array( $att['type'], [ 'image', 'file' ], true ) ) {
					$parts[] = [
						'inlineData' => [
							'mimeType' => $att['mime'],
							'data'     => $att['data'],
						],
					];
				}
			}
			$contents[] = [
				'role'  => 'assistant' === $m['role'] ? 'model' : 'user',
				'parts' => $parts,
			];
		}

		$gen = [];
		if ( isset( $p['max_tokens'] ) ) {
			$gen['maxOutputTokens'] = (int) $p['max_tokens'];
		}
		if ( $supports['temperature'] && isset( $p['temperature'] ) ) {
			$gen['temperature'] = (float) $p['temperature'];
		}
		if ( $supports['top_p'] && isset( $p['top_p'] ) ) {
			$gen['topP'] = (float) $p['top_p'];
		}
		if ( $supports['reasoning_effort'] && ! empty( $p['reasoning_effort'] ) ) {
			$budgets = [ 'low' => 1024, 'medium' => 8192, 'high' => 24576 ];
			if ( isset( $budgets[ $p['reasoning_effort'] ] ) ) {
				$gen['thinkingConfig'] = [ 'thinkingBudget' => $budgets[ $p['reasoning_effort'] ] ];
			}
		}

		$body = [ 'contents' => $contents ];
		if ( '' !== trim( (string) $a['system'] ) ) {
			$body['systemInstruction'] = [ 'parts' => [ [ 'text' => $a['system'] ] ] ];
		}
		if ( $gen ) {
			$body['generationConfig'] = $gen;
		}

		$method = $stream ? 'streamGenerateContent?alt=sse' : 'generateContent';
		return [
			'url'     => 'https://generativelanguage.googleapis.com/v1beta/models/' . rawurlencode( $model ) . ':' . $method, // phpcs:ignore PluginCheck.CodeAnalysis.AIProvider.DirectIntegration -- Plugin provides direct AI provider integration by design.
			'headers' => [
				'x-goog-api-key' => $a['api_key'],
				'Content-Type'   => 'application/json',
			],
			'body'    => $body,
		];
	}

	/**
	 * Collect visible text from candidate parts.
	 *
	 * @param array $data Data.
	 * @return string
	 */
	private function candidate_text( array $data ) {
		$text = '';
		foreach ( (array) ( $data['candidates'][0]['content']['parts'] ?? [] ) as $part ) {
			if ( isset( $part['text'] ) && empty( $part['thought'] ) ) {
				$text .= $part['text'];
			}
		}
		return $text;
	}

	/**
	 * Usage from metadata.
	 *
	 * @param array $data Data.
	 * @return array|null
	 */
	private function meta_usage( array $data ) {
		if ( empty( $data['usageMetadata'] ) ) {
			return null;
		}
		$m   = $data['usageMetadata'];
		$out = (int) ( $m['candidatesTokenCount'] ?? 0 ) + (int) ( $m['thoughtsTokenCount'] ?? 0 );
		return $this->usage( $m['promptTokenCount'] ?? null, $out, $m['totalTokenCount'] ?? null );
	}

	/**
	 * Parse response.
	 *
	 * @param array $data Data.
	 * @return array
	 */
	public function parse_chat_response( array $data ) {
		return [
			'text'   => $this->candidate_text( $data ),
			'usage'  => $this->meta_usage( $data ),
			'finish' => (string) ( $data['candidates'][0]['finishReason'] ?? ( $data['promptFeedback']['blockReason'] ?? '' ) ),
		];
	}

	/**
	 * Parse stream event.
	 *
	 * @param array $event Event.
	 * @return array
	 */
	public function parse_stream_event( array $event ) {
		return [
			'delta'  => $this->candidate_text( $event ),
			'usage'  => $this->meta_usage( $event ),
			'finish' => (string) ( $event['candidates'][0]['finishReason'] ?? ( $event['promptFeedback']['blockReason'] ?? '' ) ),
		];
	}
}
