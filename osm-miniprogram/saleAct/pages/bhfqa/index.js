import create from '../../../utils/create'
import store from '../../../store/index'
import mrzzapi from '../../../apimrzz/mrzzapi'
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
    // config
    // info-imgUrl
    bgUrl: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhfqa/bg.jpg',
    leftIconUrl: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhfqa/511a7c2e19d50153f62fc20122c9c6c5.png',
    chahuaUrl: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhfqa/854a5ca5e45c0c376c16ae89d428c903_720.png',
    sloganUrl: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhfqa/9badd171a73dc3547fa8c54e042f0071_720.png',
    logoUrl: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhfqa/62efd6b13ef90e42f1b1a2c71290308c.png',
    pdOneUrl: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhfqa/c268b0826913138c13657b6e515aa739.png',
    pdTwoUrl: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhfqa/7e185351baa2205e36ac9194fa1a0a1a.png',
    locationIconUrl: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhfqa/d22aefd4d293e27b153bc0c5488a43ee.png',
    // content-imgUrl
    qaSloganIconUrl: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhfqa/6d2114da38f857ad8b578f67b6ee6e5f.png',
    qaInfoUrl: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhfqa/2b9c4b3e42dd742461a2c21278c29d8a.png',
    numIconUrl: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhfqa/ffe7f23f5573aa0196d9133933e62290.png',
    numTwoIconUrl: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhfqa/366a819e16b7161f3d0429e198ba0c88.png',
    numThreeIconUrl: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhfqa/acb06a7e50327eaa1b359b1ede6dcad5.png',
    lineOneIconUrl: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhfqa/08b26a1ffaf288d7f7e86ffd922763a4.png',
    lineTwoIconUrl: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhfqa/de73fbb36f9bf29b8641d38087728ee8.png',
    pdMoniOneUrl: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhfqa/c641662d00425637d383f1dcc0a0c798.png',
    // qadone
    successIconUrl: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhfqa/36ef9aa688a1395f8030d186bdfc0bee_720.png',
    failIconUrl: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhfqa/4b92f634a232d08c670bf93956305de2_720.png',
    choujianUrl: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhfqa/ca7728fe53c91e44afc215b7e98fc2e1.png',
    tryIconUrl: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhfqa/8c30df4a454c3a9b55cdc371f326a51b.png',

    // pd
    pd1Url: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhfqa/a8eaa4f8ee1e5c22f74b3e42e2bf3700.png',
    pd2Url: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhfqa/a79eb69680cdb4c0f748d90b17f1ded6.png',
    pd3Url: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhfqa/9e9d64f174f41c2609493fafb3897ce8.png',


    // text
    timeStart: '2025.04.30',
    timeEnd: '2025.05.05',
    acTitle: '漫步限定航班',

    // 
    showPage: false,
    showChoose: false,
    showAn: false,
    // 控制防抖
    clickFlag: false,
    showgift: true,
    showcard: false,
    // 抽卡动画详情
    giftBoxClass1: '',
    giftBoxClass2: '',
    card1: {
      top: 0,
      rotate: 0,
      left: 0,
      show: true,
      class: ''
    },
    card2: {
      top: 0,
      left: 0,
      rotate: 0,
      show: true,
      class: ''
    },
    card3: {
      top: 0,
      left: 0,
      rotate: 0,
      show: true,
      class: ''
    },
    card4: {
      top: 0,
      left: 0,
      rotate: 0,
      show: true,
      class: ''
    },
    clickCard: 0,
    // 4.结算结果
    showFinal: false,


    // value
    mode: '1',  // 1未答题 2答题中 3答题完成
    isQADone: true,
    qaNums: "1",
    lineText1: "",
    lineText2: "",
    chooseRadio: "1",
    isRightNum: 0,
    chooseItemArr: [[
      {
        name: "珍源保湿洁面乳",
        url: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhfqa/7307597b6e91d93f0501c5c42d08afb1.png",
        id: "1",
      },
      {
        name: "珍源澈润保湿精华液",
        url: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhfqa/a8eaa4f8ee1e5c22f74b3e42e2bf3700.png",
        id: "2",
      },
      {
        name: "珍源澈润保湿面霜",
        url: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhfqa/8ffff96e19a84f68c6b9cd341e0b54e8.png",
        id: "3",
      },
    ], [
      {
        name: "珍源焕颜赋活眼霜",
        url: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhfqa/a79eb69680cdb4c0f748d90b17f1ded6.png",
        id: "4",
      },
      {
        name: "珍源焕颜赋活洁面乳",
        url: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhfqa/be7503f0618443cc6010fac8b52789d0.png",
        id: "5",
      },
      {
        name: "珍源焕颜赋活水",
        url: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhfqa/77d8bcee7482878447f82067ed5bb02f.png",
        id: "6",
      },
    ], [
      {
        name: "臻颜肽淡纹紧致面膜",
        url: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhfqa/2c5b68bb9ff72f86c6b44ac90e70f4f4.png",
        id: "7",
      },
      {
        name: "珍珠光甘草定焕亮面膜",
        url: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhfqa/77fc2357ade1f0807521ea95d96a4d0a.png",
        id: "8",
      },
      {
        name: "光采青春面膜",
        url: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhfqa/9e9d64f174f41c2609493fafb3897ce8.png",
        id: "9",
      },
    ]

    ],
    chooseItem: [],

    // 参与记录
    isDoneLottery: false,  // 已参与过
    gift_id: "",  // 抽奖id
    scene:0

  },

  star() {
    let that = this;
    if(that.data.scene == 1154){
      wx.showModal({
        title: '提示',
        content: '点击右下方【前往小程序】参与',
        showCancel: false
      })
      return 
    }
    that.setData({
      mode: "2",
      showChoose: true,
    })
  },
  closeChoose() {
    let that = this;
    console.log("closeChoose")
    that.setData({
      showChoose: false,
    })
  },
  onChangeChooseRadio(e) {
    let that = this;
    that.setData({
      chooseRadio: e.detail,
    })
  },
  onConfirmChoose() {
    // 判断是否选择正确
    // 第一题答案是 1 第二题答案是 2 第三题答案是 3
    let that = this;
    let chooseRadio = that.data.chooseRadio;
    let qaNums = that.data.qaNums;
    let chooseItem = [];
    let isRightNum = that.data.isRightNum;
    if (qaNums == '1') {
      if (chooseRadio == '2') {
        isRightNum = isRightNum + 1;

      }
      chooseRadio = '4';
      chooseItem = that.data.chooseItemArr[1];
    }
    if (qaNums == '2') {
      if (chooseRadio == '4') {
        isRightNum = isRightNum + 1;

      }
      chooseRadio = '7';
      chooseItem = that.data.chooseItemArr[2];
    }
    if (qaNums == '3') {
      if (chooseRadio == '9') {
        isRightNum = isRightNum + 1;
      }
    }

    that.setData({
      showChoose: false,
      isRightNum: isRightNum,

    }, () => {
      // 延迟1秒
      setTimeout(() => {
        console.log("chooseItem", chooseItem)
        that.setData({
          chooseRadio: chooseRadio,
          chooseItem: chooseItem
        })
        that.nextChoose();
      }, 500)
    })


  },
  nextChoose() {
    let that = this;
    let qaNums = that.data.qaNums;
    if (qaNums == "3") {
      // 答题完成
      that.calResult();
      return
    }
    let lineText1 = "";
    let lineText2 = "";
    if (qaNums == "1") {
      lineText1 = "刷夜小熨斗";
      lineText2 = "闪亮星星眼必备神器";
      qaNums = "2";
    } else if (qaNums == "2") {
      lineText1 = "富含微囊颗粒的乳霜质地";
      lineText2 = "倦容暗沉一扫而空";
      qaNums = "3";
    }
    that.setData({
      qaNums: qaNums,
      lineText1: lineText1,
      lineText2: lineText2,
    })
  },
  changeshowpd() {
    let that = this;
    let qaNums = that.data.qaNums;
    let lineText1 = "";
    let lineText2 = "";
    let mode = that.data.mode;
    if (qaNums == "1") {
      lineText1 = "刷夜小熨斗";
      lineText2 = "闪亮星星眼必备神器";
      qaNums = "2";
      mode = "2";
    } else if (qaNums == "2") {
      lineText1 = "富含微囊颗粒的乳霜质地";
      lineText2 = "倦容暗沉一扫而空";
      qaNums = "3";
      mode = "2";
    } else if (qaNums == "3") {
      lineText1 = "紫色水泵精华液";
      lineText2 = "敏肌修护必备";
      qaNums = "1";
      mode = "2";
    }
    that.setData({
      qaNums: qaNums,
      lineText1: lineText1,
      lineText2: lineText2,
      mode: mode,
    })
  },

  // 计算答题结果
  calResult() {
    let that = this;
    if (that.data.isRightNum == 3) {
      wx.showToast({
        title: '答题正确',
        icon: 'success',
        duration: 2000,

      })
      that.setData({
        mode: "3",
        isQADone: true,
      })

    } else {
      wx.showToast({
        title: '答题错误',
        icon: 'none',
        duration: 2000,
      })
      that.setData({
        mode: "3",
        isQADone: false,
      })
    }
  },

  sendGift(giftId) {
    let that = this;
    exchangeGiftsApi.addExchangeGifts(that.store.data.openid, giftId).then(res => {
      if (res.code === 1) {
        // 更新抽卡记录
        that.updateGiftStatus(res.data.id)
        that.setData({
          clickFlag: false
        })
      } else {
        app.myShowToast(res.msg || '抽取失败，请联系客服')
        if (res.msg == '兑换次数已达上限') {
          that.setData({
            showFinal: true
          })
        }
        that.setData({
          clickFlag: false
        })
      }
    }).catch(() => {
      app.myShowToast('网络异常，请稍后再试')
      that.setData({
        clickFlag: false
      })
    })
  },
  beforeShartLottery: function () {
    let that = this;
    if (that.data.clickFlag) {
      return
    }
    that.setData({
      clickFlag: false
    }, () => {
      that.sendGift(that.data.gift_id)
    })
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    let that = this;
    let scene = wx.getLaunchOptionsSync().scene
    if (scene == 1154) {
      if (app.globalData.tiemLineObj.inviteOpenid) {
        options.inviteOpenid = app.globalData.tiemLineObj.inviteOpenid
      }
      that.setData({
        showPage: true,
        mode: "1",
        qaNums: "1",
        lineText1: "紫色水泵精华液",
        lineText2: "敏肌修护必备",
        chooseItem: that.data.chooseItemArr[0],
        chooseRadio: "1",
        isRightNum: 0,
        scene:scene
      })
    } else {
      app.checkLogin(function () {
        if (app.showDialog('百货2025年5月五一答题活动')) { return };
        if (scene == 1155) {
          if (app.globalData.tiemLineObj.inviteOpenid) {
            options.inviteOpenid = app.globalData.tiemLineObj.inviteOpenid
          }
        }
        that.setData({
          showPage: true,
          mode: "1",
          qaNums: "1",
          lineText1: "紫色水泵精华液",
          lineText2: "敏肌修护必备",
          chooseItem: that.data.chooseItemArr[0],
          chooseRadio: "1",
          isRightNum: 0,
          scene:scene
        })
        wx.showShareMenu({
          withShareTicket: true,
          menus: ['shareAppMessage', 'shareTimeline'],
        })
        that.isExistRecord();
        that.getGiftId();
      });
    }

  },
  isExistRecord() {
    let that = this;
    let odata = {}
    odata.openid = that.store.data.openid;
    mrzzapi.bhfqa.isExistRecord(odata).then(res => {
      if (res.code == 200) {
        if (res.data) {
          console.log('已参与过')
          that.setData({
            isDoneLottery: true,
            showFinal: true,
          })
        } else {
          // 去初始化
          console.log('未参与过，去初始化记录')
          that.setData({
            isDoneLottery: false,
          })
          // 去初始化
          that.initRecord();
        }
      } else {
        app.backToPage('出现了一点问题')
      }
    })
  },
  getGiftId() {
    let that = this;
    mrzzapi.bhfqa.getGiftId({}).then(res => {
      if (res.code == 200) {
        that.setData({
          gift_id: res.data.id,
          lotteryGift: res.data
        })
      } else {
        app.backToPage('出现了一点问题')
      }
    })
  },
  initRecord() {
    let that = this;
    let odata = {}
    odata.openid = that.store.data.openid;
    odata.phone = that.store.data.userInfo.phone;
    odata.store_id = that.store.data.userInfo.storeId;
    mrzzapi.bhfqa.initRecord(odata).then(res => {
      if (res.code == 200) {
        console.log('初始化记录成功')
      } else {
        app.backToPage('出现了一点问题')
      }
    })
  },
  updateGiftStatus(exchange_gift) {
    let that = this;
    let odata = {}
    odata.openid = that.store.data.openid;
    odata.exchange_gift = exchange_gift;
    mrzzapi.bhfqa.updateSendRecordFinish(odata).then(res => {
      if (res.code == 200) {
        that.setData({
          showFinal: true,
        })
      } else {
        app.backToPage('出现了一点问题')
      }
    })
  },
  toVerification() {
    wx.navigateTo({
      url: '/pages/coupon/index?tab=gift',
    })
  },
  closeFinal() {
    let that = this;
    that.setData({
      showFinal: false,
    })
  },
  tryAgain() {
    let that = this;
    that.setData({
      mode: "1",
      lineText1: "紫色水泵精华液",
      lineText2: "敏肌修护必备",
      chooseRadio: "1",
      qaNums: "1",
      isRightNum: 0,
      chooseItem: that.data.chooseItemArr[0],
    })

  },

  onShareAppMessage: function (res) {
    let that = this;
    var title = "城野漫步趣玩赢新品";
    var imageUrl = 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhfqa/0abdfa53bce85c8ede5fea4a6941e9d9_720.png';
    var _path = '/pages/home/index?redirectUrl=' + encodeURIComponent("/saleAct/pages/bhfqa/index") + '&inviteOpenid=' + that.store.data.userInfo.openid + (that.store.data.userInfo.storeId ? '&storeId=' + that.store.data.userInfo.storeId : '');
    return {
      title: title,
      path: _path,
      imageUrl: imageUrl
    }
  },

  onShareTimeline() {
    let that = this;
    let _title = '城野漫步趣玩赢新品';
    var imageUrl = 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhfqa/4239dfdf781f0e88812545ffbc9981a1_720.png';
    return {
      title: _title,
      query: "inviteOpenid=" + that.store.data.openid + (that.store.data.userInfo.storeId ? '&storeId=' + that.store.data.userInfo.storeId : ''),
      imageUrl: imageUrl
    }
  },
})