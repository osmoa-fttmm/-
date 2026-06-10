import create from '../../../utils/create'
import store from '../../../store/index'
import mrzzapi from '../../../apimrzz/mrzzapi'
const fansApi = require('../../../apimrzz/modules/fans')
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
    

    chooseText: '待选择',
    chooseId: '0',
    showChoose: false,
    chooseList: [
      {
        name: '我的生活态度比马甲线更辣',
        id: '1',
        type: 'left',
        fontsize: 36
      },
      {
        name: '每个年级都是恰到好处的自己',
        id: '2',
        type: 'right',
        fontsize: 36
      },
      {
        name: '没有妈味，也是好妈妈',
        id: '3',
        type: 'left',
        fontsize: 36
      },
      {
        name: '是妈妈，更是自己快乐的第一监护人',
        id: '4',
        type: 'right',
        fontsize: 32
      },
      {
        name: '不被身份限定人生',
        id: '5',
        type: 'left',
        fontsize: 36
      },
      {
        name: '听一万种声音，但只成为自己',
        id: '6',
        type: 'right',
        fontsize: 36
      },
      {
        name: '辣妈不是人设，是老娘本色',
        id: '7',
        type: 'left',
        fontsize: 36
      },
      {
        name: '可以哄娃入睡，也能让世界瞩目',
        id: '8',
        type: 'right',
        fontsize: 36
      },
      {
        name: '妈妈不只是温柔，还有高跟鞋和野心',
        id: '9',
        type: 'left',
        fontsize: 32
      },
      {
        name: '时尚，事业，带娃，一个都不能少',
        id: '10',
        type: 'right',
        fontsize: 32
      },
    ],
    isChoose: false,
    isPrizeSend: false,

    mode: "1",   // 正常模式 2 朋友圈模式

    mpAuthorization: '', // 授权码
    tiemLineObj: {}, // 朋友圈分享数据
    giftid: 'd51f46cf61a646008469193891713a9f', // 领取的奖品id

    showPrize: false, // 显示奖品弹窗
  },

  closeFinal(){
    this.setData({
      showPrize: false
    })
  },
  showChoosePopup() {
    let that = this;
    if (that.data.mode == "2") {
      wx.showToast({
        title: '请点击右下角前往小程序参与',
        icon: 'none',
        duration: 2000
      })
      return;
    }
    that.setData({
      showChoose: true
    })
  },
  onCloseChoosePopopp() {
    this.setData({
      showChoose: false
    })
  },
  chooseItem(e) {
    const { id, name } = e.currentTarget.dataset
    console.log(id, name)
    this.setData({
      chooseText: name,
      chooseId: id,
      showChoose: false,
      isChoose: true
    }, () => {
      wx.showShareMenu({
        withShareTicket: true,
        menus: ['shareAppMessage', 'shareTimeline']
      })
    })
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {

  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {
    let that = this;
    // 获得场景值 
    let scene = wx.getLaunchOptionsSync().scene
    if (scene == 1154) {
      // 朋友圈分享查看页
      that.setData({
        mode: "2",
        tiemLineObj: app.globalData.tiemLineObj,
        chooseText: app.globalData.tiemLineObj.choosetext,
      })
    } else if (scene == 1155) {
      // 朋友圈分享进入页
      that.setData({
        tiemLineObj: app.globalData.tiemLineObj
      })
      app.checkLogin(function () {
        if (app.showDialog('百货2025年5月朋友圈母亲节活动')) { return };
        // 检查是否有门店
        if (!that.store.data.userInfo.storeId) {
          that.setFanStore(app.globalData.tiemLineObj.storeId);
        }
        that.isExistRecord()
      });
    } else {
      app.checkLogin(function () {
        if (app.showDialog('百货2025年5月朋友圈母亲节活动')) { return };
        that.isExistRecord()
      });
    }

  },

  isExistRecord(record_id) {
    let that = this
    let odata = {
      openid: that.store.data.openid,
      gift_id: 'd51f46cf61a646008469193891713a9f'
    }
    mrzzapi.bhff.isExistRecord(odata).then(res => {
      if (res.code == 200) {
        that.setData({
          isPrizeSend: res.data,
          showPrize: res.data
        })
      }
    })
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {
    let that = this;
    let _path = '/pages/home/index?redirectUrl=' + encodeURIComponent("/saleAct/pages/bhfmother/index") + '&inviteOpenid=' + that.store.data.openid + (that.store.data.userInfo.storeId ? '&storeId=' + that.store.data.userInfo.storeId : '');
    let _title = '选择你的硬核宣言';
    let _imageUrl = 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhfmother/1144f9190911b15fb2059e820bf3e449_720.png';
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
    let _title = that.data.isChoose ? that.data.chooseText : '选择你的硬核宣言';
    let _imageUrl = 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhfmother/ff93958f3010bdbe107a2c0c8447eada_720.png';
    console.log("分享朋友圈")
    if(!that.data.isPrizeSend) {
      that.sendGift1(that.data.giftid)
    }
    return {
      title: _title,
      query: "inviteOpenid=" + that.store.data.openid + (that.store.data.userInfo.storeId ? '&storeId=' + that.store.data.userInfo.storeId : '') + "&choosetext=" + that.data.chooseText,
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
  sendGift1(giftId) {
    let that = this;
    exchangeGiftsApi.addExchangeGifts(that.store.data.openid, giftId).then(res => {
      if (res.code === 1) {
        that.setData({
          isPrizeSend: true
        })
      } else {
        app.myShowToast(res.msg || '领取失败，请重试')
      }
    }).catch(() => {
      app.myShowToast('网络异常，请稍后再试')
    })
  },
  toVerification() {
    wx.navigateTo({
      url: '/pages/coupon/index?tab=gift',
    })
  },
})