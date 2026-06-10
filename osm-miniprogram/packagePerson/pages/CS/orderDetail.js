import create from '../../../utils/create'
import store from '../../../store/index'

const app = getApp()

create.Page(store, {

  use: [
    'isGuide',        //是否导购
  ],
  /**
   * 页面的初始数据
   */
  data: {
    storeInfo:{},
    baseUrl: 'mrzz.osmyxy.com',  //mrzzgzh.osmyxy.com
    id: 0,
    orderInfo: {},
    discountPrice: 0,
    iconUrl: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/0217668b-82d1-4851-a30d-5112ee075e8e.png',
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

  // 获取订单信息
  getOrderInfo(id) {
    let that = this;
    wx.request({
      url: 'https://' + that.data.baseUrl + '/api/Diyorder/getOrderInfo/id/' + id,
      data: {},
      header: { 'content-type': 'application/json' },
      method: 'GET',
      dataType: 'json',
      responseType: 'text',
      success: (result) => {

        that.setData({
          orderInfo: result.data.data.data,
          actualTotalPrice: result.data.data.data.actualtotalprice / 100,
          isSkeleton:false
        });
        that.getDiscountPrice();
      },
      fail: () => { },
      complete: () => { }
    });
  },

  // 计算优惠金额
  getDiscountPrice() {
    let that = this;
    let discountPrice = that.data.orderInfo.totalprice - that.data.orderInfo.actualtotalprice;
    discountPrice = discountPrice / 100;
    that.setData({
      discountPrice: discountPrice
    });

  },

  // 获取门店名称
  getStoreInfo(id) {
    let that = this;
    let _storeId = that.store.data.userInfo.storeId;
    wx.request({
      url: 'https://' + that.data.baseUrl + '/api/Diyorder/getStoreInfo/id/' + _storeId,
      data: {},
      header: { 'content-type': 'application/json' },
      method: 'GET',
      dataType: 'json',
      responseType: 'text',
      success: (result) => {

        that.setData({
          storeInfo: result.data.data.data.list
        });
      },
      fail: () => { },
      complete: () => { }
    });
  },


  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    let that = this;
        // 初始化
        that.init();
    let id = options.id;
    let isIos = that.store.data.isIos;
    that.setData({
      id: id,
      platform: {
        isIos: isIos
      }
    });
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
          if (app.showDialog('开单助手门店订单详情页')) { return };
          that.getOrderInfo(that.data.id);
          that.getStoreInfo();
        });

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