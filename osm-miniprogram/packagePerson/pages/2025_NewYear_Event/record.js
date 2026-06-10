// packagePerson/pages/2025_NewYear_Event/record.js
import create from '../../../utils/create'
import store from '../../../store/index'
import mrzzapi from '../../../apimrzz/mrzzapi'

const app = getApp()

create.Page(store, {
  use: [
    'userInfo'
  ],

  /**
   * 页面的初始数据
   */
  data: {
    ruleConfigLoading: true,
    ruleConfigDataGetSuccess: false,
    countTotalPunchDaysLoading: true,
    countTotalPunchDaysDataGetSuccess: false,
    listAllPunchRecordsLoading: true,
    listAllPunchRecordsDataGetSuccess: false,
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {
    app.checkLogin(() => {
      if (app.showDialog('2025-百货-新年打卡活动')) { return };
      this.ruleConfig();
      this.countTotalPunchDays();
      this.listAllPunchRecords();
    });
  },

  ruleConfig() {
    mrzzapi.twentyfiveNewyearEvent.ruleConfig({}).then(res => {
      if (res.code == 200) {
        this.setData({
          iconList: res.data.iconList,
          ruleContent: res.data.ruleContent,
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

  listAllPunchRecords() {
    var params = {}
    params.openid = this.store.data.userInfo.openid
    params.phone = this.store.data.userInfo.phone
    mrzzapi.twentyfiveNewyearEvent.listAllPunchRecords(params).then(res => {
      if (res.code == 200) {
        this.setData({
          punchRecordsList: res.data.list,
          punchRecordsTotal: res.data.total,
          listAllPunchRecordsDataGetSuccess: true,
          listAllPunchRecordsLoading: false,
        })
      } else {
        this.setData({
          listAllPunchRecordsDataGetSuccess: false,
          listAllPunchRecordsLoading: false,
        })
      }
    }).catch(() => {
      this.setData({
        listAllPunchRecordsDataGetSuccess: false,
        listAllPunchRecordsLoading: false,
      })
    })
  },

  doButton(e) {
    // 1=积分奖励，2=优惠券，3=壁纸，4=中样，5=多巴胺面膜，6=未中奖，7=未开奖
    var type = e.currentTarget.dataset.type;
    var relationid = e.currentTarget.dataset.relationid;
    if (type == '1') {
      // 积分
      wx.navigateTo({
        url: '/pages/integral/index'
      });
    } else if (type == '3') {
      // 壁纸 先预览 然后用户可以自行选择保存
      this.downloadWallpaper(relationid);
    } else if (type == '6') {
      // 未中奖
    } else if (type == '7') {
      // 未开奖

    } else {
      // 核销
      wx.navigateTo({
        url: '/pages/coupon/index?tab=gift'
      });
    }
  },

  downloadWallpaper(url1) {
    const url = url1;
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
})