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
    // 活动规则配置
    endTime: '2024-12-12 23:59:59',
    showEndPopup: false,

    // 活动参与数据
    isJoinHistory: false,  // 是否参与过活动
    isJoinDone: false,   // 是否完成过活动

    // 接口授权
    mpAuthorization: '',

    // 界面图片配置
    logo: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/08ac9132-3996-4a05-b30e-15dcbccd7117.png",
    // 爱心上
    loveUp: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/0b9f6387-ca36-4298-945b-9e9a905f2bb7.png",
    // 爱心下
    loveDown: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/e6330499-59ad-4d8f-b83e-b5d7e6db7f39.png",
    // 按钮
    button: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/a86a70e5-42e9-4a78-8aa5-5d9dac8c43a5.png",
    bg: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/7c4c5a00-be51-4f82-a2fc-22b830dd5291.png",
    // 插画左
    inbetweeningLeft: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/36bac864-135a-4928-8de0-f6e49d345e1f.png",
    // 插画右
    inbetweeningRight: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/c2f2040d-f2c7-48f3-b2db-afd0562f7a9a.png",
    // 红台
    redBase: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/8a86cd6c-dee9-428b-a098-051dbdbb5410.png",
    // 金币背景
    goldBase: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/ff1ec48e-5e4f-4731-989a-c4a21ad6a5b7.png",
    // 闪电
    lightning: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/3d6fb702-ec39-48c3-8e59-dffba8b2836a.png",
    // 文字背景
    textBg: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/2b081d64-3dfa-4eee-bc83-af30a4ceacf3.png",
    // 螺纹下
    threadDown: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/681eb3b7-3b5d-41f8-a1e5-60715ee82726.png",
    // 螺纹上
    threadUp: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/6c222c9d-baa5-4efa-ba1b-b195ab8f1c82.png",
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
      that.setData({
        showEndPopup: true
      });
      console.log('活动未结束')
    } else {
      console.log('活动未结束')
    }
  },
  onShow() {
    let that = this;
    app.checkLogin(function () {
      if (app.showDialog('百货双十二红包雨-初始页')) { return };
      // 1.检查是否参与了活动
      that.isJoinRecord();
      // 2.检查是否完成了活动
      that.isDoneRecord();
    });
  },

  // 检查是否参与了活动
  isJoinRecord() {
    let that = this;
    let data = {
      openid: that.store.data.openid
    }
    mrzzapi.redenveloperain.isJoinRecord(data).then(res => {
      if (res.code == 200) {
        that.setData({
          isJoinHistory: res.data
        })
        console.log('是否参与了活动', res.data)

        // 如果活动未结束，去初始化活动参与
        if (!that.data.showEndPopup) {
          that.initRecord();
        }
      } else {
        that.setData({
          isJoinHistory: false,
        })
      }
    })
  },
  // 检查是否完成了活动
  isDoneRecord() {
    let that = this;
    let data = {
      openid: that.store.data.openid
    }
    mrzzapi.redenveloperain.isDoneRecord(data).then(res => {
      if (res.code == 200) {
        that.setData({
          isJoinDone: res.data
        })
        console.log('是否完成了活动', res.data)
      } else {
        that.setData({
          isJoinDone: false,
        })
      }
    })
  },
  // 初始化活动参与
  initRecord() {
    let that = this;
    let data = {
      openid: that.store.data.openid
    }
    mrzzapi.redenveloperain.initRecord(data).then(res => {
      if (res.code == 200) {
        console.log('初始化活动参与成功')
        that.setData({
          isJoinHistory: true
        })
        console.log('是否参与了活动', true)
      }
      if (res.code == 201) {
        console.log('初始化活动参与信息失败，请重试')
        app.myShowToast('初始化活动参与信息失败，请重试')
        // 间隔1秒后 goHome
        setTimeout(() => {
          that.goHome()
        }, 1000)
      }
    })
  },
  // 检查参与资格
  checkJoin() {
    let that = this;
    // 1.检查是否封禁
    if (that.store.data.isBan) {
      app.myShowToast('您已被封禁，无法参与活动')
      console.log('已被封禁')
      // 情况1
      return 1
    } else {
      console.log('未被封禁')
    }
    // 2.检查是否会员
    if (!that.store.data.isVip) {
      app.myShowToast('请先成为注册再参与活动')
      console.log('未注册')
      // 情况1
      return 1
    } else {
      console.log('已注册')
    }
    // 3.检查是否有门店
    if (!that.store.data.userInfo.storeId) {
      app.myShowToast('正在为您帮绑定核销门店')
      console.log('未绑定门店')
      // 情况1
      return 2
    } else {
      console.log('已绑定门店')
    }
    // 4.检查是否为普通用户
    if (that.store.data.userInfo.shoppingGuide != '2') {
      app.myShowToast('仅限粉丝参与活动')
      console.log('非粉丝')
      // 情况1
      return 3
    } else {
      console.log('粉丝')
    }
  },
  goGame() {
    let that = this;
    // 先检查参与资格
    let check = that.checkJoin();
    if (check == 1) {
      // 弹窗提示不满足参与
      wx.showModal({
        title: '提示',
        content: '您未满足参与条件，无法参与活动',
        showCancel: false,
        success(res) {
          if (res.confirm) {
            that.goHome()
          }
        }
      })
      return
    }
    if (check == 2) {
      // 自动绑定门店
      that.setFanStore();
      return
    }
    if (check == 3) {
      // 弹窗提示不满足参与
      wx.showModal({
        title: '提示',
        content: '仅限粉丝参与活动',
        showCancel: false,
        success(res) {
          if (res.confirm) {
            that.goHome()
          }
        }
      })
      return
    }
    wx.redirectTo({
      url: '/packagePerson/pages/redrain/game'
    });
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
  // 绑定门店
  setFanStore() {
    let that = this;
    fansApi.updateStore(that.store.data.openid, '800fd354559f4577ba6e5ec15c726a4c').then(res => {
      if (res.code === 1) {
        // goGame
        console.log('绑定门店成功')
        wx.redirectTo({
          url: '/packagePerson/pages/redrain/game'
        });
      }
    })
  },

})