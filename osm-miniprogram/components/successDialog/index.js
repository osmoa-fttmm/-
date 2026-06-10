import create from '../../utils/create'

create.Component({
  use: ['siteResources'],
  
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
      value: '已完成问卷'
    },
    subTitle: {
      type: String,
      value: '系统审核完成后将发放珍珠币奖励'
    },
    btnText: {
      type: String,
      value: '确认'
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
    }
  }
})
