import create from '../../../utils/create'
import store from '../../../store/index'
import mrzzapi from '../../../apimrzz/mrzzapi'
const fansApi = require('../../../apimrzz/modules/fans')
const exchangeGiftsApi = require('../../../apimrzz/modules/exchangeGifts')
const app = getApp()

create.Page(store, {
  use: [
    'isVip',          //是否会员
    'isLogin',        //成功获取个人信息
    'userInfo',       //个人信息
    'openid',
    'isTapShare',

  ],


  /**
   * 页面的初始数据
   */
  data: {
    bgUrl: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhff/bg.png',
    contentbg1Url: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhff/contentbg1.png',
    contentbg2Url: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhff/contentbg2.png',
    headUrl: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhff/head.png',
    icon1Url: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhff/icon1.png',
    icon2Url: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhff/icon2.png',
    sloganUrl: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhff/slogan.png',
    buttonUrl: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhff/button.png',


    // mode
    mode:1, // 1 正常模式 2 朋友圈模式

    // 
    showShare: false,
    options: [
      [
        { name: '微信', icon: 'wechat' , openType: 'share'},
        { name: '朋友圈', icon: 'wechat-moments' },
      ],
    ],
    isGetDone: false,
    showTimelineNotice: false,
    tiemLineObj: {},
    mpAuthorization: '',
  },
  onLoad(options) {
    wx.showShareMenu({
      withShareTicket: true,
      menus: ['shareAppMessage', 'shareTimeline'],
      fail: function (res) {
        console.log(res)
      },
      success: function (res) {
        console.log(res)
      }
    })
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow(options) {
    let that = this

    // 获得场景值 
    let scene = wx.getLaunchOptionsSync().scene

    if (scene == 1154) {
      that.setData({
        mode: 2,
      })

      // 如果没绑定门店，去绑定门店
    }else if(scene == 1155){

      that.setData({
        tiemLineObj: app.globalData.tiemLineObj
      })
      app.checkLogin(function () {
        if (app.showDialog('百货2025年4月踏春礼活动')) { return };
        wx.showShareMenu({
          withShareTicket: true,
          menus: ['shareAppMessage', 'shareTimeline'],
        })
        that.isExistRecord()
        // 检查是否有门店
        if (!that.store.data.userInfo.storeId) {
          console.log('未绑定门店')
          that.setFanStore(app.globalData.tiemLineObj.storeId);
        }else{
          console.log('已绑定门店')
          // that.setFanStore(app.globalData.tiemLineObj.storeId);
        }
      });
     
    }else{
      app.checkLogin(function () {
        if (app.showDialog('百货2025年4月踏春礼活动')) { return };
        wx.showShareMenu({
          withShareTicket: true,
          menus: ['shareAppMessage', 'shareTimeline'],
          fail: function (res) {
            console.log(res)
          },
          success: function (res) {
            console.log(res)
          }
        })
        that.isExistRecord()
      });
    }

    
  },
  isExistRecord(record_id) {
    let that = this
    let odata = {
      openid: that.store.data.openid,
      gift_id: '3242401116b841feadd0a7bbe595a907'
    }
    mrzzapi.bhff.isExistRecord(odata).then(res => {
      if (res.code == 200) {
        that.setData({
          isGetDone: res.data
        })
      } else {
        wx.showModal({
          title: '提示',
          content: '服务器开小差了，请稍后再试~',
          showCancel: false,
          success(res) {
            if (res.confirm) {
              wx.switchTab({
                url: '/pages/home/index'
              });
            }
          }
        })
      }
    })
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {
    let that = this;
    let _path = '/pages/home/index?redirectUrl=' + encodeURIComponent("/saleAct/pages/bhff/index") + '&inviteOpenid=' + that.store.data.openid + (that.store.data.userInfo.storeId ? '&storeId=' + that.store.data.userInfo.storeId : '');
    let _title = '点击领取你的春日特权';
    let _imageUrl = 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhff/share.png';
    return {
      title: _title,
      path: _path,
      imageUrl: _imageUrl
    }
  },


  /**
   * 分享到朋友圈
   */
  onShareTimeline() {
    let that = this;
    let _path = '/pages/home/index?redirectUrl=' + encodeURIComponent("/saleAct/pages/bhff/index") + '&inviteOpenid=' + that.store.data.openid + (that.store.data.userInfo.storeId ? '&storeId=' + that.store.data.userInfo.storeId : '');
    let _title = '点击领取你的春日特权';
    let _imageUrl = 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhfmother/ff93958f3010bdbe107a2c0c8447eada_720.png';
    return {
      title: _title,
      query: "inviteOpenid=" + that.store.data.openid + (that.store.data.userInfo.storeId ? '&storeId=' + that.store.data.userInfo.storeId : ''),
      imageUrl: _imageUrl
    }
  },


  goUser() {
    let that = this
    if(this.checkMode()){
      
    }else{
      wx.showModal({
        title: '提示',
        content: '点击右下方【前往小程序】参与',
        showCancel: false
      })
    }
  },

  showShare() {
    let that = this
    if(this.checkMode()){
      that.setData({
        showShare: true
      })
    }else{
      wx.showModal({
        title: '提示',
        content: '点击右下方【前往小程序】参与',
        showCancel: false
      })
    }
  },

  sendGift() {
    let that = this
    if(this.checkMode()){
      if(that.data.isGetDone){
        wx.showModal({
          title: '提示',
          content: '已领取',
          showCancel: false
        })

        // 跳转到兑换记录
        wx.navigateTo({
          url: '/pages/coupon/index?tab=gift'
        })
      }else{

        that.sendGift1('3242401116b841feadd0a7bbe595a907')

      }
    }else{
      wx.showModal({
        title: '提示',
        content: '点击右下方【前往小程序】参与',
        showCancel: false
      })
    }
  },
  // 绑定门店
  setFanStore(store_id) {
    let that = this;
    fansApi.updateStore(that.store.data.openid, store_id).then(res => {
      if (res.code === 1) {
        that.store.data.userInfo.storeId = store_id
      }
    })
  },

      sendGift1(giftId) {
        let that = this;
        exchangeGiftsApi.addExchangeGifts(that.store.data.openid, giftId).then(res => {
          if (res.code === 1) {
            that.isExistRecord()
          } else {
            app.myShowToast(res.msg || '领取失败，请重试')
          }
        }).catch(() => {
          app.myShowToast('网络异常，请稍后再试')
        })
      },

  checkMode(){
    let that = this
    if(that.data.mode == 1){
      return true
    }else{
      return false
    }
  },

  onSelect(event) {
    let that = this
    if(event.detail.name == '朋友圈'){
      
      that.setData({
        showTimelineNotice: true,
        showShare: false
      })

    
    }
  },

  onClose() {
    this.setData({ showShare: false });
  },

  onClickHide() {
    this.setData({ showTimelineNotice: false });
  },

})