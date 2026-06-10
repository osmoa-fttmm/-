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
    ruleUrl: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/fc4f5934-68ca-495e-82c5-a4d272707a60.png", //活动规则  
    bgUrl: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/6f5a7bbe-1a2e-4241-a33f-5744f325b421.png",
    closeUrl: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/01e7b384-220c-4bda-827c-cf09c7f249d2.png",
    writeOffUrl: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/cc012a2d-f702-4938-85d4-c75f5760e6c5.png",
    whiteBaseUrl: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/41ec507b-888f-4bfa-8ec9-e9dda6b38778.png",
    redHeadUrl: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/97b64ef0-68f6-451d-8038-dcc8dc0663e1.png",
    activiyHeadUrl: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/fecd8715-02a9-47a2-9964-9ebc0907e2b1.png",
    activityBaseUrl: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/f0056ff9-8651-496f-9cc3-79c1148213c4.png",
    returnUrl: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/829e9e3e-42a4-4700-9e9d-8dae94af818c.png", //返回 

    oneBox: [
      {
        url: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/06777f22-617d-4cff-a6a3-d8e05d587aa0.png",
        isClick: false,
      },
      {
        url: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/df29fbe3-19b5-48e1-a596-55cdf5ac2bdc.png",
        isClick: false,
      }
    ],
    twoBox: [
      {
        url: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/5e51362d-24c6-4f96-89cf-1a3af4e79e0d.png",
        isClick: false,
      },
      {
        url: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/ac16d663-098c-4875-8458-4ecf23065afd.png",
        isClick: false,
      }
    ],
    threeBox: [
      {
        url: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/ea6eb6f1-7ae4-4b0f-81f2-fa63997f532f.png",
        isClick: false,
      },
      {
        url: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/3dfa169d-017f-4763-84cc-e5b2e3bc2a8c.png",
        isClick: false,
      }
    ],

    // 页面参数
    mode: 0, // 0: 未开始抽奖 1: 抽奖结束
    prizeId: "", // 中奖奖品id
    prizeInfo: {}, // 中奖奖品信息
    kaluli: 0, // 当前卡路里值
    currentNeedKaluli: 500, // 当前需要的卡路里值
  },

  // 点击礼品盒
  clickGiftBox(e) {
    let that = this;
    // 如果当前的卡路里值不到500，则不能抽奖
    if (that.data.kaluli < that.data.currentNeedKaluli) {
      wx.showToast({
        title: '卡路里值不足' + that.data.currentNeedKaluli + '，无法抽奖',
        icon: 'none',
        duration: 2000
      })
      return
    }
    if (that.store.data.isGuide) {
      wx.showToast({
        title: '工作人员不可参与',
        icon: 'none',
        duration: 2000
      })
      return
    }
    let index = e.currentTarget.dataset.index;
    let id = e.currentTarget.dataset.id;
    if (id == '1') {
      let oneBox = that.data.oneBox;
      oneBox[index].isClick = true;
      that.setData({
        oneBox: oneBox,
        mode: 1,
      })
    }
    if (id == '2') {
      let twoBox = that.data.twoBox;
      twoBox[index].isClick = true;
      that.setData({
        twoBox: twoBox,
        mode: 1,
      })
    }
    if (id == '3') {
      let threeBox = that.data.threeBox;
      threeBox[index].isClick = true;
      that.setData({
        threeBox: threeBox,
        mode: 1,
      })
    }
    // 获取中奖奖品
    that.getPrize();
  },

  // 获取中奖奖品
  getPrize() {
    let that = this;
    let data = {
      openid: that.store.data.openid
    }
    mrzzapi.kaluli.startLottery(data).then(res => {
      if (res.code == 200) {
        that.setData({
          prizeId: res.data.prize_id,
          prizeInfo: res.data
        })
        // 发放奖品
        that.sendGift(res.data.prize_id)
        that.getKaluliTotal()
        that.getLotteryCountInterface()

      }else{
        that.setData({
          mode: 0
        })
        wx.showToast({
          title: res.message,
          icon: 'none',
          duration: 2000
        })
      }
    })
  },
  sendGift(giftId) {
    let that = this;
    exchangeGiftsApi.addExchangeGifts(that.store.data.openid, giftId).then(res => {
      if (res.code === 1) {
      } else {
        app.myShowToast(res.msg || '领取失败，请重试')
        that.setData({
          mode: 0
        })
      }
    }).catch(() => {
      app.myShowToast('网络异常，请稍后再试')
    })
  },
  // 关闭中奖弹窗
  closePrize() {
    let that = this;
    that.setData({
      mode: 0
    })
    that.getKaluliTotal()
    that.getLotteryCountInterface()
  },
  goBackHome() {
    // /packagePerson/pages/kaluli/index
    wx.redirectTo({
      url: '/packagePerson/pages/kaluli/index'
    });
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {
    let that = this;
    app.checkLogin(function () {
      if (app.showDialog('百货2024年双十一卡路里活动')) { return };
      that.getKaluliTotal();
      that.getLotteryCountInterface();
    });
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
  getLotteryCountInterface() {
    let that = this;
    let data = {
      openid: that.store.data.openid
    }
    mrzzapi.kaluli.getLotteryCountInterface(data).then(res => {
      if (res.code == 200) {
        that.setData({
          currentNeedKaluli: res.data || 500
        })
      }
    })
  },
  goExchange() {
    wx.navigateTo({
      url: '/pages/coupon/index?tab=gift',
    })
  },
})