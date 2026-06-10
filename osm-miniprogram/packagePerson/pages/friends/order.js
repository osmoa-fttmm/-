import create from '../../../utils/create'
import store from '../../../store/index'

const app = getApp()

create.Page(store, {

  use: [],

  /**
   * 页面的初始数据
   */
  data: {
    baseUrl: 'mrzz.osmyxy.com',  //mrzzgzh.osmyxy.com
    orderIndex: [],
    orderPrice: 0,
    successPayImg: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/0217668b-82d1-4851-a30d-5112ee075e8e.png',
    showPage: false,     //显示页面
    isSkeleton: true,   //显示加载屏
    platform:{
      isIos:false,
    }
  },

  // 初始化
  init() {
    let that = this;
    // 显示页面
    that.setData({
      showPage: true
    });
  },

  // 跳转到商品详情页
  toOrderDetail(e) {
    let that = this;
    let orderid = e.currentTarget.dataset.orderid;
    wx.navigateTo({
      url: '/packagePerson/pages/friends/orderDetail?orderid=' + orderid,
      success: (result) => {

      },
      fail: () => { },
      complete: () => { }
    });
  },

  // 获取订单列表
  getOrderList() {
    let that = this;
    let openid = that.store.data.openid;
    wx.request({
      url: 'https://' + that.data.baseUrl + '/api/Shopdemo/getOrderList/openid/' + openid,
      data: {},
      header: { 'content-type': 'application/json' },
      method: 'GET',
      dataType: 'json',
      responseType: 'text',
      success: (result) => {
        that.setData({
          orderIndex: result.data.data.data,
          isSkeleton: false
        });

        // 计算订单总价
        that.countorderPrice();
        // 将订单列表中得商品去转义
        that.countJsonDeserialization();
      },
      fail: () => { },
      complete: () => { }
    });

  },

  // 将订单列表中得商品去除转义字符\以及&amp; copilot yyds
  countJsonDeserialization() {
    let that = this;
    let _orderIndex = that.data.orderIndex;
    for (let i = 0; i < _orderIndex.length; i++) {
      _orderIndex[i].productidsParse = [];
      let _productids = JSON.parse(_orderIndex[i].productids);
      _orderIndex[i].productidsParse.push(_productids);
    }
    that.setData({
      orderIndex: _orderIndex
    });

  },

  // 计算订单总价
  countorderPrice() {
    let that = this;
    let orderPrice = 0;
    for (let i = 0; i < that.data.orderIndex.length; i++) {
      if (that.data.orderIndex[i].orderstatus == 1) {
        orderPrice += that.data.orderIndex[i].price;
      }
    }
    that.setData({
      orderPrice: orderPrice/100
    });
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    let that = this;
    // 初始化
    that.init();
    let isIos = that.store.data.isIos;
    that.setData({
      platform: {
        isIos: isIos
      }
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
    let that = this;
    // 初始化
    that.init();
    app.checkLogin(function () {
      if (app.showDialog('百货朋友圈广告投放购买订单页')) { return };
      // 获取订单列表
      that.getOrderList();
    })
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