import create from '../../utils/create'
import store from '../../store/index'
import subapi from '../../api/subapi'
const mrzzapi = require('../../apimrzz/mrzzapi')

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
    'nowGiftId'
  ],

  /**
   * 页面的初始数据
   */
  data: {
    pageTitle: '珍珠币兑换',
    showDiv: false,
    showShareMenu: false,
    list: [],
    scrollTopNum: '',
    currpage: 1,
    pagesize: 10,
    allPages: 1,
    isLoaded: false,    //加载完成
    showMore: false,    //显示底部加载提示
    noMore: false,      //没有更多
    scanTxt: '',
    shareTitle: '',       //分享标题
    shareImage: '',       //分享图
    posterTypeId: '',         //海报类型id
    posterShareTitle: '',     //海报分享标题
    posterShareImage: '',     //海报分享图
    showPage: false,     //显示页面
    isSkeleton: true,   //显示加载屏
    time: 60*1000*60*25, //倒计时时间 6*1000 = 6秒
    timeData: {}, //倒计时数据
    platform:{
      isIos:false,
    },
    isShow25ExchangeActivity:false, //是否显示25积分兑换活动
    pageReady: false,              //入场动画触发标志
  },
  // 初始化
  init() {
    let that = this;
    let isShow25ExchangeActivity = false;
    let now = new Date().getTime();
    let start = new Date('2025-10-14').getTime();
    let end = new Date('2025-10-19').getTime();
    if (now > start && now < end) {
      isShow25ExchangeActivity = true;
    }
    // 显示页面
    that.setData({
      showPage: true,
      isShow25ExchangeActivity: isShow25ExchangeActivity
    });


  },

  onChange(e) {
    this.setData({
      timeData: e.detail,
    });
  },

  //回顶部
  goScrollTop() {
    this.setData({
      scrollTopNum: 0
    })
  },

  //获取个人信息
  getInfos() {
    let that = this;
    subapi.personal.getFansDetail({ id: that.store.data.openid }).then(function (res) {
      if (res.err == 0) {
        if (res.data) {
          that.store.data.userInfo = res.data;
          that.store.data.userInfo.headimgurl = res.data.headimgurl || '';
          that.store.data.userInfo.nickName = res.data.nickName ? decodeURIComponent(res.data.nickName) : '';
          app.setUserPower(res.data);
        }
      } else {
        app.myShowToast(res.msg);
      }
    })
  },

  //分页获取礼品
  getGifts() {
    let that = this;
    let odata = {
      currpage: that.data.currpage,
      pagesize: that.data.pagesize,
      status: 1,
      mallType:'1'
    }
    subapi.integral.getGifts(odata).then(function (res) {
      if (res.err == 0) {
        let arr = [];
        that.data.allPages = res.data.pages;
        if (res.data.list.length > 0) {

          for (let i = 0; i < res.data.list.length; i++) {
            // 将开始时间转成时间戳
            let timeCut = new Date(res.data.list[i].startTime.replace(/-/g, '/')).getTime() - new Date().getTime();
            if (timeCut < 0) {
              timeCut = 0;
            }


            arr.push({
              id: res.data.list[i].id,
              proImg: res.data.list[i].coverImage ? res.data.list[i].coverImage : res.data.list[i].picture.split(',')[0],
              proTtile: res.data.list[i].title,
              proIntegral: res.data.list[i].integral,
              giftNumber: res.data.list[i].giftNumber,
              giftRemark: res.data.list[i].remark,
              timeCut: timeCut,
            })
          }
        }
        that.setData({
          isSkeleton:false,
          list: that.data.list.length > 0 ? that.data.list.concat(arr) : arr,
          showDiv: true,
          showMore: false,
          isLoaded: true,
          pageReady: true
        })
        // wx.hideLoading();
      } else {
        app.myShowToast(res.msg);
      }
    })
  },

  //分页加载
  getMore() {
    let that = this;
    if (!that.data.isLoaded) { return };
    if (that.data.currpage >= that.data.allPages) {
      that.setData({
        showMore: true,
        noMore: true
      })
    } else {
      that.setData({
        isLoaded: false,
        showMore: true,
        noMore: false,
        isSkeleton: false
      })
      that.data.currpage++;
      that.getGifts()
    }
  },

  toggleShareMenu() {
    var that = this;
    if (that.data.showShareMenu) {
      that.setData({ showShareMenu: false });
      return;
    }
    wx.createSelectorQuery().in(that).select('.top-share-trigger').boundingClientRect(function (rect) {
      var top = rect ? (rect.bottom + 8) : 280;
      that.setData({ showShareMenu: true, sharePopupTop: top });
    }).exec();
  },

  //生成海报
  creatPoster() {
    this.setData({ showShareMenu: false });
    const child = this.selectComponent('#creatSharePoster');
    child.creatPoster(this.data.posterTypeId, 12);
  },

  //获取分享配置
  prefectureShare() {
    let that = this;
    subapi.prefectureShare({ type: 1 }).then(function (res) {
      if (res.err == 0) {
        if (res.data.list.length > 0) {
          that.setData({
            posterShareTitle: res.data.list[0].integralExchangePosterTitle,
            posterShareImage: res.data.list[0].integralExchangePosterPicture
          })
          that.data.posterTypeId = res.data.list[0].id;
          that.data.shareTitle = res.data.list[0].integralExchangeShareTitle;
          that.data.shareImage = res.data.list[0].integralExchangerSharePicture;
        }
      } else {
        app.myShowToast(res.msg)
      }
    })
  },

  //检查权限
  checkActJoin() {
    if (app.showDialog('积分商城礼品专区页')) { return }
  },

      // 变更用户门店,后自动发放奖品并跳转到奖品列表
      changeUserStore() {

        let that = this;
        let openid = wx.getStorageSync('openid');
        let _data = {
          openid: openid,
          store_id: '155aa309618b45e9b3edb97dc4162d98',
          cs_store: '美如珍珠微博店',
          store_province: '浙江省',
          store_city: '杭州市',
          store_area: '上城区'
        };
        mrzzapi.updateUserStore(_data).then(res => {
          that.getGifts();
        }).catch(err => {
          console.error('updateUserStore failed', err);
        });
      },

  /**
   * 生命周期函数--监听页面加载
   * [perf] 合并 init() 和 platform 的两次 setData 为单次
   */
  onLoad: function (options) {
    let that = this;

    // [perf] 合并 init() 和 platform setData 为一次调用
    let isShow25ExchangeActivity = false;
    let now = new Date().getTime();
    let start = new Date('2025-10-14').getTime();
    let end = new Date('2025-10-19').getTime();
    if (now > start && now < end) {
      isShow25ExchangeActivity = true;
    }

    let updateData = {
      showPage: true,
      isShow25ExchangeActivity: isShow25ExchangeActivity,
      platform: {
        isIos: that.store.data.isIos
      }
    }

    if (options) {
      this.store.data.activityId = options.id || this.store.data.activityId;
      this.store.data.inviteOpenid = options.inviteOpenid || this.store.data.inviteOpenid;
    }

    that.setData(updateData);

    app.checkLogin(function () {
      if (app.showDialog('积分商城礼品专区页')) { return };

      if(options){
        if(options.isFrom == 'weibo0428'){

          // 如果没有门店
          if(that.store.data.userInfo.storeId == null || that.store.data.userInfo.storeId == '' || that.store.data.userInfo.storeId == undefined){

            that.changeUserStore();
          }
        }
      }
      // [perf] 延迟加载分享配置（非首屏关键路径）
      setTimeout(function () {
        that.prefectureShare();
      }, 200)
      that.getGifts();
    })
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow: function () {
    let that = this;
    // 初始化
    that.init();
    app.checkLogin(function () {
      that.getInfos();
    })
    if (that.store.data.nowGiftId) {
      // 珍珠币列表库存减 1
      let pearlItem = that.data.list.find(function (item) { return item.id == that.store.data.nowGiftId });
      if (pearlItem && pearlItem.giftNumber > 0) {
        pearlItem.giftNumber -= 1;
      }
      that.setData({
        list: that.data.list
      })
    }
  },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide: function () {
    this.store.data.nowGiftId = '';
  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload: function () {
    this.store.data.nowGiftId = '';
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function () {
    let that = this;
    var _path = '/pages/home/index?redirectUrl=' + encodeURIComponent("/pages/integral/prefecture") + '&id=' + that.data.posterTypeId + '&inviteOpenid=' + that.store.data.openid + (that.store.data.userInfo.storeId ? '&storeId=' + that.store.data.userInfo.storeId : '');

    return {
      title: that.data.shareTitle || that.data.pageTitle,
      path: _path,
      imageUrl: that.data.shareImage || that.store.data.siteResources.shareImg
    }

  },

  go25ExchangeActivity(){
    wx.navigateTo({
      url: '/packagePerson/pages/activity/tfExhcange',
    });
  }
})