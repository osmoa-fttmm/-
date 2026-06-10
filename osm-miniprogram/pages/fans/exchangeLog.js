import create from '../../utils/create'
import store from '../../store/index'
import mrzzapi from '../../apimrzz/mrzzapi'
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
    'openid'
  ],

  /**
   * 页面的初始数据
   */
  data: {
    pageTitle: '到店券',
    tabIdx: 'gift',     // 'gift' 礼品券 / 'coupon' POS专柜券
    scrollTopNum: '',
    isLoaded: false,

    // === 礼品券（按活动分组，不分页） ===
    activityGroups: [],
    giftFilter: 'all',  // 'all' / 'pending' / 'done'
    giftStats: { total: 0, pending: 0, done: 0 },

    // === POS专柜券（分页） ===
    couponPages: 1,
    couponCurrpage: 1,
    couponPagesize: 15,
    couponLists: [],
    couponShowMore: false,
    couponNoMore: false,
    couponSubKey: true,
    couponTypeFilter: 'all',
    couponStats: { total: 0, expiring: 0, expired: 0 }
  },

  //回顶部
  goScrollTop() {
    this.setData({
      scrollTopNum: 0
    })
  },

  // ===== 礼品券列表（按活动分组） =====
  getGiftList() {
    let that = this;
    let storeId = (that.store.data.userInfo && that.store.data.userInfo.storeId) || '';
    if (!storeId) {
      that.setData({ isLoaded: true });
      return;
    }

    mrzzapi.fansExchangeLog.giftList({ storeId: storeId }).then(function(res) {
      if (res.code == 1) {
        let groups = res.data.list || [];
        let totalCount = 0, pendingCount = 0, doneCount = 0;
        for (let i = 0; i < groups.length; i++) {
          groups[i]._expanded = i === 0; // 第一组默认展开
          let gifts = groups[i].gifts || [];
          for (let j = 0; j < gifts.length; j++) {
            gifts[j].createAt = gifts[j].createAt ? moment(gifts[j].createAt).format('YYYY-MM-DD HH:mm') : '';
            totalCount++;
            if (gifts[j].exchangeStatus == '2') {
              doneCount++;
            } else {
              pendingCount++;
            }
          }
        }
        that.setData({
          activityGroups: groups,
          giftStats: { total: totalCount, pending: pendingCount, done: doneCount },
          isLoaded: true
        });
      } else {
        app.myShowToast(res.msg);
        that.setData({ isLoaded: true });
      }
    }).catch(function() {
      that.setData({ isLoaded: true });
      app.myShowToast('网络异常，请稍后重试');
    });
  },

  // 切换活动分组展开/折叠
  toggleActivity(e) {
    let idx = e.currentTarget.dataset.idx;
    let key = 'activityGroups[' + idx + ']._expanded';
    this.setData({
      [key]: !this.data.activityGroups[idx]._expanded
    });
  },

  // ===== 礼品券筛选切换 =====
  changeGiftFilter(e) {
    let filter = e.currentTarget.dataset.filter;
    if (filter === this.data.giftFilter) return;
    this.setData({ giftFilter: filter, scrollTopNum: 0 });
  },

  // ===== POS券类型筛选切换 =====
  changeCouponType(e) {
    let type = e.currentTarget.dataset.type;
    if (type === this.data.couponTypeFilter) return;
    this.setData({
      couponTypeFilter: type,
      couponLists: [],
      couponShowMore: false,
      couponNoMore: false,
      isLoaded: false,
      scrollTopNum: 0,
      couponStats: { total: 0, expiring: 0, expired: 0 }
    });
    this.data.couponCurrpage = 1;
    this.data.couponSubKey = true;
    this.getCouponList();
  },

  // ===== 拨打电话 =====
  callPhone(e) {
    let phone = e.currentTarget.dataset.phone;
    if (!phone) {
      wx.showToast({ title: '暂无联系方式', icon: 'none' });
      return;
    }
    wx.makePhoneCall({
      phoneNumber: phone.replace(/\*/g, ''),  // 去掉脱敏星号（如有完整号码）
      fail: function() {}  // 用户取消不处理
    });
  },

  // ===== 复制手机号 =====
  goCustomerDetail(e) {
    var code = e.currentTarget.dataset.code
    if (code) {
      wx.navigateTo({ url: '/packagePerson/pages/index/customerDetail?member_code=' + code })
    }
  },

  copyPhone(e) {
    let phone = e.currentTarget.dataset.phone;
    if (!phone) return;
    wx.setClipboardData({
      data: phone,
      success: function() {
        wx.showToast({ title: '已复制', icon: 'success' });
      }
    });
  },

  // 礼品图片加载完成（fade-in）
  onGiftImgLoad(e) {
    let { aidx, gidx } = e.currentTarget.dataset;
    // 在 activityGroups 中查找并标记
    let groups = this.data.activityGroups;
    if (groups[aidx] && groups[aidx].gifts && groups[aidx].gifts[gidx]) {
      let key = 'activityGroups[' + aidx + '].gifts[' + gidx + ']._loaded';
      this.setData({ [key]: true });
    }
  },

  // ===== POS专柜券列表（分页） =====
  getCouponList() {
    let that = this;
    if (!that.data.couponSubKey) { return };
    that.data.couponSubKey = false;

    let storeId = (that.store.data.userInfo && that.store.data.userInfo.storeId) || '';
    if (!storeId) {
      that.data.couponSubKey = true;
      that.setData({ isLoaded: true });
      return;
    }

    let currpage = that.data.couponCurrpage;
    let odata = {
      currpage: currpage,
      pagesize: that.data.couponPagesize,
      storeId: storeId
    };
    if (that.data.couponTypeFilter && that.data.couponTypeFilter !== 'all') {
      odata.couponType = that.data.couponTypeFilter;
    }

    mrzzapi.fansExchangeLog.couponList(odata).then(function(res) {
      if (res.code == 1) {
        let arr = [];
        that.data.couponPages = res.data.pages;
        let expiringCount = 0, expiredCount = 0;
        if (res.data.list && res.data.list.length > 0) {
          let today = moment().startOf('day');
          for (let i = 0; i < res.data.list.length; i++) {
            let item = res.data.list[i];
            let thruMoment = item.thruDate ? moment(String(item.thruDate).replace(/-/g, '/')) : null;
            let expiryDays = thruMoment ? thruMoment.diff(today, 'days') : 999;
            let expiryTag = '';
            if (expiryDays < 0) {
              expiryTag = 'expired';
              expiredCount++;
            } else if (expiryDays <= 7) {
              expiryTag = 'expiring';
              expiringCount++;
            }
            arr.push({
              couponCode: item.couponCode,
              couponName: item.couponName || '',
              couponType: item.couponType || '',
              couponDesc: item.couponDesc || '',
              mobilePhone: item.mobilePhone || '',
              fromDate: item.fromDate ? moment(item.fromDate).format('YYYY-MM-DD') : '',
              thruDate: item.thruDate ? moment(item.thruDate).format('YYYY-MM-DD') : '',
              createAt: item.createAt ? moment(item.createAt).format('YYYY-MM-DD HH:mm') : '',
              memberName: item.memberName || '',
              memberCode: item.memberCode || '',
              levelName: item.levelName || '',
              _expiryTag: expiryTag,
              _expiryDays: expiryDays
            });
          }
        }
        // 统计：total 取后端返回值（准确）；过期数累加（逐页补充）
        let prevStats = that.data.couponStats;
        that.setData({
          ['couponLists[' + (currpage - 1) + ']']: arr,
          couponShowMore: false,
          couponStats: {
            total: res.data.total || prevStats.total,
            expiring: prevStats.expiring + expiringCount,
            expired: prevStats.expired + expiredCount
          },
          isLoaded: true
        });
      } else {
        app.myShowToast(res.msg);
        that.setData({ isLoaded: true });
      }
      that.data.couponSubKey = true;
    }).catch(function() {
      that.data.couponSubKey = true;
      that.setData({ isLoaded: true });
      app.myShowToast('网络异常，请稍后重试');
    });
  },

  //切换 Tab
  changeTab(e) {
    if (e.target.dataset.id) {
      let tabId = e.target.dataset.id;
      this.setData({
        tabIdx: tabId,
        isLoaded: false,
        scrollTopNum: 0
      });
      if (tabId === 'gift') {
        this.setData({ activityGroups: [], giftFilter: 'all', giftStats: { total: 0, pending: 0, done: 0 } });
        this.getGiftList();
      } else {
        this.setData({
          couponLists: [],
          couponShowMore: false,
          couponNoMore: false,
          couponTypeFilter: 'all',
          couponStats: { total: 0, expiring: 0, expired: 0 }
        });
        this.data.couponCurrpage = 1;
        this.data.couponSubKey = true;
        this.getCouponList();
      }
    }
  },

  //加载更多（仅专柜券）
  getMore() {
    if (this.data.tabIdx !== 'coupon') { return };
    if (!this.data.isLoaded) { return };
    if (this.data.couponCurrpage >= this.data.couponPages) {
      this.setData({
        couponShowMore: true,
        couponNoMore: true
      })
    } else {
      this.setData({
        isLoaded: false,
        couponShowMore: true,
        couponNoMore: false,
      })
      this.data.couponCurrpage++;
      this.getCouponList();
    }
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow: function () {
    let that = this;
    that.setData({
      isLoaded: false,
      scrollTopNum: 0,
      activityGroups: [],
      couponLists: [],
      couponShowMore: false,
      couponNoMore: false
    });
    that.data.couponCurrpage = 1;
    that.data.couponSubKey = true;
    app.checkLogin(function() {
      if (that.data.tabIdx === 'gift') {
        that.getGiftList();
      } else {
        that.getCouponList();
      }
    });
  },

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom: function () {
    this.getMore();
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function () {

  }
})