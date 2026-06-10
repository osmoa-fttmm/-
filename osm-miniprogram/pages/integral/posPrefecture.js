import create from '../../utils/create'
import store from '../../store/index'
import subapi from '../../api/subapi'
import mrzzapi from '../../apimrzz/mrzzapi'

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
    pageTitle: '积分兑换',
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
    platform:{
      isIos:false,
    },
    pageReady: false,              //入场动画触发标志
    points: null,        // POS 积分余额
    pointsLoading: false,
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

  // 获取积分余额
  getPoints() {
    let that = this;
    let openid = wx.getStorageSync('openid');
    if (!openid) { return }
    that.setData({ pointsLoading: true })
    mrzzapi.giftConfig.getPosPoints({ openid: openid }).then(function (res) {
      if (res.code == 1 && res.data) {
        that.setData({
          points: res.data.totalPoint,
          pointsLoading: false
        })
      } else {
        that.setData({ pointsLoading: false })
      }
    }).catch(function () {
      that.setData({ pointsLoading: false })
    })
  },

  // 获取礼品列表
  getGifts() {
    let that = this;
    let odata = {
      currpage: that.data.currpage,
      pagesize: that.data.pagesize,
      status: 1,
      mallType: '3'
    }
    mrzzapi.giftConfig.getPageList(odata).then(function (res) {
      if (res.code == 1) {
        let arr = [];
        // getPageList 返回 total，需要计算总页数
        let total = res.data.total || 0;
        that.data.allPages = Math.ceil(total / that.data.pagesize) || 1;
        if (res.data.list && res.data.list.length > 0) {
          for (let i = 0; i < res.data.list.length; i++) {
            let item = res.data.list[i];
            arr.push({
              id: item.id,
              proImg: item.coverImage ? item.coverImage : (item.picture ? item.picture.split(',')[0] : ''),
              proTtile: item.title,
              proIntegral: item.integral,
              giftNumber: item.giftNumber,
              couponCodeCount: item.couponCodeCount || 0,
            })
          }
        }
        that.setData({
          isSkeleton: false,
          list: that.data.list.length > 0 ? that.data.list.concat(arr) : arr,
          showMore: false,
          isLoaded: true,
          showDiv: true,
          pageReady: true
        })
      } else {
        app.myShowToast(res.msg);
        that.setData({ isSkeleton: false })
      }
    }).catch(function () {
      that.setData({ isSkeleton: false })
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

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    let that = this;

    let updateData = {
      showPage: true,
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

      // [perf] 延迟加载分享配置（非首屏关键路径）
      setTimeout(function () {
        that.prefectureShare();
      }, 200)
      that.getPoints();
      that.getGifts();
    })
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow: function () {
    let that = this;
    app.checkLogin(function () {
      that.getInfos();
    })
    if (that.store.data.nowGiftId) {
      // 库存减 1
      let item = that.data.list.find(function (item) { return item.id == that.store.data.nowGiftId });
      if (item && item.giftNumber > 0) {
        item.giftNumber -= 1;
      }
      that.setData({
        list: that.data.list
      })
    }
    // 刷新积分余额（兑换后返回可能已变化）
    that.getPoints();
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
    var _path = '/pages/home/index?redirectUrl=' + encodeURIComponent("/pages/integral/posPrefecture") + '&id=' + that.data.posterTypeId + '&inviteOpenid=' + that.store.data.openid + (that.store.data.userInfo.storeId ? '&storeId=' + that.store.data.userInfo.storeId : '');

    return {
      title: that.data.shareTitle || that.data.pageTitle,
      path: _path,
      imageUrl: that.data.shareImage || that.store.data.siteResources.shareImg
    }

  },
})