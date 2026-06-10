import create from '../../../utils/create'
import store from '../../../store/index'

const app = getApp()

create.Page(store, {

  use: [
    'isGuide',        //是否导购
  ],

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
        name:'正常'
      },
      {
        buttonIndex:3,
        name:'草稿'
      },
      {
        buttonIndex:4,
        name:'删除'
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
    that.setData({
      defaultIndex:e.currentTarget.dataset.id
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
    let _id = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: '/packagePerson/pages/CS/orderDetail?id=' + _id,
      success: (result) => {

      },
      fail: () => { },
      complete: () => { }
    });
  },

  // 变更订单状态
  updateOrderStatus(e){
    let that = this;
    let _id = e.currentTarget.dataset.id;
    let _orderstatus = e.currentTarget.dataset.orderstatus;
    wx.request({
      url: 'https://' + that.data.baseUrl + '/api/Diyorder/updateOrderStatus',
      data: {
        id: _id,
        orderstatus:_orderstatus
      },
      header: { 'content-type': 'application/json'  },
      method: 'POST',
      success: (result) => {
        if (result.data.code == 200) {
          wx.showToast({
            title: '变更成功',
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
    let _status = that.data.defaultIndex;
    let orderstatus = '';
    if(_status == 1){
      orderstatus = '';
    }else if(_status == 2){
      orderstatus = '1';
    }else if(_status == 3){
      orderstatus = '0';
    }else if(_status == 4){
      orderstatus = '2';
    }else{
      wx.showToast({
        title: '系统错误，正在返回我的',
        icon: 'none',
        duration: 2000,
        success:()=>{

          // setTimeout(() => {
          //   wx.switchTab({
          //     url: '/pages/personal/index',
          //   })
          // }, 2000);
        }
      });
    }
    let data = {
      page:that.data.page,
      size:that.data.size,
      orderstatus:orderstatus,
      storeId:_storeId
    }

    wx.request({
      url: 'https://' + that.data.baseUrl + '/api/Diyorder/storeOrderList',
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
            isNull : isNull
          })
        }else{
          that.setData({
            storeOrderList: result.data.data.data,
            lastpage: result.data.data.totalPage,
            isNull : true,
            isSkeleton: false
          })
        }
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
      if (app.showDialog('开单助手门店订单查询页')) { return };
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