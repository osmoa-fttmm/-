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
    isfromSend: false,
    scene: '',
    qrDetail: {},         // 二维码详情
    sendDetail: {},       // 订单详情

    isHaveNums: false,
    nums: 0,
    orderMode: '', // 2 已被领取 3部分领取 4 领取成功 5 未找到赠送记录

    // 库存
    gift1Nums: 1,
    gift2Nums: 1,
    gift3Nums: 1,
    gift4Nums: 1,
    gift5Nums: 1,
    giftNumsList: [],

    lotteryGift: {},

    showAn: false,
    // 控制防抖
    clickFlag: false,
    showgift: true,
    showcard: false,
    // 抽卡动画详情
    giftBoxClass1: '',
    giftBoxClass2: '',
    card1: {
      top: 0,
      rotate: 0,
      left: 0,
      show: true,
      class: ''
    },
    card2: {
      top: 0,
      left: 0,
      rotate: 0,
      show: true,
      class: ''
    },
    card3: {
      top: 0,
      left: 0,
      rotate: 0,
      show: true,
      class: ''
    },
    card4: {
      top: 0,
      left: 0,
      rotate: 0,
      show: true,
      class: ''
    },
    clickCard: 0,
    // 4.结算结果
    showFinal: false,

    exchangeId: '',

    subKey:false
  },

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

  onShow() {
    let that = this;
    app.checkLogin(function () {
      if (app.showDialog('百货2025年3月周边抽奖活动')) { return };
      // 获取二维码详情
      that.getQrDetail();
    });
  },

  // 获得二维码信息详情
  getQrDetail() {
    let that = this
    if (that.data.scene == '' || that.data.scene == null || that.data.isfromSend == false) {
      that.setData({
        isfromSend: false
      });
      wx.showModal({
        title: '提示',
        content: '请扫码领取',
        showCancel: false,
        success(res) {
          if (res.confirm) {
            wx.switchTab({
              url: '/pages/home/index'
            });
          }
        }
      })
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
        // 去更新订单
        that.updateOrder(res.data.record_id)
        console.log('qrDetail:', res.data)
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


  updateOrder(order_id) {
    let that = this;
    let odata = {
      order_id: order_id,
      getphone: that.store.data.userInfo.phone
    }
    mrzzapi.bhfto.updateSendRecord2(odata).then(res => {
      if (res.code == 200) {
        that.setData({
          orderMode: res.data
        })

        wx.showToast({
          title: res.data == '2' ? '已被领取' : res.data == '3' ? '部分领取成功' : res.data == '4' ? '领取成功' : '未找到赠送记录',
          icon: 'none',
          duration: 2000
        })

        that.checkNums(order_id);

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


  checkNums(order_id) {
    let that = this;
    let odata = {
      getphone: that.store.data.userInfo.phone
    }
    mrzzapi.bhfto.isHaveNums(odata).then(res => {
      if (res.code == 200) {

        if (res.data) {
          that.setData({
            isHaveNums: true,
            nums: res.data
          })
        }
        that.numsRelationCity();
      }
    })
  },

    numsRelationCity() {
      let that = this;
      let odata = {
        getphone: that.store.data.userInfo.phone
      }
      mrzzapi.bhfto.numsRelationCity2(odata).then(res => {
        if (res.code == 200) {
          that.setData({
            giftNumsList: res.data,
          })
          let giftObj = {}
          giftObj = res.data[0];
          that.startLottery(giftObj)
        }
      })
    },


  startLottery(giftObj) {
    let that = this;
    if(that.data.subKey){
      return
    }
    if (giftObj.nums.cannums == 0) {
      wx.showToast({
        title: '发放次数不足',
        icon: 'none',
        duration: 2000
      })
      return;
    }
    let odata = {}
    odata.relaiton_id = giftObj.nums.relaiton_id;
    odata.phone = giftObj.nums.phone;
    odata.openid = that.store.data.openid;
    odata.store_id = giftObj.nums.store_id;
    that.setData({
      subKey:true
    })
    // 获得中奖结果
    mrzzapi.bhfto.initLotteryRecord2(odata).then(res => {
      if (res.code == 200) {
        if(res.data.init && res.data.lottery){
          // 去发放礼品
          that.setData({
            lotteryGift: res.data.giftDetail,
          })
          that.sendGift(res.data.giftDetail.id, res.data.record_id)
        }else{
          that.setData({
            subKey:false
          })
          app.myShowToast('兑换订单生成失败，请稍后再试');
          wx.switchTab({
            url: '/pages/home/index'
          });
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
  sendGift(giftId, record_id) {
    let that = this;
    exchangeGiftsApi.addExchangeGifts(that.store.data.openid, giftId).then(res => {
      if (res.code === 1) {
        // 更新抽卡记录
        that.updateGiftStatus(record_id, res.data.id, '2')
        that.setData({
          exchangeId: res.data.id
        })
      } else {
        // 更新抽卡记录异常为4
        that.updateGiftStatus(record_id, '1', '4')
        if (res.code === 0) {
          app.myShowToast('工作人员无法参与抽奖')
        } else {
          app.myShowToast('抽取失败，如有次数扣除请联系客服')
        }
        that.setData({
          subKey: true
        })
        wx.switchTab({
          url: '/pages/home/index'
        });
      }
    }).catch(() => {
      app.myShowToast('网络异常，请稍后再试')
    })
  },

    updateGiftStatus(record_id, exchange_id, status) {
      let data = {
        record_id: record_id,
        exchange_id: exchange_id,
        status: status
      }
      mrzzapi.bhfto.updateGiftStatus(data).then(res => {
        if(status == '2'){
          wx.showToast({
            title: '领取成功',
            icon: 'none',
            duration: 2000
          })
          wx.navigateTo({
            url: '/pages/integral/changeDetail?id='+this.data.exchangeId,
          })
        }
      })
    },
  

  // toVerification() {
  //   wx.navigateTo({
  //     url: '/pages/integral/changeDetail?id='+this.data.exchangeId,
  //   })
  // },
})