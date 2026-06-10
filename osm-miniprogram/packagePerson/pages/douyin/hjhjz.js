import create from '../../../utils/create'
import store from '../../../store/index'
import Notify from '../../utils/notify';
const exchangeGiftsApi = require('../../../apimrzz/modules/exchangeGifts')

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
    baseUrl: 'https://mrzz.osmyxy.com',
    route: {
      getStoreList: '/api/tmp/storemock',
      insertFansTag: '/zfs/fans_tag/insertFansTag',
      changeUserStore: '/zfs/fans/updateUserStore',
      isCsUser:'/api/cs/user/isCsUser/phone/',
      getStoreById:'/api/tmp/getStoreById/store_id/'
    },
    tag: {
      in: 'af2eb90284ae43bd91bacc1d4f26e5eb',
      register: '80e39a49f30d4bdf92ebfe74d879dc9a',
      get: 'f4b9f0501c424f429e3db5019997dcff',
    },
    giftList: [
      {
        id: 'cf009fc1ccf54565aa19d76b5983b9d8',
        name: '【19.9礼包】50元优惠券'
      },
      {
        id: 'ee41a7f7b3764851964ef81291406dba',
        name: '【19.9礼包】50元优惠券'
      },
      {
        id: '1985e931ba8d45438f22fc7e94580851',
        name: '【19.9礼包】深度面部清洁spa'
      },
      {
        id: 'c7797e11c6b14fa7ba46fe42d4f84d2c',
        name: '【19.9礼包】多效面膜+净透润白随行装'
      }
    ],
    showStorePopup: false,  //展示选择门店弹窗
    radio: '',
    // 选择的门店
    selectedStore: {},
    storeList: [],
    pageBackgroundImage: '',
    pageButtonImage: '',
    isCsUser: false,
    csstoreid: '',
  },
  // 获取CS渠道老会员门店信息
  getCsStoreInfo(){
    let that = this;


    let _url = that.data.baseUrl + that.data.route.getStoreById + that.data.csstoreid;
    wx.request({
      url: _url,
      data: {},
      header: { 'content-type': 'application/json' },
      method: 'GET',
      dataType: 'json',
      responseType: 'text',
      success: (result) => {
    
        that.setData({
          selectedStore: result.data
        })
        let _selectedStore = that.data.selectedStore;
        Notify({ type: 'success', message: '您选择的预约门店是：' + _selectedStore.name + '\n门店地址是：' + _selectedStore.address + '\n正在预约中，请稍等', duration: 0 });
        // 变更用户门店
         that.changeUserStore();
      },
      fail: () => { },
      complete: () => { }
    });
  },
  // 是否为CS渠道老会员
  isCsUser(){
    let that = this;
    let _url = that.data.baseUrl + that.data.route.isCsUser + that.store.data.userInfo.phone;
    wx.request({
      url: _url,
      data: {},
      header: { 'content-type': 'application/json' },
      method: 'GET',
      dataType: 'json',
      responseType: 'text',
      success: (result) => {

        if(result.data){
       
          that.setData({
            isCsUser: true,
            csstoreid: result.data.data
          })
        }
      },
      fail: () => { },
      complete: () => { }
    });
  },

  // 获取背景图及按钮图
  getPageImage() {
    let that = this;
    wx.request({
      url: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/json/hjhjz.json',
      data: {},
      header: {'content-type':'application/json'},
      method: 'GET',
      dataType: 'json',
      responseType: 'text',
      success: (result)=>{
       
        that.setData({
          pageBackgroundImage: result.data.pageBackgroundImage,
          pageButtonImage: result.data.pageButtonImage
        });
      },
      fail: ()=>{},
      complete: ()=>{}
    });
  },
  // 获取门店列表
  getStoreList() {
    let that = this;
    let _url = that.data.baseUrl + that.data.route.getStoreList;
    wx.request({
      url: _url,
      data: {},
      header: { 'content-type': 'application/json' },
      method: 'GET',
      dataType: 'json',
      responseType: 'text',
      success: (result) => {
        that.setData({
          storeList: result.data.data
        });
        
        // 设置默认值
        that.setDefaultValue();
      }
    });
  },

  // 变更用户门店,后自动发放奖品并跳转到奖品列表
  changeUserStore() {
    let that = this;
    let _url = that.data.baseUrl + that.data.route.changeUserStore;
    let openid = wx.getStorageSync('openid');
    let _data = {
      openid: openid,
      store_id: that.data.selectedStore.id,
      cs_store: that.data.selectedStore.name,
      store_province: that.data.selectedStore.store_province,
      store_city: that.data.selectedStore.store_city,
      store_area: that.data.selectedStore.store_district
    };
    wx.request({
      url: _url,
      data: _data,
      header: { 'content-type': 'application/json' },
      method: 'POST',
      dataType: 'json',
      responseType: 'text',
      success: (result) => {
        setTimeout(function () {
          // 关闭提示
          Notify.clear();
          // 循环发放礼品
          that.data.giftList.forEach((item, index) => {
            that.autoExchangeGift(openid,item.id);
          });
          // 打上领取标签
          let _user_tag_id = that.data.tag.get;
          that.addTag(_user_tag_id);
          wx.showToast({
            title: '预约成功',
            icon: 'success',
            duration: 2000
          });
          wx.navigateTo({
            url: '/pages/coupon/index?tab=gift&internalPageSource=1&storeid=' + that.data.selectedStore.id,
            success: (result) => {

            },
            fail: () => { },
            complete: () => { }
          });
        }, 3000);
      }
    });
  },
  // 提交选择门店
  onSubmitStore() {
    let that = this;
    let openid = wx.getStorageSync('openid');
    // 关闭选择门店弹窗
    that.onCloseStorePopup();
    let _selectedStore = that.data.selectedStore;
    Notify({ type: 'success', message: '您选择的预约门店是：' + _selectedStore.name + '\n门店地址是：' + _selectedStore.address + '\n正在预约中，请稍等', duration: 0 });
    // 变更用户门店
    that.changeUserStore();
  },

  // 选择门店
  onChangeRadio(event) {
    let that = this;
    that.setData({
      radio: event.detail,
    });
  },

  // 点击门店
  onClickRadio(event) {
    let that = this;
    let _selectedStore = {};
    _selectedStore.id = event.currentTarget.dataset.id;
    _selectedStore.name = event.currentTarget.dataset.name;
    _selectedStore.address = event.currentTarget.dataset.address;
    _selectedStore.store_province = event.currentTarget.dataset.province;
    _selectedStore.store_city = event.currentTarget.dataset.city;
    _selectedStore.store_district = event.currentTarget.dataset.district;
    that.setData({
      selectedStore: _selectedStore
    });
  },

  // 设置默认值
  setDefaultValue() {
    let that = this;
    let _selectedStore = {};
    _selectedStore = that.data.storeList[0];
    let _radio = _selectedStore.name;
    that.setData({
      selectedStore: _selectedStore,
      radio: _radio
    });
  },

  // 展示选择门店弹窗
  showStorePopup() {
    let that = this;
    that.setData({
      showStorePopup: true
    });
  },

  // 关闭选择门店弹窗
  onCloseStorePopup() {
    let that = this;
    that.setData({
      showStorePopup: false
    });
  },

  // 立即预约
  goAppointment() {

    let that = this;
    // 检查参与条件
    that.checkJoin();
    if(that.data.isCsUser){
    
      that.getCsStoreInfo();
    }else{
      // 展示选择门店弹窗
      that.showStorePopup();
    }
  },

  // 检查参与条件
  checkJoin() {
    let that = this;

    // 打上浏览标签
    let _user_tag_id = that.data.tag.in;
    that.addTag(_user_tag_id);

    if (!that.store.data.isVip) {
      wx.showModal({
        title: '提示',
        content: '您还不是粉丝，暂时无法参与活动',
        showCancel: false,
        confirmText: '去注册',
        success(res) {
          if (res.confirm) {
            app.showDialog('抖音广告投放落地页');
          } else {
            wx.navigateTo({
              url: '/pages/home/index',
            })
          }
        },
        complete(res) {
          return false;
        }
      })

    }
    if (that.store.data.isGuide) {
      wx.showModal({
        title: '提示',
        content: '您是工作人员，暂时无法参与活动',
        showCancel: false,
        confirmText: '回到首页',
        success(res) {
          if (res.confirm) {
            wx.switchTab({
              url: '/pages/home/index',
            })
          }
        },
        complete(res) {
          return false;
        }
      })
    }

    return true;
  },

  // 打标签
  addTag(user_tag_id) {
    let that = this;
    let _url = that.data.baseUrl + that.data.route.insertFansTag;
    wx.request({
      url: _url,
      data: {
        user_tag_id: user_tag_id,
        openid: that.store.data.userInfo.openid
      },
      header: { 'content-type': 'application/json' },
      method: 'POST',
      enableHttp2: true,
      dataType: 'json',
      responseType: 'text',
      success: (result) => {
    
      }
    });
  },

  // 自动兑换礼品
  autoExchangeGift(openid, giftId) {
    exchangeGiftsApi.addExchangeGifts(openid, giftId).then(res => {
    }).catch(() => {})
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    let that = this;
    if (options) {
      if (options.source == 'login') {
        // 登录成功后，打上登录标签
        let _user_tag_id = that.data.tag.register;
        that.addTag(_user_tag_id);
      }
    }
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
    app.checkLogin(function () {
      that.getPageImage();
      // 检查参与条件
      if (!that.checkJoin()) { return };
      // 获取门店列表
      that.getStoreList();
      // 是否为CS渠道老会员
      that.isCsUser();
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