import create from '../../../utils/create'
import store from '../../../store/index'
import mrzzapi from '../../../apimrzz/mrzzapi'
const fansApi = require('../../../apimrzz/modules/fans')
const app = getApp()

create.Page(store, {

  use: [
    'screenHeight',
    'topLift',
    'bottomLift',     //底部需要提升高度
    'isBan',          //是否封禁
    'isVip',          //是否会员
    'isLogin',        //成功获取个人信息
    'userInfo',       //个人信息
    'userIdentity',   //用户身份
    'isGuide',        //是否导购
    'inviteOpenid',   //邀请人openid
    'openid',
    'deviceModel',     //设备型号
    'isTapShare',
  ],

  /**
   * 页面的初始数据
   */
  data: {
    // bgUrl: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/c3baa7a7-3cfc-4ff3-b957-3e245ae286aa.jpg',  // 背景
    bgUrl:"https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/786a173a-e266-47e5-829e-5a179ccb5f4e.png",
    gameListUrl: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/296e92ac-c1c4-4e3d-bc5d-05241e721581.png',  // 游戏清单
    rewardRecordUrl: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/1fb565d0-0c4b-4544-b0f5-53790dd85798.png',  // 奖励记录
    twistedEggLotteryUrl: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/55d59a71-053d-45d1-b69f-319652360f2e.png',  // 扭蛋抽奖
    swimmingChampionUrl: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/30cd9102-49c5-4fd1-94fa-2fa7c1fd5ab6.png',  // 游泳健将
    archerUrl: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/6396baf7-99f6-4094-b3c6-85c79e2cda16.png',  // 神箭手
    goToTheTwistedEggLotteryUrl: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/68b7a939-2aa4-430d-99cc-342bceeda33c.png',  // 前往扭蛋抽奖
    runningExpertUrl: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/e0c69cf9-4023-4e0d-9936-3bcc6a4e7cc1.png',  // 跑步达人
    whiteBackgroundOneUrl: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/47177d1e-16cc-44fc-af39-f2cc85417ff8.png',  // 白底 1 
    whiteBackgroundTwoUrl: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/907b0210-5614-4fbb-85dd-c1726383ec54.png',  // 白底 2
    illustrationUrl: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/4f7ddcef-19da-47e2-a761-fce845c49937.png',  // 插画
    returnHomeUrl: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/b185a577-af1c-4c74-95f3-d9c4e82df116.png',  // 返回首页

    kaluli: 0,
    showActionSheet: false,
    actions: [
      {
        name: '门店二维码',
        subname: '联系门店美容顾问，提供门店码 扫码绑定门店'
      },
      {
        name: '官方线上门店',
        subname: '先绑定官方线上门店，参与活动后联系门店美容顾问，进行门店修改'
      }
    ],
    mpAuthorization: '',
    endTime: '2024-11-30 23:59:59',
    scene: '',
    storeId: ''
  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onLoad(options) {
    let that = this;

    // 检查活动是否结束
    let now = new Date().getTime();
    let end = new Date(that.data.endTime).getTime();
    if (now > end) {
      wx.showModal({
        title: '提示',
        content: '活动已结束',
        showCancel: false,
        success(res) {
          if (res.confirm) {
            wx.switchTab({
              url: '/pages/home/index'
            });
          }
        }
      })
    } else {
      if (options) {
        if (!options.scene) {
          // wx.showModal({
          //   title: '提示',
          //   content: '请扫码参与活动',
          //   showCancel: false,
          //   success(res) {
          //     if (res.confirm) {
          //       wx.switchTab({
          //         url: '/pages/home/index'
          //       });
          //     }
          //   }
          // })
        } else {
          that.setData({
            scene: options.scene
          });
        }

      }
    }
  },
  onShow() {
    let that = this;
    app.checkLogin(function () {
      if (app.showDialog('百货2024年双十一卡路里活动')) { return };
      that.getKaluliTotal();
      // todo 检查是否为百货用户
      // 获取二维码详情
      if (that.data.scene) {
        that.getQrDetail();
      } else {
        // wx.showModal({
        //   title: '提示',
        //   content: '请扫码参与活动',
        //   showCancel: false,
        //   success(res) {
        //     if (res.confirm) {
        //       wx.switchTab({
        //         url: '/pages/home/index'
        //       });
        //     }
        //   }
        // })
      }
    });
  },

  getQrDetail() {
    let that = this
    let odata = {
      id: that.data.scene
    }
    mrzzapi.qr.getQrDetail(odata).then(res => {
      if (res.code == 200) {
        that.setData({
          storeId: res.data.store_id || '800fd354559f4577ba6e5ec15c726a4c'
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

  // 检查是否已经注册成功

  // 跳转
  goRunGame() {
    wx.redirectTo({
      url: '/packagePerson/pages/kaluli/gamerun'
    });
  },
  goArcheryGame() {
    wx.redirectTo({
      url: '/packagePerson/pages/kaluli/gamearchery'
    });
  },
  goSwimmingGame() {
    wx.redirectTo({
      url: '/packagePerson/pages/kaluli/gameswimming'
    });
  },
  goActivityga() {
    // 先判断是否有门店
    // 没有门店提示
    // 1、联系门店美容顾问，提供门店码 扫码绑定门店
    // 2、先绑定官方线上门店，参与活动后联系门店美容顾问，进行门店修改
    let that = this;
    if (!that.store.data.userInfo.storeId) {
      wx.showToast({
        title: '请先绑定门店',
        icon: 'none',
        duration: 2000
      })
      that.setData({
        showActionSheet: true
      })
    } else {
      wx.redirectTo({
        url: '/packagePerson/pages/kaluli/activityga'
      });
    }

  },
  onCloseActionSheet() {
    this.setData({ showActionSheet: false });
  },
  onSelectActionSheet(event) {
    if (event.detail.name == '门店二维码') {
      wx.showToast({
        title: '请联系门店美容顾问，提供门店码,扫码绑定门店后再参与扭蛋抽奖',
        icon: 'none',
        duration: 10000
      })
      this.setData({ showActionSheet: false });
    }
    if (event.detail.name == '官方线上门店') {
      wx.showToast({
        title: '绑定中',
        icon: 'none',
        duration: 2000
      })
      this.setFanStore(this.data.storeId);
    }
  },
  setFanStore(store_id) {
    let that = this;
    fansApi.updateStore(that.store.data.openid, store_id).then(res => {
      if (res.code === 1) {
        // 更新全局数据 userInfo
        that.store.data.userInfo.storeId = store_id;
        wx.redirectTo({
          url: '/packagePerson/pages/kaluli/activityga'
        });
      }
    })
  },
  goHome() {
    wx.switchTab({
      url: '/pages/home/index',
    });
  },
  goExchange() {
    wx.navigateTo({
      url: '/pages/coupon/index?tab=gift',
    })
  },

  getKaluliTotal() {
    let that = this;
    let data = {
      openid: that.store.data.openid
    }
    mrzzapi.kaluli.getKaluliTotal(data).then(res => {
      if (res.code == 200) {
        that.setData({
          kaluli: res.data || 0
        })
      }
    })
  },
})