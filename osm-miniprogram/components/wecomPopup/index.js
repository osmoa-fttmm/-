Component({
  /**
   * 组件的属性列表
   */
  properties: {
    show: {
      type: Boolean,
      value: false
    },
    title: {
      type: String,
      value: '企业微信'
    },
    remark: {
      type: String,
      value: '点此添加客服进群'
    },
    plugId: {
      type: String,
      value: '701087884b9097c0852633bc198f9ccc'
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
    // 关闭弹窗
    onClose() {
      this.triggerEvent('close')
    },
    // 开始消息
    startmessage(e) {
      this.triggerEvent('startmessage', e.detail)
    },
    // 完成消息
    completemessage(e) {
      this.triggerEvent('completemessage', e.detail)
    }
  }
})
