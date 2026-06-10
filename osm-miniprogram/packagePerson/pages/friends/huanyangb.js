import create from '../../../utils/create'
import store from '../../../store/index'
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
      getPageConfig: '/api/tmp/huanyangGetPageConfig/isFrom/',
      getCityAndDistrictList:'/api/huanyang.Zfsstorehy/getCityAndDistrictList',
      changeUserStore: '/zfs/fans/updateUserStore',
      getRecordByZfsStoreId: '/api/huanyang.Zfsstorehy/getRecordByZfsStoreId',
      getRecordCountByName:'/api/huanyang.Zfsstorehy/getRecordCountByName'
    },
    ruleList: [
      '①领取成功后，需确定您所在地附近欧诗漫门店，前往所在地欧诗漫专柜付款后领取奖品；若当地无欧诗漫专柜则无法参与活动。',
      '②本活动为限时活动，代金券使用时间5/15-5/31,过时作废，9.9元预付款自动返回原账户。',
      '③前往百货专柜核销30元代金券、珍源焕颜水20ml、珍源焕颜乳15ml任意一项，则9.9元预付款不予退回。',
      '④代金券购仅可购买珍源焕颜及珍源澈润系列产品，可与店铺活动同享。'
    ],
    isFrom: 'default',
    pageConfig:{},
    isBindStore:false,      // 是否已绑定门店
    showStorePopup:false,   // 展示选择门店弹窗
    fieldValue:'',
    options : [],
    show: false,
    cascaderIndex:0,
    cascaderValue: '',
    giftList: [
      {
        id: 'f07a173c409d49cdb9617679ba34276c',
        name: '30元无门槛代金券',
      },
      {
        id: '270c733f1b984e83a752a75e218cb5c9',
        name: '水乳双件套（新品珍源焕颜水20ml+新品珍源焕颜乳15ml）',
      }
    ]
  },

  onClick() {
    this.setData({
      show: true,
    });
  },

  onClose() {
    let that = this;
    that.setData({
      show: false,
    });
  },

  onFinish(e) {
    let that = this;

    let _cascaderValue = e.detail.value;
    let _selectedOptions = e.detail.selectedOptions
    let _fieldValue = _selectedOptions
        .map((option) => option.text)
        .join('/');
    that.setData({
      fieldValue : _fieldValue,
      cascaderValue: _cascaderValue,
    })
  },

  // 关闭选择门店弹窗
  onCloseStorePopup() {
    let that = this;
    that.setData({
      showStorePopup: false
    });
  },

  // 领取奖品
  getPrice(){
    let that = this;
    // 是否已经绑定了门店
    if (that.data.isBindStore) {
      // 直接发放奖品
      let openid = wx.getStorageSync('openid');
      that.data.giftList.forEach((item, index) => {
        that.autoExchangeGift(openid,item.id);
      });
      // 提示发放成功
      wx.showToast({
        title: '领取成功',
        icon: 'success',
        duration: 2000
      })
      // 跳转到我的兑换记录页面
      setTimeout(function () {
        wx.navigateTo({
          url: '/pages/coupon/index?tab=gift'
        });
      }, 2000)


    }else{
      // 弹出选择门店弹窗
      if (!that.store.data.userInfo.csStore) {
        that.setData({
          showStorePopup: true
        })
        return
      }else{
        that.setData({
          isBindStore:true
        })
        that.getPrice();
      }
    }
  },

  // 自动兑换礼品
  autoExchangeGift(openid, giftId) {
    exchangeGiftsApi.addExchangeGifts(openid, giftId).then(res => {
    }).catch(() => {})
  },

  // 返回其他页面
  goOut(content, confirmText, url) {
    let that = this;
    wx.showModal({
      title: '提示',
      content: content,
      showCancel: false,
      confirmText: confirmText,
      success(res) {
        if (res.confirm) {
          wx.switchTab({
            url: url,
          })
        }
      }
    })
  },

  // 获取可选门店列表
  getCityAndDistrictList(){
    let that = this;
    let _url = that.data.baseUrl + that.data.route.getCityAndDistrictList;
    wx.request({
      url: _url,
      data: {},
      header: {'content-type':'application/json'},
      method: 'GET',
      dataType: 'json',
      responseType: 'text',
      success: (result)=>{
     
        let _options = result.data.data;
        that.setData({
          options : _options
        })
      }
    });
  },

  // 绑定门店
  onSubmitStore(){
    // 判断fieldValue是否为空
    let that = this;
    if (!that.data.fieldValue) {
      wx.showToast({
        title: '请选择门店',
        icon: 'none',
        duration: 2000
      })
      return
    }
    // 获取门店信息后变更用户门店
    that.changeUserStore();
  },

  // 获取门店信息后变更用户门店
  changeUserStore() {
    let that = this;
    let _url = that.data.baseUrl + that.data.route.changeUserStore;
    let openid = wx.getStorageSync('openid');
    wx.request({
      url: that.data.baseUrl + that.data.route.getRecordByZfsStoreId,
      data: {
        zfsStoreId: that.data.cascaderValue
      },
      header: {'content-type':'application/json'},
      method: 'POST',
      dataType: 'json',
      responseType: 'text',
      success: (result)=>{
        let _data = {
          openid: openid,
          store_id: result.data.data.zfsStoreId,
          cs_store: result.data.data.name,
          store_province: result.data.data.province,
          store_city: result.data.data.city,
          store_area: result.data.data.area
        };
        wx.request({
          url: _url,
          data: _data,
          header: { 'content-type': 'application/json' },
          method: 'POST',
          dataType: 'json',
          responseType: 'text',
          success: (result) => {
            // 提示选择门店成功
            wx.showToast({
              title: '选择门店成功',
              icon: 'success',
              duration: 2000
            })
            // 关闭选择门店弹窗
            that.setData({
              showStorePopup: false,
              isBindStore: true
            })
            that.getPrice();
          }
        });
      },
      fail: ()=>{},
      complete: ()=>{}
    });
  },


  // 获取页面配置信息
  getPageConfig() {
    let that = this;
    let _url = that.data.baseUrl + that.data.route.getPageConfig + that.data.isFrom;
    wx.request({
      url: _url,
      data: {},
      header: {'content-type':'application/json'},
      method: 'GET',
      dataType: 'json',
      responseType: 'text',
      success: (result)=>{

       that.setData({
        pageConfig : result.data
       })
      }
    });
  },


  // 检查参与条件
  checkJoin() {
    let that = this;
    // 打上浏览标签
    // let _user_tag_id = that.data.tag.in;
    // that.addTag(_user_tag_id);

    if (!that.store.data.isVip) {
      wx.showModal({
        title: '提示',
        content: '您还不是粉丝，暂时无法参与活动',
        showCancel: false,
        confirmText: '去注册',
        success(res) {
          if (res.confirm) {
            app.showDialog('百货朋友圈广告投放落地页');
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

  // 跳转附近门店 
  goMaps(){

    // wx.navigateTo({
    //   url: '/pages/home/maps?isFrom=hy',
      
    // })
  },

  // 初始化
  init() {
    let that = this;
    // 显示页面
    that.setData({
      showPage: true
    });
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    let that = this;
    // 初始化
    if (options) {
      if (options.isFrom) {
        if (options.isFrom == 'baihuo' || options.isFrom == 'fans') {
          that.setData({
            isFrom: options.isFrom
          })
          // 获取页面配置信息
          that.getPageConfig();
        } else {
          // 返回其他页面
          that.goOut('此活动为专属活动，您暂时无法参与活动', '回到首页', '/pages/home/index');
        }
      } else {
        // 返回其他页面
        that.goOut('此活动为专属活动，您暂时无法参与活动', '回到首页', '/pages/home/index');
      }
    } else {
      // 返回其他页面
      that.goOut('此活动为专属活动，您暂时无法参与活动', '回到首页', '/pages/home/index');
    }
    // that.init();
    // 获取页面配置信息
  },

  // 门店是否在活动门店范围内
  isStoreInList(csStore){
    let that = this;
    wx.request({
      url: that.data.baseUrl + that.data.route.getRecordCountByName,
      data: {
        name: csStore
      },
      header: {'content-type':'application/json'},
      method: 'GET',
      dataType: 'json',
      responseType: 'text',
      success: (result)=>{
        if(result.data.data > 0){
    
          that.setData({
            isBindStore: true
          })
        }else{
       
          that.goOut('您所属门店不在活动门店列表内，暂时无法参与活动', '回到首页', '/pages/home/index');
        }
      },
      fail: ()=>{},
      complete: ()=>{}
    });

  },

  // 判断是否绑定门店
  isBindStore(){
    let that = this;
    if(that.store.data.userInfo.csStore){
      // 如果所属门店不在活动门店列表内，则返回其他页面
      that.isStoreInList(that.store.data.userInfo.csStore);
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
      // 检查参与条件
      if (!that.checkJoin()) { return };
      // 获取省市区
      that.getCityAndDistrictList();
      // 判断是否绑定门店
      that.isBindStore();
      // that.getStoreList();
      // 是否为CS渠道老会员
      // that.isCsUser();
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