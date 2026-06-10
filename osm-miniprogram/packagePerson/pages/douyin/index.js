import create from '../../../utils/create'
import store from '../../../store/index'
const fansApi = require('../../../apimrzz/modules/fans')
const exchangeGiftsApi = require('../../../apimrzz/modules/exchangeGifts')

const app = getApp()

create.Page(store, {

  use: [
    'isVip',          //是否会员
    'isGuide',        //是否导购
  ],
  data: {
    isfail: false,
    pageConfig: '',
    baseUrl: 'mrzz.osmyxy.com',
    needChangeStore: false,
    inviteOpenid: 'oD4jk5CbQw8oD1P1sc96OAGbfwZo',
    isOwnStore: '1',
    isSetStore: '0',
    userId: '',
    mpAuthorization: '',
    hasBuy:0,
    showPage: false,    //显示页面
    isSkeleton: true,   //显示加载屏
    options: {},        //页面参数
    storeList:[],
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

  // 获取页面配置信息
  getPageConfig(storeid) {
    let that = this;
    let _url = 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/json/230812douyin/' + storeid + '.json';
    wx.request({
      url: _url,
      data: {},
      header: { 'content-type': 'application/json' },
      method: 'GET',
      dataType: 'json',
      responseType: 'text',
      success: (result) => {
        that.setData({
          pageConfig: result.data,
          storeList: result.data.storeList,
          isSkeleton: false
        });
      },
      fail: () => {
        app.backToPage('获取失败！');
      },
    });
  },

  // 支付
  onSubmit() {
    let that = this;
    app.checkLogin(function () {
      if (app.showDialog('百货抖音广告投放落地页')) { return };
      let isOut = that.data.storeList.some(item => item == that.store.data.userInfo.storeId)
      if (that.store.data.userInfo) {
        that.setData({
          isOwnStore: that.store.data.userInfo.csStore ? '1' : '0',
          userId: that.store.data.userInfo.id
        })
        if (that.data.isOwnStore == '0' && that.data.isSetStore == '0') {
          // 绑定门店
          that.setFanStore();
        }else{
          if(that.store.data.isGuide){
            wx.showToast({
              title: '工作人员不参加',
              icon: 'error',
              duration: 1000
            });
          }else if(isOut == false){
            app.backToPage('不满足参与');
            // console.log('未命中门店区间');
          }else{
            for (let i = 0; i < that.data.pageConfig.product.length; i++) {
              that.sendGift(that.data.pageConfig.product[i].id);
            }
            wx.showToast({
              title: '领取成功',
              icon: 'success',
              duration: 1000
            });
            wx.navigateTo({
              url: '/pages/coupon/index?tab=gift'
            });
          }

        }
      }
    });
  },

  // 自动兑换函数
  sendGift(giftId) {
    let that = this;
    exchangeGiftsApi.addExchangeGifts(that.store.data.openid, giftId).then(res => {
    }).catch(() => {})
  },

  // 绑定门店
  setFanStore() {
    let that = this;
    fansApi.updateStore(that.store.data.openid, that.data.pageConfig.location.storeid).then(res => {
      if (res.code === 1) {
        that.setData({
          isSetStore: '1'
        })
        that.onSubmit();
      }
    })
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    let that = this;
    let _options = options;
    let isIos = that.store.data.isIos;
    that.setData({
      options: _options,
      platform: {
        isIos: isIos
      }
    });
    // 初始化
    that.init();
    // 隐藏分享
    wx.hideShareMenu();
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
    let _options = that.data.options;
    if(_options && _options.storeid){
      that.getPageConfig(_options.storeid);
    }else{
      // 读取活动信息错误，请重试
      // 不存在，说明该页面未携带参数进入，跳出
      app.backToPage('请重试！');
    }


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

})