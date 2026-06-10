import create from '../../utils/create'
import subapi from '../../api/subapi'

//获取应用实例
const app = getApp()

create.Component({
    use: [
      'screenHeight',
      'topLift',
      'bottomLift',     //底部需要提升高度
      'isBan',          //是否封禁
      'isVip',          //是否会员
      'isLogin',        //成功获取个人信息
      'userInfo',       //个人信息
      'inviteOpenid',   //邀请人openid
      'openid'
    ],

  options: {
    multipleSlots: true //启用多slot支持
  },

  externalClasses: ['icon-shadow'],
  /**
   * 组件的属性列表
   */
  properties: {
    floatType: {
      type: String,
      value: ''
    },
    actId: {
      type: String,
      value: '',
    },
    btnText: {
      type: String,
      value: '点我',
      observer(val){
        this.setData({
          menuIconText: val
        })
      }
    }
  },

  /**
   * 组件的初始数据
   */
  data: {
    floatTop: '',          //悬浮按钮y位置
    floatLeft: '',         //悬浮按钮x位置
    floatWidth: '',        //悬浮按钮宽度
    floatHeight: '',       //悬浮按钮高度
    windowHeight: '',      //屏幕高度
    windowWidth: '',       //屏幕宽度
    isMoving: false,       //拖动悬浮按钮
    isClick: false,        //点击悬浮按钮
    isDown: false,         //悬浮按钮向下展开
    isRight: false,        //悬浮按钮向右展开
    showSign: false,       //显示签到按钮
    isAddJoin: false,      //已统计参与人数
    menuIconText: '点我'   //按钮文案
  },

  /**
   * 组件的方法列表
   */
  methods: {
    //开始拖动
    moveStart(e) {
      let that = this;
      let odiv = wx.createSelectorQuery().in(this);
      odiv.select('#float-icon').boundingClientRect((rect) => {
        that.data.floatWidth = rect.width;
        that.data.floatHeight = rect.height;
      }).exec()
      const sysInfo = wx.getWindowInfo();
      // 高度,宽度 单位为px
      that.data.windowHeight = sysInfo.screenHeight;
      that.data.windowWidth = sysInfo.windowWidth;
    },
    //拖动中
    moveIng(e) {
      let _x = e.touches[0].clientX - this.data.floatWidth / 2;
      let _y = e.touches[0].clientY - this.data.floatHeight / 2;
      let lastx, lasty;
      if (_x < 0) {
        lastx = 0
      } else if (_x >= this.data.windowWidth - this.data.floatWidth) {
        lastx = this.data.windowWidth - this.data.floatWidth
      } else {
        lastx = _x
      }
      if (_y < this.store.data.topLift) {
        lasty = this.store.data.topLift
      } else if (_y > this.data.windowHeight - this.store.data.bottomLift - this.data.floatHeight - 50) {
        lasty = this.data.windowHeight - this.store.data.bottomLift - this.data.floatHeight - 50
      } else {
        lasty = _y
      }
      this.setData({
        floatLeft: lastx,
        floatTop: lasty,
        isClick: false
      })
      this.data.isMoving = true;
    },
    //拖动结束
    moveEnd(e) {
      if (this.data.isMoving) {
        this.setData({
          floatLeft: this.data.floatLeft < (this.data.windowWidth / 2 - this.data.floatWidth / 2) ? 0 : this.data.windowWidth - this.data.floatWidth,
          isDown: this.data.floatTop < (this.store.data.topLift + 120) ? true : false,
          isRight: this.data.floatLeft < (this.data.windowWidth / 2 - this.data.floatWidth / 2) ? true : false
        })
        this.data.isMoving = false;
      }
    },
    //展开悬浮按钮
    clickFloat() {
      this.setData({
        isClick: !this.data.isClick
      })
    },

    //点击筛选
    clickSelect(){
      this.triggerEvent('showPopup', true)
    },

    //获取签到是否开启
    getsignRule(){
      let that = this;
      if(that.properties.floatType){ return }
      subapi.integral.getsignRule({}).then(function(res){
        if(res.err == 0){
          if(res.data.list.length > 0){
            that.setData({
              showSign: res.data.list[0].activityOpen == '1' ? true : false
            })
            that.store.data.signRule = res.data.list[0]
          }
        }else{
          app.myShowToast(res.msg);
        }
      })
    },

    //跳转页面
    goLink(e){
      if (app.showDialog('签到页')) { return };
      wx.navigateTo({
        url: e.currentTarget.dataset.link,
      })
    },

  },
  ready(){
    let that = this;
    app.checkLogin(function(){
      if(!that.properties.floatType && getCurrentPages()[getCurrentPages().length-1].route.indexOf('pages/home/index') != -1){
        that.setData({
          isClick: true
        })
      }
      if(that.properties.floatType < 2){
        that.getsignRule();
      }
    })
  }
})
