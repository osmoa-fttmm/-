Component({
  /**
   * 组件的属性列表
   */
  properties: {
    list: {
      type: Array,
      value: []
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
    // 点击按钮
    onTap(e) {
      const { link } = e.currentTarget.dataset
      this.triggerEvent('tap', { link })
    }
  }
})
