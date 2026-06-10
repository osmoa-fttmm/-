import create from '../../utils/create'
var wxParse = require('../../wxParse/wxParse.js');

//获取应用实例
const app = getApp()

create.Component({
  use: [
    
  ],

  externalClasses: [],
  /**
   * 组件的属性列表
   */
  properties: {
    isShow: {
      type: Boolean,
      value: false,
      observer: function (val) {
        this.setData({
          showLayer: val
        });
      }
    },
    ruleTitle: {
      type: String,
      value: '',
      observer: function (val) {
        this.setData({
          title: val
        });
      }
    },
    ruleTexts: {
      type: String,
      value: '',
      observer: function (val) {
        wxParse.wxParse('content', 'html', val, this, 0);
      }
    }
  },

  /**
   * 组件的初始数据
   */
  data: {
    showLayer: false,
    title: '活动规则',
  },

  /**
   * 组件的方法列表
   */
  methods: {
    //关闭浮层
    closeLayer(){
      this.properties.isShow = false;
      this.setData({
        showLayer: false
      })
    },
    //阻止背景滚动穿透
    preventTouchMove(){},
  }
})
