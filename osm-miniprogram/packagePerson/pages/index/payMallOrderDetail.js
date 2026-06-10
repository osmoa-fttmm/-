import create from '../../../utils/create'
import store from '../../../store/index'
import mrzzapi from '../../../apimrzz/mrzzapi'

const app = getApp()

create.Page(store, {

  use: [],

  /**
   * 页面的初始数据
   */
  data: {
    value: '',
    baseUrl: 'mrzz.osmyxy.com',  //mrzzgzh.osmyxy.com
    ordersn: 0,
    orderInfo: {},
    address: '',
    unkonwBoxNum: 0,
    isCheck: false,
    timers: null,
    isSetTime: false,
    emsCode: '',
    shopInfo: [
      {
        _id: 1,
        name: '潍坊银座财富广场',
        addressone: '山东省潍坊市奎文区',
        addresstwo: '胜利东街4000号潍坊银座商城一楼欧诗漫专柜',
        contact: '伊纪凤 18763646828',
        lat: 36.705112,
        lng: 119.156075,
        shopid: 1
      },
      {
        _id: 2,
        name: '连云港中央百货',
        addressone: '江苏省连云港市海州区',
        addresstwo: '解放路56号中央商场一楼欧诗漫专柜',
        contact: '卓 15189548733',
        lat: 34.603363,
        lng: 119.177164,
        shopid: 2
      },
    ],
    productIndexOptimization: [], // 礼盒内产品清单applyRefund
    productGiftIndexOptimization: [], // 礼盒内产品赠品清单
    tagIndexOptimization: [], // 礼盒内周边赠品清单
    showPage: false,     //显示页面
    isSkeleton: true,   //显示加载屏
    emsCompany:'',
    emsCode:'',
    isShowEms:false,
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

  // 关闭物流信息编辑弹窗
  onCloseEms() {
    let that = this;
    that.setData({
      isShowEms: false
    });
  },

  // 展示物流信息编辑弹窗
  showEms(){
    let that = this;
    that.setData({
      isShowEms: true
    });
  },


  // 保存物流信息
  saveEmsInfo(){
    let that = this;
    let emsCompany = that.data.emsCompany;
    let emsCode = that.data.emsCode;
    if(emsCompany == ''){
      wx.showToast({
        title: '请输入物流公司',
        icon: 'none',
        duration: 2000
      });
      return;
    }
    if(emsCode == ''){
      wx.showToast({
        title: '请输入物流单号',
        icon: 'none',
        duration: 2000
      });
      return;
    }
    let ordersn = that.data.ordersn;
    let odata = {
      "order_sn": ordersn,
      "ems_company": emsCompany,
      "ems_code": emsCode
    }
    mrzzapi.paymall.updateOrderStateToDelivered(odata).then(res => {
      if (res.code == 200) {
        wx.showToast({
          title: '保存成功',
          icon: 'success',
          duration: 2000
        });
        that.onCloseEms();
        that.getOrderInfo(that.data.ordersn);
      }
    })
    // 
  },
  // 跳转查看物流信息
  goLogistics() {
    let that = this;
    let num = that.data.orderInfo.ems_code;
    let phone = that.data.orderInfo.mobile;
    wx.navigateTo({
      url: '/packagePerson/pages/poll/index?nu=' + num + '&phone=' + phone,
    })

  },

  // 复制文本
  copyText(e){
    // console.log(e)
    let text = e.currentTarget.dataset.address
    app.copyText(text)
    
  },

  // 跳转到商品详情页
  toProductDetail(e) {
    let that = this;
    let id = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: '/packagePerson/pages/shop/product?id=' + id
    });
  },

  goMap(e) {
    // 提示敬请期待
    let that = this;
    let storeInfo = {};
    storeInfo.name = e.currentTarget.dataset.name;
    storeInfo.lat = e.currentTarget.dataset.lat;
    storeInfo.lng = e.currentTarget.dataset.lng;
    app.onRoutePlan(storeInfo);
  },

  // 申请退款
  applyRefund() {
    let that = this;
    let odata = {
      "order_sn": that.data.ordersn,
    }
    mrzzapi.paymall.applyRefund(odata).then(res => {
      wx.request({
        url: 'https://' + that.data.baseUrl + '/api/Shop/saveRefundInfo',
        data: {
          appid: res.appid ? res.appid : '',
          cash_fee: res.cash_fee ? res.cash_fee : '',
          cash_refund_fee: res.cash_refund_fee ? res.cash_refund_fee : '',
          coupon_refund_count: res.coupon_refund_count ? res.coupon_refund_count : '',
          coupon_refund_fee: res.coupon_refund_fee ? res.coupon_refund_fee : '',
          mch_id: res.mch_id ? res.mch_id : '',
          nonce_str: res.nonce_str ? res.nonce_str : '',
          out_trade_no: res.out_trade_no ? res.out_trade_no : '',
          out_refund_no: res.out_refund_no ? res.out_refund_no : '',
          refund_fee: res.refund_fee ? res.refund_fee : '',
          refund_id: res.refund_id ? res.refund_id : '',
          result_code: res.result_code ? res.result_code : '',
          return_code: res.return_code ? res.return_code : '',
          return_msg: res.return_msg ? res.return_msg : '',
          sign: res.sign ? res.sign : '',
          transaction_id: res.transaction_id ? res.transaction_id : '',
          total_fee: res.total_fee ? res.total_fee : '',
        },
        header: { 'content-type': 'application/json' },
        method: 'POST',
        enableHttp2: true,
        dataType: 'json',
        responseType: 'text',
        success: (result) => {
        }
      });
      // 更新订单状态
      mrzzapi.paymall.updateOrderStateToRefundDone(odata).then(res => {
        if (res.code == 200) {
          // console.log(res)
          wx.showToast({
            title: '申请成功',
            icon: 'success',
            duration: 2000
          });
          that.getOrderInfo(that.data.ordersn);
        }
      })
    })
  },

  // 获取快递信息
  getExpressInfo(orderId) {
    let that = this;
    // 'https://' + that.data.baseUrl + '/api/Shop/getOrderInfo/id/' + orderid,
    wx.request({
      url: 'https://' + that.data.baseUrl + '/api/Shop/getExpressInfo/orderId/' + orderId,
      data: {},
      header: { 'content-type': 'application/json' },
      method: 'GET',
      dataType: 'json',
      responseType: 'text',
      success: (result) => {
        that.setData({
          emsCode: result.data.data.data.emscode
        });

      }
    });
  },

  // 获取订单信息
  getOrderInfo(ordersn) {
    let that = this;
    let odata = {
      "order_sn": ordersn,
    }
    mrzzapi.paymall.getOrderInfoByOrderSn(odata).then(res => {
      if (res.code == 200) {
        // console.log(res)
        if (res.data.order_type == '2') {
          // 到店
          if (res.data.orderstate == 3) {
            that.setData({
              isCheck: true
            })
          }
        }
        that.setData({
          orderInfo: res.data,
          isSkeleton: false
        });
      }
    })
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    let that = this;
    // 初始化
    that.init();
    let ordersn = options.ordersn;
    let isIos = that.store.data.isIos;
    that.setData({
      ordersn: ordersn,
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
      if (app.showDialog('礼盒订单详情页')) { return };
      that.getOrderInfo(that.data.ordersn);
    })
  },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide() {
    let that = this;

    app.globalData.isOutpage = true;
  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload() {
    app.globalData.isOutpage = true;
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