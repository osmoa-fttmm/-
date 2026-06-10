import create from '../../../utils/create'
import store from '../../../store/index'
import mrzzapi from '../../../apimrzz/mrzzapi'
const exchangeGiftsApi = require('../../../apimrzz/modules/exchangeGifts')

const app = getApp()
let scrollTimer = null;

create.Page(store, {

  use: [
    'isVip',          //customer?
    'isGuide',        //sales assistant?
  ],

  data: {
    showRule: false,
    showExchange: false,
    acDetail: {},        // activity details
    acDetail2: {},        // activity details
    currentEntireSet: {},
    currentPickGiftName: "",
    currentPickGiftId: "",
    scrollTop: 0,
    isShowGoTop: false,
    subKey: false,
    mpAuthorization: '',  // token
    mode: 2,  // 非1154
  },

  onLoad: function (options) {
    let that = this;
    let scene = wx.getLaunchOptionsSync().scene
    if (scene == 1154) {
      that.getAcDetail2()
      that.setData({
        mode: 1
      })
    }else{
      app.checkLogin(function () {
        if (app.showDialog('2025年10月积分兑换活动')) { return };
        wx.showShareMenu({
          withShareTicket: true,
          menus: ['shareAppMessage', 'shareTimeline'],
        })
        that.getAcDetail();
      });
    }
  },
  getAcDetail() {
    let that = this
    let odata = {}
    odata.openid = that.store.data.userInfo.openid
    mrzzapi.tfexchange.acDetail(odata).then(res => {
      if (res.code == 200) {
        that.setData({
          acDetail: res.data
        })
        if (res.data.status == 'Not started') {
          wx.showModal({
            title: '提示',
            content: '活动尚未开始，敬请期待~',
            showCancel: false,
            success(res) {
              if (res.confirm) {
                wx.switchTab({
                  url: '/pages/home/index'
                });
              }
            }
          })
          return
        }
        if (res.data.status == 'Ended') {
          wx.showModal({
            title: '提示',
            content: '活动已结束，感谢您的关注~',
            showCancel: false,
            success(res) {
              if (res.confirm) {
                wx.switchTab({
                  url: '/pages/home/index'
                });
              }
            }
          })
          return
        }

      } else {
        wx.showModal({
          title: '提示',
          content: '服务器开小差了，请稍后再试~',
          showCancel: false,
          success(res) {
            if (res.confirm) {
              wx.switchTab({
                url: '/pages/home/index'
              });
            }
          }
        })
      }
    })
  },
  getAcDetail2() {
    let that = this
    let odata = {}
    mrzzapi.tfexchange.acDetail2(odata).then(res => {
      if (res.code == 200) {
        that.setData({
          acDetail2: res.data
        })
        if (res.data.status == 'Not started') {
          wx.showModal({
            title: '提示',
            content: '活动尚未开始，敬请期待~',
            showCancel: false,
            success(res) {
              if (res.confirm) {
                wx.switchTab({
                  url: '/pages/home/index'
                });
              }
            }
          })
          return
        }
        if (res.data.status == 'Ended') {
          wx.showModal({
            title: '提示',
            content: '活动已结束，感谢您的关注~',
            showCancel: false,
            success(res) {
              if (res.confirm) {
                wx.switchTab({
                  url: '/pages/home/index'
                });
              }
            }
          })
          return
        }
      } 
    })
  },
  showRule() {
    if (this.data.showExchange) {
      return
    }
    this.setData({
      showRule: true
    })
  },
  closeRule() {
    this.setData({
      showRule: false
    })
  },
  onPageScroll(e) {
    if (scrollTimer) return;
    scrollTimer = setTimeout(() => scrollTimer = null, 100); // 100ms 内只执行一次
    const scrollTop = e.scrollTop;
    const isShowGoTop = scrollTop > 500;

    if (isShowGoTop !== this.data.isShowGoTop) {
      this.setData({ isShowGoTop });
    }
  },
  goTop() {
    wx.pageScrollTo({
      scrollTop: 0,
      duration: 300 // 毫秒，0 表示瞬间跳转
    });
  },
  showExchange(e) {
    if(this.data.mode == 1){
      wx.showToast({
        title: '请点击下方“前往小程序”按钮参与活动~',
        icon: 'none'
      })
      return
    }
    if (this.data.showRule) {
      return
    }
    let entireSet = e.currentTarget.dataset.currententireset
    if (entireSet.is_change_done) {
      wx.showToast({
        title: '您已兑换过该商品~',
        icon: 'none'
      })
      return
    }
    if (!entireSet.need_integral) {
      wx.showToast({
        title: '积分不足~',
        icon: 'none'
      })
      return
    }
    if (!entireSet.inventory_enough) {
      wx.showToast({
        title: '库存不足~',
        icon: 'none'
      })
      return
    }
    let currentPickGiftName = "请选择礼品"
    let currentPickGiftId = ""
    if (entireSet.gift_list && entireSet.gift_list.length == 1) {
      currentPickGiftName = entireSet.gift_list[0].name
      currentPickGiftId = entireSet.gift_list[0].my_gift_id
    }
    // 如果length>1且有库存的礼品只有1个
    if (entireSet.gift_list && entireSet.gift_list.length > 1) {
      let availableGifts = entireSet.gift_list.filter(gift => gift.inventory_enough);
      if (availableGifts.length == 1) {
        currentPickGiftName = availableGifts[0].name
        currentPickGiftId = availableGifts[0].my_gift_id
      }
    }
    this.setData({
      showExchange: true,
      currentEntireSet: entireSet,
      currentPickGiftName: currentPickGiftName,
      currentPickGiftId: currentPickGiftId
    })
  },
  chooseGift(e) {
    let inventoryenough = e.currentTarget.dataset.inventoryenough
    if (!inventoryenough) {
      return
    }
    let giftName = e.currentTarget.dataset.currentpickgiftname
    let giftId = e.currentTarget.dataset.currentpickgiftid
    this.setData({
      currentPickGiftName: giftName,
      currentPickGiftId: giftId
    })
  },
  closeExchange() {
    this.setData({
      showExchange: false,
      currentEntireSet: {},
      currentPickGiftName: "请选择礼品",
      currentPickGiftId: ""
    })
  },
  sendGift(giftId) {
    let that = this;
    exchangeGiftsApi.addExchangeGifts(that.store.data.openid, giftId).then(res => {
      if (res.code === 1) {
        that.setData({
          subKey: false,
        })
        wx.showToast({
          title: '兑换成功~',
          icon: 'success'
        })
        that.closeExchange();
        that.getAcDetail();
      } else {
        app.myShowToast(res.msg || '兑换失败，请稍后重试')
        that.setData({
          subKey: false
        })
      }
    }).catch(() => {
      app.myShowToast('网络异常，请稍后再试')
      that.setData({
        subKey: false
      })
    })
  },
  doExchange() {
    let that = this;
    if (!that.store.data.isVip) {
      wx.showModal({
        title: '提示',
        content: '尚未成为小程序粉丝，无法参与活动，请先注册',
        showCancel: false,
        success(res) {
          if (res.confirm) {
            wx.switchTab({
              url: '/pages/home/index'
            });
            return
          }
        }
      })
      return
    }
    // if (that.store.data.isGuide) {
    //   wx.showModal({
    //     title: '提示',
    //     content: '门店导购无法参与活动',
    //     showCancel: false,
    //     success(res) {
    //       if (res.confirm) {
    //         wx.switchTab({
    //           url: '/pages/home/index'
    //         });
    //       }
    //       return
    //     }
    //   })
    //   return
    // }
    if (that.data.subKey) {
      return
    }
    if (!that.data.currentPickGiftId || that.data.currentPickGiftId == '') {
      wx.showToast({
        title: '请选择礼品~',
        icon: 'none'
      })
      return
    }
    that.setData({
      subKey: true
    })
    // 兑换
    that.sendGift(that.data.currentPickGiftId)
  },
  goExchange() {
    if(this.data.mode == 1){
      wx.showToast({
        title: '请点击下方“前往小程序”按钮参与活动~',
        icon: 'none'
      })
      return
    }else{
      wx.navigateTo({
        url: '/pages/coupon/index?tab=gift'
      });
    }

  },
  goBack() {
    wx.navigateBack({
      delta: 1,
      fail: () => {
        wx.switchTab({
          url: '/pages/home/index',
        });
      }
    });
  },
  onShareAppMessage: function () {
    let that = this;
    that.store.data.isTapShare = true;
    var _path = '/pages/home/index?redirectUrl=' + encodeURIComponent("/packagePerson/pages/activity/tfExhcange") + '&inviteOpenid=' + that.store.data.openid + (that.store.data.userInfo.storeId ? '&storeId=' + that.store.data.userInfo.storeId : '');
    return {
      title: "欧诗漫珍粉社珍珠币兑换福利~",
      path: _path,
      imageUrl: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/tfexchange/friend.png"
    }
  },
  onShareTimeline() {
    let that = this;
    return {
      title: "欧诗漫珍粉社珍珠币兑换福利~",
      query: "inviteOpenid=" + that.store.data.openid + (that.store.data.userInfo.storeId ? '&storeId=' + that.store.data.userInfo.storeId : ''),
      imageUrl: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/tfexchange/timeline.png"
    }
  },
})