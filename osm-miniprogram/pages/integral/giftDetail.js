import create from '../../utils/create'
import store from '../../store/index'
import subapi from '../../api/subapi'
import Dialog from '../../miniprogram_npm/@vant/weapp/dialog/dialog.js';
import mrzzapi from '../../apimrzz/mrzzapi';
const fansApi = require('../../apimrzz/modules/fans')
const moment = require('../../utils/moment.min.js')
var wxParse = require('../../wxParse/wxParse.js');

//获取应用实例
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
    'inviteOpenid',   //邀请人openid
    'openid',
    'nowGiftId',
    'siteResources'
  ],
  /**
   * 页面的初始数据
   */
  data: {
    pageTitle: '积分商城',
    iconTicket: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9IiM0ODQ4NEEiIHN0cm9rZS13aWR0aD0iMS4yIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0yIDlhMyAzIDAgMCAxIDAgNnYyYTIgMiAwIDAgMCAyIDJoMTZhMiAyIDAgMCAwIDItMnYtMmEzIDMgMCAwIDEgMC02VjdhMiAyIDAgMCAwLTItMkg0YTIgMiAwIDAgMC0yIDJaIi8+PHBhdGggZD0iTTEzIDV2MiIvPjxwYXRoIGQ9Ik0xMyAxN3YyIi8+PHBhdGggZD0iTTEzIDExdjIiLz48L3N2Zz4=',
    giftId: '',
    bannerList: [],
    title: '',
    integral: '',
    details: '',                                    //图文详情
    showPopup: false,                               //未绑定门店提示浮层
    reserveSuc: false,                              //预约成功浮层
    receiveStore: '',                               //领取门店
    storeAddress: '',                               //门店地址
    qrCode: '',                                     //二维码
    imgDraw: {},
    lastImg: '',                                    //生成的图片
    settingBtnshow: '',                             //开启相册权限按钮
    saveKey: true,
    giftNumber: '',
    subKey: true,
    submitKey: true,
    btnText: '',               //按钮文案
    isLoaded: false,
    isFillInAddress: false,         //是否需要填地址
    showAddress: false,             //显示填写地址表单
    needChangeStore: false,
    storeId: '',
    isOwnStore: '1',
    userId: '',
    exchange_id: '',        //埋点事件属性_兑换id
    exchange_name: '',      //埋点事件属性_兑换名称
    spent_pearl_coins: '',  //埋点事件属性_消耗珍珠币数量
    remaining_quantity: '', //埋点事件属性_剩余珍珠币数量
    defaultAddress: {
      name: '',
      phone: '',
      address: '',
      pcd: []
    },
    exchangeType: 1, // 兑换类型 1：普通兑换 2：子礼品兑换
    isShowSubGift: false, // 是否显示子礼品
    subGiftList: [], // 子礼品列表
    subGiftTotal: 0, // 子礼品总数
    subExchangeNum: 0, // 子礼品兑换数量
    isShowSubscribe: false, // 是否显示预约
    isNeedShowQWCode: false, // 是否需要显示社群二维码
    showQWCode: false, // 是否显示社群二维码
    storeId: '', // 门店id
    qrcodeImg: '', // 社群二维码
    // POS 兑换相关
    isPOS: false,             // 是否 POS 模式
    posPoints: null,          // POS 积分余额（用于判断积分是否充足）
    // POS 多券相关
    couponCodes: [],          // 券规则编号数组
    couponCodeCount: 0,       // 券数量
    isMultiCoupon: false,     // 是否多券礼品（couponCodeCount > 1）
    // 兑换结果弹窗
    showExchangeResult: false,
    exchangeResult: null,     // posExchange 返回的 data
  },
  showQWCode(){
    let that = this
    // let isNeedShowQWCode = that.data.isNeedShowQWCode
    let isNeedShowQWCode = true
    if(isNeedShowQWCode){
      let obj = {
        store_id : that.data.storeId,
      }
      // 请求接口获取社群二维码
      mrzzapi.tmp.getStoreQWCode(obj).then(function (res) {
        if(res.code == 200){
          let qrcodeImg = res.data
          if(qrcodeImg != ''){
            that.setData({
              qrcodeImg: qrcodeImg,
              showQWCode: true
            })
        }
        }
      })
    }
  },
  onClickHide(){
    let that = this
    that.setData({
      showQWCode: false
    })
  },
  goSubscribe() {
    let that = this;
    let _tmplIds = ['lToNvDjw-ljXe7xNHYo36Mp6WuDXloSbdYoEYopK6Zs'];
    wx.requestSubscribeMessage({
      tmplIds: _tmplIds,
      success(res) {
        console.log(res);
        if (res['lToNvDjw-ljXe7xNHYo36Mp6WuDXloSbdYoEYopK6Zs'] == 'accept') {
          that.subscribe()
        }
      },
    })
  },

  subscribe() {
    let that = this;
    subapi.subscribe.addMyGiftsBooking({
      openid: that.store.data.openid,
      myGiftsId: that.data.giftId
    }).then(function () {
      app.myShowToast('预约成功', 'success');
    })
  },

  //获取详情
  getGiftDetail(id) {
    let that = this;
    let isPOS = that.data.isPOS;
    // POS 模式使用 giftConfig.getDetail 获取含多券字段的详情
    if (isPOS) {
      that.getPosGiftDetail(id);
      return;
    }
    // subapi.integral.getGiftDetail({ id: id }).then(function (res) {
    mrzzapi.integral.getGiftsInfo({ id: id }).then(function (res) {
      if (res.err == 0) {
        if (res.data) {
          let arr = [];
          let _imgs = res.data.picture.split(',');
          if (_imgs.length > 0) {
            for (let i = 0; i < _imgs.length; i++) {
              arr.push({
                img: _imgs[i]
              })
            }
          }
          wxParse.wxParse('details', 'html', res.data.content.replace(/(.jpg|.png|.gif|.webp)/gi, '$1'), that, 15);
          let _nowTime = moment(new Date()).valueOf();
          let isShowSubscribe = false;
          // 如果开始兑换时间大于当前时间，则超过10分钟，则显示预约按钮
          if (moment(res.data.startTime).valueOf() > _nowTime) {
            let _diff = moment(res.data.startTime).valueOf() - _nowTime;
            if (_diff > 600000) {
              isShowSubscribe = true
            }
          }
          let storeId  = that.store.data.userInfo.storeId ? that.store.data.userInfo.storeId : '';
          let isNeedShowQWCode = false;
          if(
            storeId == '8e91afe2b80049f896c271d50bf55a3f' ||
            storeId == 'cf329e7cd8f3463c9df2ed547a923268' ||
            storeId == 'e48ffa72de1f4858bd4b48c839552285' ||
            storeId == '8f3e1295ad104b649e3aec6bebd09eb5'
          ){
            isNeedShowQWCode = true
          }

          // POS 模式: 按钮文案和可提交状态使用 POS 积分判断
          let subKey, btnText;
          if (isPOS) {
            let posBalance = that.data.posPoints;
            let pointsUnit = '积分';
            if (res.data.giftNumber <= 0) {
              subKey = false;
              btnText = '库存不足';
            } else if (moment(res.data.startTime).valueOf() > _nowTime) {
              subKey = false;
              btnText = '兑换时间未到';
            } else if (moment(res.data.endTime).valueOf() < _nowTime) {
              subKey = false;
              btnText = '兑换期限已过';
            } else if (posBalance != null && res.data.integral > posBalance) {
              subKey = false;
              btnText = pointsUnit + '不足';
            } else if (res.data.orderNumber > 0 && res.data.reservedNumber >= res.data.orderNumber) {
              subKey = false;
              btnText = '已达兑换上限';
            } else {
              subKey = true;
              btnText = '积分兑换';
            }
          } else {
            // 珍珠币模式: 按钮状态判断
            if (!that.store.data.isVip) {
              subKey = true;
              btnText = '立即兑换';
            } else if (res.data.guidePartake == 2 && that.store.data.userInfo.shoppingGuide && that.store.data.userInfo.shoppingGuide != 2) {
              subKey = false;
              btnText = '工作人员不可参与';
            } else if (res.data.giftNumber <= 0) {
              subKey = false;
              btnText = '库存不足';
            } else if (moment(res.data.startTime).valueOf() > _nowTime) {
              subKey = false;
              btnText = '兑换时间未到';
            } else if (moment(res.data.endTime).valueOf() < _nowTime) {
              subKey = false;
              btnText = '兑换期限已过';
            } else if (res.data.integral > that.store.data.userInfo.integral) {
              subKey = false;
              btnText = '珍珠币不足';
            } else if (res.data.orderNumber > 0 && res.data.reservedNumber >= res.data.orderNumber) {
              subKey = false;
              btnText = '您已达预约上限';
            } else {
              subKey = true;
              btnText = '立即兑换';
            }
          }

          that.setData({
            bannerList: arr,
            title: res.data.title,
            integral: res.data.integral,
            subKey: subKey,
            btnText: btnText,
            isFillInAddress: isPOS ? false : (res.data.isFillInAddress == '1' ? true : false),
            isShowSubscribe: isPOS ? false : isShowSubscribe,
            isLoaded: true,
            exchangeType: (!isPOS && res.data.subgift && res.data.subgift.total > 0) ? 2 : 1,
            isShowSubGift: (!isPOS && res.data.subgift && res.data.subgift.total > 0) ? true : false,
            subGiftList: (!isPOS && res.data.subgift) ? res.data.subgift.list : [],
            subGiftTotal: (!isPOS && res.data.subgift) ? res.data.subgift.total : 0,
            storeId: storeId,
            isNeedShowQWCode: isPOS ? false : isNeedShowQWCode
          })
          that.data.giftNumber = res.data.giftNumber;
        }
      } else {
        if (res.msg.indexOf('暂无权限访问') != -1) {
          wx.showModal({
            content: '当前商品为专属商品，暂不满足查看条件',
            showCancel: false,
            confirmText: '知道了',
            success(res) {
              if (res.confirm) {
                wx.redirectTo({
                  url: '/pages/integral/prefecture',
                })
              }
            }
          })
        } else {
          app.myShowToast(res.msg);
        }
      }
    })
  },

  // POS 模式获取礼品详情（含 couponCodes / couponCodeCount）
  getPosGiftDetail(id) {
    let that = this;
    mrzzapi.giftConfig.getDetail({ id: id }).then(function (res) {
      if (res.code == 1 && res.data) {
        let data = res.data;
        let arr = [];
        if (data.coverImage) {
          arr.push({ img: data.coverImage });
        }
        wxParse.wxParse('details', 'html', (data.content || '').replace(/(.jpg|.png|.gif|.webp)/gi, '$1'), that, 15);
        let _nowTime = moment(new Date()).valueOf();
        let subKey, btnText;
        let posBalance = that.data.posPoints;
        if (data.giftNumber <= 0) {
          subKey = false;
          btnText = '库存不足';
        } else if (data.startTime && moment(data.startTime).valueOf() > _nowTime) {
          subKey = false;
          btnText = '兑换时间未到';
        } else if (data.endTime && moment(data.endTime).valueOf() < _nowTime) {
          subKey = false;
          btnText = '兑换期限已过';
        } else if (posBalance != null && data.integral > posBalance) {
          subKey = false;
          btnText = '积分不足';
        } else if (data.orderNumber > 0 && data.reservedNumber >= data.orderNumber) {
          subKey = false;
          btnText = '已达兑换上限';
        } else {
          subKey = true;
          btnText = '积分兑换';
        }
        let couponCodes = data.couponCodes || [];
        let couponCodeCount = data.couponCodeCount || (couponCodes.length > 0 ? couponCodes.length : 0);
        that.setData({
          bannerList: arr,
          title: data.title,
          integral: data.integral,
          subKey: subKey,
          btnText: btnText,
          isFillInAddress: false,
          isShowSubscribe: false,
          isLoaded: true,
          exchangeType: 1,
          isShowSubGift: false,
          isNeedShowQWCode: false,
          couponCodes: couponCodes,
          couponCodeCount: couponCodeCount,
          isMultiCoupon: couponCodeCount > 1,
        });
        that.data.giftNumber = data.giftNumber;
      } else {
        app.myShowToast((res && res.msg) || '获取详情失败');
      }
    }).catch(function () {
      app.myShowToast('网络异常，请稍后重试');
    });
  },

  //点击立即预约
  clickBtn() {
    if (app.showDialog('积分商城礼品详情页') || !this.data.subKey) { return };
    // POS 模式: 直接走 POS 兑换流程，不需要门店/地址
    if (this.data.isPOS) {
      this.doPosExchange();
      return;
    }
    if (this.data.isFillInAddress) {
      this.setData({
        showAddress: true
      })
      this.selectComponent('#addressForm').isAddAddress(2);
    } else
      if (this.store.data.userInfo.csStore) {
        this.showDialog()
      } else {
        this.setData({
          showPopup: true
        })
      }
  },

  // POS 积分兑换
  doPosExchange() {
    let that = this;
    if (!that.data.submitKey) { return }
    that.data.submitKey = false;
    wx.showLoading({
      title: '兑换中',
      mask: true
    })
    let openid = wx.getStorageSync('openid');
    mrzzapi.giftConfig.posExchange({
      giftId: that.data.giftId,
      openid: openid
    }).then(function (res) {
      wx.hideLoading();
      that.data.submitKey = true;
      if (res.code == 1 && res.data) {
        // 兑换成功 — 计算新状态后合并为一次 setData
        let newGiftNumber = that.data.giftNumber - 1;
        let newPosPoints = (res.data.remainPoints != null) ? res.data.remainPoints : that.data.posPoints;
        let newSubKey = true;
        let newBtnText = '积分兑换';
        if (newGiftNumber <= 0) {
          newSubKey = false;
          newBtnText = '库存不足';
        } else if (newPosPoints != null && that.data.integral > newPosPoints) {
          newSubKey = false;
          newBtnText = '积分不足';
        }

        that.store.data.nowGiftId = that.data.giftId;
        that.data.giftNumber = newGiftNumber;

        // 构造兑换结果数据（单券时补充默认结构）
        let exchangeResultData = res.data;
        if (!exchangeResultData.couponDetails || !exchangeResultData.totalCount) {
          exchangeResultData = Object.assign({}, res.data, {
            totalCount: 1,
            successCount: 1,
            failCount: 0,
            couponDetails: [{ issueStatus: 1, issueStatusText: '发放成功' }],
          });
        }
        that.setData({
          posPoints: newPosPoints,
          subKey: newSubKey,
          btnText: newBtnText,
          showExchangeResult: true,
          exchangeResult: exchangeResultData,
        });
      } else {
        // 兑换失败（积分不足 / 发券失败等）
        app.myShowToast(res.msg || '兑换失败');
      }
    }).catch(function (err) {
      wx.hideLoading();
      that.data.submitKey = true;
      app.myShowToast(err.msg || '网络异常，请稍后重试');
    })
  },

  // 关闭多券兑换结果弹窗
  closeExchangeResult() {
    this.setData({
      showExchangeResult: false,
      exchangeResult: null,
    });
    wx.navigateTo({
      url: '/pages/coupon/index'
    });
  },

  // 获取 POS 积分余额（详情页用）
  getPosPoints() {
    let that = this;
    let openid = wx.getStorageSync('openid');
    if (!openid) { return }
    mrzzapi.giftConfig.getPosPoints({ openid: openid }).then(function (res) {
      if (res.code == 1 && res.data) {
        that.setData({ posPoints: res.data.totalPoint })
        // 积分拿到后重新判断按钮状态
        if (that.data.isLoaded && res.data.totalPoint != null && that.data.integral > res.data.totalPoint) {
          that.setData({
            subKey: false,
            btnText: '积分不足'
          })
        }
      }
    }).catch(function () {
      // 查询失败不阻塞页面，允许用户尝试兑换（后端会再次校验）
    })
  },

  //取消绑定门店
  clickCancel() {
    this.setData({
      showPopup: false
    })
  },

  //确认门店浮层
  showDialog() {
    let that = this;
    Dialog.confirm({
      title: '确认门店',
      message: '为了保证顺利到店领取，您需要确认\n预约的线下门店为\n' + this.store.data.userInfo.csStore,
      confirmButtonText: '确认门店',
      cancelButtonText: '取消确认',
    }).then(() => {
      app.sendProdDYMessage(function () { that.sureOrder() }, 1);
    }).catch(() => {

    })
  },

  //预约
  sureOrder() {
    let that = this;
    if (!that.data.submitKey) { return };
    that.data.submitKey = false;

    // 20230621 CS渠道需求 兑换1次 获得两个核销码
    let _giftId = that.data.giftId;
    // if( _giftId == 'd66f327d484d44898a7324603fcace5d'){
    //   wx.showLoading({
    //     title: '提交中',
    //     mask: true
    //   })
    //   let _odata1 = {
    //     fansId: that.store.data.openid,
    //     giftId: 'e8e74183e28b4854bbdfaa25f25e3dc7',
    //     exchangeStatus: '1',
    //   }
    //   // 调用两次兑换函数
    //   subapi.integral.addExchangeGift(_odata1).then(function (res) {
    //     let _odata2 = {
    //       fansId: that.store.data.openid,
    //       giftId: '720eff4ca68e4220824fa26b01e3d85e',
    //       exchangeStatus: '1',
    //     }
    //     subapi.integral.addExchangeGift(_odata2).then(function (res) {
    //       wx.showToast({
    //         title: '兑换成功',
    //         icon: 'success',
    //         duration: 2000
    //       });
    //       wx.navigateTo({
    //         url: '/pages/integral/exchange',
    //         success: (result) => {

    //         },
    //         fail: () => { },
    //         complete: () => { }
    //       });
    //     })
    //   })
    // }else{
    if (that.data.exchangeType == 2) {
      // 获取是否有兑换子礼品的资格

      wx.showLoading({
        title: '提交中',
        mask: true
      })
      let subGiftList = that.data.subGiftList;
      let subGiftTotal = that.data.subGiftTotal;
      if (subGiftTotal > 0) {
        // 循环subGiftList调用兑换函数
        for (let i = 0; i < subGiftTotal; i++) {
          let odata = {
            fansId: that.store.data.openid,
            giftId: subGiftList[i].subgift_id,
            exchangeStatus: '1',
          }
          subapi.integral.addExchangeGift(odata).then(function (res) {
            if (res.code === 1) {
              wx.showToast({
                title: '兑换成功',
                icon: 'success',
                duration: 2000
              });
            } else {
              wx.showToast({
                title: res.msg || '兑换失败',
                icon: 'none',
                duration: 2000
              });
            }
          })
          let mrzzOdata = {
            gift_id: subGiftList[i].subgift_id,
            user_id: that.store.data.userInfo.id
          }
          mrzzapi.integral.addOneExchangeSubgifts(mrzzOdata).then(function (res) {

          })
        }
        // wx.navigateTo({
        //   url: '/pages/integral/exchange'
        // });
      } else {
        wx.showToast({
          title: '兑换失败',
          icon: 'none',
          image: '',
          duration: 1500,
          mask: false,
          success: (result) => {

          },
        });
      }
    } else {
      let odata = {
        fansId: that.store.data.openid,
        giftId: that.data.giftId,
        exchangeStatus: '1',
      }
      wx.showLoading({
        title: '提交中',
        mask: true
      })
      that.saveOrder(odata);
    }
    // }
  },

  // 预约保存函数
  saveOrder(odata) {
    let that = this;
    subapi.integral.addExchangeGift(odata).then(function (res) {
      if (res.code === 1) {
        if (res.data) {
          that.setData({
            receiveStore: res.data.store ? res.data.store.name : '',
            storeAddress: res.data.store ? res.data.store.address : '',
            qrCode: res.data.qr_code ? 'data:image/png;base64,' + res.data.qr_code.replace(/[\r\n]/g, "") : '',
          })
          that.data.giftNumber = that.data.giftNumber - 1;
          that.store.data.userInfo.integral -= that.data.integral;
          that.store.data.nowGiftId = that.data.giftId;
          that.creatImg();

        }
      } else {
        app.myShowToast(res.msg);
      }
      that.data.submitKey = true;
      that.setData({
        subKey: (that.data.giftNumber <= 0 || that.data.integral > that.store.data.userInfo.integral) ? false : true
      })
    })
  },

  //生成图片
  creatImg() {
    let that = this;
    wx.getImageInfo({
      src: that.store.data.siteResources.reserveBg,
      success(res) {
        that.setData({
          imgDraw: {
            width: '640rpx',
            height: '680rpx',
            background: '#ffffff',
            borderRadius: '16rpx',
            views: [
              {
                type: 'image',
                url: res.path,
                css: {
                  top: '0rpx',
                  left: '0rpx',
                  width: '640rpx',
                  height: '176rpx',
                  borderRadius: '16rpx 16rpx 0 0',
                }
              },
              {
                type: 'text',
                text: '预约成功',
                css: {
                  top: '64rpx',
                  left: '50%',
                  width: '192rpx',
                  height: '66rpx',
                  fontSize: '48rpx',
                  fontWeight: '500',
                  align: 'center',
                  color: '#333333'
                }
              },
              {
                type: 'text',
                text: '领取门店',
                css: {
                  top: '214rpx',
                  left: '40rpx',
                  width: '480rpx',
                  height: '50rpx',
                  fontSize: '36rpx',
                  fontWeight: '500',
                  align: 'left',
                  color: '#333333'
                }
              },
              {
                type: 'text',
                text: that.data.receiveStore,
                css: {
                  top: '270rpx',
                  left: '40rpx',
                  width: '560rpx',
                  height: '100rpx',
                  maxLines: 2,
                  fontSize: '28rpx',
                  align: 'left',
                  color: '#666666',
                  lineHeight: '38rpx'
                }
              },
              {
                type: 'text',
                text: '门店地址',
                css: {
                  top: '370rpx',
                  left: '40rpx',
                  height: '50rpx',
                  fontSize: '36rpx',
                  fontWeight: '500',
                  align: 'left',
                  color: '#333333'
                }
              },
              {
                type: 'text',
                text: that.data.storeAddress,
                css: {
                  top: '426rpx',
                  left: '40rpx',
                  width: '560rpx',
                  height: '100rpx',
                  maxLines: 2,
                  fontSize: '28rpx',
                  align: 'left',
                  color: '#666666',
                  lineHeight: '38rpx'
                }
              },
              {
                type: 'text',
                text: '领取二维码',
                css: {
                  top: '526rpx',
                  left: '40rpx',
                  height: '50rpx',
                  fontSize: '36rpx',
                  fontWeight: '500',
                  align: 'left',
                  color: '#333333'
                }
              },
              {
                type: 'text',
                text: '凭此码到店领取',
                css: {
                  top: '582rpx',
                  left: '40rpx',
                  width: '560rpx',
                  height: '40rpx',
                  fontSize: '28rpx',
                  align: 'left',
                  color: '#666666'
                }
              },
              {
                type: 'image',
                url: that.data.qrCode,
                css: {
                  top: '500rpx',
                  right: '20rpx',
                  width: '160rpx',
                  height: '160rpx'
                }
              },
            ]
          }
        })
      },
      fail(err) {
        app.myShowToast(err);
      }
    })
  },
  onImgOK(e) {
    wx.hideLoading();
    this.setData({
      lastImg: e.detail.path,
      reserveSuc: true
    })
  },

  //小程序判断是否对相册授权
  checksetting() {
    var that = this;
    wx.getSetting({
      success(res) {
        if (res.authSetting['scope.writePhotosAlbum'] == undefined) {
          that.setData({
            settingBtnshow: true
          })
        }
        if (res.authSetting['scope.writePhotosAlbum']) {
          that.setData({
            settingBtnshow: true
          })
        }
        if (res.authSetting['scope.writePhotosAlbum'] == false) {
          that.setData({
            settingBtnshow: false
          })
        }
      }
    })
  },

  //再次询问是否下载按钮
  openSetting() {
    var that = this;
    wx.openSetting({
      success() {
        that.downloadImg();
      }
    })
  },

  //保存图片
  saveImg() {
    let that = this;
    wx.getSetting({
      success: res => {
        let authSetting = res.authSetting
        if (!authSetting['scope.writePhotosAlbum']) {
          wx.authorize({
            scope: 'scope.writePhotosAlbum',
            success() {
              that.downloadImg()
            },
            fail() {
              that.setData({
                settingBtnshow: false
              })
            }
          })
        } else {
          that.downloadImg()
        }
      }
    })
  },

  downloadImg() {
    let that = this;
    if (!that.data.saveKey) { return };
    wx.showLoading({
      title: '正在保存...',
      mask: true
    })
    that.data.saveKey = false;
    wx.getImageInfo({
      src: that.data.lastImg,
      success(res) {
        wx.saveImageToPhotosAlbum({
          filePath: res.path,
          success: function () {
            app.myShowToast('保存成功', 'success');
            wx.hideLoading();
            that.data.saveKey = true;
            that.setData({
              reserveSuc: false,
              settingBtnshow: true
            })
            that.showQWCode()
          },
          fail: function () {
            app.myShowToast('保存失败', 'error');
            wx.hideLoading();
            that.data.saveKey = true;
          }
        })
      }
    })
  },

  // 显示社群二维码弹窗

  // 获取用户的默认门店
  getDefaultAddress() {
    let that = this;
    let openid = wx.getStorageSync('openid');
    let odata = {
      openid: openid
    }
    mrzzapi.fans.getDefaultAddress(odata).then(res => {
      if (res.code == 200) {
        // defaultAddress
        if (res.data.currentCount > 0) {
          let defaultAddress = {};
          defaultAddress.name = res.data.list.name;
          defaultAddress.phone = res.data.list.phone;
          defaultAddress.address = res.data.list.address;
          defaultAddress.pcd = [
            res.data.list.province,
            res.data.list.city,
            res.data.list.district
          ]
          that.setData({
            defaultAddress: defaultAddress
          })
        }
      }
    })
  },


  //隐藏保存图片浮层
  closeSucLayer() {
    this.setData({
      reserveSuc: false
    })
    this.showQWCode()
  },

  // 更改门店
  setFanStore() {
    let that = this;
    let currPage = pages[pages.length - 1];
    fansApi.updateStore(that.store.data.openid, that.data.storeId).then(res => {
      if (res.code === 1) {
        that.setData({
          isOwnStore: '1'
        })
        if (app.showDialog('积分商城礼品详情页')) { return }
        // 如果没有授权手机号，则展示授权页面
        that.checksetting()
        if (currPage.options && currPage.options.id) {
          that.getGiftDetail(currPage.options.id)
        }
      }
    })
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {

    let that = this;
    // 禁止分享
    wx.hideShareMenu()
    that.setData({
      giftId: options.id || '',
      isPOS: options.isPOS == '1' ? true : false
    })
    this.store.data.nowGiftId = ''
    // POS 模式: 提前查询积分余额
    if (options.isPOS == '1') {
      that.getPosPoints();
    }
    // 先注册
    // if (app.showDialog()) { return }
    // 直播来的
    if (options && options.isFrom && options.storeId) {
      // 防御外部链接 storeId 携带不可见字符（\r \n 空白）污染下游写入
      const cleanOptionStoreId = String(options.storeId).replace(/[\r\n\s]/g, '');
      that.setData({
        needChangeStore: true,
        inviteOpenid: 'oD4jk5CbQw8oD1P1sc96OAGbfwZo',
        storeId: cleanOptionStoreId
      })

    }
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow: function () {
    let that = this;

    let pages = getCurrentPages();
    let currPage = pages[pages.length - 1];
    that.setData({
      showPopup: false,
      reserveSuc: false
    })
    app.checkLogin(function () {

      if (app.showDialog('积分商城礼品详情页')) { return }
      that.getDefaultAddress();
      that.setData({
        isOwnStore: that.store.data.userInfo.csStore ? '1' : '0',
        userId: that.store.data.userInfo.id
      })

      if (that.data.isOwnStore == '0') {

        // 无门店
        if (that.data.needChangeStore) {
          // 去执行变更门店

          that.setFanStore()
        } else {

          that.checksetting();
          if (currPage.options && currPage.options.id) {
            that.getGiftDetail(currPage.options.id)
          }
        }
      } else {
        that.checksetting();
        if (currPage.options && currPage.options.id) {
          that.getGiftDetail(currPage.options.id)
        }
      }

    })
  },


})