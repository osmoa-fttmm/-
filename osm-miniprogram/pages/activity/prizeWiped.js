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
    'isGuide',        //是否导购
    'inviteOpenid',   //邀请人openid
    'openid',
    'nowChangeId'
  ],

  /**
   * 页面的初始数据
   */
  data: {
    pageTitle: '奖品领取',
    giftImg: '',
    giftTitle: '',
    storeName: '',
    address: '',
    qrCode: '',
    exchangeStatus: '1',
    timers: null,
    showDiv: false,
    type: '',               //类型
    barginProdImg: '',      //砍价商品图
    barginProdTitle: '',    //砍价商品名
    barginProdIntros: '',   //砍价商品介绍
    oldPrice: '',           //砍价商品专柜价
    disPrice: '',           //砍价商品底价
    isTask: false,          //任务奖励
    isFillInAddress: false, //是否需要填写地址
    receivingMessage: '',   //填写的地址信息
    expressCompany: '',     //快递公司
    expressOrder: '',       //快递单号
  },

  //获取详情
  getExchangeDetail(id) {
    let that = this;
    wx.showLoading({
      title: '加载中',
      mask: true
    })
    subapi.activitys.getPrizeDetail({ id: id }).then(function (res) {
      if (res.err == 0) {
        if (res.data) {
          wx.hideLoading();
          if(res.data.type >= '3' && res.data.type != '6'){
            that.setData({
              barginProdImg: res.data.coverImage,
              barginProdIntros: res.data.productIntro,
              oldPrice: res.data.price,
              disPrice: res.data.disPrice,
            })
          }
          if(res.data.receivingMessage){
            that.setData({
              receivingMessage: res.data.receivingMessage
            })
          }
          that.setData({
            type: res.data.type,
            exchangeStatus: res.data.status,
            giftImg: res.data.coverImage,
            giftTitle: res.data.prizeName,
            storeName: res.data.store ? res.data.store.name : '',
            address: res.data.store ? res.data.store.address : '',
            qrCode: res.data.qrCode ? 'data:image/png;base64,' + res.data.qrCode.replace(/[\r\n]/g, "") : '',
            isTask: res.data.taskId ? true : false,
            isFillInAddress: res.data.isFillInAddress == 1 ? true : false,
            expressCompany: res.data.expressCompany || '',
            expressOrder: res.data.expressOrder || '',
            showDiv: true
          })
          clearTimeout(that.data.timers);
          if (!that.data.isFillInAddress && !that.store.data.isGuide && that.data.exchangeStatus == '1') {
            that.getExchangeStatus(res.data.id);
          }
        }
      } else {
        app.myShowToast(res.msg);
      }
    })
  },

  //获取核销状态
  getExchangeStatus(id) {
    let that = this;
    subapi.activitys.getPrizeStatus({ id: id }).then(function (res) {
      if (res.err == 0) {
        if (res.data == '1') {
          that.data.timers = setTimeout(function () {
            that.getExchangeStatus(id)
          }, 1000)
        } else if (res.data == '2') {
          clearTimeout(that.data.timers);
          that.setData({
            exchangeStatus: res.data
          })
          that.store.data.nowChangeId = id;
        }
      }
    })
  },

  //左上角返回
  goback(){
    clearTimeout(this.data.timers);
  },

  //点击复制文本
  copyText(e){
    app.copyText(e.currentTarget.dataset.id)
  },

  //去往【快递追踪】插件
  goExpress(e){
    let that = this;
    let num = e.currentTarget.dataset.id;
    // wx.navigateTo({
    //   url: "plugin://kdPlugin/index?return=0&num="+num+"&appName=欧诗漫珍粉造福社",
    // })
    let phone = that.data.receivingMessage.consigneePhone
    wx.navigateTo({
      url: '/packagePerson/pages/poll/index?nu='+num + '&phone=' + phone,
    })
  },
  
  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    let that = this;
    if (options && options.id) {
      app.checkLogin(function () {
        that.getExchangeDetail(options.id)
      })
    }
  },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide: function () {
    clearTimeout(this.data.timers);
  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload: function () {
    clearTimeout(this.data.timers);
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function () {

  }
})