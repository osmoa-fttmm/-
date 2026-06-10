import create from '../../utils/create'
import store from '../../store/index'
import subapi from '../../api/subapi'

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
    'openid'
  ],

  /**
   * 页面的初始数据
   */
  data: {
    isLoaded: false,
    sharepros: [],   //产品列表
    adds: [],        //选中的产品id
    mypro: [],       //选中的产品名称
    pageTitle: '选择产品'
  },

  //获取产品
  getPros(){
    let that = this;
    wx.showLoading({
      title: '加载中…',
    })
    subapi.brands.getBrandProAll({}).then(function (res) {
      if (res.err == 0) {
        if (res.data.list.length > 0) {
          let arr = [];
          for (let i = 0; i < res.data.list.length; i++) {
            arr.push({
              id: res.data.list[i].id,
              name: res.data.list[i].title,
              status: 0
            })
          }
          let _myPro = wx.getStorageSync('myprosid') ? JSON.parse(wx.getStorageSync('myprosid')) : false;
          if (_myPro) {
            for (let j = 0; j < _myPro.length; j++) {
              arr.find(function (item) { return item.id == _myPro[j] }).status = 1
            }
          }
          that.setData({
            sharepros: arr,
            isLoaded: false
          })
        }
      } else {
        app.myShowToast(res.msg);
      }
      wx.hideLoading();
    })
  },

  //选择产品
  clickPro: function (e) {
    let that = this;
    if(e.target.dataset.id){
      if(that.data.adds.includes(e.target.dataset.id)){
        let arr = that.data.sharepros;
        arr.find(function (item) { return item.id == e.target.dataset.id}).status = 0;
        that.setData({
          sharepros: arr
        })
        that.data.adds.splice(that.data.adds.indexOf(e.target.dataset.id), 1);
        that.data.mypro.splice(that.data.mypro.indexOf(arr.find(function (item) { return item.id == e.target.dataset.id }).name), 1);
      }else{
        let arr = that.data.sharepros;
        arr.find(function (item) { return item.id == e.target.dataset.id }).status = 1;
        that.setData({
          sharepros: arr
        })
        that.data.adds.push(e.target.dataset.id);
        that.data.mypro.push(arr.find(function (item) { return item.id == e.target.dataset.id }).name)
      }
    }
  },

  //确定提交
  clickSub: function () {
    let that = this;
    wx.setStorageSync('myprosid', JSON.stringify(that.data.adds))
    wx.setStorageSync('mypros', JSON.stringify(that.data.mypro))
    wx.navigateBack({})
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    let that = this;
    if (wx.getStorageSync('myprosid')) {
      that.data.adds = JSON.parse(wx.getStorageSync('myprosid'))
    }
    if (wx.getStorageSync('mypros')) {
      that.data.mypro = JSON.parse(wx.getStorageSync('mypros'))
    }
    that.setData({
      adds: that.data.adds,
      mypro: that.data.mypro
    })
    app.checkLogin(function(){
      that.getPros();
    })
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function () {

  }
})