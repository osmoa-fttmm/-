import create from '../../../utils/create'
import store from '../../../store/index'
import mrzzapi from '../../../apimrzz/mrzzapi'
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
    continuousClickingOfButtonsUrl: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/0c3cef31-8754-4df8-a4be-0e3dc900f3ad.png", //连续点击按钮
    timeOutUrl: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/af6ecf56-8e29-4292-aa08-ebab650c865f.png", //时间到了
    titleUrl: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/a4d4daa5-7704-4dd1-88e1-e1920a7cd285.png", //跑步达人
    startTheGameUrl: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/0cb58b5f-2bfb-4627-8831-30ed96750e45.png", //开始游戏
    returnUrl: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/829e9e3e-42a4-4700-9e9d-8dae94af818c.png", //返回 
    ruleUrl: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/fc4f5934-68ca-495e-82c5-a4d272707a60.png", //活动规则  
    bgUrl: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/10759c1f-5393-4d37-a1ca-e3867e7757ac.png", //背景   
    runningFrameOneUrl: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/d556a595-044b-4a53-b33d-8d71a53ef80f.png", //跑步帧1    
    runningFrameTwoUrl: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/f65469d6-2e4a-451f-b036-1a972e7a3633.png", //跑步帧2

    // 游戏参数
    canJoinNum: 0, // 可参与次数
    mode: 0, // 0: 未开始 1: 进行中 2: 结束
    score: 0, // 得分
    time: 10, // 剩余时间(秒)
    leftFrame: false, // 左手
    subKey: false
  },


  // 开始游戏
  starGame() {
    let that = this;
    if (!that.data.subKey) {
      // 获取游玩次数失败
      return
    }
    if (that.data.canJoinNum == 0) {
      wx.showToast({
        title: '您已经参与过了',
        icon: 'none',
        duration: 2000
      })
      return
    }
    if (that.data.mode == 0) {
      that.setData({
        mode: 1,
        score: 0,
        time: 10,
      })
      that.countDown()
    }
  },

  // 倒计时
  countDown() {
    let that = this;
    let time = that.data.time;
    let timer = setInterval(() => {
      time--;
      if (time <= 0) {
        clearInterval(timer)
        that.setData({
          mode: 2,
          time: 0
        })
        that.addRecord('gamerun', that.data.score, 'gamerun')
      } else {
        that.setData({
          time: time
        })
      }
    }, 1000)
  },

  // 切换跑步帧
  changeFrame() {
    let that = this;
    that.setData({
      leftFrame: !that.data.leftFrame
    })
    that.addScore()
  },

  // 计算分数，点击一次加一分
  addScore() {
    let that = this;
    if (that.data.mode == 1) {
      that.setData({
        score: that.data.score + 1
      })
    }
  },

  // 返回主页
  goBackHome() {
    // /packagePerson/pages/kaluli/index
    wx.redirectTo({
      url: '/packagePerson/pages/kaluli/index'
    });
  },


  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady() {
    let that = this;
    app.checkLogin(function () {
      if (app.showDialog('百货2024年双十一卡路里活动')) { return };
      that.isExistRecord();
    });
  },

  isExistRecord() {
    let that = this;
    let data = {
      openid: that.store.data.openid,
      game: 'gamerun'
    }
    mrzzapi.kaluli.isExistRecord(data).then(res => {
      if (res.code == 200) {
        if (res.data == '不存在记录') {
          that.setData({
            canJoinNum: 1,
            subKey: true
          })
        } else {
          that.setData({
            canJoinNum: 0,
            subKey: true
          })
        }
        // 增加参与记录
        that.addRecord('gamerun', 0, 'gameruninit')
      }
    })
  },

  addRecord(game, score, source) {
    let that = this;
    let data = {
      openid: that.store.data.openid,
      game: game,
      score: score,
      source: source
    }
    mrzzapi.kaluli.addRecord(data).then(res => {
      if (res.code == 200) {

      }
    })
  },

})