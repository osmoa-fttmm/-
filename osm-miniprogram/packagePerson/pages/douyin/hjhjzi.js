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
    },
    tag: {
      in: '0d041c92db2649a3bf9aae08ddbf43ce',
      register: '2f6505f085534e0385632679ea54d764',
      get: '7d8f470fca4e40ba983a53094cb54baf',
    },
    giftList: [],
    showStorePopup: false,  //展示选择门店弹窗
    radio: '',
    // 选择的门店
    selectedStore: {},
    storeList: [],
    qrcode: '',
    showQrcode: false,
    pageBackgroundImage: '',
    pageButtonImage: '',
  },

    // 获取背景图及按钮图
    getPageImage() {
      let that = this;
      wx.request({
        url: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/json/hjhjzi.json',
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

  // 获取门店对应的礼品
  getGiftList() {
    let that = this;
    let _url = that.data.baseUrl + '/api/tmp/getPrizeByStoreId/store_id/'+that.store.data.userInfo.storeId;
    wx.request({
      url: _url,
      data: {},
      header: { 'content-type': 'application/json' },
      method: 'GET',
      dataType: 'json',
      responseType: 'text',
      success: (result) => {
        that.setData({
          giftList: result.data
        });
      }
    });
  },
    // 关闭选择门店弹窗
    onCloseStorePopup() {
      let that = this;
      that.setData({
        showQrcode: false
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
  // 展示二维码弹窗
  showQrcode(storeid){
    // 获取对应门店的二维码
    let that = this;
    let _url = that.data.baseUrl + '/api/tmp/getQrcodeByStoreId/store_id/'+storeid;
    wx.request({
      url: _url,
      data: {},
      header: { 'content-type': 'application/json' },
      method: 'GET',
      dataType: 'json',
      responseType: 'text',
      success: (result) => {  
      
        that.setData({
          qrcode: result.data,
          showQrcode: true
        });
      }
    });
  },

  // 变更用户门店,后自动发放奖品并调整
  changeUserStore() {
    let that = this;
    let openid = wx.getStorageSync('openid');
    // 循环发放礼品
    that.data.giftList.forEach((item, index) => {
      that.autoExchangeGift(openid,item.id);
    });
    // 打上领取标签
    let _user_tag_id = that.data.tag.get;
    that.addTag(_user_tag_id);
    wx.showToast({
      title: '领取成功',
      icon: 'success',
      duration: 2000
    });
    wx.navigateTo({
      url: '/pages/coupon/index?tab=gift',
      success: (result) => {

      },
      fail: () => { },
      complete: () => { }
    });
  },

  // 自动兑换礼品
  autoExchangeGift(openid, giftId) {
    exchangeGiftsApi.addExchangeGifts(openid, giftId).then(res => {
    }).catch(() => {})
  },
  // 提交选择门店
  onSubmitStore() {
    let that = this;
    let openid = wx.getStorageSync('openid');
    // 关闭选择门店弹窗
    that.onCloseStorePopup();
    let _selectedStore = that.data.selectedStore;
    Notify({ type: 'success', message: '您选择的预约门店是：' + _selectedStore.name + '\n门店地址是：' + _selectedStore.address + '\n长按保存或截图保存二维码进群领福利', duration: 0 });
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
    // 获取门店对应的礼品
    that.getGiftList();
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
    // 展示选择门店弹窗
    // that.showStorePopup();
    that.changeUserStore();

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
            app.showDialog('百货朋友圈广告投放页');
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
    if(
      that.store.data.userInfo.storeId == '8e91afe2b80049f896c271d50bf55a3f' ||
      that.store.data.userInfo.storeId == 'cf329e7cd8f3463c9df2ed547a923268' ||
      that.store.data.userInfo.storeId == 'e48ffa72de1f4858bd4b48c839552285' ||
      that.store.data.userInfo.storeId == '8f3e1295ad104b649e3aec6bebd09eb5' 
    ){}else{
      wx.showModal({
        title: '提示',
        content: '门店专属活动，暂时无法参与活动',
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

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    let that = this;
    if (options.source == 'login') {
      // 登录成功后，打上登录标签
      let _user_tag_id = this.data.tag.register;
      that.addTag(_user_tag_id);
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
      // that.getStoreList();
      // 获取门店对应的礼品
      that.getGiftList();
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