import create from '../../utils/create'

create.Component({
  use: [
    
  ],
  externalClasses: ['custom-class'],
  /**
   * 组件的属性列表
   */
  properties: {
    show: {
      type: Boolean,
      value: false,
      observer: function (val) {
        this.setData({
          showDiv: val
        })
      }
    },
    noMore: {
      type: Boolean,
      value: false,
      observer: function (val) {
        this.setData({
          noMores: val
        })
      }
    }
  },

  /**
   * 组件的初始数据
   */
  data: {
    showDiv: false,
    noMores: false
  },

  /**
   * 组件的方法列表
   */
  methods: {

  }
})
