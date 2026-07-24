const path = require('path');

module.exports = function (options) {
  // Remove ForkTsCheckerWebpackPlugin to skip type checking
  options.plugins = (options.plugins || []).filter(
    (p) => p.constructor.name !== 'ForkTsCheckerWebpackPlugin',
  );

  // Force ts-loader resolution from the root node_modules
  options.resolveLoader = options.resolveLoader || {};
  options.resolveLoader.modules = options.resolveLoader.modules || [];
  options.resolveLoader.modules.unshift(
    path.resolve(__dirname, '..', 'node_modules'),
    path.resolve(__dirname, 'node_modules'),
    'node_modules',
  );

  // Ignore optional optional NestJS modules
  options.externals = options.externals || {};
  const originalExternals = options.externals;
  options.externals = [
    ...(Array.isArray(originalExternals) ? originalExternals : [originalExternals]),
    {
      '@nestjs/websockets/socket-module': 'commonjs @nestjs/websockets/socket-module',
      '@nestjs/microservices/microservices-module': 'commonjs @nestjs/microservices/microservices-module',
    },
  ];

  // Ignore class-transformer/storage resolution errors
  options.resolve = options.resolve || {};
  options.resolve.alias = options.resolve.alias || {};
  const ctStorage = require.resolve('class-transformer');
  options.resolve.alias['class-transformer/storage'] = ctStorage;

  return options;
};
