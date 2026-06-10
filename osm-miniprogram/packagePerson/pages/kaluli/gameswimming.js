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
    timeOutUrl: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/af6ecf56-8e29-4292-aa08-ebab650c865f.png", //时间到了
    startTheGameUrl: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/0cb58b5f-2bfb-4627-8831-30ed96750e45.png", //开始游戏
    ruleUrl: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/7a760ee7-3b2e-4bdf-8fe9-9f7e58600267.png", //活动规则  
    bgUrl: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/eb5c2ab8-7bae-486a-a996-87b0db05a0b6.png", //背景1   
    bgTwoUrl: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/cf97d915-86ed-4507-9c20-3bbc38edfb77.png", //背景2   
    titleUrl: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/ccf90297-372b-4a18-be73-502ccc6a33e0.png", //游泳健将
    returnUrl: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/829e9e3e-42a4-4700-9e9d-8dae94af818c.png", //返回 
    leftClickUrl: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/ff16e235-72b4-4dbd-861c-2c95f305448e.png", //
    leftUnClickUrl: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/15205a08-77f4-4ad8-b32d-d65b7367a413.png", //
    rightClickUrl: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/98dbe373-3005-42b4-985b-f348815df015.png", //
    rightUnClickUrl: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/5d30e61c-a45e-432e-bcfa-5aef633cec96.png", //
    leftFrameUrl: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/a490a526-610f-4063-8797-256dc1267af2.png", // 左摆臂
    rightFrameUrl: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/f2ca8fba-9957-4960-8c40-feb3b52c1455.png", // 右摆臂

    // 游戏参数
    canJoinNum: 1, // 可参与次数
    mode: 0, // 0: 未开始 1: 进行中 2: 结束
    score: 0, // 得分
    time: 10, // 剩余时间(秒)
    leftFrame: false, // 左摆臂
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
        that.addRecord('gameswimming', that.data.score, 'gameswimming')
      } else {
        that.setData({
          time: time
        })
      }
    }, 1000)
  },

  // 切换游泳帧
  changeFrame(e) {
    let that = this;
    let type = e.currentTarget.dataset.type;
    // 如果点击的type跟当前左右摆臂一样，则不执行
    console.log(that.data.leftFrame, type == 'left')
    if (that.data.leftFrame == (type == 'left')) {
      return
    }
    that.setData({
      leftFrame: !that.data.leftFrame,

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
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {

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
      game: 'gameswimming'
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
        that.addRecord('gameswimming', 0, 'gameswimminginit')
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