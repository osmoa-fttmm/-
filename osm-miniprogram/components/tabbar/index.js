import create from '../../utils/create'
import subapi from '../../api/subapi'

//获取应用实例
const app = getApp()

create.Component({
  use: [
    'topLift',
    'bottomLift',
    'logo',
    'unReadNum'
  ],
  /**
   * 组件的属性列表
   */
  properties: {
    tabId: {
      type: String,
      value: "1"
    },
    // 控制 tabbar 显隐（弹窗打开时传 false 隐藏，带 opacity 过渡动画）
    show: {
      type: Boolean,
      value: true
    }
  },

  /**
   * 组件的初始数据
   */
  data: {
    isIphoneX: false,
    bottomLift: 0,
  },

  // 活动 on 
  // https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/8c6b0834-d551-4483-8b22-cddea6bf5a1d.png
  /**
   * 组件的方法列表
   */
  methods: {
    goPage(e){
      const path = e.currentTarget.dataset.path;
      wx.switchTab({
        url: '/' + path,
        fail: function() {
          // custom tabBar 模式下 switchTab 可能失败，reLaunch 兜底
          wx.reLaunch({
            url: '/' + path
          });
        }
      });
    },
    //获取个人未读消息数量
    getUnRead() {
      let that = this;
      if(that.data.tabId != 5){return}
      subapi.personal.getUnRead({}).then(function (res) {
        if (res.err == 0) {
          that.setData({
            unReadNum: res.data
          })
          if(that.store){
            that.store.data.unReadNum = res.data
          }
        } else {
          app.myShowToast(res.msg);
        }
      })
    }
  },
  ready(){
    let that = this;
    this.setData({
      bottomLift: this.store.data.bottomLift || 0
    })
    app.checkLogin(function(){
      that.getUnRead()
    })
  },
  pageLifetimes: {
    show(){
      let that = this;
      app.checkLogin(function(){
        that.getUnRead()
      })
    }
  }
})
