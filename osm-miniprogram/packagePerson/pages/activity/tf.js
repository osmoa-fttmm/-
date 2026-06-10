import create from '../../../utils/create'
import store from '../../../store/index'
import mrzzapi from '../../../apimrzz/mrzzapi'
const fansApi = require('../../../apimrzz/modules/fans')
const exchangeGiftsApi = require('../../../apimrzz/modules/exchangeGifts')

const app = getApp()

create.Page(store, {

  use: [
    'isVip',          //是否会员
    'isGuide',        //是否导购
  ],


  /**
   * 页面的初始数据
   */
  data: {
    acDetail: {},        // 活动详情
    lotterying: false,   // 抽奖中
    lotterying2: false,   // 抽奖中
    showLotteryResult: false, // 是否展示抽奖结果
    mpAuthorization: '',  // token

    canLottery: false,    // 已经可以参与抽奖
    lotteryDone: false,   // 抽奖完成
    lotteryResult: {

    },       // 抽奖结果

    subKey: false
  },

  onShow() {
    let that = this;
    app.checkLogin(function () {
      if (app.showDialog('2025年中秋抽奖活动')) { return };
      that.getAcDetail();
    });
  },

  getAcDetail() {
    let that = this
    let odata = {}
    console.log('开始获取活动详情')
    mrzzapi.tf.acDetail(odata).then(res => {
      if (res.code == 200) {
        console.log('获取活动详情成功' + JSON.stringify(res))
        that.setData({
          acDetail: res.data
        })
        if(res.data.status == 'Not started'){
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
        if(res.data.status == 'Ended'){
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

        let isNeedBind = that.store.data.userInfo.storeId == null || that.store.data.userInfo.storeId == '' ? true : false
        if (isNeedBind) {
          console.log('需要绑定门店')
          that.setFanStore("800fd354559f4577ba6e5ec15c726a4c");
        } else {
          console.log('不需要绑定门店')
        }
        // 检验参与资格
        that.checkQualification();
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

  setFanStore(store_id) {
    let that = this;
    fansApi.updateStore(that.store.data.openid, store_id).then(res => {
      if (res.code === 1) {
        that.store.data.userInfo.storeId = store_id
      }
    })
  },

  checkQualification() {
    let that = this;
    // 是否注册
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
    // 工作人员不可参加
    if (that.store.data.isGuide) {
      wx.showModal({
        title: '提示',
        content: '门店导购无法参与活动',
        showCancel: false,
        success(res) {
          if (res.confirm) {
            wx.switchTab({
              url: '/pages/home/index'
            });
          }
          return
        }
      })
      return
    }
    // 检验高级资格
    console.log('基础检查通过，开始检查抽奖资格')
    that.checkJoinLog();
  },

  checkJoinLog() {
    let that = this;
    let odata = {
      openid: that.store.data.userInfo.openid
    }
    mrzzapi.tf.isExsitRecord(odata).then(res => {
      if (res.code == 200) {
        if (res.data) {
          console.log('可以参与抽奖')
          that.setData({
            canLottery: true,
            lotteryDone: false,
          })
        } else {
          console.log('已经参与过抽奖，不能再参加')
          that.setData({
            canLottery: false,
            lotteryDone: true,
          })
          that.getPrizeInfo();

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
  startLottery() {
    let that = this;

    if (that.data.lotterying) {
      return;
    }
    let odata = {}
    mrzzapi.tf.inventoryCheck(odata).then(res => {
      if (res.code == 200) {
        if (res.data) {
          console.log('奖品库存充足，可以抽奖')
          that.lotteryResult();
        } else {
          console.log('奖品库存不足，不能抽奖')
          wx.showModal({
            title: '提示',
            content: '奖品已被领完，感谢您的参与~',
            showCancel: false,
            success(res) {

            }
          })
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
  lotteryResult() {
    let that = this;
    if (that.data.subKey) {
      return;
    }
    let odata = {
      openid: that.store.data.openid
    }
    mrzzapi.tf.lotteryResult(odata).then(res => {
      if (res.code == 200) {
        if (res.data == false) {
          console.log('抽奖检验失败，不能抽奖')
          wx.showModal({
            title: '提示',
            content: '奖品已被领完，感谢您的参与~',
            showCancel: false,
            success(res) {

            }
          })
          that.setData({
            subKey: false,
          })
        } else {
          // 发放奖品
          that.sendGift(res.data);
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
  sendGift(giftId) {
    let that = this;
    exchangeGiftsApi.addExchangeGifts(that.store.data.openid, giftId).then(res => {
      if (res.code === 1) {
        that.setData({
          subKey: false,
        })
        console.log('发放奖品成功，获取奖品信息')
        that.doAn();
        // 获取奖品信息
        that.getPrizeInfo();
      } else {
        app.myShowToast(res.msg || '参与失败，请稍后重试')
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

  getPrizeInfo() {
    let that = this;
    let odata = {}
    odata.openid = that.store.data.openid
    mrzzapi.tf.getGiftInfo(odata).then(res => {
      if (res.code == 200) {
        that.setData({
          showLotteryResult: true,
          lotteryResult: res.data
        })
        // title cover_image
      }
    })
  },

  doAn() {
    let that = this;
    that.setData({
      lotterying: true
    }, () => {
      // 2秒后 showResult
      setTimeout(() => {
        that.setData({
          showLotteryResult: true,
        }, () => {
          setTimeout(() => {
            that.setData({
              showLotteryResult: true,
            }, () => {

            });
          }, 2000);
        });
      }, 2000);
    })
  },
  goExchange() {
    wx.navigateTo({
      url: '/pages/coupon/index?tab=gift'
    });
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

})