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
    ems:{},
    address: '',
    unkonwBoxNum: 0,
    sentCompany:'顺丰速运',
    emsCode:'',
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
    orderGiftBox: [
      {
        _id: 9,
        name: 'T恤 x1'
      },
      {
        _id: 10,
        name: '发光灯牌 x1'
      },
      {
        _id: 11,
        name: '渔夫帽 x1'
      },
      {
        _id: 12,
        name: '抱枕 x1'
      },
      {
        _id: 13,
        name: '月球灯 x1'
      },
      {
        _id: 4,
        name: '人形灯牌 x1'
      },
      {
        _id: 14,
        name: '明信片 x1'
      },
      {
        _id: 15,
        name: '发带 x1'
      },
      {
        _id: 16,
        name: '台历 x1'
      },
      {
        _id: 17,
        name: '胶片 x1'
      },
      {
        _id: 18,
        name: '手机支架 x1'
      },
      {
        _id: 19,
        name: '冰箱贴 x1'
      },
      {
        _id: 20,
        name: '专辑 x1'
      }
    ],
    productIndexOptimization: [], // 礼盒内产品清单
    productGiftIndexOptimization: [], // 礼盒内产品赠品清单
    tagIndexOptimization: [], // 礼盒内周边赠品清单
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

  //点击复制文本
  copyText(e){
    wx.setClipboardData({
      data: e.currentTarget.dataset.address,
      success: function (res) {
        
      }
    })
  },

  // 保存快递信息
  saveEms(){
    let that = this;
    let emsCode = that.data.emsCode;
    let sentCompany = that.data.sentCompany;
    if(!emsCode){
      app.myShowToast('请填写快递公司');
      return;
    }
    if(!sentCompany){
      app.myShowToast('请填写快递单号');
      return;
    }
    wx.request({
      url: 'https://'+that.data.baseUrl+'/api/Shop/updateOrderEms',
      data: {
        orderid: that.data.orderid,
        sentCompany: sentCompany,
        emsCode: emsCode
      },
      header: { 'content-type': 'application/json' },
      method: 'POST',
      dataType: 'json',
      responseType: 'text',
      success: (result) => {
        if(result.data.code == 200){
          app.myShowToast('保存成功');
          that.updateOrderStatus(that.data.orderInfo.orderno);

        }else{
          app.myShowToast(result.data.msg);
        }
      }
    });
  },

    // 更新订单信息为已发货
    updateOrderStatus(orderno){
      let that = this;
      let _orderno = orderno;
      wx.request({
        url: 'https://' + that.data.baseUrl + '/api/Shop/updateOrderStatus',
        data: {
          orderno: _orderno,
          orderstatus:'3'
        },
        header: { 'content-type': 'application/json'  },
        method: 'POST',
        success: (result) => {
          if (result.data.code == 200) {
            wx.showToast({
              title: '发货成功',
              icon: 'success',
              duration: 2000
            })
            that.getOrderInfo(that.data.orderInfo.id);
          }
        },
        fail: () => { },
        complete: () => { }
      });
    },

    // 扫码核销
    scanCode() {
      let that = this;
      wx.scanCode({
        onlyFromCamera: true,
        success(res) {
          if (res.result) {
            that.updateOrderStatus(res.result);
          } else {
            app.myShowToast('扫码失败');
          }
        }
      })
    },

  // 1.获取产品清单列表 static
  getProductList() {
    let that = this;
    wx.request({
      url: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/json/productIndexOptimization.json',
      data: {},
      header: { 'content-type': 'application/json' },
      method: 'GET',
      dataType: 'json',
      responseType: 'text',
      success: (result) => {
        that.setData({
          productIndexOptimization: result.data.productIndexOptimization
        });
      },
      fail: () => { },
      complete: () => { }
    });
  },

  // 2.获取产品赠品列表 static
  getProductGiftList() {
    let that = this;
    wx.request({
      url: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/json/productGiftIndexOptimization.json',
      data: {},
      header: { 'content-type': 'application/json' },
      method: 'GET',
      dataType: 'json',
      responseType: 'text',
      success: (result) => {
        that.setData({
          productGiftIndexOptimization: result.data.productgiftIndexOptimization
        });
      },
      fail: () => { },
      complete: () => { }
    });
  },

  // 3.获取周边赠品列表 static
  getTagGiftList() {
    let that = this;
    wx.request({
      url: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/json/tagIndexOptimization.json',
      data: {},
      header: { 'content-type': 'application/json' },
      method: 'GET',
      dataType: 'json',
      responseType: 'text',
      success: (result) => {
        that.setData({
          tagIndexOptimization: result.data.tagIndexOptimization
        });
      },
      fail: () => { },
      complete: () => { }
    });
  },

  // 计算盲盒周边数量
  countUnkonwBoxNum() {
    let that = this;
    let price = that.data.orderInfo.price;
    let hasMusic = that.data.orderInfo.hasMusic;
    let unkonwBoxNum = 0;
    if (price >= 299 && price < 699) {
      unkonwBoxNum = 1;
    } else if (price >= 699 && price < 1499) {
      unkonwBoxNum = 2;
    } else if (price >= 1499 && price < 1888) {
      unkonwBoxNum = 3;
    } else if( price >= 1888 && hasMusic) {
      unkonwBoxNum = 1;
    }else if( price >= 1888 && !hasMusic) {
      unkonwBoxNum = 3;
    }else {
      unkonwBoxNum = 0;
    }
    that.setData({
      unkonwBoxNum: unkonwBoxNum
    });
  },

  // 获取订单信息
  getOrderInfo(orderid) {
    let that = this;
    wx.request({
      url: 'https://' + that.data.baseUrl + '/api/Shop/getOrderInfo/id/' + orderid,
      data: {},
      header: { 'content-type': 'application/json' },
      method: 'GET',
      dataType: 'json',
      responseType: 'text',
      success: (result) => {
    
        that.setData({
          orderInfo: result.data.data.data,
          address: result.data.data.data.name + ',' + result.data.data.data.phone + ',' + result.data.data.data.addressone + result.data.data.data.addresstwo,
          isSkeleton: false
        });
        if(result.data.data.data.orderstatus == '3'){
          that.getExpressInfo(result.data.data.data.id);
        }
        that.countJsonDeserialization();
        that.countUnkonwBoxNum();
      },
      fail: () => { },
      complete: () => { }
    });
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
            ems: result.data.data.data
          });
        }
      });
    },

  // 将订单列表中得商品去除转义字符\以及&amp; copilot yyds
  countJsonDeserialization() {
    let that = this;
    let orderInfo = that.data.orderInfo;
    orderInfo.productidsParse = [];
    let productids = JSON.parse(orderInfo.productids);
    for (let j = 0; j < productids.length; j++) {
      let productid = {};
      productid = productids[j];
      productid.productname = productid.productname.replace(/&amp;/g, '&');
      orderInfo.productidsParse.push(productid);
    }
    orderInfo.ordergiftrecordidsParse = [];
    let ordergiftrecordids = JSON.parse(orderInfo.ordergiftrecordids);
    for (let j = 0; j < ordergiftrecordids.length; j++) {
      let ordergiftrecordid = {};
      ordergiftrecordid = ordergiftrecordids[j];
      orderInfo.ordergiftrecordidsParse.push(ordergiftrecordid);
    }
    that.setData({
      orderInfo: orderInfo
    });
  },

  // 核销订单
  writeOffOrder() {
    let that = this;
  },

  // 确认发货
  confirmSend() {
    let that = this;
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
    // 1.获取产品清单列表 static
    that.getProductList();
    // 2.获取产品赠品列表 static
    that.getProductGiftList();
    // 3.获取周边赠品列表 static
    that.getTagGiftList();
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