// pages/home/mapDetail.js
import create from '../../utils/create'
import store from '../../store/index'
const mrzzapi = require('../../apimrzz/mrzzapi')

//获取应用实例
const app = getApp()

create.Page(store, {
  use: [
    'screenWidth',
    'screenHeight',
    'topLift',
    'bottomLift', //底部需要提升高度
    'isBan', //是否封禁
    'isVip', //是否会员
    'isLogin', //成功获取个人信息
    'userInfo', //个人信息
    'inviteOpenid', //邀请人openid
    'openid',
    'siteResources',
    'settingBtnshow'
  ],
  data: {
    latitude: '', //维度
    longitude: '', //精度
    isSearch: false, //是否打开搜索列表页面
    searchList: [],
    pageTitle: "",
    historyList: [],
    searchValue: '',
    searchLoading: false,
  },

  onLoad: function (options) {
    var that = this;
    that.setData({
      latitude: options.latitude,
      longitude: options.longitude
    });
    that.loadSearchHistory();
  },

  inputSearch: function (event) {
    var that = this;
    var value = event.detail.value;
    that.setData({
      searchValue: value,
      isSearch: !!value
    });
    if (value) {
      // 300ms 防抖，避免用户快速输入时频繁调用搜索 API
      if (that._searchTimer) clearTimeout(that._searchTimer);
      that._searchTimer = setTimeout(function() {
        that.showSearchList();
      }, 300);
    }
  },

  // 清空搜索输入
  onClearSearch: function() {
    this.setData({
      searchValue: '',
      isSearch: false,
      searchList: []
    });
  },

  // 加载门店列表
  showSearchList() {
    var that = this;
    if (!that.data.searchValue || that.data.searchValue.length < 2) return;
    that.setData({ searchLoading: true });
    mrzzapi.nearbyStore.searchStore({
      keyword: that.data.searchValue
    }).then(function(res) {
      if (res.code == 200) {
        that.setData({
          searchList: res.data || [],
          searchLoading: false
        });
      } else {
        that.setData({ searchLoading: false });
      }
    }).catch(function() {
      that.setData({ searchLoading: false });
    });
  },

  // 加载搜索历史
  loadSearchHistory() {
    var that = this;
    mrzzapi.nearbyStore.getSearchHistory({
      openid: that.store.data.openid
    }).then(function(res) {
      if (res.code == 200) {
        // 映射字段名: store_id -> storeId, store_name -> storeName
        var list = (res.data || []).map(function(item) {
          return {
            id: item.id,
            storeId: item.store_id,
            storeName: item.store_name,
            status: item.status,
            createAt: item.create_at,
            updateAt: item.update_at
          };
        });
        that.setData({
          historyList: list
        });
      }
    }).catch(function() {});
  },

  // 新增历史记录（fire-and-forget，加 catch 防止未处理的 Promise rejection）
  addUserHistory(storeInfo) {
    var that = this;
    mrzzapi.nearbyStore.addSearchHistory({
      openid: that.store.data.openid,
      storeId: storeInfo.id,
      storeName: storeInfo.name
    }).catch(function() {});
  },

  // 删除单条记录（fire-and-forget）
  deluserHistory(recordId) {
    mrzzapi.nearbyStore.deleteSearchHistory({
      openid: this.store.data.openid,
      id: recordId
    }).catch(function() {});
  },

  // 清空所有历史记录（fire-and-forget）
  delAllHistory() {
    mrzzapi.nearbyStore.clearSearchHistory({
      openid: this.store.data.openid
    }).catch(function() {});
  },

  // 前往门店详情 -> 返回地图页，定位到该门店并弹出详情
  toStore: function (event) {
    var that = this;
    var dataset = event.currentTarget.dataset;
    var id = dataset.id;
    var name = dataset.name;

    // 记录历史
    that.addUserHistory({ id: id, name: name });

    // 通过页面栈把选中的门店传给 maps 页
    var pages = getCurrentPages();
    if (pages.length >= 2) {
      var mapsPage = pages[pages.length - 2];
      mapsPage._pendingStore = {
        id: id,
        lat: dataset.lat || '',
        lng: dataset.lng || ''
      };
      wx.navigateBack();
    }
  },

  // 点击历史记录中的门店
  toStoreFromHistory: function (event) {
    var that = this;
    var dataset = event.currentTarget.dataset;
    var storeId = dataset.storeid;
    var storeName = dataset.storename;

    // 通过页面栈把选中的门店传给 maps 页
    var pages = getCurrentPages();
    if (pages.length >= 2) {
      var mapsPage = pages[pages.length - 2];
      mapsPage._pendingStore = {
        id: storeId,
        lat: dataset.lat || '',
        lng: dataset.lng || ''
      };
      wx.navigateBack();
    }
  },

  // 删除历史记录
  deleteHistory: function (event) {
    var that = this;
    var index = event.currentTarget.dataset.index;
    var id = event.currentTarget.dataset.id;

    var historyList = that.data.historyList;
    historyList.splice(index, 1);
    that.setData({
      historyList: historyList
    });
    that.deluserHistory(id);
  },

  // 清空历史记录
  clearHistory: function (event) {
    var that = this;
    that.setData({
      historyList: []
    });
    that.delAllHistory();
  },

  onShow: function () {
    var that = this;
    app.checkLogin(function(){});
  },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide: function () {

  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload: function () {
    this.data.isNavigator = false
  },

  //分享
  onShareAppMessage: function () {

  },
})