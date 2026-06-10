import create from '../../../utils/create'
import store from '../../../store/index'
import mrzzapi from '../../../apimrzz/mrzzapi'
const app = getApp()

create.Page(store, {

  use: [
    'isGuide',        //是否导购
  ],
  /**
   * 页面的初始数据
   */
  data: {
    storeName: '', // 门店名称
    guideInfo: {}, // 导购信息
    todaySalesOverview: {}, // 今日销售概况
    baseUrl: 'mrzz.osmyxy.com',  // url请求base url mrzzgzh.osmyxy.com
    funcList: [
      [
        {
          name: '创建销售单',
          icon: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/044e5796-813d-4612-85b1-d5fea6928f18.png',
          funcName: 'addOrder'
        },
        {
          name: '销售分析',
          icon: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/1266d8dc-fb99-4849-8d72-1d2d371509fb.png',
          funcName: 'dataAnalysis'
        }

      ],
      [
        {
          name: '门店销售单',
          icon: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/1489e6ad-cbfa-48e6-8fee-4e2de31bfd97.png',
          funcName: 'storeOrder',
        },
        {
          name: '门店顾客',
          icon: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/25fb1922-d83e-4774-b7bc-2759806361b3.png',
          funcName: 'storeCustomer'
        }
      ]
    ],
    funcArray: [1, 2],
    funcItemArray: [1, 2],
    iconUrl: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/644267c7-2b49-4ebc-8995-ae2c16704c6c.png',
    showPage: false,     //显示页面
    isSkeleton: true,   //显示加载屏
    showChangeProductMode: false, // 显示切换商品库模式弹窗
    productModeActions: [
      {
        name: '厂家商品库',
        subname: '仅从厂家商品库中识别商品',
      },
      {
        name: '门店商品库',
        subname: '从门店商品库中识别商品',
      },
      {
        name: '厂家+门店商品库',
        subname: '优先展示门店商品库中的商品'
      }
    ],
    isHaveProductMa: false,
    currentProductMode: '1',
    currentProductModeText: '仅识别厂家商品库',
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

  // 改变商品库识别模式
  changeProductMode() {
    let that = this;
    let isHaveProductMa = that.data.isHaveProductMa
    if (!isHaveProductMa) {
      return
    }
    that.setData({
      showChangeProductMode: true
    });
  },

  // 关闭改变商品库识别模式弹窗
  onCloseChangeProductMode() {
    let that = this;
    that.setData({
      showChangeProductMode: false
    });
  },

  onSelectChangeProductMode(event) {
    let that = this
    let name = event.detail.name
    let currentProductMode = '1'
    let currentProductModeText = '仅识别厂家商品库'
    if (name == '厂家商品库') {

    }
    if (name == '门店商品库') {
      currentProductMode = '2'
      currentProductModeText = '仅识别门店商品库'
    }
    if (name == '厂家+门店商品库') {
      currentProductMode = '3'
      currentProductModeText = '识别厂家+门店商品库，优先展示门店'
    }

    // 更新商品识别模式

    that.setData({
      currentProductMode: currentProductMode,
      currentProductModeText: currentProductModeText
    })

    that.updateProductMode()
  },

  // 更新商品识别模式
  updateProductMode() {
    let that = this
    let odata = {
      storeId: that.store.data.userInfo.storeId,
      type: that.data.currentProductMode
    }

    mrzzapi.crm.updateProductMode(odata).then(res => {
      if (res.code == 200) {

      }
    })
  },

  // 获取商品识别模式
  getProductMode() {
    let that = this
    let odata = {
      storeId: that.store.data.userInfo.storeId
    }
    mrzzapi.crm.getProductMode(odata).then(res => {
      if (res.code == 200) {
        let mode = res.data
        let currentProductMode = '1'
        let currentProductModeText = '仅识别厂家商品库'
        if (mode == '1') {

        }
        if (mode == '2') {
          currentProductMode = '2'
          currentProductModeText = '仅识别门店商品库'
        }
        if (mode == '3') {
          currentProductMode = '3'
          currentProductModeText = '识别厂家+门店商品库，优先展示门店'
        }
        that.setData({
          currentProductMode: currentProductMode,
          currentProductModeText: currentProductModeText
        })
      }
    })
  },

  // 是否有商品库自定义权限
  isHaveMa() {
    let that = this
    let odata = {
      storeId: that.store.data.userInfo.storeId,
      type: '8'
    }
    mrzzapi.crm.isHaveMa(odata).then(res => {
      if (res.code == 200) {
        that.setData({
          isHaveProductMa: res.data == '2' ? false : true
        })
      }
    })
  },

  // 跳转品牌商品库
  brandProduct() {
    wx.navigateTo({
      url: '/packagePerson/pages/CS/brandProduct',
    });
  },

  // 跳转门店商品库
  storeProduct() {
    wx.navigateTo({
      url: '/packagePerson/pages/CS/storeProduct',
    });
  },


  // 跳转到创建销售单页面
  addOrder() {
    wx.navigateTo({
      url: '/packagePerson/pages/CS/addOrder',
    });
  },

  // 跳转到销售分析页面
  dataAnalysis() {
    wx.navigateTo({
      url: '/packagePerson/pages/CS/sellData',
    });
  },

  // 跳转到门店销售单页面
  storeOrder() {
    wx.navigateTo({
      url: '/packagePerson/pages/CS/order',
    });
  },

  // 跳转到门店顾客页面
  storeCustomer() {
    // 提示功能暂未开放
    wx.navigateTo({
      url: '/packagePerson/pages/CS/customer',
    });
  },

  // 获取今日销售概览
  getTodaySalesOverview() {

    let that = this;
    let _storeId = that.store.data.userInfo.storeId;

    wx.request({
      url: 'https://' + that.data.baseUrl + '/api/Diyorder/getTodayOrderInfo/storeId/' + _storeId,
      method: 'GET',
      header: {
        'content-type': 'application/json'
      },
      success(res) {
        if (res.data.code == 200) {
          that.setData({
            todaySalesOverview: res.data.data,
            isSkeleton: false
          });
        }
      },
      fail(res) {
        wx.showToast({
          title: '网络异常或服务器异常，请稍后再试',
          icon: 'none',
          image: '',
          duration: 1500,
          mask: false
        });
      }
    });
  },

  // 获取导购姓名
  getGuideName() {
    let that = this;
    let _phone = that.store.data.userInfo.phone;
    wx.request({
      url: 'https://' + that.data.baseUrl + '/api/Diyorder/getClerkInfoByTelephone2/telephone/' + _phone,
      method: 'GET',
      header: {
        'content-type': 'application/json'
      },
      success(res) {
        if (res.data.code == 200) {
          that.setData({
            storeName: that.store.data.userInfo.csStore,
            guideInfo: res.data.data.data.list
          });
        }
      },
      fail(res) {
        wx.showToast({
          title: '网络异常或服务器异常，请稍后再试',
          icon: 'none',
          image: '',
          duration: 1500,
          mask: false
        });
      }
    });
  },

  // 打开企业微信客服
  showCustomerServiceChat() {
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

  // 前往积分商城
  gitfMall() {
    wx.navigateTo({
      url: '/packagePerson/pages/CS/integralMall',
    });
  },

  // 编辑积分商城（敬请期待）
  editGiftMall() {
    wx.showToast({
      title: '敬请期待',
      icon: 'none',
      duration: 2000
    });
  },

  addActivity() {
    wx.showToast({
      title: '敬请期待',
      icon: 'none',
      duration: 2000
    });
  },
  activityList() {
    wx.navigateTo({
      url: '/packagePerson/pages/CS/activityList',
    });
  },
  addCoupon() {
    wx.showToast({
      title: '敬请期待',
      icon: 'none',
      duration: 2000
    });
  },
  couponList() {
    wx.showToast({
      title: '敬请期待',
      icon: 'none',
      duration: 2000
    });
  },

  // 查询是否具备商品库自定义权限


  // 查询商品库模式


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
      if (app.showDialog('开单助手首页')) { return };
      that.getTodaySalesOverview();
      that.getGuideName();
      that.getProductMode();
      that.isHaveMa();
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