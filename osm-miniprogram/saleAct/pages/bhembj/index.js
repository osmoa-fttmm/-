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
    images: {
      bg: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhembj/bg.png',
      eng1: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhembj/eng-1.png',
      logo: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhembj/logo.png',
      ch1: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhembj/ch-1.png',
      ch2: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhembj/ch-2.png',
      mf: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhembj/mf.png',
      zjl: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhembj/zjl.png',
      ch3: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhembj/ch-3.png',
      bg2: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhembj/bg2.png',
      lijicanyu: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhembj/lijicanyu.png',
      content: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhembj/content.png',
    },
    scene: '',
    storeId: '',
    mpAuthorization: '',

  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    let that = this;

    if (options) {
      if (!options.scene) {

      } else {
        that.setData({
          scene: options.scene
        });
      }

    }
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

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {
    let that = this;
    app.checkLogin(function () {
      if (app.showDialog('百货2025年美白季活动')) { return };
      // 获取二维码详情
      if (that.data.scene) {
        that.getQrDetail();
      }
    });
  },


  goBack() {
    wx.navigateBack({
      delta: 1,
      fail: () => {
        wx.switchTab({
          url: '/pages/home/index',
        });
      }
    });
  },


  goTopic() {
    let that = this;
    if (!that.store.data.userInfo.storeId) {
      that.setFanStore(that.data.storeId);
    } else {
      wx.navigateTo({
        url: '/pages/home/themeHub/index?id=0d89ffca91524ebfbdc163a6bb370f79',
      });
    }

  },
  setFanStore(store_id) {
    let that = this;
    fansApi.updateStore(that.store.data.openid, store_id).then(res => {
      if (res.code === 1) {
        // 更新全局数据 userInfo
        that.store.data.userInfo.storeId = store_id;
        wx.redirectTo({
          url: '/pages/home/themeHub/index?id=0d89ffca91524ebfbdc163a6bb370f79'
        });
      }
    })
  },
})