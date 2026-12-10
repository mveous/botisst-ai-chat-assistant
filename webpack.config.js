const path = require( 'path' );
const defaultConfig = require( '@wordpress/scripts/config/webpack.config' );
const DependencyExtractionWebpackPlugin = require( '@wordpress/dependency-extraction-webpack-plugin' );

// Load react/jsx-runtime (used by react-markdown) from WordPress (handle
// "react-jsx-runtime", WP 6.6+) instead of bundling an old copy.
const JSX_RUNTIME = [ 'react/jsx-runtime', 'react/jsx-dev-runtime' ];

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
	plugins: [
		...defaultConfig.plugins.filter(
			( plugin ) => plugin.constructor.name !== 'DependencyExtractionWebpackPlugin'
		),
		new DependencyExtractionWebpackPlugin( {
			requestToExternal: ( request ) =>
				JSX_RUNTIME.includes( request ) ? 'ReactJSXRuntime' : undefined,
			requestToHandle: ( request ) =>
				JSX_RUNTIME.includes( request ) ? 'react-jsx-runtime' : undefined,
		} ),
	],
};
