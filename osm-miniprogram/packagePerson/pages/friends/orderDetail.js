import create from '../../../utils/create'
import store from '../../../store/index'

const app = getApp()

create.Page(store, {

  use: [],

  /**
   * 页面的初始数据
   */
  data: {
    value: '',
    baseUrl: 'mrzz.osmyxy.com',  //mrzzgzh.osmyxy.com
    orderid: 0,
    orderInfo: {},
    unkonwBoxNum: 0,
    shopInfo: [
      {
        _id: 1,
        name: '成都茂业天地店',
        addressone: '四川省成都市锦江区',
        addresstwo: '成都市锦江区东御街19号茂业天地一楼欧诗漫专柜',
        shopid: 1
      },
      {
        _id: 2,
        name: '银座百货济南和谐店',
        addressone: '山东省济南市槐荫区',
        addresstwo: '山东省济南市槐荫区经十路22799号和谐银座一楼欧诗漫专柜',
        shopid: 2
      },
    ],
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


  // 申请退款
  applyRefund() {
    let that = this;
    wx.showModal({
      title: '提示',
      content: '确定要申请退款吗？',
      success(res) {
        if (res.confirm) {
          // 判断是否已使用优惠券
          wx.request({
            url: 'https://' + that.data.baseUrl + '/zfs/Exchangegifts/checkUsed/openid/' + that.store.data.userInfo.openid,
            data: {},
            header: { 'content-type': 'application/json' },
            method: 'GET',
            dataType: 'json',
            responseType: 'text',
            success: (result) => {
              if (result.data.data.data > 0) {
                // 已使用优惠券
                wx.showToast({
                  title: '当前优惠券已使用,无法申请退款',
                  icon: 'none',
                  duration: 2000
                });
              } else {
                // 未使用优惠券
                that.refund();
              }
            },
            fail: () => {
              wx.showToast({
                title: '系统有点小问题,请稍后再试',
                icon: 'none',
                duration: 2000
              });
            },
            complete: () => { }
          });
        } else if (res.cancel) {

        }
      }
    })
  },

  // 退款成功后过期全部优惠券
  expireAllCoupon() {
    let that = this;
    wx.request({
      url: 'https://' + that.data.baseUrl + '/zfs/Exchangegifts/expireAllCoupon/openid/' + that.store.data.userInfo.openid,
      data: {},
      header: { 'content-type': 'application/json' },
      method: 'GET',
      enableHttp2: true,
      dataType: 'json',
      responseType: 'text',
      success: (result) => {
        
      },
      fail: () => { },
      complete: () => { }
    });
  },

  // 退款
  refund() {
    let that = this;
    wx.request({
      url: 'https://' + that.data.baseUrl + '/api/Shopdemo/applyRefund/id/' + that.data.orderid,
      data: {},
      header: { 'content-type': 'application/json' },
      method: 'GET',
      dataType: 'json',
      responseType: 'text',
      success: (result) => {

        wx.showToast({
          title: '申请成功,请等待系统自动退款',
          icon: 'success',
          duration: 2000
        });
        if (result.statusCode == 200) {
          // 存储退款信息
          wx.request({
            url: 'https://' + that.data.baseUrl + '/api/Shop/saveRefundInfo',
            data: {
              appid: result.data.appid ? result.data.appid : '',
              cash_fee: result.data.cash_fee ? result.data.cash_fee : '',
              cash_refund_fee: result.data.cash_refund_fee ? result.data.cash_refund_fee : '',
              coupon_refund_count: result.data.coupon_refund_count ? result.data.coupon_refund_count : '',
              coupon_refund_fee: result.data.coupon_refund_fee ? result.data.coupon_refund_fee : '',
              mch_id: result.data.mch_id ? result.data.mch_id : '',
              nonce_str: result.data.nonce_str ? result.data.nonce_str : '',
              out_trade_no: result.data.out_trade_no ? result.data.out_trade_no : '',
              out_refund_no: result.data.out_refund_no ? result.data.out_refund_no : '',
              refund_fee: result.data.refund_fee ? result.data.refund_fee : '',
              refund_id: result.data.refund_id ? result.data.refund_id : '',
              result_code: result.data.result_code ? result.data.result_code : '',
              return_code: result.data.return_code ? result.data.return_code : '',
              return_msg: result.data.return_msg ? result.data.return_msg : '',
              sign: result.data.sign ? result.data.sign : '',
              transaction_id: result.data.transaction_id ? result.data.transaction_id : '',
              total_fee: result.data.total_fee ? result.data.total_fee : '',
            },
            header: { 'content-type': 'application/json' },
            method: 'POST',
            enableHttp2: true,
            dataType: 'json',
            responseType: 'text',
            success: (result) => {
            },
            fail: () => { },
            complete: () => { }
          });
          // 过期全部优惠券
          that.expireAllCoupon();
          // 更新订单状态
          wx.request({
            url: 'https://' + that.data.baseUrl + '/api/Shopdemo/sendRefundMsg/id/' + that.data.orderid,
            data: {},
            header: { 'content-type': 'application/json' },
            method: 'GET',
            enableHttp2: true,
            dataType: 'json',
            responseType: 'text',
            success: (result) => {

              that.getOrderInfo(that.data.orderid);
            },
            fail: () => { },
            complete: () => { }
          });
        }
      },
      fail: (result) => {
        wx.showToast({
          title: '发起退款失败，请咨询客服',
          icon: 'none',
          duration: 2000
        });
      },
      complete: () => { }
    });
  },
  // 获取订单信息
  getOrderInfo(orderid) {
    let that = this;
    wx.request({
      url: 'https://' + that.data.baseUrl + '/api/Shopdemo/getOrderInfo/id/' + orderid,
      data: {},
      header: { 'content-type': 'application/json' },
      method: 'GET',
      dataType: 'json',
      responseType: 'text',
      success: (result) => {
        that.setData({
          orderInfo: result.data.data.data,
          isSkeleton: false
        });
      },
      fail: () => { },
      complete: () => { }
    });
  },

  goExchangeLink() {

    let that = this;
    wx.navigateTo({
      url: '/pages/coupon/index?tab=gift',
    })

  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    let that = this;
    // 初始化
    that.init();
    let orderid = options.orderid;
    let isIos = that.store.data.isIos;
    that.setData({
      orderid: orderid,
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
      if (app.showDialog('百货朋友圈广告投放购买订单详情页')) { return };
      that.getOrderInfo(that.data.orderid);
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