const path = require( 'path' );
const defaultConfig = require( '@wordpress/scripts/config/webpack.config' );

module.exports = {
	...defaultConfig,
	entry: {
		'admin/baca-dashboard': './src/admin/index.js',
		'frontend/baca-frontend': './src/frontend/index.js',
		'admin/baca-playground': './src/ai/playground/index.js',
		'admin/baca-images': './src/ai/images/index.js',
		'admin/baca-workspace': './src/ai/workspace/index.js',
		'editor/baca-copilot': './src/ai/copilot/index.js',
	},
	output: {
		...( defaultConfig.output || {} ),
		path: path.resolve( __dirname, 'build' ),
		filename: '[name].js',
		chunkFilename: '[name].js',
	},
};
