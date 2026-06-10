import create from '../../../utils/create'
import store from '../../../store/index'
import mrzzapi from '../../../apimrzz/mrzzapi'
import subapi from '../../../api/subapi'
const fansApi = require('../../../apimrzz/modules/fans')
const exchangeGiftsApi = require('../../../apimrzz/modules/exchangeGifts')

const app = getApp()

create.Page(store, {
  use: [],

  /**
   * 页面的初始数据
   */
  data: {
    indexConfigloading: true,
    indexConfigdataGetSuccess: false,
    ruleConfigLoading: true,
    ruleConfigDataGetSuccess: false,
    countTotalPunchDaysLoading: true,
    countTotalPunchDaysDataGetSuccess: false,
    isTodayPunchedLoading: true,
    isTodayPunchedDataGetSuccess: false,
    showPunchSuccessDialog: false,
    punchPrizeName: '',
    punchPrizeUrl: '',
    showShareSheet: false,
    mode: 1, // 1 正常模式 2 朋友圈模式
    mpAuthorization: '',
    isCanGetFinalPrize: false,
    isEmptyFinalPrize: true,
    isGetFinalPrizeDone: false,
    finalPrizeId:'',
    finalPrizeImg: '',
    showFinalSuccessDialog: false,
    sendGiftPackLoading: false, // 防抖标识
  },
onCloseFinalSuccessDialog() {
    this.setData({
      showFinalSuccessDialog: false
    })
  },
  goIntegral() {
    wx.navigateTo({
      url: '/pages/integral/index'
    });
  },

  goExchange() {
    wx.navigateTo({
      url: '/pages/coupon/index?tab=gift'
    });
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {
    let scene = wx.getLaunchOptionsSync().scene
    console.log("scene:", scene)
    if (scene == 1154) {
      this.setData({
        mode: 2,
      })
      this.indexConfig();
      this.ruleConfig();
      // 如果没绑定门店，去绑定门店
    } else {
      app.checkLogin(() => {
        if (app.showDialog('2025-百货-新年打卡活动')) { return };
        console.log("tiemLineObj:", app.globalData.tiemLineObj)

        // 检查是否有门店
        if (!this.store.data.userInfo.storeId) {
          this.setFanStore(app.globalData.tiemLineObj.storeId);
        }
        this.indexConfig();
        this.ruleConfig();
        this.countTotalPunchDays();
        this.isTodayPunched();
        this.canReceiveFinalPrize();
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

  setFanStore(store_id) {
    let that = this;
    fansApi.updateStore(that.store.data.openid, store_id).then(res => {
      if (res.code === 1) {
        that.store.data.userInfo.storeId = store_id
      }
    })
  },

  indexConfig() {
    mrzzapi.twentyfiveNewyearEvent.indexConfig({}).then(res => {
      if (res.code == 200) {
        this.setData({
          indexConfig: res.data,
          indexConfigdataGetSuccess: true,
          indexConfigloading: false,
        })
        if (res.data.remaining_time) {
          this.startCountdown(res.data.remaining_time);
        }
        wx.showShareMenu({
          withShareTicket: true,
          menus: ['shareAppMessage', 'shareTimeline'],
        })
      } else {
        this.setData({
          indexConfigdataGetSuccess: false,
          indexConfigloading: false,
        })
      }
    }).catch(() => {
      this.setData({
        indexConfigdataGetSuccess: false,
        indexConfigloading: false,
      })
    })
  },

  ruleConfig() {
    mrzzapi.twentyfiveNewyearEvent.ruleConfig({}).then(res => {
      if (res.code == 200) {
        this.setData({
          iconList: res.data.iconList,
          ruleContent: res.data.ruleContent,
          finalPrizeId: res.data.final_prize_id,
          finalPrizeImg: res.data.final_prize_img,
          ruleConfigDataGetSuccess: true,
          ruleConfigLoading: false,
        })
      } else {
        this.setData({
          ruleConfigDataGetSuccess: false,
          ruleConfigLoading: false,
        })
      }
    }).catch(() => {
      this.setData({
        ruleConfigDataGetSuccess: false,
        ruleConfigLoading: false,
      })
    })
  },

  canReceiveFinalPrize() {
    var params = {}
    params.openid = this.store.data.userInfo.openid
    params.phone = this.store.data.userInfo.phone
    mrzzapi.twentyfiveNewyearEvent.canReceiveFinalPrize(params).then(res => {
      if (res.code == 200) {
        this.setData({
          isCanGetFinalPrize: res.data.isCanGetFinalPrize,
          isEmptyFinalPrize: res.data.isEmptyFinalPrize,
          isGetFinalPrizeDone: res.data.isGetFinalPrizeDone,
        })
      } else {
        this.setData({
          isCanGetFinalPrize: false,
          isEmptyFinalPrize: true,
          isGetFinalPrizeDone: false,
        })
      }
    }).catch(() => {
      this.setData({
        isCanGetFinalPrize: false,
        isEmptyFinalPrize: true,
        isGetFinalPrizeDone: false,
      })
    })
  },

  countTotalPunchDays() {
    var params = {}
    params.openid = this.store.data.userInfo.openid
    params.phone = this.store.data.userInfo.phone
    mrzzapi.twentyfiveNewyearEvent.countTotalPunchDays(params).then(res => {
      if (res.code == 200) {
        this.setData({
          countTotalPunchDays: res.data,
          countTotalPunchDaysDataGetSuccess: true,
          countTotalPunchDaysLoading: false,
        })
      } else {
        this.setData({
          countTotalPunchDaysDataGetSuccess: false,
          countTotalPunchDaysLoading: false,
        })
      }
    }).catch(() => {
      this.setData({
        countTotalPunchDaysDataGetSuccess: false,
        countTotalPunchDaysLoading: false,
      })
    })
  },

  isTodayPunched() {
    var params = {}
    params.openid = this.store.data.userInfo.openid
    params.phone = this.store.data.userInfo.phone
    mrzzapi.twentyfiveNewyearEvent.isTodayPunched(params).then(res => {
      if (res.code == 200) {
        this.setData({
          isTodayPunched: res.data,
          isTodayPunchedDataGetSuccess: true,
          isTodayPunchedLoading: false,
        })
      } else {
        this.setData({
          isTodayPunchedDataGetSuccess: false,
          isTodayPunchedLoading: false,
        })
      }
    }).catch(() => {
      this.setData({
        isTodayPunchedDataGetSuccess: false,
        isTodayPunchedLoading: false,
      })
    })
  },

  punchCard() {
    if (this.data.isTodayPunched && this.data.isTodayPunched.is_punched) {
      return;
    }
    // 防抖：1秒内禁止重复点击
    if (this.punchLock) return;
    this.punchLock = true;
    setTimeout(() => {
      this.punchLock = false;
    }, 1000);

    this.addPunchRecord();
  },

  updateCouponStatus(id) {
    var params = {}
    params.id = id
    mrzzapi.twentyfiveNewyearEvent.updateCouponStatus(params).then(res => {

    }).catch(err => {
      wx.showToast({
        title: '卡券发放失败',
        icon: 'none',
      });
    })
  },

  addPunchRecord() {
    var params = {}
    params.openid = this.store.data.userInfo.openid
    params.phone = this.store.data.userInfo.phone
    mrzzapi.twentyfiveNewyearEvent.addPunchRecord(params).then(res => {
      if (res.code == 201 || res.code == 200) {
        // 显示打卡成功弹窗
        const prizeData = res.data.prize || {};
        // 奖励类型：1=积分奖励，2=优惠券，3=壁纸，4=中样，5=多巴胺面膜，6=未中奖，7=未开奖'
        this.setData({
          punchPrizeName: prizeData.prize_name || '奖励',
          punchPrizeUrl: prizeData.prize_relation_id || '',
          prizeType: prizeData.prize_type || '',
          isTodayPunched: { is_punched: true },
        })
        if (this.data.prizeType == '3' || this.data.prizeType == '1') {
          this.setData({
            showPunchSuccessDialog: true
          })
        } else if (this.data.prizeType == '2' || this.data.prizeType == '4' || this.data.prizeType == '5') {
          this.sendGift(prizeData.prize_relation_id, res.data.id);
        } else {
          wx.showToast({
            title: '打卡成功！',
            icon: 'success',
          });
        }
        this.signApi('1');
        this.countTotalPunchDays();
        this.canReceiveFinalPrize();
        this.isTodayPunched();
      } else {
        wx.showToast({
          title: res.msg || res.message || '打卡失败，请稍后重试',
          icon: 'none',
        });
        this.countTotalPunchDays();
        this.canReceiveFinalPrize();
        this.isTodayPunched();
      }
    }).catch(err => {
      wx.showToast({
        title: '网络异常，请稍后重试',
        icon: 'none',
      });
      this.countTotalPunchDays();
      this.canReceiveFinalPrize();
      this.isTodayPunched();
    })
  },

  signApi(signType) {
    let that = this;
    // yyyy-MM-dd
    let signDate = that.data.indexConfig.punch_date;
    let odata = {
      checkInTime: signDate,
      openid: that.store.data.openid,
      type: signType
    }
    subapi.integral.addSignIn(odata).then(function (res) {
    })
  },
  sendGiftPack() {
    // 防抖处理
    if (this.data.sendGiftPackLoading) {
      return;
    }
    
    // 判断是否可以领取
    if (!this.data.isCanGetFinalPrize) {
      return;
    }
    if (this.data.isGetFinalPrizeDone) {
      this.setData({
        showFinalSuccessDialog: true
      })
      return;
    }
    if (this.data.isEmptyFinalPrize) {
      return;
    }
    
    this.setData({
      sendGiftPackLoading: true
    });
    
    this.sendGift(this.data.finalPrizeId, 'finalPrize');
  },

  sendGift(giftId, id) {
    let that = this;
    exchangeGiftsApi.addExchangeGifts(that.store.data.openid, giftId).then(res => {
      if (res.code === 1) {
        if (id == 'finalPrize') {
          that.setData({
            showFinalSuccessDialog: true,
            sendGiftPackLoading: false
          })
          that.canReceiveFinalPrize();
        } else {
          that.setData({
            showPunchSuccessDialog: true
          })
          that.updateCouponStatus(id);
        }
      } else {
        // 重置防抖标识
        if (id == 'finalPrize') {
          that.setData({
            sendGiftPackLoading: false
          })
        }
        app.myShowToast(res.msg || '出现问题，请联系客服')
      }
    }).catch(() => {
      // 请求失败也要重置防抖标识
      if (id == 'finalPrize') {
        that.setData({
          sendGiftPackLoading: false
        })
      }
      app.myShowToast('网络请求失败，请重试')
    })
  },

  onClosePunchSuccessDialog() {
    this.setData({
      showPunchSuccessDialog: false
    })
  },

  downloadWallpaper(e) {
    const url = e.currentTarget.dataset.url;
    if (!url) {
      wx.showToast({
        title: '壁纸地址无效',
        icon: 'none',
      });
      return;
    }

    // 先预览壁纸
    wx.previewImage({
      urls: [url],
      current: url,
      success: () => {
        // 预览后询问是否下载
        wx.showModal({
          title: '下载壁纸',
          content: '是否保存壁纸到相册？',
          confirmText: '下载',
          cancelText: '取消',
          success: (res) => {
            if (res.confirm) {
              // 用户确认下载
              wx.showLoading({
                title: '下载中...',
              });

              wx.downloadFile({
                url: url,
                success: (downloadRes) => {
                  if (downloadRes.statusCode === 200) {
                    wx.saveImageToPhotosAlbum({
                      filePath: downloadRes.tempFilePath,
                      success: () => {
                        wx.hideLoading();
                        wx.showToast({
                          title: '壁纸已保存到相册',
                          icon: 'success',
                        });
                        this.onClosePunchSuccessDialog();
                      },
                      fail: () => {
                        wx.hideLoading();
                        wx.showToast({
                          title: '保存失败，请授权相册权限',
                          icon: 'none',
                        });
                      }
                    });
                  } else {
                    wx.hideLoading();
                    wx.showToast({
                      title: '下载失败',
                      icon: 'none',
                    });
                  }
                },
                fail: () => {
                  wx.hideLoading();
                  wx.showToast({
                    title: '下载失败',
                    icon: 'none',
                  });
                }
              });
            }
          }
        });
      },
      fail: () => {
        wx.showToast({
          title: '预览失败',
          icon: 'none',
        });
      }
    });
  },

  onHide() {
    if (this.timer) clearInterval(this.timer);
  },

  onUnload() {
    if (this.timer) clearInterval(this.timer);
  },

  startCountdown(remainingTime) {
    if (this.timer) clearInterval(this.timer);

    const format = (t) => {
      const days = Math.floor(t / (60 * 60 * 24));
      const hours = Math.floor((t % (60 * 60 * 24)) / (60 * 60));
      const minutes = Math.floor((t % (60 * 60)) / 60);
      return {
        days: days < 10 ? `0${days}` : days,
        hours: hours < 10 ? `0${hours}` : hours,
        minutes: minutes < 10 ? `0${minutes}` : minutes
      };
    };

    this.setData({
      countDownObj: format(remainingTime)
    });

    this.timer = setInterval(() => {
      remainingTime--;
      if (remainingTime <= 0) {
        clearInterval(this.timer);
        this.setData({
          countDownObj: {
            days: '00',
            hours: '00',
            minutes: '00'
          }
        });
        return;
      }
      this.setData({
        countDownObj: format(remainingTime)
      });
    }, 1000);
  },

  goRecord() {
    console.log("goRecord")
    wx.navigateTo({
      url: '/packagePerson/pages/2025_NewYear_Event/record'
    });
  },

  goRule() {
    if (this.data.mode == 2) {
      wx.showToast({
        title: '请点击右下角前往小程序查看规则',
        icon: 'none',
        duration: 2000
      })
      return;
    }
    wx.navigateTo({
      url: '/packagePerson/pages/2025_NewYear_Event/rule'
    });
  },

  onShareClick() {
    this.setData({
      showShareSheet: true
    })
  },

  onCloseShareSheet() {
    this.setData({
      showShareSheet: false
    })
  },

  onShareToTimeline() {
    wx.showModal({
      title: '分享到朋友圈',
      content: '请点击右上角"···"菜单，选择"分享到朋友圈"',
      showCancel: false,
      confirmText: '我知道了',
    })
    // 关闭分享弹窗
    this.onCloseShareSheet();
  },

  /**
 * 用户点击右上角分享
 */
  onShareAppMessage() {
    let that = this;
    let _path = '/pages/home/index?redirectUrl=' + encodeURIComponent("/packagePerson/pages/2025_NewYear_Event/index") + '&inviteOpenid=' + that.store.data.openid + (that.store.data.userInfo.storeId ? '&storeId=' + that.store.data.userInfo.storeId : '');
    let _title = that.indexConfig.share_title || '一步一印记，奔赴下一个精彩！';
    let _imageUrl = that.indexConfig.wechatShareImageUrl || 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/2025_NewYear_Event/index/wechat.png';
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
    let _path = '/pages/home/index?redirectUrl=' + encodeURIComponent("/packagePerson/pages/2025_NewYear_Event/index") + '&inviteOpenid=' + that.store.data.openid + (that.store.data.userInfo.storeId ? '&storeId=' + that.store.data.userInfo.storeId : '');
    let _title = that.indexConfig.share_title || '一步一印记，奔赴下一个精彩！';
    let _imageUrl = that.indexConfig.timelineShareImageUrl || 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/2025_NewYear_Event/index/timeline.png';
    return {
      title: _title,
      query: "inviteOpenid=" + that.store.data.openid + (that.store.data.userInfo.storeId ? '&storeId=' + that.store.data.userInfo.storeId : ''),
      imageUrl: _imageUrl
    }
  },
})