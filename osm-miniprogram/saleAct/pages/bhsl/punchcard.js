import create from '../../../utils/create'
import store from '../../../store/index'
import mrzzapi from '../../../apimrzz/mrzzapi'
const fansApi = require('../../../apimrzz/modules/fans')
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
    mode: "1", // 1朋友圈 2小程序
    tiemLineObj: {}, // 朋友圈分享对象
    mpAuthorization: '', // 授权码

    configJosn: {
      shareObj: {
        title: '速来！打卡欧气笔记抽取618大礼包！',
        chatImage: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhfpc/chat.png',
        lineImage: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhfpc/line.png',
      },
      noteOne: {
        title: "不跨脸的秘密",
        time: "5/23-5/29",
        note_id: "cefea07fa7d04c4da7fe89beb72c4350",
        isCanNav: false,
        isProceed: false, // 是否进行中
      },
      noteTwo: {
        title: "敏感肌自救指南",
        time: "5/30-6/5",
        note_id: "0af613d5a502460a9a4c638eb74393f9",
        isCanNav: false,
        isProceed: false, // 是否进行中
      },
      noteThree: {
        title: "小红罐正确用法",
        time: "6/6-6/12",
        note_id: "b4d24629a11d4e85b668f96beb525240",
        isCanNav: false,
        isProceed: false, // 是否进行中
      },
      noteFour: {
        title: "以油养肤新品",
        time: "6/13-6/18",
        note_id: "273279ae184d4310b81076e1471aae9f",
        isCanNav: false,
        isProceed: false, // 是否进行中
      },
      isWeekJoin: false, // 是否周参与完成
      drawTime: "5/29",
      isAcStart: true,
      isAcFinish: false,
      isGetPrize: false, // 是否已抽奖
    },
    showPrize: false, // 显示抽奖弹窗
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {
    let that = this;
    // 获得场景值 
    let scene = wx.getLaunchOptionsSync().scene
    that.pcAcDetail()
    if (scene == 1154) {
      // 朋友圈分享查看页
      that.setData({
        mode: "2",
        tiemLineObj: app.globalData.tiemLineObj
      })
      that.addShareTimeLineRecord1()
    } else if (scene == 1155) {
      // 朋友圈分享进入页
      that.setData({
        tiemLineObj: app.globalData.tiemLineObj
      })
      app.checkLogin(function () {
        if (app.showDialog('百货2025年6月笔记打卡')) { return };
        // 检查是否有门店
        if (!that.store.data.userInfo.storeId) {
          that.setFanStore(app.globalData.tiemLineObj.storeId);
        }
        wx.showShareMenu({
          withShareTicket: true,
          menus: ['shareAppMessage', 'shareTimeline']
        })
        that.pcIsExistRecord()
        that.addShareTimeLineRecord2()
      });
    } else {
      app.checkLogin(function () {
        if (app.showDialog('百货2025年6月笔记打卡')) { return };
        wx.showShareMenu({
          withShareTicket: true,
          menus: ['shareAppMessage', 'shareTimeline']
        })
        that.pcIsExistRecord()
      });
    }
  },

  /**
    * 用户点击右上角分享
    */
  onShareAppMessage() {
    let that = this;
    let _path = '/pages/home/index?redirectUrl=' + encodeURIComponent("/saleAct/pages/bhsl/punchcard") + '&inviteOpenid=' + that.store.data.openid + (that.store.data.userInfo.storeId ? '&storeId=' + that.store.data.userInfo.storeId : '');
    let _title = that.data.configJosn.shareObj.title;
    let _imageUrl = that.data.configJosn.shareObj.chatImage;
    return {
      title: _title,
      path: _path,
      imageUrl: _imageUrl
    }
  },


  /**
   * 分享到朋友圈
   */
  onShareTimeline() {
    let that = this;
    let _title = that.data.configJosn.shareObj.title;
    let _imageUrl = that.data.configJosn.shareObj.lineImage;
    return {
      title: _title,
      query: "inviteOpenid=" + that.store.data.openid + (that.store.data.userInfo.storeId ? '&storeId=' + that.store.data.userInfo.storeId : ''),
      imageUrl: _imageUrl
    }
  },

  // 绑定门店
  setFanStore(store_id) {
    let that = this;
    fansApi.updateStore(that.store.data.openid, store_id).then(res => {
      if (res.code === 1) {
        that.store.data.userInfo.storeId = store_id
      }
    })
  },

  goNote(e) {
    let that = this;
    if (that.data.mode == "2") {
      wx.showToast({
        title: '请点击右下角【前往小程序】参与',
        icon: 'none',
        duration: 2000
      })
      return;
    }
    let note_id = e.currentTarget.dataset.id
    let isCanNav = e.currentTarget.dataset.canjoin
    if (isCanNav) {
      wx.navigateTo({
        url: '/pages/home/detail?id=' + note_id,
      })
    }else{
      wx.showToast({
        title: '未开始',
        icon: 'none',
        duration: 2000
      })
    }
  },

  pcAcDetail() {
    let that = this
    mrzzapi.bhsl.pcAcDetail({}).then(res => {
      if (res.code == 200) {
        let configJosn = that.data.configJosn
        configJosn.shareObj = res.data.shareObj
        configJosn.noteOne = res.data.noteOne
        configJosn.noteTwo = res.data.noteTwo
        configJosn.noteThree = res.data.noteThree
        configJosn.noteFour = res.data.noteFour
        configJosn.isAcStart = res.data.isAcStart
        configJosn.isAcFinish = res.data.isAcFinish
        that.setData({
          configJosn: configJosn
        })
      }else{
        wx.showToast({
          title: "获取活动数据失败",
          icon: 'none',
          duration: 2000
        })
      }
    })
  },
  pcIsExistRecord() {
    let that = this
    let obj = {}
    obj.openid = that.store.data.openid
    mrzzapi.bhsl.pcIsExistRecord(obj).then(res => {
      if (res.code == 200) {
        let configJosn = that.data.configJosn
        configJosn.isWeekJoin = res.data.isWeekJoin
        configJosn.drawTime = res.data.drawTime
        configJosn.isGetPrize = res.data.isGetPrize
        configJosn.is_gift_1 = res.data.is_gift_1
        if (res.data.is_gift_1) {
          configJosn.gift_1_info = res.data.gift_1_info
        }
        configJosn.is_gift_2 = res.data.is_gift_2
        if (res.data.is_gift_2) {
          configJosn.gift_2_info = res.data.gift_2_info
        }
        configJosn.is_gift_3 = res.data.is_gift_3
        if (res.data.is_gift_3) {
          configJosn.gift_3_info = res.data.gift_3_info
        }
        configJosn.is_gift_4 = res.data.is_gift_4
        if (res.data.is_gift_4) {
          configJosn.gift_4_info = res.data.gift_4_info
        }
        that.setData({
          configJosn: configJosn
        })
      }else{
        wx.showToast({
          title: "获取活动参与数据失败",
          icon: 'none',
          duration: 2000
        })
        let configJosn = that.data.configJosn
        configJosn.isWeekJoin = false
        configJosn.drawTime = "6.18"
        configJosn.isGetPrize = false
      }
    })
  },
  goExchange(){
    let that = this
    if (that.data.mode == "2") {
      wx.showToast({
        title: '请点击右下角【前往小程序】参与',
        icon: 'none',
        duration: 2000
      })
      return;
    }
    that.setData({
      showPrize: true
    })
    // if (that.data.configJosn.isGetPrize) {
    //   wx.navigateTo({
    //     url: '/pages/integral/exchange',
    //   })
    // }else{
    //   that.setData({
    //     showPrize: true
    //   })
    // }
  },
  goVer(){
          wx.navigateTo({
        url: '/pages/coupon/index?tab=gift',
      })
  },
  onClickHidePrize() {
    this.setData({
      showPrize: false
    })
  },
  goBack(){
    wx.navigateBack({
      delta: 1,
      fail: () => {
        wx.switchTab({
          url: '/pages/home/index',
        });
      }
    });
  },

  
  addShareTimeLineRecord1() {
    mrzzapi.sharetiemline.addRecord({
      "ac":"618打卡",
      "type":"1"
    }).then(res => {
    })
  },
  addShareTimeLineRecord2() {
    mrzzapi.sharetiemline.addRecord({
      "ac":"618打卡",
      "type":"2",
      "openid": this.store.data.openid,
    }).then(res => {
    })
  },
})