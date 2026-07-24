require('ts-node').register({
  transpileOnly: true,
  project: require('path').join(__dirname, 'tsconfig.build.json'),
});
require('./src/main');
