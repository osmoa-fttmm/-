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
    currentquerytype: '',// 珍白因巡游订单查询-查询类型 1 收件人手机号 2 小程序绑定手机号 3 物流单号
    currentquertparam: '',// 珍白因巡游订单查询-查询参数
    activeNames: [],
    orderstateCount: {
      orderNum0: 0,   // 未支付订单数量
      orderNum1: 0,   // 已支付/待发货/待提货订单数量
      orderNum2: 0,   // 已发货订单数量
      orderNum3: 0,   // 已完成/已核销订单数量
      orderNum4: 0,   // 已退款订单数量
    },  // 订单状态数量
    orderstateAmount: {
      orderNum0: 0,   // 未支付订单数量
      orderNum1: 0,   // 已支付/待发货/待提货订单数量
      orderNum2: 0,   // 已发货订单数量
      orderNum3: 0,   // 已完成/已核销订单数量
      orderNum4: 0,   // 已退款订单数量
    },   // 订单状态金额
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

  // 展开收起
  onChangeCollapse(event) {
    let that = this;
    that.setData({
      activeNames: event.detail,
    });
  },

  // 复制文本
  copyText(e) {
    let that = this;
    let text = e.currentTarget.dataset.text;
    app.copyText(text);
  },

  // 跳转查看物流信息
  goLogistics(e) {
    let that = this;
    let num = e.currentTarget.dataset.emscode;
    let phone = e.currentTarget.dataset.mobile;
    wx.navigateTo({
      url: '/packagePerson/pages/poll/index?nu=' + num + '&phone=' + phone,
    })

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

  // 构建查询参数
  createQueryData() {
    let that = this;
    let currentquerytype = that.data.currentquerytype;
    let currentquertparam = that.data.currentquertparam;
    let odata = {};
    if (currentquerytype == 1) {
      odata.mobile = currentquertparam;
    } else if (currentquerytype == 2) {
      let odataFans = {
        phone: currentquertparam
      }
      mrzzapi.fans.getFansInfoByPhone(odataFans).then(res => {
        // console.log(res);
        if (res == null) {
          wx.showToast({
            title: '该手机号未绑定小程序',
            icon: 'none',
            duration: 2000
          });
          return;
        } else {
          let user_id = res.openid;
          odata.user_id = user_id;
        }
      }).catch(err => {
        // console.log(err)
      })
    } else {
      odata.ems_code = currentquertparam;
    }

    // 查询
    that.goOrderList(odata);
  },

  // 计算订单状态数量
  getOrderStateCount(orderInfo) {
    let that = this;
    let orderstateCount = {};
    let orderstateAmount = {};
    let orderstate_0 = 0;
    let orderstate_1 = 0;
    let orderstate_2 = 0;
    let orderstate_3 = 0;
    let orderstate_4 = 0;
    let orderstate_0_amount = 0;
    let orderstate_1_amount = 0;
    let orderstate_2_amount = 0;
    let orderstate_3_amount = 0;
    let orderstate_4_amount = 0;
    for (let i = 0; i < orderInfo.list.length; i++) {
      // console.log(orderInfo.list[i]);
      let orderstate = orderInfo.list[i].orderstate;
      let orderamount = orderInfo.list[i].amount;
      if (orderstate == 0) {
        orderstate_0++;
        orderstate_0_amount += orderamount;
      } else if (orderstate == 1) {
        orderstate_1++;
        orderstate_1_amount += orderamount;
      } else if (orderstate == 2) {
        orderstate_2++;
        orderstate_2_amount += orderamount;
      } else if (orderstate == 3) {
        orderstate_3++;
        orderstate_3_amount += orderamount;
      } else if (orderstate == 4) {
        orderstate_4++;
        orderstate_4_amount += orderamount;
      }
    }
    orderstateCount.orderNum0 = orderstate_0;
    orderstateCount.orderNum1 = orderstate_1;
    orderstateCount.orderNum2 = orderstate_2;
    orderstateCount.orderNum3 = orderstate_3;
    orderstateCount.orderNum4 = orderstate_4;
    orderstateAmount.orderNum0 = orderstate_0_amount;
    orderstateAmount.orderNum1 = orderstate_1_amount;
    orderstateAmount.orderNum2 = orderstate_2_amount;
    orderstateAmount.orderNum3 = orderstate_3_amount;
    orderstateAmount.orderNum4 = orderstate_4_amount;
    that.setData({
      orderstateCount: orderstateCount,
      orderstateAmount: orderstateAmount
    });
    // console.log('orderstateCount');
    // console.log(orderstateCount);
    // console.log('orderstateAmount');
    // console.log(orderstateAmount);
  },

  // 珍白因巡游订单查询
  goOrderList(odata) {
    let that = this;
    mrzzapi.paymall.getOrderListByWhereWithNothingRule(odata).then(res => {
      // console.log(res);
      if (res.code == 200) {
        that.setData({
          orderInfo: res.data,
          isSkeleton: false
        })
        // 计算订单状态数量
        that.getOrderStateCount(res.data);
      } else {
        wx.showToast({
          title: res.msg,
          icon: 'none',
          duration: 2000
        });
      }
    }).catch(err => {
      // console.log(err)
    })
  },


  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    let that = this;
    // 初始化
    that.init();
    let currentquerytype = options.currentquerytype;
    let currentquertparam = options.currentquertparam;
    let isIos = that.store.data.isIos;
    that.setData({
      currentquerytype: currentquerytype,
      currentquertparam: currentquertparam,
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

    })
    // 构建查询参数
    that.createQueryData();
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