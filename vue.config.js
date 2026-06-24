module.exports = {
  transpileDependencies: [
    'vue-multiselect',
    'vue-easy-lightbox'
  ],
  configureWebpack: {
    resolve: {
      alias: {
        'vue$': 'vue/dist/vue.esm.js'
      }
    }
  },
  chainWebpack: config => {
    config.module
      .rule('js')
      .exclude
        .add(/node_modules\/vue-apexcharts\/dist\/vue-apexcharts\.js/)
        .end()
  },
  devServer: {
    disableHostCheck: true,
    allowedHosts: ['all'],
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8080',
        ws: true,
        changeOrigin: true
      },
      '/token': {
        target: 'http://127.0.0.1:8080',
        ws: true,
        changeOrigin: true
      }
    }
  }
};