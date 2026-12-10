<?php
/**
 * Uninstall: remove AI Toolkit data only when the administrator opted in
 * ("Delete all AI Toolkit data when the plugin is uninstalled"). Existing
 * chatbot data is never touched, and Media Library images are always kept.
 *
 * @package Botisst
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! defined( 'WP_UNINSTALL_PLUGIN' ) ) {
	exit;
}

$baca_settings = get_option( 'baca_chat_assistant_settings', [] );

if ( ! empty( $baca_settings['ai']['delete_on_uninstall'] ) ) {
	// One table list, owned by the schema class; it also drops legacy tables and the version option.
	if ( ! class_exists( 'BACA_AI_Schema' ) ) {
		require_once __DIR__ . '/includes/ai/class-baca-ai-schema.php';
	}
	BACA_AI_Schema::uninstall();
	delete_metadata( 'user', 0, 'baca_ai_image_styles', '', true );
	wp_clear_scheduled_hook( 'baca_ai_daily_cleanup' );

	// Remove AI image history files (not Media Library attachments).
	$baca_upload = wp_upload_dir();
	$baca_dir    = trailingslashit( $baca_upload['basedir'] ) . 'botisst-ai';
	if ( is_dir( $baca_dir ) ) {
		$baca_iter = new RecursiveIteratorIterator( new RecursiveDirectoryIterator( $baca_dir, FilesystemIterator::SKIP_DOTS ), RecursiveIteratorIterator::CHILD_FIRST );
		foreach ( $baca_iter as $baca_item ) {
			$baca_item->isDir() ? rmdir( $baca_item->getPathname() ) : wp_delete_file( $baca_item->getPathname() ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_rmdir
		}
		rmdir( $baca_dir ); // phpcs:ignore WordPress.WP.AlternativeFunctions.file_system_operations_rmdir
	}
	unset( $baca_settings['ai'] );
	update_option( 'baca_chat_assistant_settings', $baca_settings, false );
}
