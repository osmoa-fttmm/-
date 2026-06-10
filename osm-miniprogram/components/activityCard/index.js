Component({
  /**
   * 组件的属性列表
   */
  properties: {
    // 活动数据
    item: {
      type: Object,
      value: {}
    },
    // 活动类型: sign-签到活动, normal-普通活动
    type: {
      type: String,
      value: 'normal'
    }
  },

  options: {
    multipleSlots: true
  },

  /**
   * 组件的初始数据
   */
  data: {
    imgLoaded: false
  },

  /**
   * 组件的方法列表
   */
  methods: {
    onImgLoad() {
      this.setData({ imgLoaded: true });
    },
    // 点击卡片
    onTap() {
      this.triggerEvent('tap', { item: this.properties.item })
    },
    // 倒计时结束
    onTimeFinish(e) {
      this.triggerEvent('timeFinish', e.detail)
    }
  }
})
