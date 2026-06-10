import create from '../../utils/create'
import store from '../../store/index'
import subapi from '../../api/subapi'
const exchangeGiftsApi = require('../../apimrzz/modules/exchangeGifts')
const awardedRecordApi = require('../../apimrzz/modules/awardedRecord')
const moment = require('../../utils/moment.min.js');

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
    'topLift',
    'signRule',
    'registerTime'
  ],

  /**
   * 页面的初始数据
   */
  data: {
    pageTitle: '',
    changeId: '',
    type: '',
    giftImg: '',
    giftTitle: '',
    headImg: '',
    nickName: '',
    phone: '',
    storeName: '',
    address: '',
    showDiv: false,
    subKey: true,
    typeList: [
      {
        'name': '礼品',
        'pageTitle': '兑换礼品'
      },
      {
        'name': '奖品',
        'pageTitle': '领取奖品'
      },
      {
        'name': '砍价商品',
        'pageTitle': '砍价商品核销'
      },
      {
        'name': '拼团商品',
        'pageTitle': '拼团商品核销'
      },
      {
        'name': '盲盒商品',
        'pageTitle': '盲盒商品核销'
      },
      {
        'name': '珍选商城',
        'pageTitle': '到店付核销'
      },
      {
        'name': '珍选商城',
        'pageTitle': '到店付核销'
      }
    ],
    isTask: false,            //任务奖励
    customer_id:'',           // 埋点事件属性_顾客id
    customer_name:'',         // 埋点事件属性_顾客昵称
    verification_type:'',     // 埋点事件属性_核销类型
    verified_product_id:'',   // 埋点事件属性_核销产品id
    verified_product_name:'', // 埋点事件属性_核销产品名称  
  },

  //获取礼品详情
  getExchangeDetail(id) {
    let that = this;
    subapi.integral.getExchangeDetail({ id: id }).then(function (res) {
      if (res.err == 0) {
        if (res.data) {
          that.setData({
            status: res.data.exchangeStatus,
            giftImg: res.data.myGift ? res.data.myGift.coverImage : (res.data.coverImage || ''),
            giftTitle: res.data.myGift ? res.data.myGift.title : (res.data.giftName || ''),
            headImg: res.data.fans ? res.data.fans.headimgurl : '',
            nickName: res.data.fans ? res.data.fans.nickName : '',
            phone: res.data.fans ? res.data.fans.phone : '',
            storeName: res.data.store ? res.data.store.name : '',
            address: res.data.store ? res.data.store.address : '',
            qrCode: res.data.qrCode ? 'data:image/png;base64,' + res.data.qrCode.replace(/[\r\n]/g, "") : '',
            showDiv: true,
            customer_id: res.data.fans ? res.data.fans.openid : '',                                       // openid
            customer_name: res.data.fans ? res.data.fans.nickName : '',                                   // 昵称
            verification_type: '积分兑换',                                                                 // 核销类型
            verified_product_id: res.data.myGift ? res.data.myGift.id : '',                               // 礼品id
            verified_product_name: res.data.myGift ? res.data.myGift.title : (res.data.giftName || ''),   // 礼品名称
          }) 
        }
      } else {
        app.myShowToast(res.msg);
      }
    })
  },

  //获取奖品详情
  getPrizeDetail(id) {
    let that = this;
    subapi.activitys.getPrizeDetail({ id: id }).then(function (res) {
      if (res.err == 0) {
        if (res.data) {
          if(that.data.type >= 3){
            that.setData({
              prodInfos: {
                id: res.data.id,
                img: res.data.coverImage || res.data.picture,
                title: res.data.prizeName,
                intros: res.data.productIntro,
                oldPrice: res.data.price,
                price: res.data.disPrice,
              }
            })
          }
          that.setData({
            status: res.data.status,
            giftImg: res.data.coverImage,
            giftTitle: res.data.prizeName,
            headImg: res.data.fans ? res.data.fans.headimgurl : '',
            nickName: res.data.fans ? res.data.fans.nickName : '',
            phone: res.data.fans ? res.data.fans.phone : '',
            storeName: res.data.store ? res.data.store.name : '',
            address: res.data.store ? res.data.store.address : '',
            qrCode: res.data.qrCode ? 'data:image/png;base64,' + res.data.qrCode.replace(/[\r\n]/g, "") : '',
            isTask: res.data.taskId ? true : false,
            showDiv: true,
            customer_id: res.data.fans ? res.data.fans.openid : '',                                         // openid
            customer_name: res.data.fans ? res.data.fans.nickName : '',                                     // 昵称
            verification_type: '活动奖励',                                                                   // 核销类型
            verified_product_id: res.data.prizeId,                                                          // 礼品id
            verified_product_name: res.data.prizeName,                                                      // 礼品名称
          })
        }
      } else {
        app.myShowToast(res.msg);
      }
    })
  },

    //获取珍选商城订单详情
    getZShopDetail(id) {
      let that = this;
      subapi.integral.getExchangeDetail({ id: id }).then(function (res) {
        if (res.err == 0) {
          if (res.data) {
            that.setData({
              status: res.data.exchangeStatus,
              giftImg: res.data.myGift ? res.data.myGift.coverImage : (res.data.coverImage || ''),
              giftTitle: res.data.myGift ? res.data.myGift.title : (res.data.giftName || ''),
              headImg: res.data.fans ? res.data.fans.headimgurl : '',
              nickName: res.data.fans ? res.data.fans.nickName : '',
              phone: res.data.fans ? res.data.fans.phone : '',
              storeName: res.data.store ? res.data.store.name : '',
              address: res.data.store ? res.data.store.address : '',
              qrCode: res.data.qrCode,
              showDiv: true,
              customer_id: res.data.fans ? res.data.fans.openid : '',                                       // openid
              customer_name: res.data.fans ? res.data.fans.nickName : '',                                   // 昵称
              verification_type: '积分兑换',                                                                 // 核销类型
              verified_product_id: res.data.myGift ? res.data.myGift.id : '',                               // 礼品id
              verified_product_name: res.data.myGift ? res.data.myGift.title : (res.data.giftName || ''),   // 礼品名称
            }) 
          }
        } else {
          app.myShowToast(res.msg);
        }
      })
    },

  //礼品确认核销
  setExchangeGifts(){
    let that = this;
    if(!that.data.subKey){return}
    that.data.subKey = false;
    wx.showLoading({ title: '核销中...', mask: true });
    // [2026-05-02 切流到 PHP] 旧 Java 调用：
    // let odata = {
    //   id: that.data.changeId,
    //   writeOffOpenid: that.store.data.openid
    // }
    // subapi.integral.setExchangeGifts(odata).then(function(res){
    //   if(res.err == 0){ ... }else{ app.myShowToast(res.msg); }
    //   that.data.subKey = true;
    // })
    // 新 PHP 调用：
    exchangeGiftsApi.writeoff(that.data.changeId, that.store.data.openid).then(function(res){
      wx.hideLoading();
      if(res.code === 1){
        // 添加核销成功埋点事件 整反了
        // that.trackVerification();
        wx.showToast({
          title: '核销成功',
          icon: 'success',
          duration: 2000,
          success: function(){
            setTimeout(function () {
              wx.navigateBack({})
            }, 2000)
          }
        })
      }else{
        app.myShowToast(res.msg);
      }
      that.data.subKey = true;
    }).catch(function(err){
      wx.hideLoading();
      app.myShowToast(err && err.msg ? err.msg : '核销失败');
      that.data.subKey = true;
    })
  },

  //奖品确认核销
  setExchangePrize() {
    let that = this;
    if(!that.data.subKey){return};
    that.data.subKey = false;
    wx.showLoading({ title: '核销中...', mask: true });
    // [2026-05-02 切流到 PHP] 旧 Java 调用：
    // let odata = {
    //   id: that.data.changeId,
    //   writeOffOpenid: that.store.data.openid
    // }
    // subapi.activitys.setAwardedRecordStatus(odata).then(function (res) {
    //   if (res.err == 0) { ... } else { app.myShowToast(res.msg); }
    //   that.data.subKey = true;
    // })
    // 新 PHP 调用：
    awardedRecordApi.writeoff(that.data.changeId, that.store.data.openid).then(function (res) {
      wx.hideLoading();
      if (res.code === 1) {
        // 添加核销成功埋点事件 整反了
        // that.trackVerification();
        wx.showToast({
          title: '核销成功',
          icon: 'success',
          duration: 2000,
          success: function () {
            setTimeout(function () {
              wx.navigateBack({})
            }, 2000)
          }
        })
      } else {
        app.myShowToast(res.msg);
      }
      that.data.subKey = true;
    }).catch(function (err) {
      wx.hideLoading();
      app.myShowToast(err && err.msg ? err.msg : '核销失败');
      that.data.subKey = true;
    })
  },

  //确认核销
  submit(){
    let that = this;
    if(that.data.type == 1){
      that.setExchangeGifts();
    } else if (that.data.type != 1){
      that.setExchangePrize();
    }
  },

  // 核销成功埋点
  trackVerification(){
    let that = this;

  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    let that = this;
    app.checkLogin(function(){
      if(options){
        console.log(options)
        // changeId，记录id
        // type,7 珍选商城 type，1：积分兑换，！= 1：活动奖励
        that.setData({
          changeId: options.id,
          type: options.type,
          pageTitle: that.data.typeList[options.type-1].pageTitle
        })

        // if (options.type == 7){
        //   that.getZShopDetail(options.id)
        // }else 
        if (options.type == 1){
          that.getExchangeDetail(options.id);
        }else if (options.type != 1){
          that.getPrizeDetail(options.id);
        }
      }
    })
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function () {

  }
})