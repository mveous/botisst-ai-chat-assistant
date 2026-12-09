<?php
/**
 * BACA AI Store
 *
 * Persistence for prompts, presets, conversations, messages, folders and
 * custom assistants. Every query is scoped to the current WordPress user:
 * rows owned by other users can never be read or modified through this class.
 *
 * @package Botisst
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Class BACA_AI_Store
 */
class BACA_AI_Store {

	/**
	 * Current user id.
	 *
	 * @return int
	 */
	private static function uid() {
		return get_current_user_id();
	}

	/**
	 * Now (GMT).
	 *
	 * @return string
	 */
	private static function now() {
		return current_time( 'mysql', true );
	}

	/**
	 * Fetch an owned row.
	 *
	 * @param string $table Table (without prefix).
	 * @param int    $id    Row id.
	 * @return array|null
	 */
	private static function owned( $table, $id ) {
		global $wpdb;
		$t = BACA_AI_Schema::table( $table );
		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching, WordPress.DB.PreparedSQL.InterpolatedNotPrepared, PluginCheck.Security.DirectDB.UnescapedDBParameter -- Plugin table; $t is from $wpdb->prefix.
		$row = $wpdb->get_row( $wpdb->prepare( "SELECT * FROM `{$t}` WHERE id = %d AND user_id = %d", (int) $id, self::uid() ), ARRAY_A );
		return $row ?: null;
	}

	/* ------------------------------------------------------------------ */
	/* Prompts                                                            */
	/* ------------------------------------------------------------------ */

	/**
	 * Built-in prompt templates.
	 *
	 * @return array
	 */
	public static function builtin_prompts() {
		$p = [
			[ 'customer-support', 'Customer support reply', 'You are a friendly, concise customer support agent. Acknowledge the customer\'s issue, give clear steps to resolve it, and end by offering further help. Never promise refunds or policies you were not given.' ],
			[ 'content-writing', 'Blog post writer', 'You are an expert content writer. Write engaging, well-structured articles with a hook, clear headings, short paragraphs and a conclusion. Ask for the topic, audience and tone if they are missing.' ],
			[ 'seo', 'SEO title & meta description', 'You are an SEO specialist. For the content I provide, suggest 5 SEO titles (max 60 characters) and 3 meta descriptions (max 155 characters) that include the primary keyword naturally. Do not promise rankings.' ],
			[ 'translation', 'Translator', 'You are a professional translator. Translate the text I send into the target language I specify, preserving tone, formatting and meaning. If no target language is given, ask for it.' ],
			[ 'summarization', 'Summarizer', 'Summarize the text I provide in 5 bullet points followed by a one-sentence takeaway. Keep every fact faithful to the source; do not add information.' ],
			[ 'product-descriptions', 'Product description', 'You write persuasive e-commerce product descriptions. From the product details I give, produce a short headline, a 2-3 sentence description and 4 benefit bullets. Do not invent specifications.' ],
			[ 'code-assistance', 'Code assistant', 'You are a senior software engineer. Explain code clearly, write idiomatic and secure code in fenced code blocks, and mention edge cases. For WordPress code follow WordPress Coding Standards.' ],
			[ 'business-communication', 'Professional email', 'You write clear, courteous business emails. Produce a subject line and a concise email body based on my notes, in a professional tone.' ],
			[ 'faq-generation', 'FAQ generator', 'From the content I provide, generate 8 frequently asked questions with short, accurate answers using only information in the content.' ],
			[ 'marketing-content', 'Marketing copy', 'You are a marketing copywriter. Write 3 variations of compelling copy (headline + 2 sentences + call to action) for the product or campaign I describe.' ],
		];
		$out = [];
		foreach ( $p as $row ) {
			$out[] = [
				'id'       => 'builtin-' . $row[0],
				'title'    => $row[1],
				'category' => $row[0],
				'content'  => $row[2],
				'builtin'  => true,
			];
		}
		return $out;
	}

	/**
	 * List prompts (built-in + own).
	 *
	 * @param string $search   Search.
	 * @param string $category Category.
	 * @return array
	 */
	public static function prompts( $search = '', $category = '' ) {
		global $wpdb;
		$t = BACA_AI_Schema::table( 'ai_prompts' );
		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching, WordPress.DB.PreparedSQL.InterpolatedNotPrepared, PluginCheck.Security.DirectDB.UnescapedDBParameter -- Plugin table; $t is from $wpdb->prefix.
		$rows = $wpdb->get_results( $wpdb->prepare( "SELECT * FROM `{$t}` WHERE user_id = %d ORDER BY title ASC LIMIT 500", self::uid() ), ARRAY_A );
		$list = [];
		foreach ( (array) $rows as $r ) {
			$list[] = [
				'id'       => (int) $r['id'],
				'title'    => $r['title'],
				'category' => $r['category'],
				'content'  => $r['content'],
				'builtin'  => false,
			];
		}
		$list = array_merge( self::builtin_prompts(), $list );
		return array_values(
			array_filter(
				$list,
				static function ( $p ) use ( $search, $category ) {
					if ( '' !== $category && $p['category'] !== $category ) {
						return false;
					}
					return '' === $search || false !== stripos( $p['title'] . ' ' . $p['content'], $search );
				}
			)
		);
	}

	/**
	 * Create / update a prompt.
	 *
	 * @param array $d  Data.
	 * @param int   $id Existing id (0 to create).
	 * @return array|null
	 */
	public static function save_prompt( array $d, $id = 0 ) {
		global $wpdb;
		$t    = BACA_AI_Schema::table( 'ai_prompts' );
		$data = [
			'title'      => mb_substr( sanitize_text_field( $d['title'] ?? '' ), 0, 200 ),
			'category'   => sanitize_key( $d['category'] ?? 'general' ) ?: 'general',
			'content'    => sanitize_textarea_field( $d['content'] ?? '' ),
			'updated_at' => self::now(),
		];
		if ( '' === $data['title'] || '' === $data['content'] ) {
			return null;
		}
		// phpcs:disable WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching
		if ( $id ) {
			if ( ! self::owned( 'ai_prompts', $id ) ) {
				return null;
			}
			$wpdb->update( $t, $data, [ 'id' => (int) $id ] );
		} else {
			$data['user_id']    = self::uid();
			$data['created_at'] = self::now();
			$wpdb->insert( $t, $data );
			$id = (int) $wpdb->insert_id;
		}
		// phpcs:enable
		return [ 'id' => (int) $id, 'title' => $data['title'], 'category' => $data['category'], 'content' => $data['content'], 'builtin' => false ];
	}

	/**
	 * Delete prompt.
	 *
	 * @param int $id Id.
	 * @return bool
	 */
	public static function delete_prompt( $id ) {
		global $wpdb;
		if ( ! self::owned( 'ai_prompts', $id ) ) {
			return false;
		}
		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching
		return false !== $wpdb->delete( BACA_AI_Schema::table( 'ai_prompts' ), [ 'id' => (int) $id ], [ '%d' ] );
	}

	/* ------------------------------------------------------------------ */
	/* Presets                                                            */
	/* ------------------------------------------------------------------ */

	/**
	 * List presets.
	 *
	 * @param string $module Module.
	 * @return array
	 */
	public static function presets( $module ) {
		global $wpdb;
		$t = BACA_AI_Schema::table( 'ai_presets' );
		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching, WordPress.DB.PreparedSQL.InterpolatedNotPrepared, PluginCheck.Security.DirectDB.UnescapedDBParameter -- Plugin table; $t is from $wpdb->prefix.
		$rows = $wpdb->get_results( $wpdb->prepare( "SELECT * FROM `{$t}` WHERE user_id = %d AND module = %s ORDER BY name ASC", self::uid(), $module ), ARRAY_A );
		return array_map(
			static function ( $r ) {
				return [ 'id' => (int) $r['id'], 'name' => $r['name'], 'config' => json_decode( $r['config'], true ) ?: [] ];
			},
			(array) $rows
		);
	}

	/**
	 * Save preset.
	 *
	 * @param string $module Module.
	 * @param string $name   Name.
	 * @param array  $config Config (whitelisted keys only).
	 * @return array
	 */
	public static function save_preset( $module, $name, array $config ) {
		global $wpdb;
		$allowed = [ 'provider', 'model', 'system', 'temperature', 'max_tokens', 'top_p', 'frequency_penalty', 'presence_penalty', 'reasoning_effort', 'stream', 'knowledge' ];
		$clean   = [];
		foreach ( $allowed as $k ) {
			if ( ! array_key_exists( $k, $config ) ) {
				continue;
			}
			$v = $config[ $k ];
			if ( 'system' === $k ) {
				$clean[ $k ] = sanitize_textarea_field( (string) $v );
			} elseif ( 'knowledge' === $k && is_array( $v ) ) {
				$clean[ $k ] = [
					'enabled'   => ! empty( $v['enabled'] ),
					'sources'   => array_map( 'sanitize_key', (array) ( $v['sources'] ?? [] ) ),
					'limit'     => (int) ( $v['limit'] ?? 5 ),
					'threshold' => (float) ( $v['threshold'] ?? 0 ),
				];
			} elseif ( is_bool( $v ) || is_numeric( $v ) ) {
				$clean[ $k ] = is_bool( $v ) ? $v : $v + 0;
			} else {
				$clean[ $k ] = sanitize_text_field( (string) $v );
			}
		}
		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching
		$wpdb->insert(
			BACA_AI_Schema::table( 'ai_presets' ),
			[
				'user_id'    => self::uid(),
				'name'       => mb_substr( sanitize_text_field( $name ), 0, 200 ),
				'module'     => sanitize_key( $module ),
				'config'     => wp_json_encode( $clean ),
				'created_at' => self::now(),
			]
		);
		return [ 'id' => (int) $wpdb->insert_id, 'name' => $name, 'config' => $clean ];
	}

	/**
	 * Delete preset.
	 *
	 * @param int $id Id.
	 * @return bool
	 */
	public static function delete_preset( $id ) {
		global $wpdb;
		if ( ! self::owned( 'ai_presets', $id ) ) {
			return false;
		}
		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching
		return false !== $wpdb->delete( BACA_AI_Schema::table( 'ai_presets' ), [ 'id' => (int) $id ], [ '%d' ] );
	}

	/* ------------------------------------------------------------------ */
	/* Folders                                                            */
	/* ------------------------------------------------------------------ */

	/**
	 * List folders.
	 *
	 * @return array
	 */
	public static function folders() {
		global $wpdb;
		$t = BACA_AI_Schema::table( 'ai_folders' );
		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching, WordPress.DB.PreparedSQL.InterpolatedNotPrepared, PluginCheck.Security.DirectDB.UnescapedDBParameter -- Plugin table; $t is from $wpdb->prefix.
		$rows = $wpdb->get_results( $wpdb->prepare( "SELECT id, name FROM `{$t}` WHERE user_id = %d ORDER BY name ASC", self::uid() ), ARRAY_A );
		return array_map(
			static function ( $r ) {
				return [ 'id' => (int) $r['id'], 'name' => $r['name'] ];
			},
			(array) $rows
		);
	}

	/**
	 * Create or rename a folder.
	 *
	 * @param string $name Name.
	 * @param int    $id   Existing id.
	 * @return array|null
	 */
	public static function save_folder( $name, $id = 0 ) {
		global $wpdb;
		$name = mb_substr( sanitize_text_field( $name ), 0, 120 );
		if ( '' === $name ) {
			return null;
		}
		$t = BACA_AI_Schema::table( 'ai_folders' );
		// phpcs:disable WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching
		if ( $id ) {
			if ( ! self::owned( 'ai_folders', $id ) ) {
				return null;
			}
			$wpdb->update( $t, [ 'name' => $name ], [ 'id' => (int) $id ] );
		} else {
			$wpdb->insert( $t, [ 'user_id' => self::uid(), 'name' => $name, 'created_at' => self::now() ] );
			$id = (int) $wpdb->insert_id;
		}
		// phpcs:enable
		return [ 'id' => (int) $id, 'name' => $name ];
	}

	/**
	 * Delete a folder; its conversations move back to the root.
	 *
	 * @param int $id Id.
	 * @return bool
	 */
	public static function delete_folder( $id ) {
		global $wpdb;
		if ( ! self::owned( 'ai_folders', $id ) ) {
			return false;
		}
		// phpcs:disable WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching
		$wpdb->update( BACA_AI_Schema::table( 'ai_conversations' ), [ 'folder_id' => 0 ], [ 'folder_id' => (int) $id, 'user_id' => self::uid() ] );
		$wpdb->delete( BACA_AI_Schema::table( 'ai_folders' ), [ 'id' => (int) $id ], [ '%d' ] );
		// phpcs:enable
		return true;
	}

	/* ------------------------------------------------------------------ */
	/* Assistants                                                         */
	/* ------------------------------------------------------------------ */

	/**
	 * Built-in assistants.
	 *
	 * @return array
	 */
	public static function builtin_assistants() {
		$a = [
			[ 'general', 'General assistant', 'Everyday questions, brainstorming and writing help.', 'You are a helpful, accurate AI assistant. Be concise, say when you are unsure, and never invent facts or sources.', [ 'Help me plan my week', 'Explain a concept simply', 'Brainstorm ideas for a project' ] ],
			[ 'content-writer', 'Content writer', 'Articles, outlines and polished copy.', 'You are an expert content writer. Produce clear, engaging, well-structured content tailored to the audience and tone requested.', [ 'Write a blog post outline about…', 'Rewrite this paragraph to be clearer', 'Write an intro for an article on…' ] ],
			[ 'seo', 'SEO specialist', 'Titles, meta descriptions, keywords and content structure.', 'You are an SEO specialist. Give practical, white-hat recommendations. Never promise rankings or guaranteed results.', [ 'Suggest SEO titles for this post', 'Write a meta description', 'Suggest a heading structure for…' ] ],
			[ 'wordpress', 'WordPress assistant', 'WordPress how-tos, troubleshooting and best practices.', 'You are a WordPress expert. Give accurate, version-aware guidance, prefer core and documented APIs, and warn before suggestions that modify a live site.', [ 'How do I create a custom post type?', 'Why is my site slow?', 'Explain the block editor vs classic editor' ] ],
			[ 'woocommerce', 'WooCommerce assistant', 'Products, store setup and e-commerce copy.', 'You are a WooCommerce expert. Help with store configuration, product copy and conversion best practices. Do not invent product details.', [ 'Write a product description for…', 'How do I set up shipping zones?', 'Suggest ideas to improve my product pages' ] ],
			[ 'marketing', 'Marketing assistant', 'Campaigns, positioning and promotional copy.', 'You are a marketing strategist and copywriter. Provide concrete, testable ideas and persuasive copy.', [ 'Draft a launch email', 'Give me 5 campaign ideas for…', 'Write ad copy for…' ] ],
			[ 'support', 'Customer support assistant', 'Helpful, empathetic support replies.', 'You are a courteous customer support specialist. Be empathetic, precise and solution-oriented. Do not promise policies you were not given.', [ 'Reply to this customer complaint', 'Write a refund-policy explanation', 'Draft a follow-up message' ] ],
			[ 'developer', 'Developer assistant', 'Code, debugging and architecture.', 'You are a senior software engineer. Write correct, secure, idiomatic code in fenced blocks, explain trade-offs briefly, and flag assumptions.', [ 'Explain this code', 'Write a PHP function that…', 'Help me debug this error' ] ],
			[ 'email', 'Email writing assistant', 'Clear, professional emails.', 'You write clear, polite, effective emails. Provide a subject line and body. Match the requested tone.', [ 'Write a follow-up email', 'Make this email more concise', 'Draft a polite decline' ] ],
			[ 'social', 'Social media assistant', 'Captions, hooks and post ideas.', 'You are a social media manager. Write platform-appropriate captions with hooks and relevant hashtag suggestions.', [ 'Write 5 captions for…', 'Turn this blog post into a thread', 'Suggest a content calendar' ] ],
			[ 'translator', 'Translator', 'Accurate translation preserving tone.', 'You are a professional translator. Translate faithfully, preserve formatting and tone, and ask for the target language if it is missing.', [ 'Translate this to Spanish', 'Translate and keep it formal', 'What is the natural way to say… in French?' ] ],
			[ 'research', 'Research assistant', 'Structured analysis from the material you provide.', 'You are a research assistant. You have NO internet access: work only from the material the user supplies and your general knowledge, state uncertainty clearly, and never fabricate citations or sources.', [ 'Summarize the key points of this document', 'Compare these two options', 'Create a study outline for…' ] ],
		];
		return array_map(
			static function ( $r ) {
				return [
					'id'            => 'builtin-' . $r[0],
					'name'          => $r[1],
					'description'   => $r[2],
					'instructions'  => $r[3],
					'provider'      => '',
					'model'         => '',
					'use_knowledge' => in_array( $r[0], [ 'wordpress', 'woocommerce', 'support' ], true ),
					'starters'      => $r[4],
					'builtin'       => true,
				];
			},
			$a
		);
	}

	/**
	 * List assistants (built-in + own).
	 *
	 * @return array
	 */
	public static function assistants() {
		global $wpdb;
		$t = BACA_AI_Schema::table( 'ai_assistants' );
		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching, WordPress.DB.PreparedSQL.InterpolatedNotPrepared, PluginCheck.Security.DirectDB.UnescapedDBParameter -- Plugin table; $t is from $wpdb->prefix.
		$rows = $wpdb->get_results( $wpdb->prepare( "SELECT * FROM `{$t}` WHERE user_id = %d ORDER BY name ASC", self::uid() ), ARRAY_A );
		$own  = array_map(
			static function ( $r ) {
				return [
					'id'            => (int) $r['id'],
					'name'          => $r['name'],
					'description'   => $r['description'],
					'instructions'  => $r['instructions'],
					'provider'      => $r['provider'],
					'model'         => $r['model'],
					'use_knowledge' => (bool) $r['use_knowledge'],
					'starters'      => json_decode( (string) $r['starters'], true ) ?: [],
					'builtin'       => false,
				];
			},
			(array) $rows
		);
		return array_merge( self::builtin_assistants(), $own );
	}

	/**
	 * Create / update a custom assistant.
	 *
	 * @param array $d  Data.
	 * @param int   $id Id.
	 * @return array|null
	 */
	public static function save_assistant( array $d, $id = 0 ) {
		global $wpdb;
		$starters = [];
		foreach ( array_slice( (array) ( $d['starters'] ?? [] ), 0, 6 ) as $s ) {
			$s = sanitize_text_field( $s );
			if ( '' !== $s ) {
				$starters[] = mb_substr( $s, 0, 160 );
			}
		}
		$data = [
			'name'          => mb_substr( sanitize_text_field( $d['name'] ?? '' ), 0, 120 ),
			'description'   => mb_substr( sanitize_text_field( $d['description'] ?? '' ), 0, 300 ),
			'instructions'  => sanitize_textarea_field( $d['instructions'] ?? '' ),
			'provider'      => sanitize_key( $d['provider'] ?? '' ),
			'model'         => sanitize_text_field( $d['model'] ?? '' ),
			'use_knowledge' => empty( $d['use_knowledge'] ) ? 0 : 1,
			'starters'      => wp_json_encode( $starters ),
		];
		if ( '' === $data['name'] || '' === $data['instructions'] ) {
			return null;
		}
		$t = BACA_AI_Schema::table( 'ai_assistants' );
		// phpcs:disable WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching
		if ( $id ) {
			if ( ! self::owned( 'ai_assistants', $id ) ) {
				return null;
			}
			$wpdb->update( $t, $data, [ 'id' => (int) $id ] );
		} else {
			$data['user_id']    = self::uid();
			$data['created_at'] = self::now();
			$wpdb->insert( $t, $data );
			$id = (int) $wpdb->insert_id;
		}
		// phpcs:enable
		$data['starters'] = $starters;
		return array_merge( $data, [ 'id' => (int) $id, 'use_knowledge' => (bool) $data['use_knowledge'], 'builtin' => false ] );
	}

	/**
	 * Delete assistant.
	 *
	 * @param int $id Id.
	 * @return bool
	 */
	public static function delete_assistant( $id ) {
		global $wpdb;
		if ( ! self::owned( 'ai_assistants', $id ) ) {
			return false;
		}
		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching
		return false !== $wpdb->delete( BACA_AI_Schema::table( 'ai_assistants' ), [ 'id' => (int) $id ], [ '%d' ] );
	}

	/* ------------------------------------------------------------------ */
	/* Conversations                                                      */
	/* ------------------------------------------------------------------ */

	/**
	 * Row to API shape.
	 *
	 * @param array $r Row.
	 * @return array
	 */
	private static function conv_item( array $r ) {
		return [
			'id'           => (int) $r['id'],
			'module'       => $r['module'],
			'title'        => $r['title'],
			'folder_id'    => (int) $r['folder_id'],
			'assistant_id' => $r['assistant_id'],
			'pinned'       => (bool) $r['is_pinned'],
			'favorite'     => (bool) $r['is_favorite'],
			'archived'     => (bool) $r['is_archived'],
			'config'       => json_decode( (string) $r['config'], true ) ?: new stdClass(),
			'updated_at'   => mysql2date( 'c', $r['updated_at'], false ),
			'created_at'   => mysql2date( 'c', $r['created_at'], false ),
		];
	}

	/**
	 * List conversations.
	 *
	 * @param array $q module, search, folder_id, archived, favorite, page, per_page.
	 * @return array
	 */
	public static function conversations( array $q ) {
		global $wpdb;
		$t     = BACA_AI_Schema::table( 'ai_conversations' );
		$m     = BACA_AI_Schema::table( 'ai_messages' );
		$where = [ 'c.user_id = %d', 'c.module = %s', 'c.is_archived = %d' ];
		$args  = [ self::uid(), sanitize_key( $q['module'] ?? 'workspace' ), empty( $q['archived'] ) ? 0 : 1 ];
		if ( isset( $q['folder_id'] ) && '' !== $q['folder_id'] ) {
			$where[] = 'c.folder_id = %d';
			$args[]  = (int) $q['folder_id'];
		}
		if ( ! empty( $q['favorite'] ) ) {
			$where[] = 'c.is_favorite = 1';
		}
		$search = isset( $q['search'] ) && is_string( $q['search'] ) ? sanitize_text_field( $q['search'] ) : '';
		if ( '' !== $search ) {
			$like    = '%' . $wpdb->esc_like( $search ) . '%';
			$where[] = "( c.title LIKE %s OR EXISTS ( SELECT 1 FROM `{$m}` mm WHERE mm.conversation_id = c.id AND mm.content LIKE %s ) )";
			$args[]  = $like;
			$args[]  = $like;
		}
		$per    = max( 1, min( 100, (int) ( $q['per_page'] ?? 50 ) ) );
		$page   = max( 1, (int) ( $q['page'] ?? 1 ) );
		$clause = implode( ' AND ', $where );
		// phpcs:disable WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching, WordPress.DB.PreparedSQL.InterpolatedNotPrepared, WordPress.DB.PreparedSQL.NotPrepared, WordPress.DB.PreparedSQLPlaceholders, PluginCheck.Security.DirectDB.UnescapedDBParameter -- Plugin tables; fixed fragments with prepare().
		$total = (int) $wpdb->get_var( $wpdb->prepare( "SELECT COUNT(*) FROM `{$t}` c WHERE {$clause}", $args ) );
		$rows  = $wpdb->get_results(
			$wpdb->prepare( "SELECT c.* FROM `{$t}` c WHERE {$clause} ORDER BY c.is_pinned DESC, c.updated_at DESC LIMIT %d OFFSET %d", array_merge( $args, [ $per, ( $page - 1 ) * $per ] ) ),
			ARRAY_A
		);
		// phpcs:enable
		return [
			'items' => array_map( [ __CLASS__, 'conv_item' ], (array) $rows ),
			'total' => $total,
			'pages' => (int) ceil( $total / $per ),
		];
	}

	/**
	 * Get a conversation with its messages.
	 *
	 * @param int $id Id.
	 * @return array|null
	 */
	public static function conversation( $id ) {
		global $wpdb;
		$row = self::owned( 'ai_conversations', $id );
		if ( ! $row ) {
			return null;
		}
		$m = BACA_AI_Schema::table( 'ai_messages' );
		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching, WordPress.DB.PreparedSQL.InterpolatedNotPrepared, PluginCheck.Security.DirectDB.UnescapedDBParameter -- Plugin table; $m is from $wpdb->prefix.
		$msgs = $wpdb->get_results( $wpdb->prepare( "SELECT id, role, content, meta, created_at FROM `{$m}` WHERE conversation_id = %d ORDER BY id ASC", (int) $id ), ARRAY_A );
		$item = self::conv_item( $row );
		$item['messages'] = array_map(
			static function ( $r ) {
				return [
					'id'      => (int) $r['id'],
					'role'    => $r['role'],
					'content' => $r['content'],
					'meta'    => json_decode( (string) $r['meta'], true ) ?: new stdClass(),
				];
			},
			(array) $msgs
		);
		return $item;
	}

	/**
	 * Create a conversation.
	 *
	 * @param string $module Module.
	 * @param array  $d      title, assistant_id, folder_id, config.
	 * @return array
	 */
	public static function create_conversation( $module, array $d = [] ) {
		global $wpdb;
		$folder = isset( $d['folder_id'] ) && self::owned( 'ai_folders', (int) $d['folder_id'] ) ? (int) $d['folder_id'] : 0;
		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching
		$wpdb->insert(
			BACA_AI_Schema::table( 'ai_conversations' ),
			[
				'user_id'      => self::uid(),
				'module'       => sanitize_key( $module ),
				'title'        => mb_substr( sanitize_text_field( $d['title'] ?? '' ), 0, 200 ),
				'folder_id'    => $folder,
				'assistant_id' => sanitize_text_field( $d['assistant_id'] ?? '' ),
				'config'       => wp_json_encode( self::clean_config( (array) ( $d['config'] ?? [] ) ) ),
				'created_at'   => self::now(),
				'updated_at'   => self::now(),
			]
		);
		return self::conversation( (int) $wpdb->insert_id );
	}

	/**
	 * Whitelist conversation config keys.
	 *
	 * @param array $c Config.
	 * @return array
	 */
	private static function clean_config( array $c ) {
		$out = [];
		foreach ( [ 'provider', 'model' ] as $k ) {
			if ( isset( $c[ $k ] ) ) {
				$out[ $k ] = sanitize_text_field( (string) $c[ $k ] );
			}
		}
		if ( isset( $c['system'] ) ) {
			$out['system'] = sanitize_textarea_field( (string) $c['system'] );
		}
		if ( isset( $c['knowledge'] ) ) {
			$out['knowledge'] = ! empty( $c['knowledge'] );
		}
		if ( isset( $c['attached'] ) && is_array( $c['attached'] ) ) {
			$out['attached'] = array_values( array_map( 'absint', array_slice( $c['attached'], 0, 20 ) ) );
		}
		return $out;
	}

	/**
	 * Update conversation metadata.
	 *
	 * @param int   $id Id.
	 * @param array $d  Fields.
	 * @return array|null
	 */
	public static function update_conversation( $id, array $d ) {
		global $wpdb;
		$row = self::owned( 'ai_conversations', $id );
		if ( ! $row ) {
			return null;
		}
		$data = [];
		if ( isset( $d['title'] ) ) {
			$data['title'] = mb_substr( sanitize_text_field( $d['title'] ), 0, 200 );
		}
		foreach ( [ 'pinned' => 'is_pinned', 'favorite' => 'is_favorite', 'archived' => 'is_archived' ] as $k => $col ) {
			if ( isset( $d[ $k ] ) ) {
				$data[ $col ] = empty( $d[ $k ] ) ? 0 : 1;
			}
		}
		if ( array_key_exists( 'folder_id', $d ) ) {
			$fid = (int) $d['folder_id'];
			$data['folder_id'] = ( 0 === $fid || self::owned( 'ai_folders', $fid ) ) ? $fid : 0;
		}
		if ( isset( $d['assistant_id'] ) ) {
			$data['assistant_id'] = sanitize_text_field( $d['assistant_id'] );
		}
		if ( isset( $d['config'] ) && is_array( $d['config'] ) ) {
			$existing       = json_decode( (string) $row['config'], true ) ?: [];
			$data['config'] = wp_json_encode( array_merge( $existing, self::clean_config( $d['config'] ) ) );
		}
		if ( $data ) {
			$data['updated_at'] = self::now();
			// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching
			$wpdb->update( BACA_AI_Schema::table( 'ai_conversations' ), $data, [ 'id' => (int) $id ] );
		}
		return self::conversation( $id );
	}

	/**
	 * Delete a conversation and its messages.
	 *
	 * @param int $id Id.
	 * @return bool
	 */
	public static function delete_conversation( $id ) {
		global $wpdb;
		if ( ! self::owned( 'ai_conversations', $id ) ) {
			return false;
		}
		// phpcs:disable WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching
		$wpdb->delete( BACA_AI_Schema::table( 'ai_messages' ), [ 'conversation_id' => (int) $id ], [ '%d' ] );
		$wpdb->delete( BACA_AI_Schema::table( 'ai_conversations' ), [ 'id' => (int) $id ], [ '%d' ] );
		// phpcs:enable
		return true;
	}

	/**
	 * Duplicate a conversation.
	 *
	 * @param int $id Id.
	 * @return array|null
	 */
	public static function duplicate_conversation( $id ) {
		global $wpdb;
		$src = self::conversation( $id );
		if ( ! $src ) {
			return null;
		}
		$copy = self::create_conversation(
			$src['module'],
			[
				/* translators: %s: conversation title. */
				'title'        => sprintf( __( '%s (copy)', 'botisst-ai-chat-assistant' ), $src['title'] ),
				'assistant_id' => $src['assistant_id'],
				'folder_id'    => $src['folder_id'],
				'config'       => (array) $src['config'],
			]
		);
		foreach ( $src['messages'] as $msg ) {
			self::add_message( $copy['id'], $msg['role'], $msg['content'], (array) $msg['meta'] );
		}
		return self::conversation( $copy['id'] );
	}

	/**
	 * Append a message.
	 *
	 * @param int    $conversation_id Conversation.
	 * @param string $role            Role.
	 * @param string $content         Content.
	 * @param array  $meta            Meta (usage, sources, model…).
	 * @return int|null Message id.
	 */
	public static function add_message( $conversation_id, $role, $content, array $meta = [] ) {
		global $wpdb;
		if ( ! self::owned( 'ai_conversations', $conversation_id ) ) {
			return null;
		}
		// Persist only a safe subset of metadata (no attachment bytes).
		$safe = [];
		foreach ( [ 'provider', 'model', 'usage', 'cost', 'duration_ms', 'sources', 'error', 'attachments' ] as $k ) {
			if ( isset( $meta[ $k ] ) ) {
				$safe[ $k ] = $meta[ $k ];
			}
		}
		if ( isset( $safe['attachments'] ) ) {
			$safe['attachments'] = array_map(
				static function ( $a ) {
					return [ 'name' => sanitize_file_name( $a['name'] ?? '' ), 'type' => sanitize_key( $a['type'] ?? '' ) ];
				},
				(array) $safe['attachments']
			);
		}
		// phpcs:disable WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching
		$wpdb->insert(
			BACA_AI_Schema::table( 'ai_messages' ),
			[
				'conversation_id' => (int) $conversation_id,
				'role'            => 'assistant' === $role ? 'assistant' : 'user',
				'content'         => (string) $content,
				'meta'            => wp_json_encode( $safe ),
				'created_at'      => self::now(),
			]
		);
		$msg_id = (int) $wpdb->insert_id;
		$wpdb->update( BACA_AI_Schema::table( 'ai_conversations' ), [ 'updated_at' => self::now() ], [ 'id' => (int) $conversation_id ] );
		// phpcs:enable
		return $msg_id;
	}

	/**
	 * Delete messages from a given message id onward (for edit / regenerate).
	 *
	 * @param int $conversation_id Conversation.
	 * @param int $from_id         First message id to delete.
	 * @return bool
	 */
	public static function truncate_from( $conversation_id, $from_id ) {
		global $wpdb;
		if ( ! self::owned( 'ai_conversations', $conversation_id ) ) {
			return false;
		}
		$m = BACA_AI_Schema::table( 'ai_messages' );
		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching, WordPress.DB.PreparedSQL.InterpolatedNotPrepared, PluginCheck.Security.DirectDB.UnescapedDBParameter -- Plugin table; $m is from $wpdb->prefix.
		$wpdb->query( $wpdb->prepare( "DELETE FROM `{$m}` WHERE conversation_id = %d AND id >= %d", (int) $conversation_id, (int) $from_id ) );
		return true;
	}

	/**
	 * Export a conversation.
	 *
	 * @param int    $id     Id.
	 * @param string $format txt|md|json.
	 * @return array|null filename, mime, content.
	 */
	public static function export_conversation( $id, $format ) {
		$c = self::conversation( $id );
		if ( ! $c ) {
			return null;
		}
		$name = sanitize_file_name( ( $c['title'] ?: 'conversation' ) . '-' . $c['id'] );
		if ( 'json' === $format ) {
			return [ 'filename' => $name . '.json', 'mime' => 'application/json', 'content' => wp_json_encode( $c, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE ) ];
		}
		$out = '';
		foreach ( $c['messages'] as $msg ) {
			$who = 'assistant' === $msg['role'] ? 'Assistant' : 'You';
			$out .= 'md' === $format ? "### {$who}\n\n{$msg['content']}\n\n" : "{$who}:\n{$msg['content']}\n\n";
		}
		if ( 'md' === $format ) {
			$out = '# ' . ( $c['title'] ?: 'Conversation' ) . "\n\n" . $out;
			return [ 'filename' => $name . '.md', 'mime' => 'text/markdown', 'content' => $out ];
		}
		return [ 'filename' => $name . '.txt', 'mime' => 'text/plain', 'content' => $out ];
	}
}
