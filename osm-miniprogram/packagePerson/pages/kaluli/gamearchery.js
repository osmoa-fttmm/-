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
    ruleUrl: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/f85435f5-6bbf-4846-87aa-ef35ab543fd5.png", //活动规则  
    bgUrl: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/d9659deb-f55d-467e-8031-d9484e4859c0.png", //背景   
    titleUrl: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/533c44a4-c654-468e-bf00-184c0e05dee3.png", //跑步达人
    targetUrl: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/a8a9dc29-9ee7-44f0-98c8-90f2166ebfda.png",
    targetOnUrl: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/3c47a6d2-b834-4246-a664-84b83dd0918c.png",
    returnUrl:"https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/829e9e3e-42a4-4700-9e9d-8dae94af818c.png", //返回 

    // 游戏参数
    canJoinNum: 1, // 可参与次数
    mode: 0, // 0: 未开始 1: 进行中 2: 结束
    score: 0, // 得分
    time: 10, // 剩余时间(秒)
    targetPosition: [
      {
        id: 1,
        x: 50,
        y: 450,
        isShow: false,
        isClick: false,
      },
      {
        id: 2,
        x: 60,
        y: 1150,
        isShow: false,
        isClick: false,
      },
      {
        id: 3,
        x: 70,
        y: 900,
        isShow: false,
        isClick: false,
      },
      {
        id: 4,
        x: 80,
        y: 1400,
        isShow: false,
        isClick: false,
      },
      {
        id: 5,
        x: 540,
        y: 420,
        isShow: false,
        isClick: false,
      },
      {
        id: 6,
        x: 300,
        y: 450,
        isShow: false,
        isClick: false,
      },
      {
        id: 7,
        x: 270,
        y: 1300,
        isShow: false,
        isClick: false,
      },
      {
        id: 8,
        x: 500,
        y: 1400,
        isShow: false,
        isClick: false,
      },
      {
        id: 9,
        x: 280,
        y: 600,
        isShow: false,
        isClick: false,
      },
      {
        id: 10,
        x: 500,
        y: 700,
        isShow: false,
        isClick: false,
      },
      {
        id: 11,
        x: 200,
        y: 1000,
        isShow: false,
        isClick: false,
      },
      {
        id: 12,
        x: 230,
        y: 1180,
        isShow: false,
        isClick: false,
      },
      {
        id: 13,
        x: 374,
        y: 840,
        isShow: false,
        isClick: false,
      },
      {
        id: 14,
        x: 480,
        y: 980,
        isShow: false,
        isClick: false,
      },
      {
        id: 15,
        x: 550,
        y: 1160,
        isShow: false,
        isClick: false,
      }
    ], // 靶子位置 10个预设位置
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
        clearInterval(timer);
        that.setData({
          mode: 2,
          time: 0
        });
        that.addRecord('gamearchery', that.data.score, 'gamearchery')

      } else {
        // 随机生成靶子
        let targetPosition = that.data.targetPosition;
        let count = Math.floor(Math.random() * 2) + 1;
        let index = 0;
        while (count > 0) {
          let random = Math.floor(Math.random() * targetPosition.length);
          if (!targetPosition[random].isClick && !targetPosition[random].isShow) {
            targetPosition[random].isShow = true;
            count--;
          }
          index++;
          if (index > targetPosition.length) {
            break;
          }
        }

        that.setData({
          time: time,
          targetPosition: targetPosition
        });
      }
    }, 1000);
  },

  // 点击靶子，然后将靶子的isClick设置为true，间隔半秒后将靶子的isShow设置为false
  clickTarget(e) {
    let that = this;
    let index = e.currentTarget.dataset.index;
    let item = this.data.targetPosition[index]
    if (item.isClick) {
      return
    }
    item.isClick = true;
    let key = `targetPosition[${index}]`;
    that.setData({
      [key]: item
    }, () => {
      // 加分
      that.addScore();
      setTimeout(() => {
        item.isShow = false;
        that.setData({
          [key]: item
        })
      }, 500)
    })
  },
  // 计算分数，点击一次加一分
  addScore() {
    console.log('addScore')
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
      game: 'gamearchery'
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
        that.addRecord('gamearchery', 0, 'gamearcheryinit')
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