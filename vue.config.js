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
    proxy: {
      '/api': {
        target: 'http://192.168.1.231:8000',
        ws: true,
        changeOrigin: true
      },
      '/token': {
        target: 'http://192.168.1.231:8000',
        ws: true,
        changeOrigin: true
      }
    }
  }
};