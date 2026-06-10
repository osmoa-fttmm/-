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
    tags: [],   //标签列表
    adds: [],   //选中的标签id
    mytag: [],  //选择的标签名字
    pageTitle: '选择标签'
  },

  //获取标签
  getTags(){
    let that = this;
    wx.showLoading({
      title: '加载中…',
      mask: true
    })
    subapi.personal.getTags({}).then(function (res) {
      if (res.err == 0) {
        if (res.data.list.length > 0) {
          let arr = [];
          for (let i = 0; i < res.data.list.length; i++) {
            if(res.data.list[i].id == '612df9c95bf44e6c94d4e1c0e5d90a99'){
              continue; // 排除默认标签
            }
            arr.push({
              id: res.data.list[i].id,
              name: res.data.list[i].themeName,
              status: 0
            })
          }
          let _mytag = wx.getStorageSync('mytagsid') ? JSON.parse(wx.getStorageSync('mytagsid')) : false;
          if (_mytag) {
            for (let j = 0; j < _mytag.length; j++) {
              arr.find(function (item) { return item.id == _mytag[j] }).status = 1
            }
          }
          that.setData({
            tags: arr,
            isLoaded: false
          })
        }
      } else {
        app.myShowToast(res.msg);
      }
      wx.hideLoading();
    })
  },
  
  //选择标签
  clickTag: function (e) {
    let that = this;
    if(e.target.dataset.id){
      if(that.data.adds.includes(e.target.dataset.id)){
        let arr = that.data.tags;
        arr.find(function (item) { return item.id == e.target.dataset.id}).status = 0;
        that.setData({
          tags: arr
        })
        that.data.adds.splice(that.data.adds.indexOf(e.target.dataset.id), 1);
        that.data.mytag.splice(that.data.mytag.indexOf(arr.find(function (item) { return item.id == e.target.dataset.id }).name), 1);
      }else{
        let arr = that.data.tags;
        arr.find(function (item) { return item.id == e.target.dataset.id }).status = 1;
        that.setData({
          tags: arr
        })
        that.data.adds.push(e.target.dataset.id);
        that.data.mytag.push(arr.find(function (item) { return item.id == e.target.dataset.id }).name);
      }
    }
  },

  //确定提交
  clickSub: function () {
    let that = this;
    if(that.data.adds.length > 0){
      wx.setStorageSync('mytagsid', JSON.stringify(that.data.adds));
      wx.setStorageSync('mytags', JSON.stringify(that.data.mytag));
      wx.navigateBack({})
    }else{
      app.myShowToast('请选择标签');
    }
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    let that = this;
    if(wx.getStorageSync('mytagsid')){
      that.data.adds = JSON.parse(wx.getStorageSync('mytagsid'))
    }
    if (wx.getStorageSync('mytags')) {
      that.data.mytag = JSON.parse(wx.getStorageSync('mytags'))
    }
    that.setData({
      adds: that.data.adds,
      mytag: that.data.mytag
    })
    app.checkLogin(function(){
      that.getTags();
    })
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function () {

  }
})