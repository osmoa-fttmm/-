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
    // image
    bgUrl: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhftsignin/bg.png',
    logoUrl: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhftsignin/logo.png',
    titleUrl: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhftsignin/titile.png',
    chahuaUrl: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhftsignin/chahua.png',

    // data
    isfromSend: false,  // 是否是分享进入 
    scene: '',  // 分享进入的scene
    orderInfo: {},  // 订单信息
    acDetail: {},  // 活动详情
    subKey: false,  // 防重复提交

    exchangeId: '',  // 兑换id
    bgReady: false,  // 背景图字段确认完成（acDetail 加载完）后再渲染主区，避免默认图闪一下被后台图覆盖
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    let that = this;
    if (options) {
      if (!options.scene) {
        that.setData({
          isfromSend: false
        });
      } else {
        that.setData({
          scene: options.scene,
          isfromSend: true
        });
      }

    }
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {
    let that = this;
    app.checkLogin(function () {
      if (app.showDialog('百货2025年3月签到礼活动')) { return };
      // 获取二维码详情
      that.getQrDetail();
    });
  },

  // 获得二维码信息详情
  getQrDetail() {
    let that = this
    if (that.data.scene == '' || that.data.scene == null || that.data.isfromSend == false) {
      return;
    }
    // 检查是否为vip
    if (that.store.data.isVip == false) {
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
    let odata = {
      id: that.data.scene
    }
    mrzzapi.qr.getQrDetail(odata).then(res => {
      if (res.code == 200) {
        that.setData({
          qrDetail: res.data
        })
        // 串行：先确认活动有效（getAcDetail 含 unStart/end/del 守卫），再初始化订单
        that.getAcDetail(res.data.record_id)
      } else {
        // 后端返回非 200（如 code=404 找不到 QR）时，明确告知用户二维码失效，1.8s 后跳首页
        wx.showToast({
          title: res.msg || '二维码已失效或不存在',
          icon: 'none',
          duration: 2000
        })
        setTimeout(() => {
          wx.switchTab({ url: '/pages/home/index' })
        }, 1800)
      }
    }).catch(err => {
      // mrzz/http.js 对 HTTP 401/404 走 reject 但不弹 toast，业务侧必须自行兜底，避免静默卡死
      wx.showToast({
        title: (err && err.msg) || '二维码已失效或不存在',
        icon: 'none',
        duration: 2000
      })
      setTimeout(() => {
        wx.switchTab({ url: '/pages/home/index' })
      }, 1800)
    })
  },
  // 获取活动详情
  getAcDetail(record_id) {
    let that = this
    let odata = {
      ac_id: record_id
    }
    mrzzapi.bhftsignin.getAcDetail(odata).then(res => {
      if (res.code == 200) {
        // 后端 data===false 表示活动不存在 / 未开始 / 已结束 / 已删除（与 initOrderRecord 对齐）
        // 此时不渲染主区（bgReady 保持 false），弹后端 msg 后跳 home，不再发 initOrderRecord
        if (res.data === false) {
          wx.showModal({
            title: '提示',
            content: res.msg || '活动不可用',
            showCancel: false,
            success(r) {
              if (r.confirm) {
                wx.switchTab({ url: '/pages/home/index' });
              }
            }
          })
          return
        }
        // 优先使用后台下发的 bg_image，留空（null/undefined/空串/纯空格）走 data.bgUrl 默认兜底
        // 严格用 trim 判空，避免 || 在 '' 上误清空已有默认背景（参考 skill: js-falsy-assignment-trap）
        const bgFromApi = (res.data && res.data.bg_image && res.data.bg_image.trim()) || ''
        if (bgFromApi) {
          that.setData({
            acDetail: res.data,
            bgUrl: bgFromApi,
            bgReady: true
          })
        } else {
          that.setData({
            acDetail: res.data,
            bgReady: true
          })
        }
        // 活动有效，串行发起订单初始化
        that.initOrderRecord(record_id)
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

  // 初始化订单
  initOrderRecord(ac_id) {
      let that = this;
      let odata = {
        getphone: that.store.data.userInfo.phone,
        openid: that.store.data.openid,
        ac_id: ac_id
      }
      mrzzapi.bhftsignin.initOrderRecord(odata).then(res => {
        if (res.code == 200) {
          if(res.data == false){
            wx.showModal({
              title: '提示',
              content: res.msg,
              showCancel: false,
              success(res) {
                if (res.confirm) {
                  wx.switchTab({
                    url: '/pages/home/index'
                  });
                }
              }
            })
          }else{
            that.setData({
              orderInfo: res.data
            })
          }
        }
      })
    },

    sendSigninGift() {
      let that = this
      let giftId = that.data.acDetail.relation_gift
      if (that.data.subKey) {
        return
      }
      if(that.data.orderInfo.status == 'send'){
         that.toVerification()
        return
      }
      that.setData({
        subKey: true
      }, () => {
        that.sendGift(giftId)
      })
    },
    toVerification() {
      wx.navigateTo({
        url: '/pages/integral/changeDetail?id='+this.data.orderInfo.exchange_gift,
      })
    },
    sendGift(giftId) {
      let that = this;
      exchangeGiftsApi.addExchangeGifts(that.store.data.openid, giftId).then(res => {
        if (res.code === 1) {
          // 更新订单为send
          that.updateGiftStatus('send', res.data.id)
          that.setData({
            exchangeId: res.data.id
          })
          // 更新订单关联的兑换信息
          that.setData({
            subKey: false
          })
        } else {
          // 更新订单为fail
          that.updateGiftStatus('fail', '')
          app.myShowToast(res.msg || '领取失败，请重试')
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

    updateGiftStatus(status, exchangeId) {
      let that = this;
      if (status == 'send') {
        let odata = {
          send_id: that.data.orderInfo.id,
          exchange_gift: exchangeId
        }
        mrzzapi.bhftsignin.changeStatusSend(odata).then(res => {
          if (res.code == 200) {
            app.myShowToast('领取成功')

            // 初始化订单
            that.initOrderRecord(that.data.qrDetail.record_id)
          }
        })
      }
      if (status == 'fail') {
        let odata = {
          send_id: that.data.orderInfo.id
        }
        mrzzapi.bhftsignin.changeStatusFail(odata).then(res => {
          if (res.code == 200) {
            // 初始化订单
            that.initOrderRecord(that.data.qrDetail.record_id)
          }
        })
      }

    },
  
})