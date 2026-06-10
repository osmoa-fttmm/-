import create from '../../../utils/create'
import store from '../../../store/index'
import mrzzapi from '../../../apimrzz/mrzzapi'
import Toast from '@vant/weapp/toast/toast';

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
    activeSendType: 0,   // 配送方式
    activeCity: 0,   // 城市
    activeEmsStatus: 0,   // 快递订单状态
    activeStoreStatus: 0,   // 自提订单状态
    orderList: [],   // 订单列表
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

  // 切换配送方式
  onChangeSendType(event) {
    let that = this;
    that.setData({
      activeSendType: event.detail.index,
      isSkeleton: true
    });
    that.getOrderList();
  },

  // 切换城市
  onChangeCity(event) {
    let that = this;
    that.setData({
      activeCity: event.detail.index,
      isSkeleton: true
    });
    that.getOrderList();
  },

  // 快递订单状态
  onChangeEmsStatus(event) {
    let that = this;
    that.setData({
      activeEmsStatus: event.detail.index,
      isSkeleton: true
    });
    that.getOrderList();
  },

  // 自提订单状态
  onChangeStoreStatus(event) {
    let that = this;
    console.log(event.detail);
    that.setData({
      activeStoreStatus: event.detail.index,
      isSkeleton: true
    });
    that.getOrderList();
  },

  // 跳转到商品详情页
  toOrderDetail(e) {
    let that = this;
    let ordersn = e.currentTarget.dataset.ordersn;
    let orderstate = e.currentTarget.dataset.orderstate;
    console.log(orderstate)
    if(orderstate == 0 || orderstate == '0'){
      Toast('未支付订单暂不支持查看，请重新加购');
    }else{
      wx.navigateTo({
        url: '/packagePerson/pages/shop/orderDetail?ordersn=' + ordersn
      });
    }

  },

  // 获取订单列表
  getOrderList() {
    let that = this;
    let odata = {
      "user_id": that.store.data.openid
    }

    // 配送方式筛选
    let activeSendType = that.data.activeSendType;
    if (activeSendType == 0) {
      // 快递
      odata.order_type = '1'

      // 快递订单状态
      let activeEmsStatus = that.data.activeEmsStatus;
      if (activeEmsStatus == 0) {
      } else if (activeEmsStatus == 1) {
        // 待发货
        odata.orderstate = 1
      } else if (activeEmsStatus == 2) {
        // 已发货
        odata.orderstate = 2
      } else if (activeEmsStatus == 3) {
        // 自提
        odata.order_type = '3'
      } else if (activeEmsStatus == 4) {
        // 待支付
        odata.orderstate = 0
      }else{
        // 已退款
        odata.orderstate = 4
      }
    } else {
      // 自提
      odata.order_type = '2'

      // 自提订单状态
      let activeStoreStatus = that.data.activeStoreStatus;
      if (activeStoreStatus == 0) {
      } else if (activeStoreStatus == 1) {
        // 待提货
        odata.orderstate = 1
      } else if (activeStoreStatus == 2) {
        // 已提货
        odata.orderstate = 3
      } else if (activeStoreStatus == 3) {
        // 待支付
        odata.orderstate = 0
      } else {
        // 已退款
        odata.orderstate = 4
      }

    }

    // 城市筛选
    let activeCity = that.data.activeCity;
    if (activeCity == 0) {
      // 潍坊
      odata.specification_name = '潍坊站';
    } else {
      // 连云港站
      odata.specification_name = '连云港站';
    }
    // getOrderInfoByOrderSn
    mrzzapi.paymall.getOrderListByWhere(odata).then(res => {
      if (res.code == 200) {
        console.log(res)
        that.setData({
          orderList: res.data,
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
      if (app.showDialog('礼盒订单页')) { return };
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