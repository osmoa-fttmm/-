import create from '../../../utils/create'
import store from '../../../store/index'
import mrzzapi from '../../../apimrzz/mrzzapi'
const exchangeGiftsApi = require('../../../apimrzz/modules/exchangeGifts')

const app = getApp()

create.Page(store, {
  use: [],

  /**
   * 页面的初始数据
   */
  data: {
    isWhite: false,
    isFindList: false,
    gift_id: "36177e78bcaf44fca1ef46f4d3dd190f",
    exchangeList: [],
    exchangeListTotal: 0,
    transferingList: [],
    transferingListTotal: 0,

    // 分享配置
    showShare: false,  // 分享弹窗显示
    options: [
      { name: '微信', icon: 'wechat', openType: 'share' },
      { name: '分享海报', icon: 'poster' },
    ], // 分享选项
    // 微信分享配置
    giftImage: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/0f6f532e-fc93-4f33-99d2-510da3d0c9b5.jpg", // 礼品图片
    transferTitle: "送你一张99元优惠券", // 转赠标题
    // 海报分享配置
    posterImageUrl: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/8a7873ac-2c77-4384-bb26-84e5bdf7e89a.jpg',
    posterTitle: '送你一张99元优惠券',
    // 分享数据
    currentShareIdIsShare: false,   // 当前礼品已经分享过
    currentShareId: "",            // 当前分享礼品id

  },

  /**
   * 生命周期函数
   */
  onLoad(options) {
    console.log('onLoad')
    console.log(options)
    let that = this;
    if (options.gift_id) {
      if (options.gift_id == 'ea2b38b158884488b176ff2fc9727555') {
        that.setData({
          gift_id: options.gift_id,
          giftImage: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/cdd11beb-b3ab-46b2-aa9d-26be00b93fd0.jpg", // 礼品图片
          transferTitle: "送你一张64折优惠券", // 转赠标题
          // 海报分享配置
          // 520*572
          posterImageUrl: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/772b40f2-6ed7-4981-8301-2ee3b368d447.jpg',
          posterTitle: '送你一张64折优惠券',
        })
      }
    }
  },
  // onLoad(options) {
  //   console.log('onLoad')
  //   console.log(options)
  //   // 页面入参
  //   if (options.gift_id) {
  //     if(options.gift_id == 'ea2b38b158884488b176ff2fc9727555'){
  //       this.setData({
  //         gift_id: options.gift_id,
  //         giftImage: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/cdd11beb-b3ab-46b2-aa9d-26be00b93fd0.jpg", // 礼品图片
  //         transferTitle: "送你一张64折优惠券", // 转赠标题
  //         // 海报分享配置
  //         // 520*572
  //         posterImageUrl: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/772b40f2-6ed7-4981-8301-2ee3b368d447.jpg',
  //         posterTitle: '送你一张64折优惠券',
  //       })
  //     }
  //   }
  // },
  onShow(options) {

    let that = this;
    app.checkLogin(function () {
      // checklogin的回调函数，当执行完checklogin后，再执行这个回调函数内的代码
      if (app.showDialog('百货240821-礼品转赠')) {
        // app.showDialog执行，进行手机号授权
        return
      };
      // 参与资格检查
      that.getRecordCheck();
      if (that.data.gift_id == '36177e78bcaf44fca1ef46f4d3dd190f') {
        // 自动打标
        that.addTag();
      }

    });
  },

  /**
   * 跳转函数
   */
  goVer() {
    wx.navigateTo({
      url: '/pages/coupon/index?tab=gift',
    })
  },

  /**
   * 分享函数
   */
  onShareAppMessage: function () {
    let that = this;
    if (that.data.currentShareId == "") {
      // 如果没有分享的id，返回空对象，不执行分享
      return {}
    }
    var imageUrl = that.data.giftImage;
    var _path = '/pages/home/index?redirectUrl=' + encodeURIComponent("/packagePerson/pages/transfer/gift") + '&id=' + that.data.currentShareId +'&inviteOpenid=' + that.store.data.userInfo.openid + (that.store.data.userInfo.storeId ? '&storeId=' + that.store.data.userInfo.storeId : '');
    var title = that.data.transferTitle;

    return {
      title: title,
      path: _path,
      imageUrl: imageUrl,
      promise: new Promise((resolve, reject) => {
        if (!that.data.currentShareIdIsShare) {
          let odata = {
            id: that.data.currentShareId
          }
          // 生成转赠记录
          mrzzapi.transfer.transferGift(odata).then(res => {
            if (res.code == 200) {
              _path = _path;
              // 调用 refreshList 函数，刷新当前持有卡券列表（使用不限&只可转赠）
              that.refreshList()
              resolve({
                title: title,
                path: _path,
                imageUrl: imageUrl,
              })
            } else {
              // 生成转赠记录失败
              app.myShowToast(res.data)
              reject()
            }
          })
        } else {
          app.myShowToast('该卡券已分享')
          reject()
        }
      })
    }
  },
  onCloseShowShareBox() {
    // 关闭分享弹窗
    // 重置分享id
    this.setData({
      showShare: false,
      currentShareId: ""
    })
  },
  onSelectOption(e) {
    let that = this
    // 选择分享方式
    if (e.detail.name == '分享海报') {
      if (!that.data.currentShareIdIsShare) {
        // 当前礼品未分享过
        let odata = {
          id: that.data.currentShareId
        }
        mrzzapi.transfer.transferGift(odata).then(res => {
          if (res.code == 200) {
            this.creatPoster()
          } else {
            // 生成转赠记录失败
            app.myShowToast(res.data)
            return
          }
        })
      } else {
        // 提示已分享
        app.myShowToast('该卡券已分享')
      }
    }
  },
  creatPoster() {
    const child = this.selectComponent('#creatSharePoster');
    child.creatPoster(this.data.currentShareId, 26);
    // 分享后要刷新当前持有卡券列表（使用不限&只可转赠）
    this.refreshList()
  },

  /**
   * 页面数据
   */
  // 参与资格检查 是否注册 是否白名单 是否已领取
  getRecordCheck() {
    let that = this;
    // 一定是要有手机号,没有去注册
    if (that.store.data.userInfo.phone == "" || that.store.data.userInfo.phone == null) {
      let url = '/pages/index/logint?wherefrom=百货240821-礼品转赠';
      wx.navigateTo({
        url: url
      });
      return
    }
    let params = {
      phone: that.store.data.userInfo.phone,
      openid: that.store.data.openid,
      activity_id: that.data.gift_id
    }
    mrzzapi.transfer.getRecordCheck(params).then(res => {
      if (res.code == 200) {
        that.getTransferExchangePageList('onlyExchange');
      }
      if (res.code == 201 && res.data == "白名单用户") {
        that.setData({
          isWhite: true
        })
        that.initRecord()
      }
      if (res.code == 201 && res.data == "已领取") {
        that.getTransferExchangePageList('onlyExchange');
      }

    })
  },
  refreshList() {
    // 刷新当前持有卡券列表（使用不限&只可转赠）
    this.getTransferExchangePageList('noLimit')
    this.getTransferExchangePageList('onlyTransfering')
  },

  transferGift(e) {
    let _id = e.currentTarget.dataset.id
    this.setData({
      showShare: true,
      currentShareId: _id
    })
    this.getTransferExchangePageList('noLimit')
    this.getTransferExchangePageList('onlyTransfering')
  },
  transferGift2(e) {
    let _id = e.currentTarget.dataset.id
    this.setData({
      showShare: true,
      currentShareId: _id,
      currentShareIdIsShare: true
    })
  },


  /**
   * api
   * 1 获取当前用户是否白名单
   * 2 获取当前卡券池（可兑现）
   * 3 获取当前卡券池（可赠送）
   * 4 初始化卡券池
   * 5 领取奖励
   * 6 打标签
   */

  getTransferExchangePageList(type) {
    let that = this;
    let params = {
      page: 1,
      limit: 10,
      phone: that.store.data.userInfo.phone,
      type: type,
      activity_id: that.data.gift_id
    }
    mrzzapi.transfer.getPageList(params).then(res => {
      if (res.code == 200) {
        if (type == 'noLimit' || type == 'onlyExchange') {
          that.setData({
            exchangeList: res.data.list,
            exchangeListTotal: res.data.total,
            isFindList: true
          })
        }
        if (type == 'onlyTransfering') {
          that.setData({
            transferingList: res.data.list,
            transferingListTotal: res.data.total,
            isFindList: true
          })
        }
      } else {
        if (that.data.isWhite) {
          that.setData({
            isFindList: true
          })
        }
      }
    })
  },
  initRecord() {
    let that = this;
    let params = {
      phone: that.store.data.userInfo.phone,
      openid: that.store.data.openid,
      gift_id: that.data.gift_id,
      activity_id: that.data.gift_id
    }
    mrzzapi.transfer.initRecord(params).then(res => {

      that.getTransferExchangePageList('noLimit');
      that.getTransferExchangePageList('onlyTransfering');
    })
  },
  sendPrize(e) {
    let that = this;
    let _id = e.currentTarget.dataset.id
    let params = {
      openid: that.store.data.openid,
      phone: that.store.data.userInfo.phone,
      id: _id,
      activity_id: that.data.gift_id
    }
    mrzzapi.transfer.exchangeGift(params).then(res => {
      if (res.code == 200) {
        app.myShowToast("领取成功")
        that.sendGift(that.data.gift_id);
        if (that.data.isWhite) {
          that.getTransferExchangePageList('noLimit')
        } else {
          that.getTransferExchangePageList('onlyExchange');
        }
      }
      if (res.code == 201) {
        app.myShowToast(res.data)
      }
    })
  },
  sendGift(giftId) {
    let that = this;
    exchangeGiftsApi.addExchangeGifts(that.store.data.openid, giftId).then(res => {
    }).catch(() => {})
  },
  withdrawGift(e) {
    let that = this;
    let _id = e.currentTarget.dataset.id
    let params = {
      id: _id
    }
    mrzzapi.transfer.withdrawGift(params).then(res => {
      if (res.code == 200) {
        app.myShowToast("撤回成功")
        that.getTransferExchangePageList('noLimit')
        that.getTransferExchangePageList('onlyTransfering')
      }
      if (res.code == 201) {
        app.myShowToast(res.data)
      }
    })
  },
  addTag() {
    let that = this;
    let params = {
      openid: that.store.data.openid
    }
    mrzzapi.transfer.addTag(params).then(res => {

    })
  }

})