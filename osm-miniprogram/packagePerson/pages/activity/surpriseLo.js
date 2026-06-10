import create from '../../../utils/create'
import store from '../../../store/index'
import mrzzapi from '../../../apimrzz/mrzzapi'
const fansApi = require('../../../apimrzz/modules/fans')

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
    qrDetail: {},         // 二维码详情
    activityId: '',       // 活动id
    mpAuthorization: '',  // token
    isNeedBind: false,    // 是否需要绑定门店
    isDownBind: false,    // 是否已经绑定门店
  },

  /**
   * 生命周期函数--监听页面加载
   * 提取options.scene
   */
  onLoad(options) {
    let that = this;
    if (options) {
      if (!options.scene) {
        wx.showModal({
          title: '提示',
          content: '请扫码参与活动',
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

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady() {
    let that = this;
    app.checkLogin(function () {
      if (app.showDialog('门店活动扫码抽奖落地页')) { return };
      let isNeedBind = that.store.data.userInfo.storeId == null || that.store.data.userInfo.storeId == '' ? true : false
      let isDownBind = that.store.data.userInfo.storeId == null || that.store.data.userInfo.storeId == '' ? false : true
      that.setData({
        isNeedBind: isNeedBind,
        isDownBind: isDownBind
      })
      // 获取二维码详情
      that.getQrDetail();
    });
  },

  // 绑定门店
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

  // 获得二维码信息详情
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
        // 上报扫码记录
        that.addOneScanLog();
        // 检验基础资格
        that.checkQualification();
        // 绑定门店
        if (that.data.isNeedBind) {
          that.setFanStore(that.data.qrDetail.store_id);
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

  // 检验基础资格
  checkQualification() {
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
    }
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
    }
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
    }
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
    }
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
    }
    // 检验高级资格
    that.checkAct();
  },

  // 检查门店信息是否符合要求
  checkAct() {
    let that = this;
    let odata = {
      openid: that.store.data.userInfo.openid,
      phone: that.store.data.userInfo.phone,
      storeActivityId: that.data.qrDetail.record_id,
    }
    mrzzapi.store.checkAct(odata).then(res => {
      if (res.code == 200) {
        if (res.msg == '返回成功') {
          // 获取活动信息
          that.getActivityDetail()
        } else {
          wx.showModal({
            title: '提示',
            content: '无法参与该活动',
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
          content: '服务器开小差了，请稍后再试~',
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

  // 获取活动信息
  getActivityDetail() {
    let that = this;
    let odata = {
      id: that.data.qrDetail.record_id
    }
    mrzzapi.store.getActivityDetail(odata).then(res => {
      if (res.code == 200) {
        that.setData({
          activityId: res.data.activity_id
        })
        if(that.data.isDownBind){
          that.goPage();
        }else{
          // 等待500ms
          setTimeout(function () {
            that.goPage();
          }, 500)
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
              return
            }
          }
        })
      }
    })
  },

  // 上报扫码记录
  addOneScanLog() {
    let that = this;
    let odata = {
      storeActivityId: that.data.qrDetail.record_id,
      scanOpenid: that.store.data.userInfo.openid,
      openid: that.data.qrDetail.openid,
    }
    mrzzapi.store.addOneScanLog(odata).then(res => {
    })
  },

  // 跳转
  goPage() {
    let that = this;

    let id = that.data.activityId;
    wx.navigateTo({
      url: '/pages/activity/lottery?id=' + id,
    });
  },
  onShow(){
    let that = this;
    if (that.data.scene == '') {
      wx.showModal({
        title: '提示',
        content: '请扫码参与活动',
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
    console.log(that.data.scene)
  }

})