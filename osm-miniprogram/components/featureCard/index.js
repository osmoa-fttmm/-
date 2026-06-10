Component({
  /**
   * 组件的属性列表
   */
  properties: {
    // 渠道类型: online-线上渠道, offline-线下门店
    channelType: {
      type: String,
      value: 'offline'
    },
    // 签到跳转链接
    signinUrl: {
      type: String,
      value: '/pages/integral/signin?pageSource=HD'
    }
  },

  /**
   * 组件的初始数据
   */
  data: {},

  /**
   * 组件的方法列表
   */
  methods: {
    // 跳转积分专区
    goIntegral() {
      this.triggerEvent('goIntegral')
    },
    // 跳转签到
    goSignIn() {
      this.triggerEvent('goSignIn')
    },
    // 打开三方
    openThird() {
      this.triggerEvent('openThird')
    }
  }
})
