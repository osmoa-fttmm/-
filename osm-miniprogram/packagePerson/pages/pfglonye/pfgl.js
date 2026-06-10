import create from '../../../utils/create'
import store from '../../../store/index'
import mrzzapi from '../../../apimrzz/mrzzapi'
const exchangeGiftsApi = require('../../../apimrzz/modules/exchangeGifts')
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
    // 页面数据
    isLoading: true,  //加载中
    isDownloadAc: false,  //下载活动数据成功

    userAcInfo: {},  //用户活动信息


    bg: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/pfglonye/bg.png",
    lantern: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/pfglonye/lantern.png",
    light: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/pfglonye/light.png",
    acname: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/pfglonye/acname.png",
    fireworks: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/pfglonye/fireworks.png",
    logo: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/pfglonye/logo.png",
    close: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/pfglonye/close.png",
    goVer: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/pfglonye/goVer.png",
    checked: "4",
    isChoose: false,
    prizePopup: false,
    isHavePrize: false,
  },

  /**
   * 选择灯笼进行点亮
   */
  chooseLantern(e) {
    let that = this;
    if (that.data.isChoose || that.data.userAcInfo.status == 'Done') {
      return
    }
    let id = e.currentTarget.dataset.id;
    that.setData({
      checked: id,
      isChoose: true
    }, () => {
      setTimeout(() => {
        // 获取抽奖结果
        let data = {
          id: that.data.userAcInfo.id,
          lantern_id: id
        }
        mrzzapi.pfglonyeActivity.updatePfgl(data).then(res => {
          if (res.code == 200) {
            // 发放奖品
            that.sendGift(res.data.gift_id);
          }
        })
      }, 2000)
    })
  },

  /**
   * 关闭弹窗
   */
  closePopup() {
    this.setData({
      prizePopup: false
    })
  },

  /**
   * 显示弹窗
   */
  showPopup() {
    this.setData({
      prizePopup: true
    })
  },

  /**
   * 获得获得参与详情
   */
  getAcRecordDetail() {
    let that = this;
    let data = {
      openid: that.store.data.openid,
    }
    mrzzapi.pfglonyeActivity.getPfglDetail(data).then(res => {
      if (res.code == 200) {
        if (res.data == false) {
          that.setData({
            isLoading: false,
            isDownloadAc: false,
          })
        } else {
          that.setData({
            isLoading: false,
            isDownloadAc: true,
            userAcInfo: res.data
          }, () => {
            that.checkMode();
          })
        }
      } else {
        that.setData({
          isLoading: false,
          isDownloadAc: false,
        })
      }
    })
  },

  // 判断当前模式
  checkMode() {
    let that = this;
    if (that.data.userAcInfo.status == 'Init') {
      // 还没翻牌
      that.setData({
        isChoose: false,
        checked: "4",
        isHavePrize: false
      })
    }
    if (that.data.userAcInfo.status == 'Unsatisfied') {
      // 翻牌了，但是没奖励
      that.setData({
        isChoose: true,
        checked: that.data.userAcInfo.lantern_id,
        isHavePrize: false
      })
    }
    if (that.data.userAcInfo.status == 'Done') {
      // 翻牌了，有奖励
      that.setData({
        isChoose: true,
        checked: that.data.userAcInfo.lantern_id,
        isHavePrize: true
      })
    }
  },

  backPage() {
    wx.navigateBack({
      delta: 1,
      fail: () => {
        wx.switchTab({
          url: '/pages/home/index',
        });
      }
    });
  },
  sendGift(giftId) {
    let that = this;
    exchangeGiftsApi.addExchangeGifts(that.store.data.openid, giftId).then(res => {
      if (res.code === 1) {
        that.setData({
          isHavePrize: true,
          prizePopup: true
        })
        // 更新奖品记录
        let data = {
          id: that.data.userAcInfo.id,
          exchange_id: res.data.id
        }
        mrzzapi.pfglonyeActivity.updateSendPfgl(data).then(res => {
          if (res.code == 200) {
            that.setData({
              userAcInfo: res.data
            })
          }
        })
      } else {
        app.myShowToast(res.msg || '领取失败，请重试')
      }
    }).catch(() => {
      app.myShowToast('网络异常，请稍后再试')
    })
  },

    // 跳转核销页面
    toVerification() {
      let that = this;
      wx.navigateTo({
        url: '/pages/integral/changeDetail?id='+that.data.userAcInfo.exchange_id,
      })
    },

  /**
   * 页面生命周期函数--监听页面加载
   */
  onShow() {
    let that = this;
    app.checkLogin(function () {
      if (app.showDialog('百货除夕活动-翻灯笼')) { return };
      // 活动详情
      that.getAcRecordDetail();
    });
  },
})