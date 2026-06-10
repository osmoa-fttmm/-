import create from '../../../utils/create'
import store from '../../../store/index'

const app = getApp()

create.Page(store, {

  use: [

  ],

  /**
   * 页面的初始数据
   */
  data: {
    baseUrl: 'mrzz.osmyxy.com',  // url请求base url mrzzgzh.osmyxy.com 
    content:'1',
    page:1,
    size:5,
    lastpage:1,
    operationArray:[
      {
        buttonIndex:1,
        name:'全部'
      },
      {
        buttonIndex:2,
        name:'待快递'
      },
      {
        buttonIndex:3,
        name:'待核销'
      },
      {
        buttonIndex:4,
        name:'已发货'
      },
      {
        buttonIndex:5,
        name:'已核销'
      },
      {
        buttonIndex:6,
        name:'已退款'
      }
    ],
    defaultIndex:1,
    isNull:false,
    storeOrderList:[],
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
  clickNav(e){
    let that =this;
    // id = 1 全部
    // id = 2 待快递
    // id = 3 待核销
    // id = 4 已发货
    // id = 5 已核销
    // id = 6 已退款
    that.setData({
      defaultIndex:e.currentTarget.dataset.id,
      isSkeleton: true
    })
    that.getShopOrderList();
  },

  // 翻页 
  nextPage(){
    let that = this;
    if (that.data.page < that.data.lastpage){
      that.setData({
        page: that.data.page + 1
      })
      that.getShopOrderList();
    }
  },

  // 上一页
  lastPage(){
    let that = this;
    if (that.data.page > 1) {
      that.setData({
        page: that.data.page - 1
      })
      that.getShopOrderList();
    }
  },

  // 跳转到商品详情页
  toOrderDetail(e) {
    let that = this;
    let orderid = e.currentTarget.dataset.orderid;
    wx.navigateTo({
      url: '/packagePerson/pages/shop/baorderDetail?orderid=' + orderid,
      success: (result) => {

      },
      fail: () => { },
      complete: () => { }
    });
  },
  goems(){
    app.myShowToast('开发中，预计完成时间2023年4月8日');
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

  // 更新订单信息为已核销
  updateOrderStatus(orderno){
    let that = this;
    let _orderno = orderno;
    wx.request({
      url: 'https://' + that.data.baseUrl + '/api/Shop/updateOrderStatus',
      data: {
        orderno: _orderno,
        orderstatus:'4'
      },
      header: { 'content-type': 'application/json'  },
      method: 'POST',
      success: (result) => {
        if (result.data.code == 200) {
          wx.showToast({
            title: '核销成功',
            icon: 'success',
            duration: 2000
          })
          that.getShopOrderList();
        }
      },
      fail: () => { },
      complete: () => { }
    });
  },

  // 分页查询该门店下的订单
  getShopOrderList(){
    let that = this;

    let _storeId = that.store.data.userInfo.storeId;
    let _city = '';
    if(_storeId == 'f557f736cb9248a1ae6ee910b29d6ecb'){
      _city = '济南';
    }else if (_storeId == 'a1fce22ef7714de59c24baedb6fce52f'){
      _city = '成都';
    }else{
      wx.showToast({
        title: '所在门店不参与，正在返回我的',
        icon: 'none',
        duration: 2000,
        success:()=>{
          that.setData({
            isSkeleton: false
          })
          setTimeout(() => {
            wx.switchTab({
              url: '/pages/personal/index',
            })
          }, 2000);
        }
      });

    }
    let _status = that.data.defaultIndex;
    let sent = '';
    let orderstatus = '';
    if(_status == 1){

      orderstatus = '';
    }else if(_status == 2){
      orderstatus = '1';
      sent = '邮寄';
    }else if(_status == 3){
      orderstatus = '1';
      sent = '门店自提';
    }else if(_status == 4){

      orderstatus = '3';
    }else if(_status == 5){
    
      orderstatus = '4';
    }else if(_status == 6){
   
      orderstatus = '2';
    }else{
      wx.showToast({
        title: '系统错误，正在返回我的',
        icon: 'none',
        duration: 2000,
        success:()=>{
          that.setData({
            isSkeleton: false
          })
          setTimeout(() => {
            wx.switchTab({
              url: '/pages/personal/index',
            })
          }, 2000);
        }
      });
    }
    let data = {
      cityName:_city,
      page:that.data.page,
      size:that.data.size,
      orderstatus:orderstatus,
      sent:sent
    }

    wx.request({
      url: 'https://' + that.data.baseUrl + '/api/Shop/storeOrderList',
      data: data,
      header: { 'content-type': 'application/json' },
      method: 'POST',
      dataType: 'json',
      responseType: 'text',
      success: (result) => {
        let isNull = false;
        if (result.data.data.data.length == 0){
          that.setData({
            storeOrderList: [],
            lastpage: result.data.data.totalPage,
            isNull : isNull,
            isSkeleton: false
          })
        }else{
          that.setData({
            storeOrderList: result.data.data.data,
            lastpage: result.data.data.totalPage,
            isNull : true,
            isSkeleton: false
          })
          that.countJsonDeserialization();
        }
      },
      fail: () => { },
      complete: () => { }
    });
  },

    // 将订单列表中得商品去除转义字符\以及&amp; copilot yyds
    countJsonDeserialization() {
      let that = this;
      let _orderIndex = that.data.storeOrderList;
      for (let i = 0; i < _orderIndex.length; i++) {
        _orderIndex[i].productidsParse = [];
        let _productids = _orderIndex[i].productids;
        for (let j = 0; j < _productids.length; j++) {
          let _productid = {};
          _productid = _productids[j];
          _productid.productname = _productid.productname.replace(/&amp;/g, '&');
          _orderIndex[i].productidsParse.push(_productid);
        }
      }
      that.setData({
        storeOrderList: _orderIndex
      });
  
    },

      // 打开企业微信客服
  showCustomerServiceChat() {
    // 上报contact_customer_service事件
    let that = this;
    wx.openCustomerServiceChat({
      extInfo: { url: 'https://work.weixin.qq.com/kfid/kfcef9c120ca04ca8b6' },
      corpId: 'wwc0567604d533d582',
      showMessageCard: true,
      sendMessageTitle: '账户信息',
      sendMessagePath: 'packagePerson/pages/Custom/userInfo?nickName=' + that.store.data.userInfo.nickName + '&phone=' + that.store.data.userInfo.phone + '&id=' + that.store.data.userInfo.id + '&memberCode=' + that.store.data.userInfo.memberCode,
      sendMessageImg: 'https://mmbiz.qpic.cn/mmbiz_jpg/QMbMDviasJAcLpxLQ55srVoiawtF7fZZb9AeMn9gZuFJFAH54Vpwle3lJbIZx3ViarbcFNs9hIVG4icD4CNHD6evvg/0',
      success(res) { },
      fail(res) { },
      complete(res) { },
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
      if (app.showDialog('礼盒门店订单页')) { return };
      that.getShopOrderList();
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