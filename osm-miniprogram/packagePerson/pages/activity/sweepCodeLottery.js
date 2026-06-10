import create from '../../../utils/create'
import store from '../../../store/index'
import mrzzapi from '../../../apimrzz/mrzzapi'
import subapi from '../../../api/subapi'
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
    scene: '',
    mpAuthorization: '',  // token
    qrDetail: {},         // 二维码详情

    showButton: false,    // 是否展示按钮
    canLottery: false,    // 已经可以参与抽奖
    buttonText: "点击抽奖",
    showLotteryResult: false, // 是否展示抽奖结果
    lotteryResult: {

    },       // 抽奖结果

    subKey: false
  },

  onLoad(options) {
    let that = this;
    if (options) {
      if (!options.scene) {
        wx.showModal({
          title: '提示',
          content: '本活动仅限扫码参与',
          showCancel: false,
          success(res) {
            if (res.confirm) {
              wx.switchTab({
                url: '/pages/home/index'
              });
            }
          }
        })
      } else {
        that.setData({
          scene: options.scene
        });
      }

    }
  },

  onShow() {
    let that = this;
    app.checkLogin(function () {
      if (app.showDialog('门店活动')) { return };
      that.getQrDetail();
    });
  },

  /**
   * Functions
   * 
   * 解析二维码 getQrDetail
   * 绑定门店 setFanStore
   * 上报扫码记录 addOneScanLog
   * 检验参与资格 checkQualification
   * 检验高级资格 checkAct
   * 
   * 获取抽奖结果 getLotteryResult
   * 发放奖品 sendGifts
   */
  getQrDetail() {
    let that = this
    let odata = {
      id: that.data.scene
    }
    mrzzapi.qr.getQrDetail(odata).then(res => {
      if (res.code == 200) {
        that.setData({
          qrDetail: res.data
        })
        let isNeedBind = that.store.data.userInfo.storeId == null || that.store.data.userInfo.storeId == '' ? true : false
        if (isNeedBind) {
          that.setFanStore(res.data.store_id);
        }
        // 上报扫码记录
        that.addOneScanLog();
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
        that.setData({
          isDownBind: true
        })
      }
    })
  },
  addOneScanLog() {
    let that = this;
    // openid 扫码人openid
    let odata = {
      openid: that.store.data.userInfo.openid,
      scene: that.data.scene,
      phone: that.store.data.userInfo.phone || '',
    }
    mrzzapi.sweepCodeLottery.addOneScanLog(odata).then(res => {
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
    // 是否门店分享
    if (!that.data.scene) {
      wx.showModal({
        title: '提示',
        content: '非门店导购分享，无法参与活动',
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
    // 分享人信息是否完整
    if (that.data.qrDetail.openid == null || that.data.qrDetail.openid == '') {
      wx.showModal({
        title: '提示',
        content: '无分享门店导购信息，无法参与活动',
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
    // 分享门店信息是否完整
    if (that.data.qrDetail.store_id == null || that.data.qrDetail.store_id == '') {
      wx.showModal({
        title: '提示',
        content: '无分享门店信息，无法参与活动',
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
    console.log('checkAct')
    that.checkAct();
  },
  checkAct() {
    let that = this;
    subapi.offlineMember({ mobile: that.store.data.userInfo.phone }).then(function (res) {
      // subapi.offlineMember({ mobile: '17816149487' }).then(function (res) {
      if (res.err == 0) {

        if(res.data != null){
        // 将空格替换为 'T'，形成标准的 ISO 格式
        console.log('joinDate', res.data.joinDateStr)
        let joinDateStr = new Date(res.data.joinDateStr.replace(' ', 'T'));
        // let targetDate = new Date('2021-06-01T00:00:00'); // 目标日期也使用 ISO 格式
        let targetDate = new Date('2025-09-01T00:00:00'); // 目标日期也使用 ISO 格式

        // 检查入会日期是否满足 test
        let isNewMember = false;
        if(joinDateStr >= targetDate){
          isNewMember = true;
        }
        if (!isNewMember) {
          console.log('本活动为新会员专享，尚未满足参与资格')
          wx.showModal({
            title: '提示',
            content: '本活动为新会员专享，尚未满足参与资格',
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
        } else {
          console.log('checkJoinLog')
          // 检查是否已经参与过活动
          that.checkJoinLog();
        }
        }else{
          wx.showModal({
            title: '提示',
            content: '尚未成为专柜会员，无法参与活动，请联系门店美容顾问注册',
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
        }

      } else {
        wx.showModal({
          title: '提示',
          content: '尚未成为专柜会员，无法参与活动，请联系门店美容顾问注册',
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
      }
    })
  },
  checkJoinLog() {
    let that = this;
    that.setData({
      showButton: true
    })
    let odata = {
      phone: that.store.data.userInfo.phone
    }
    mrzzapi.sweepCodeLottery.isExsitRecord(odata).then(res => {
      if (res.code == 200) {
        if (res.data) {
          that.setData({
            canLottery: false,
            buttonText: "去核销"
          })
        } else {
          that.setData({
            canLottery: true,
            buttonText: "点击抽奖"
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
  getLotteryResult() {
    // 成功或者失败

    let that = this
    // 重复提交
    if (that.data.subKey) {
      return
    }
    let odata = {}
    odata.openid = that.store.data.openid
    mrzzapi.sweepCodeLottery.lotteryResult(odata).then(res => {
      if (res.code == 200) {
        if (res.data == false) {
          that.setData({
            subKey: true,
            canLottery: false,
            buttonText: "去核销"
          })
          app.myShowToast('已参与，可核销~');
        } else {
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
  goPage() {
    let that = this;
    if (that.data.canLottery) {
      console.log('getLotteryResult')
      that.getLotteryResult();
    } else {
      console.log('navigateTo')

      // 核销
      wx.navigateTo({
        url: '/pages/coupon/index?tab=gift'
      });
    }
  },
  goExchange(){
          wx.navigateTo({
        url: '/pages/coupon/index?tab=gift'
      });
  },
  sendGift(giftId) {
    let that = this;
    exchangeGiftsApi.addExchangeGifts(that.store.data.openid, giftId).then(res => {
      if (res.code === 1) {
        that.setData({
          subKey: false,
          canLottery: false,
          buttonText: "去核销"
        })
        // turn记录status
        that.updateOne();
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
  updateOne() {
    let that = this;
    // openid 扫码人openid
    let odata = {
      openid: that.store.data.userInfo.openid,
      scene: that.data.scene,
      phone: that.store.data.userInfo.phone || '',
    }
    mrzzapi.sweepCodeLottery.updateOne(odata).then(res => {
    })
  },
  getPrizeInfo() {
    let that = this;
    let odata = {}
    odata.openid = that.store.data.openid
    mrzzapi.sweepCodeLottery.getGiftInfo(odata).then(res => {
      if (res.code == 200) {
        that.setData({
          showLotteryResult: true,
          lotteryResult: res.data
        })
        // title cover_image
      }
    })
  },
  onClickHidePrize() {
    this.setData({
      showLotteryResult: false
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

})