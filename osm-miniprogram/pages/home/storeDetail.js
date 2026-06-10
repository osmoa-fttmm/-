// pages/activity/lottery.js
import create from '../../utils/create'
import store from '../../store/index'
import subapi from '../../api/subapi'
const moment = require('../../utils/moment.min.js');
import Toast from '../../miniprogram_npm/@vant/weapp/toast/toast.js'
import Dialog from '../../miniprogram_npm/@vant/weapp/dialog/dialog.js';
const mrzzapi = require('../../apimrzz/mrzzapi')

//获取应用实例
const app = getApp()

create.Page(store, {
  use: [
    'screenWidth',
    'screenHeight',
    'topLift',
    'bottomLift', //底部需要提升高度
    'isBan', //是否封禁
    'isVip', //是否会员
    'isLogin', //成功获取个人信息
    'userInfo', //个人信息
    'userIdentity', //用户身份
    'isGuide', //是否导购
    'inviteOpenid', //邀请人openid
    'openid',
    'deviceModel', //设备型号
    'isTapShare'
  ],

  /**
   * 页面的初始数据
   */
  data: {
    pageTitle: '门店',
    storeId: '',
    storeInfo: null,
    baInfo: null,
    controllerName: "Zfsstore",

  },


  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    let that = this;
    that.setData({
      storeId: options.id
    })
    app.checkLogin(function(){
      if(
        that.store.data.userInfo.storeId == '8e91afe2b80049f896c271d50bf55a3f' ||
        that.store.data.userInfo.storeId == 'cf329e7cd8f3463c9df2ed547a923268' ||
        that.store.data.userInfo.storeId == 'e48ffa72de1f4858bd4b48c839552285' ||
        that.store.data.userInfo.storeId == '8f3e1295ad104b649e3aec6bebd09eb5' 
      ){
        that.setData({
          controllerName: 'Zfscsstore'
        })
      }
      that.showStoreInfo();
      that.showBAInfo();
    })

  },
  // 加载门店信息
  showStoreInfo() {
    let that = this;
    mrzzapi.wechatStore.getStroeInfo(that.data.controllerName, { id: that.data.storeId }).then(res => {
      if (res.code == 200) {
        that.setData({
          storeInfo: res.data[0]
        })
      }
    }).catch(err => {
      console.warn('getStroeInfo error:', err)
    })
  },
  // 加载BA信息
  showBAInfo() {
    let that = this;
    mrzzapi.wechatStore.getStoreBAList(that.data.controllerName, { id: that.data.storeId }).then(res => {
      if (res.code == 200) {
        that.setData({
          baInfo: res.data
        })
      }
    }).catch(err => {
      console.warn('getStoreBAList error:', err)
    })
  },
  //拨打电话
  onPhoneCall: function (event) {
    wx.makePhoneCall({
      phoneNumber: event.currentTarget.dataset.phone,
      fail(res) {}
    })
  },
  //路线规划
  onRoutePlan: function (event) {
    var storeInfo = this.data.storeInfo;
    wx.openLocation({
      latitude: parseFloat(storeInfo.lat),
      longitude: parseFloat(storeInfo.lng),
      name: storeInfo.name || '',
      address: storeInfo.address || '',
      scale: 16
    });
  },
  //查看地图
  seeMap: function (event) {
    let that = this;
    // // let plugin = requirePlugin('chooseLocation');
    // //使用在腾讯位置服务申请的key
    // let key = 'Y6CBZ-UCQL3-5NB3A-YENZY-6P5Y3-G6BNY'; 
    // //调用插件的app的名称
    // let referer = '欧诗漫珍粉造福社'; 
    // let location = {};
    // var storeInfo = that.data.storeInfo;
    // location.latitude = storeInfo.lat;
    // location.longitude = storeInfo.lng;
    // location = JSON.stringify(location);
    // wx.navigateTo({
    //   url: 'plugin://chooseLocation/index?key=' + key + '&referer=' + referer + '&location=' + location 
    // });
    

  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady: function () {

  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow: function () {
    let that = this;

  },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide: function () {

  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload: function () {

  },

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh: function () {

  },

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom: function () {

  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function (res) {
    let that = this;

  }
})