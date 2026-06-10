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
    // 活动规则配置
    endTime: '2024-12-12 23:59:59',
    showEndPopup: false,

    // 活动参与数据
    isJoinHistory: false,  // 是否参与过活动
    isJoinDone: false,   // 是否完成过活动
    currentGet: 20,

    bg: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/696d8e45-420c-48c3-83da-63d1a35c9e83.png",
    bottomUrl: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/9d00702b-8f65-4648-8f8c-e53f66a34318.png",
    redOne: {
      width: 243,
      height: 162,
      url: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/d1c71de7-b1cf-455e-a8c8-b49097d66792.png"
    },
    redTwo: {
      width: 303,
      height: 202,
      url: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/83be8bcc-d46d-4f14-aab1-0665f159066d.png"
    },
    redThree: {
      width: 243,
      height: 162,
      url: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/8470063b-ef93-49a4-befd-aeccee7fbc9f.png"
    },
    get20: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/12bf48a7-408b-4480-994b-cbc9f7e92961.png",
    get30: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/77cd612e-400d-4aed-acd0-8efb92ff8cc5.png",
    get50: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/7a16a314-260b-4713-9e41-4eda6233b677.png",
    getRed: {
      width: 208,
      height: 250,
      url: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/1aa594ad-9cb7-4691-a1a9-c3d576b05c0c.png"
    },
    timeicon: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/eaeaa9aa-5ed0-4629-b7e8-477b87e4f3a2.png",

    redRainList: [],

    time: 12, // 剩余时间(秒)
    mode: 0, // 0: 未开始 1: 进行中 2: 结束
    time2: 3, // 倒计时
    closeBg: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/23ede1ba-d8a0-4a17-9ffe-4ea7d7a5eb74.png",
    button: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/a86a70e5-42e9-4a78-8aa5-5d9dac8c43a5.png",
  },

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
      if (app.showDialog('百货双十二红包雨-游戏页')) { return };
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

        // 活动未结束
        if (!that.data.showEndPopup) {
          // 如果已经完成
          if(res.data){
            that.getRecordDetail()
          }else{
            that.startCountDown()
          }
        }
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

  // getRecordDetail
  getRecordDetail() {
    let that = this;
    let data = {
      openid: that.store.data.openid
    }
    mrzzapi.redenveloperain.getRecordDetail(data).then(res => {
      if (res.code == 200) {
        that.setData({
          currentGet: res.data.figure,
          mode: 2
        })
      }
    })
  },

  // 更新记录为已发放奖励,并且变更默认金额
  updateRecord() {
    let that = this;
    // 检查是否done
    if (that.data.isJoinDone) {
      console.log('已经完成过活动')
      that.goExchange()
      return
    }
    let data = {
      openid: that.store.data.openid
    }
    mrzzapi.redenveloperain.updateRecord(data).then(res => {
      if (res.code == 200) {
        console.log('活动奖励更新成功'+res.data)
        that.setData({
          currentGet: res.data,
          isJoinDone: true
        })
        if(res.data == 20){
          that.sendGift('ecf18bf3b75243d0b8a470cd8ae4f570')
        }
        if(res.data == 30){
          that.sendGift('7fb7b30c189b4d83b92cfddd0348709e')
        }
        if(res.data == 50){
          that.sendGift('bbb53658c9d440568f1173186c711c6b')
        }
      }
      if (res.code == 201) {
        console.log('更新活动奖励失败，请重试')
        app.myShowToast('初始化活动参与信息失败，请重试')
        // 间隔1秒后 goHome
        setTimeout(() => {
          that.goHome()
        }, 1000)
      }
    })
  },

  // 1\开始游戏前倒计时
  startCountDown() {
    let that = this;
    let time2 = that.data.time2;
    let timer2 = setInterval(() => {
      time2--;
      if (time2 <= 0) {
        // 清除游戏开始前倒计时计时器
        clearInterval(timer2)
        that.setData({
          time2: 1,
          mode: 1
        }, () => {
          setTimeout(() => {
            // 游戏计时
            that.countDown()
          }, 500)
        })
      } else {
        that.setData({
          time2: time2
        })
      }
    }, 1000)
  },

  // 2\游戏计时
  countDown() {
    let that = this;
    let time = that.data.time;
    // 开始红包雨
    that.startRed()
    let timer1 = setInterval(() => {
      time--;
      if (time <= 0) {
        clearInterval(timer1)
        that.setData({
          time: 0
        }, () => {
          // 顺带把红包雨清除
          that.endRed()
        })
      } else {
        that.setData({
          time: time
        })
      }
    }, 1000)
  },

  // 3\红包开始
  startRed() {
    this.timer = setInterval(() => {
      let redRain = {}
      redRain.left = Math.random() * 60 + 5
      redRain.duration = Math.random() * 8 + 1
      // 随机从三种红包中选择一种
      let random = Math.random()
      if (random < 0.33) {
        redRain.width = this.data.redOne.width
        redRain.height = this.data.redOne.height
        redRain.url = this.data.redOne.url
      } else if (random < 0.66) {
        redRain.width = this.data.redTwo.width
        redRain.height = this.data.redTwo.height
        redRain.url = this.data.redTwo.url
      } else {
        redRain.width = this.data.redThree.width
        redRain.height = this.data.redThree.height
        redRain.url = this.data.redThree.url
      }
      redRain.isShow = true
      redRain.unClick = true
      this.setData({
        redRainList: this.data.redRainList.concat(redRain)
      })
    }, 500)
  },

  // 5\点击红包
  clickRed(e) {
    let that = this;
    let index = e.currentTarget.dataset.index
    let item = that.data.redRainList[index]
    let key = `redRainList[${index}]`;
    item.unClick = false
    that.setData({
      [key]: item
    }, () => {
      setTimeout(() => {
        item.isShow = false;
        that.setData({
          [key]: item
        })
      }, 500)
    })
  },

  // 4\红包结束
  endRed() {
    clearInterval(this.timer)
    this.setData({
      redRainList: []
    }, () => {
      setTimeout(() => {
        this.setData({
          mode: 2
        })
        // 更新活动参与状态
        this.updateRecord()
      }, 500)
    })
  },

  goExchange() {
    wx.navigateTo({
      url: '/pages/coupon/index?tab=gift',
    })
  },

  // 发放礼物
  sendGift(giftId) {
    let that = this;
    exchangeGiftsApi.addExchangeGifts(that.store.data.openid, giftId).then(res => {
      if (res.code === 1) {
        console.log("发放礼物成功" + giftId)
      } else {
        app.myShowToast(res.msg || '领取失败，请重试')
      }
    }).catch(() => {
      app.myShowToast('网络异常，请稍后再试')
    })
  },
  goHome() {
    wx.switchTab({
      url: '/pages/home/index',
    });
  },
})