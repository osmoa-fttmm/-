import create from '../../../utils/create'
import store from '../../../store/index'
import mrzzapi from '../../../apimrzz/mrzzapi'
const exchangeGiftsApi = require('../../../apimrzz/modules/exchangeGifts')
import Dialog from '@vant/weapp/dialog/dialog';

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
    // 当前状态(0:正面 | 1:反面)
    status: 0,
    // 打卡动画栈
    animationData: {},
    items: [
      {
        content: "精神休息",
        status: 0,
        animationData: {},
        defalutcss: "two-bottom-eleven-box",
        activecss: "two-bottom-eleven-active-box"
      },
      {
        content: "海岛度假",
        status: 0,
        animationData: {},
        defalutcss: "two-bottom-twelve-box",
        activecss: "two-bottom-twelve-active-box"
      },
      {
        content: "躺平派",
        status: 0,
        animationData: {},
        defalutcss: "two-bottom-thirteen-box",
        activecss: "two-bottom-thirteen-active-box"
      },
      {
        content: "city walk",
        status: 0,
        animationData: {},
        defalutcss: "two-bottom-fourteen-box",
        activecss: "two-bottom-fourteen-active-box"
      },
      {
        content: "社交休息",
        status: 0,
        animationData: {},
        defalutcss: "two-bottom-fifteen-box",
        activecss: "two-bottom-fifteen-active-box"
      },
      {
        content: "特种兵",
        status: 0,
        animationData: {},
        defalutcss: "two-bottom-sixteen-box",
        activecss: "two-bottom-sixteen-active-box"
      },
    ],

    // 门店
    storeId: '800fd354559f4577ba6e5ec15c726a4c',

    // 发放的奖励
    giftId1: '1bc7310de9104ddc965efa6fd0a396e5',
    giftId2: '9711a93f722c47c3a939c1ab75ab7460',

    // config
    endTime: '2024-10-07 23:59:59',

    isSend: false,

    scene: '',

  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    let that = this;

    // 检查活动是否结束
    let now = new Date().getTime();
    let end = new Date(that.data.endTime).getTime();
    if (now > end) {
      console.log("活动已结束")
      wx.showModal({
        title: '提示',
        content: '活动已结束',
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
      console.log("活动未结束")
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
    }
  },

  onShow() {
    let that = this;
    app.checkLogin(function () {
      let now = new Date().getTime();
      let end = new Date(that.data.endTime).getTime();
      if (now > end) {
        console.log("活动已结束")
        wx.showModal({
          title: '提示',
          content: '活动已结束',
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
        // 获取二维码详情
        if (that.data.scene) {
          that.getQrDetail();
        } else {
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
      }

    });
  },



  /**
   * 页面逻辑函数
   * 1.点击翻转处理 execute
   * 2.创建及导出动画栈 toAnimation
   * 3.发放奖励检查 sendGiftCheck
   */
  execute(e) {
    let index = e.currentTarget.dataset.index;
    const item = this.data.items[index];

    if (item.status === 0) {
      // 创建及导出动画栈
      const anim = this.toAnimation(item.status === 0 ? '正面' : '反面');
      this.setData({
        [`items[${index}].animationData`]: anim.export()
      }, () => {
        // 动画完成后调用接口
        setTimeout(() => {
          // 改变状态
          this.setData({
            [`items[${index}].status`]: item.status === 0 ? 1 : 0
          });
          if (!this.data.isSend) {
            this.sendGiftCheck()
          }
        }, 1000);
      });
    }

    if (item.status === 1) {
      // 创建及导出动画栈
      const anim = this.toAnimation(item.status === 0 ? '正面' : '反面');
      this.setData({
        [`items[${index}].animationData`]: anim.export()
      }, () => {
        // 动画完成后调用接口
        setTimeout(() => {
          // 改变状态
          this.setData({
            [`items[${index}].status`]: item.status === 0 ? 1 : 0
          });
          if (!this.data.isSend) {
            this.sendGiftCheck()
          }
        }, 1000);
      });
    }
  },
  toAnimation(direction) {
    let animationData = wx.createAnimation({
      timingFunction: 'ease-in',
      duration: 1000
    });

    if (direction === '正面') {
      animationData.rotateY(180).step();
    } else if (direction === '反面') {
      animationData.rotateY(0).step();
    }

    return animationData;
  },
  sendGiftCheck() {
    // 检查是否满足发放资格

    // 1.是否已经注册了手机号
    if (!this.store.data.isVip) {
      console.log("未注册手机号")
      if (app.showDialog('百货240926-国庆活动')) { return };
    }

    // 2.是否为普通用户
    if (this.store.data.isGuide) {
      console.log("导购用户")
      app.myShowToast('您的账户无权限活动该活动礼品奖励');
      return
    }

    // 3.是否有门店（没有门店去绑定）
    if (this.store.data.userInfo.storeId == null || this.store.data.userInfo.storeId == "") {
      console.log("未绑定门店")
      // 绑定门店
      this.bindStore(this.data.storeId)
    } else {
      // 4.是否为百货门店用户
      this.checkStoreInBh(this.store.data.userInfo.storeId)
    }
  },

  /**
   * api函数
   * 1.发放奖励
   * 2.绑定门店
   */
  sendGift(giftId) {
    let that = this;
    exchangeGiftsApi.addExchangeGifts(that.store.data.openid, giftId).then(res => {
      if (res.code === 1) {
        app.myShowToast('礼品发放成功');
      }
    }).catch(() => {})
  },
  bindStore(storeId) {
    let that = this;
    let odata = {
      openid: that.store.data.openid,
      store_id: storeId
    }
    mrzzapi.guoqin.bindStore(odata).then(res => {
      if (res.code == 200) {
        console.log("门店绑定成功")
        that.checkStoreInBh(storeId)
      } else {
        app.myShowToast('门店绑定失败,请扫码重试');
        return

      }
    })
  },
  checkStoreInBh(storeId) {
    let that = this;
    let odata = {
      store_id: storeId
    }
    mrzzapi.guoqin.isBhStore(odata).then(res => {
      if (res.code == 200 && res.data) {
        console.log("门店为百货门店")
        if (!that.data.isSend) {
          that.sendGift(that.data.giftId1)
          that.sendGift(that.data.giftId2)
          that.setData({
            isSend: true
          })
          Dialog.alert({
            title: '国庆礼品',
            message: '前往查看礼品并核销',
            theme: 'round-button',
          }).then(() => {
            wx.navigateTo({
              url: '/pages/coupon/index?tab=gift',
            })
          });
        }
      } else {
        app.myShowToast('当前绑定的门店无法参与该活动');
        return

      }
    })
  },
  getQrDetail() {
    let that = this
    let odata = {
      id: that.data.scene
    }
    mrzzapi.qr.getQrDetail(odata).then(res => {
      if (res.code == 200) {
        that.setData({
          storeId: res.data.store_id || '800fd354559f4577ba6e5ec15c726a4c'
        })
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
})

