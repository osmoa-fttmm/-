Page({

  data: {
      url: ''// 跳转路径
  },

  onLoad(options) {
      this.setUrl(options)
  },

  /**
   * 接收跳转路径
   * @description 接受业务跳转路径
   * @param {Object} e - 参数
   * @return void
   */
  setUrl(e) {
      // 设置路径
      this.setData({ url: e.url })
      // 其他操作
      // ...
  },

  /**
   * 网页加载成功
   * @description 网页成功被打开后执行
   * @return void
   */
  bindload() {

  },

  /**
   * 网页加载失败
   * @description 非路径问题导致加载失败后执行
   * @return void
   */
  binderror() {

  },

  // 监听分享
  onShareAppMessage(options) {
      // console.log(options.webViewUrl)
  }
})
