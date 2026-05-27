import { defineConfig, type UserConfigExport } from '@tarojs/cli';

export default defineConfig(async (merge) => {
  const baseConfig: UserConfigExport = {
    projectName: 'coffee-now',
    date: '2026-5-22',
    designWidth: 750,
    deviceRatio: {
      640: 2.34 / 2,
      750: 1,
      375: 2,
      828: 1.81 / 2,
    },
    sourceRoot: 'src',
    outputRoot: 'dist',
    plugins: ['@tarojs/plugin-framework-react'],
    defineConstants: {},
    copy: { patterns: [], options: {} },
    framework: 'react',
    compiler: 'webpack5',
    cache: { enable: false },
    mini: {
      postcss: {
        pxtransform: { enable: true, config: {} },
        cssModules: { enable: false, config: { namingPattern: 'module', generateScopedName: '[name]__[local]___[hash:base64:5]' } },
      },
    },
    h5: {
      publicPath: '/',
      staticDirectory: 'static',
      webpackChain(chain) {
        // 告诉 webpack 目标环境支持 ES2015+（消除 async/await 的 external 警告）
        chain.merge({
          output: {
            environment: {
              arrowFunction: true,
              asyncFunction: true,
              bigIntLiteral: true,
              const: true,
              destructuring: true,
              dynamicImport: true,
              forOf: true,
              module: false,
            },
          },
        });
      },
      postcss: {
        pxtransform: { enable: true, config: {} },
        autoprefixer: { enable: true, config: {} },
        cssModules: { enable: false, config: { namingPattern: 'module', generateScopedName: '[name]__[local]___[hash:base64:5]' } },
      },
    },
  };

  const prodConfig: UserConfigExport = {
    mini: {},
    h5: {},
  };

  if (process.env.NODE_ENV === 'development') {
    return merge({}, baseConfig, {
      mini: {},
      h5: {
        devServer: {
          port: 10086,
          proxy: {
            '/api': {
              target: 'http://localhost:3000',
              changeOrigin: true,
            },
          },
        },
      },
    });
  }
  return merge({}, baseConfig, prodConfig);
});
