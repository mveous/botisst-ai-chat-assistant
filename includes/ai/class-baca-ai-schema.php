<?php
/**
 * BACA AI Schema
 *
 * Versioned, idempotent database migrations for the AI Toolkit. Uses
 * dbDelta and only runs when the stored schema version is behind. Tables of
 * removed features are dropped (see drop_legacy_tables()).
 *
 * @package Botisst
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Class BACA_AI_Schema
 */
class BACA_AI_Schema {

	const VERSION        = 2;
	const VERSION_OPTION = 'baca_ai_schema_version';

	/**
	 * Table names (without prefix).
	 *
	 * @return string[]
	 */
	public static function tables() {
		return [ 'ai_presets', 'ai_images', 'ai_conversations', 'ai_messages', 'ai_folders', 'ai_assistants', 'ai_usage' ];
	}

	/**
	 * Full table name.
	 *
	 * @param string $name Table name without prefix (e.g. ai_images).
	 * @return string
	 */
	public static function table( $name ) {
		global $wpdb;
		return $wpdb->prefix . 'baca_' . $name;
	}

	/**
	 * Run migrations when needed.
	 *
	 * @return void
	 */
	public static function maybe_migrate() {
		if ( (int) get_option( self::VERSION_OPTION, 0 ) >= self::VERSION ) {
			return;
		}
		self::migrate();
	}

	/**
	 * Create / update tables.
	 *
	 * @return void
	 */
	public static function migrate() {
		global $wpdb;
		require_once ABSPATH . 'wp-admin/includes/upgrade.php';
		$c = $wpdb->get_charset_collate();

		$t = [];
		foreach ( self::tables() as $name ) {
			$t[ $name ] = self::table( $name );
		}

		// v2: the Prompt library was removed; drop its table.
		self::drop_legacy_tables();

		dbDelta( "CREATE TABLE `{$t['ai_presets']}` (
			id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
			user_id bigint(20) unsigned NOT NULL DEFAULT 0,
			name varchar(200) NOT NULL,
			module varchar(30) NOT NULL DEFAULT 'playground',
			config longtext NOT NULL,
			created_at datetime NOT NULL,
			PRIMARY KEY  (id),
			KEY user_module (user_id,module)
		) $c;" );

		dbDelta( "CREATE TABLE `{$t['ai_images']}` (
			id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
			user_id bigint(20) unsigned NOT NULL DEFAULT 0,
			batch_id varchar(40) NOT NULL DEFAULT '',
			provider varchar(40) NOT NULL,
			model varchar(120) NOT NULL,
			prompt text NOT NULL,
			negative_prompt text,
			style varchar(60) NOT NULL DEFAULT '',
			params longtext,
			file_path varchar(500) NOT NULL DEFAULT '',
			mime_type varchar(60) NOT NULL DEFAULT '',
			width int(11) NOT NULL DEFAULT 0,
			height int(11) NOT NULL DEFAULT 0,
			attachment_id bigint(20) unsigned NOT NULL DEFAULT 0,
			is_favorite tinyint(1) NOT NULL DEFAULT 0,
			duration_ms int(11) NOT NULL DEFAULT 0,
			cost_estimate decimal(12,6) DEFAULT NULL,
			created_at datetime NOT NULL,
			PRIMARY KEY  (id),
			KEY user_created (user_id,created_at),
			KEY provider_model (provider,model),
			KEY batch_id (batch_id),
			KEY attachment_id (attachment_id)
		) $c;" );

		dbDelta( "CREATE TABLE `{$t['ai_folders']}` (
			id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
			user_id bigint(20) unsigned NOT NULL,
			name varchar(120) NOT NULL,
			created_at datetime NOT NULL,
			PRIMARY KEY  (id),
			KEY user_id (user_id)
		) $c;" );

		dbDelta( "CREATE TABLE `{$t['ai_assistants']}` (
			id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
			user_id bigint(20) unsigned NOT NULL,
			name varchar(120) NOT NULL,
			description varchar(300) NOT NULL DEFAULT '',
			instructions longtext NOT NULL,
			provider varchar(40) NOT NULL DEFAULT '',
			model varchar(120) NOT NULL DEFAULT '',
			use_knowledge tinyint(1) NOT NULL DEFAULT 0,
			starters longtext,
			created_at datetime NOT NULL,
			PRIMARY KEY  (id),
			KEY user_id (user_id)
		) $c;" );

		dbDelta( "CREATE TABLE `{$t['ai_conversations']}` (
			id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
			user_id bigint(20) unsigned NOT NULL,
			module varchar(30) NOT NULL DEFAULT 'workspace',
			title varchar(200) NOT NULL DEFAULT '',
			folder_id bigint(20) unsigned NOT NULL DEFAULT 0,
			assistant_id varchar(60) NOT NULL DEFAULT '',
			is_pinned tinyint(1) NOT NULL DEFAULT 0,
			is_favorite tinyint(1) NOT NULL DEFAULT 0,
			is_archived tinyint(1) NOT NULL DEFAULT 0,
			config longtext,
			created_at datetime NOT NULL,
			updated_at datetime NOT NULL,
			PRIMARY KEY  (id),
			KEY user_module (user_id,module,updated_at),
			KEY folder_id (folder_id)
		) $c;" );

		dbDelta( "CREATE TABLE `{$t['ai_messages']}` (
			id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
			conversation_id bigint(20) unsigned NOT NULL,
			role varchar(20) NOT NULL,
			content longtext NOT NULL,
			meta longtext,
			created_at datetime NOT NULL,
			PRIMARY KEY  (id),
			KEY conversation_id (conversation_id)
		) $c;" );

		dbDelta( "CREATE TABLE `{$t['ai_usage']}` (
			id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
			user_id bigint(20) unsigned NOT NULL DEFAULT 0,
			module varchar(30) NOT NULL DEFAULT '',
			provider varchar(40) NOT NULL DEFAULT '',
			model varchar(120) NOT NULL DEFAULT '',
			kind varchar(20) NOT NULL DEFAULT 'text',
			input_tokens int(11) DEFAULT NULL,
			output_tokens int(11) DEFAULT NULL,
			cost_estimate decimal(12,6) DEFAULT NULL,
			duration_ms int(11) NOT NULL DEFAULT 0,
			status varchar(20) NOT NULL DEFAULT 'ok',
			created_at datetime NOT NULL,
			PRIMARY KEY  (id),
			KEY created_at (created_at),
			KEY user_module (user_id,module)
		) $c;" );

		update_option( self::VERSION_OPTION, self::VERSION, false );
	}

	/**
	 * Delete rows older than the configured retention period (conversations,
	 * messages, image history rows, usage rows). Never deletes Media Library
	 * attachments. Runs from a daily cron event.
	 *
	 * @return void
	 */
	public static function purge_expired() {
		global $wpdb;
		$days = (int) BACA_AI_Settings::value( 'retention_days', 0 );
		if ( $days <= 0 ) {
			return;
		}
		$cutoff = gmdate( 'Y-m-d H:i:s', time() - $days * DAY_IN_SECONDS );
		$conv   = self::table( 'ai_conversations' );
		$msgs   = self::table( 'ai_messages' );
		$images = self::table( 'ai_images' );
		$usage  = self::table( 'ai_usage' );

		// phpcs:disable WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching, WordPress.DB.PreparedSQL.InterpolatedNotPrepared, PluginCheck.Security.DirectDB.UnescapedDBParameter -- Custom tables; names from $wpdb->prefix.
		$ids = $wpdb->get_col( $wpdb->prepare( "SELECT id FROM `{$conv}` WHERE updated_at < %s AND is_pinned = 0 AND is_favorite = 0 LIMIT 500", $cutoff ) );
		if ( $ids ) {
			$in = implode( ',', array_map( 'absint', $ids ) );
			$wpdb->query( "DELETE FROM `{$msgs}` WHERE conversation_id IN ({$in})" );
			$wpdb->query( "DELETE FROM `{$conv}` WHERE id IN ({$in})" );
		}
		$rows = $wpdb->get_results( $wpdb->prepare( "SELECT id, file_path FROM `{$images}` WHERE created_at < %s AND is_favorite = 0 AND attachment_id = 0 LIMIT 200", $cutoff ), ARRAY_A );
		foreach ( (array) $rows as $row ) {
			BACA_AI_Images::delete_history_file( $row['file_path'] );
			$wpdb->delete( $images, [ 'id' => (int) $row['id'] ], [ '%d' ] );
		}
		$wpdb->query( $wpdb->prepare( "DELETE FROM `{$usage}` WHERE created_at < %s", $cutoff ) );
		// phpcs:enable
	}

	/**
	 * Drop every AI Toolkit table and option. Only called on uninstall when
	 * the administrator enabled "delete data on uninstall".
	 *
	 * @return void
	 */
	public static function uninstall() {
		global $wpdb;
		foreach ( self::tables() as $name ) {
			$table = self::table( $name );
			// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching, WordPress.DB.DirectDatabaseQuery.SchemaChange, WordPress.DB.PreparedSQL.InterpolatedNotPrepared, PluginCheck.Security.DirectDB.UnescapedDBParameter -- Plugin-owned table on explicit uninstall.
			$wpdb->query( "DROP TABLE IF EXISTS `{$table}`" );
		}
		self::drop_legacy_tables();
		delete_option( self::VERSION_OPTION );
	}

	/**
	 * Drop tables of removed features.
	 *
	 * @return void
	 */
	private static function drop_legacy_tables() {
		global $wpdb;
		$table = self::table( 'ai_prompts' );
		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching, WordPress.DB.DirectDatabaseQuery.SchemaChange, WordPress.DB.PreparedSQL.InterpolatedNotPrepared, PluginCheck.Security.DirectDB.UnescapedDBParameter -- Plugin-owned table of a removed feature.
		$wpdb->query( "DROP TABLE IF EXISTS `{$table}`" );
	}
}
