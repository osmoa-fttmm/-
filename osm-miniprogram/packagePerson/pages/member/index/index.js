import create from '../../../../utils/create'
import store from '../../../../store/index'
import subapi from '../../../../api/subapi'
const moment = require('../../../../utils/moment.min.js')
import QrCode from '../../../utils/qrcode' 

//获取应用实例
const app = getApp()

create.Page(store, {
  use: [
    'topLift',
    'bottomLift',     //底部需要提升高度
    'isBan',          //是否封禁
    'isVip',          //是否会员
    'isLogin',        //成功获取个人信息
    'userInfo',       //个人信息
    'inviteOpenid',   //邀请人openid
    'openid',
    'siteResources'
  ],

  /**
   * 页面的初始数据
   */
  data: {
    scrollTopNum: '',
  },

    //回顶部
    goScrollTop() {
      this.setData({
        scrollTopNum: 0
      })
    },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad() {
    let that = this;
    app.checkLogin(function(){
      // that.getMemberInfo();
    })
  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady() {

  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {

  },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide() {

  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload() {

  },

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh() {

  },

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom() {

  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {

  }
})