// Learn more on how to config.
// - https://github.com/ant-tool/atool-build#配置扩展

module.exports = function (webpackConfig) {
    webpackConfig.output.chunkFilename = '[name].js';
    webpackConfig.babel.plugins.push('transform-runtime');
    webpackConfig.babel.plugins.push([
        'import',
        {
            libraryName: 'antd',
            style: 'css',
        },
    ]);

    webpackConfig.module.loaders.push({
        test: /\.webp$/,
        loader: 'file-loader?name=media/[name].[hash:8].[ext]',
    });

    webpackConfig.plugins = webpackConfig.plugins.filter(
        plugin => plugin.constructor.name !== 'UglifyJsPlugin'
    );
    return webpackConfig;
};
