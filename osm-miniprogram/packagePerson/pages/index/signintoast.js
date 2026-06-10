import create from '../../../utils/create'
import store from '../../../store/index'
import mrzzapi from '../../../apimrzz/mrzzapi'
const fansApi = require('../../../apimrzz/modules/fans')
const app = getApp()

create.Page(store, {

  use: [
    'isVip',          //是否会员
    'isGuide',        //是否导购
  ],

  /**
   * 页面的初始数据
   */
  data: {
    showPage: false,     //显示页面
    isSkeleton: true,   //显示加载屏
    currentOptions: {},  // 页面初始参数
    scanStoreInfo: {},  // 扫码信息
    mpAuthorization: '',  // 后台接口授权
    isBindStore: false,   // 是否绑定门店
    bindStoreId: '',   // 绑定门店id
    isSignSuccess: false,   // 是否签到成功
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
  

  // 获取消费者门店信息
  getUserStoreIdInfo() {
    let that = this;
    // 获取成功后，将消费者门店设置为全局变量中的门店
    let csStore = that.store.data.userInfo.csStore;
    if(csStore != null && csStore != undefined && csStore != ''){
      that.setData({
        isBindStore: true,
        bindStoreId: that.store.data.userInfo.storeId
      })
      // 新增签到记录
      that.addSigninRecord();
    }else{
      that.setData({
        isBindStore: false
      })
      // 绑定门店
      that.setFanStore();
    }

  },

  // 绑定门店
  setFanStore() {
    let that = this;
    fansApi.updateStore(that.store.data.openid, that.data.scanStoreInfo.store_id).then(res => {
      if (res.code === 1) {
        that.setData({
          isBindStore: true,
          bindStoreId: that.data.scanStoreInfo.store_id
        })
        // 新增签到记录
        that.addSigninRecord();
      }
    })
  },

  // 新增签到记录
  addSigninRecord() {
    let that = this;
    let odata = {
      'activityid' : '966b3aa9d19149d084f0bd4c9e410001',
      'activityname' : '德州CS门店宁津盐百剖蚌取珠签到活动',
      'userid' : that.store.data.userInfo.openid,
      'storeid' : that.data.bindStoreId,
    }
    mrzzapi.cs.addRecord(odata).then(res => {
      if (res.code == 200) {
        that.setData({
          isSignSuccess: true,
          isSkeleton: false
        })
      }else{
        wx.showToast({
          title: '签到失败',
          icon: 'none',
          duration: 2000
        })
        that.setData({
          isSkeleton: false
        })
      }
    });
  },

  // 跳转首页
  goHome() {
    let that = this;
    let _link = '/pages/home/index';
    wx.switchTab({
      url: _link,
    })
  },

  // 获取二维码详情
  getQrcodeInfo() {
    let that = this;
    if (!that.data.currentOptions.scene) {
      wx.showToast({
        title: '请重试！',
        icon: 'fail',
        image: '',
        duration: 1500,
        mask: false,
        success: (result)=>{
          that.goHome(); 
        }
      });
      return;
    }
    let _odata = {
      id: that.data.currentOptions.scene
    }
    mrzzapi.qr.getGenerateQrCodeDetail(_odata).then(res => {
      if (res.code == 200) {
        // console.log('获取二维码详情');
        // console.log(res.data);
        that.setData({
          scanStoreInfo: res.data
        });
        // 如果消费者没有门店，则自动绑定门店
        that.setFanStore();
      }
    });
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    let that = this;
    that.init();
    let currentOptions = options;
    let isIos = that.store.data.isIos;
    that.setData({
      currentOptions: currentOptions,
      platform: {
        isIos: isIos
      }
    })
  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady() {
    let that = this;
    app.checkLogin(function () {
      if (app.showDialog('活动签到页')) { return };
      // 维护消费者门店信息
      that.getUserStoreIdInfo();
      // 获取二维码详情
      that.getQrcodeInfo();
    });
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {
    let that = this;
    // 初始化
    that.init();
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