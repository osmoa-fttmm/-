import create from '../../utils/create'

create.Component({
  use: ['userInfo'],
  
  /**
   * 组件的属性列表
   */
  properties: {
    week: {
      type: String,
      value: ''
    },
    tipText: {
      type: String,
      value: '叮~每日签到可获得珍珠币'
    },
    title: {
      type: String,
      value: '会员活动专区'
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
    // 跳转个人资料
    goUserInfo() {
      this.triggerEvent('goUserInfo')
    }
  }
})
