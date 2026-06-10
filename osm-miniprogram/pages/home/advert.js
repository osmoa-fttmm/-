import create from '../../utils/create'
import store from '../../store/index'
import subapi from '../../api/subapi'
import mrzzapi from '../../apimrzz/mrzzapi'

//获取应用实例
const app = getApp()

create.Page(store, {
  use: [
    'screenHeight',
    'topLift',
    'bottomLift',     //底部需要提升高度
    'isBan',          //是否封禁
    'isVip',          //是否会员
    'isLogin',        //成功获取个人信息
    'userInfo',       //个人信息
    'inviteOpenid',   //邀请人openid
    'openid',
    'topLift',
  ],

  /**
   * 页面的初始数据
   */
  data: {
    advertImg: '',
    showIcon: false,
    progress: 30,
    skipAxisX: '',
    skipAxisY: '',
    skipBackgroundColor: '',
    skipFontColor: '',
    skipTitle: '',
    jumpShow: false,
    jumpAxisX: '',
    jumpAxisY: '',
    jumpBackgroundColor: '',
    jumpTitle: '',
    jumpFontColor: '',
    jumpLink: '',
    time: 0,
    timers: null,
    showDiv: false
  },

  //获取广告
  getScreenAdvert(){
    let that = this;
    let odata = {};
    if (that.store.data.userInfo && that.store.data.userInfo.storeId) {
      odata.storeId = that.store.data.userInfo.storeId
    }
    if (that.store.data.userInfo && that.store.data.userInfo.realRfmTagId) {
      odata.rfmTagId = that.store.data.userInfo.realRfmTagId
    }
    subapi.home.getScreenAdvert(odata).then(function(res){
      if(res.err == 0){
        let _datas = res.data.list;
        if(_datas.length > 0){
          that.data.jumpLink = _datas[0].jumpLink;
          that.setData({
            advertImg: _datas[0].backgroundImage,
            time: _datas[0].duration || 0,
            skipShow: _datas[0].skipShow,
            skipWidth: _datas[0].skipWidth ? _datas[0].skipWidth :84,
            skipHeight: _datas[0].skipHeight ? _datas[0].skipHeight : 40,
            skipAxisX: _datas[0].skipAxisX ? _datas[0].skipAxisX + 'rpx' : '',
            skipAxisY: _datas[0].skipAxisY ? _datas[0].skipAxisY + 'rpx' : '',
            skipTitle: _datas[0].skipTitle,
            skipBackgroundColor: _datas[0].skipBackgroundColor,
            skipFontColor: _datas[0].skipFontColor,
            skipFontSize: _datas[0].skipFontSize ? _datas[0].skipFontSize : 20,
            jumpShow: _datas[0].jumpShow,
            jumpWidth: _datas[0].jumpWidth ? _datas[0].jumpWidth : 436,
            jumpHeight: _datas[0].jumpHeight ? _datas[0].jumpHeight : 96,
            jumpAxisX: (_datas[0].jumpAxisX && _datas[0].jumpAxisX > 0) ? _datas[0].jumpAxisX + 'rpx' : '',
            jumpAxisY: (_datas[0].jumpAxisY && _datas[0].jumpAxisY > 0) ? _datas[0].jumpAxisY + 'rpx' : '',
            jumpBackgroundColor: _datas[0].jumpBackgroundColor,
            jumpFontColor: _datas[0].jumpFontColor,
            jumpFontSize: _datas[0].jumpFontSize ? _datas[0].jumpFontSize : 34,
            jumpTitle: _datas[0].jumpTitle,
          })
          wx.setNavigationBarColor({
            backgroundColor: _datas[0].navigationBarStyle == '1' ? '#ffffff' : '#000000',
            frontColor: _datas[0].navigationBarStyle == '1' ? '#000000' : '#ffffff'
          })
          mrzzapi.template.getTemplateName({ templateId: _datas[0].templateId }).catch(function() {})

        }else{
          wx.switchTab({
            url: '/pages/home/index',
          })
        }
      }else{
        app.myShowToast(res.msg);
      }
    })
  },
 
  //图片加载完毕
  imgLoaded(){
    this.setData({
      showDiv: true
    })
    if(this.data.showDiv){
      this.countdown()
    }
  },
  
  //倒计时
  countdown(){
    let that = this;
    that.data.timers = setTimeout(function () {
      that.data.time--;
      if(that.data.skipTitle.indexOf('秒') != -1){
        that.setData({
          skipTitle: that.data.time + '秒' + that.data.skipTitle.split('秒')[1]
        })
      }
      if (that.data.time <= 0) {
        that.goHome();
      } else {
        that.countdown();
      }
    },1000)
  },

  //跳过倒计时
  goHome(){
    clearTimeout(this.data.timers);
    wx.switchTab({
      url: '/pages/home/index',
    })
  },

  //跳转链接
  goLink(e) {
    clearTimeout(this.data.timers);
    app.goCustomLink(this.data.jumpLink);
  },
  
  //关闭开屏广告
  closeAdvert(){
    if(this.data.skipTitle.indexOf('秒') != -1){ return }
    this.goHome();
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    let that = this;
    app.checkLogin(function(){
      that.getScreenAdvert()
    })
  },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide: function () {
    clearTimeout(this.data.timers)
  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload: function () {
    clearTimeout(this.data.timers)
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function () {

  }
})