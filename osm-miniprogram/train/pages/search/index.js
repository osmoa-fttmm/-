import create from '../../../utils/create'
import store from '../../../store/index'
import subapi from '../../../api/subapi'
import mrzzapi from '../../../apimrzz/mrzzapi'

//获取应用实例
const app = getApp()

create.Page(store, {
  use: [

  ],
  /**
   * 页面的初始数据
   */
  data: {
    searchValue: '',
    historyList: [],
    colorList: [
      'text-red',
      'text-orange',
      'text-yellow',
      'text-olive',
      'text-green',
      'text-cyan',
      'text-blue',
      'text-purple',
      'text-mauve',
      'text-pink',
      'text-brown',
      'text-grey',
    ]
  },


  historySearch(e){
    let that = this;
    let value = e.currentTarget.dataset.value;
    that.setData({
      searchValue: value
    })

    // 跳转到搜索结果页
    wx.navigateTo({
      url: '/train/pages/search/result?value=' + value,
    })
  },

  // search
  search(event){
    let that = this;
    let value = event.detail;
    if(value == ''){
      wx.showToast({
        title: '请输入搜索内容',
        icon: 'none'
      })
      return;
    }
    that.setData({
      searchValue: value
    })

    // 保存搜索记录
    // that.saveSearchHistory();
    // 跳转到搜索结果页
    wx.navigateTo({
      url: '/train/pages/search/result?value=' + value,
    })
  },


  saveSearchHistory(){
    let that = this;
    let odata = {
      phone: that.store.data.userInfo.phone,
      content: that.data.searchValue,
      openid: that.store.data.userInfo.openid
    }
    subapi.train.saveSearchHistory(odata).then(function (res) {
      if (res.err == 0) {
        console.log('保存搜索记录', res);
      }
    })
  },

  getSearchHistoryPageList(){
    let that = this;
    let odata = {
      phone: that.store.data.userInfo.phone,
      currpage: 1,
      pagesize: 10
    }
    subapi.train.getSearchHistoryPageList(odata).then(function (res) {
      if (res.err == 0) {
        let rs = res.data.list;
        console.log('获取搜索记录分页', res);
        that.setData({
          historyList: rs
        })
      }
    })
  },

  // 批量删除搜索记录
  deleteSearchHistory(){
    let that = this;
    let odata = {
      phone: that.store.data.userInfo.phone,
    }
    let idList = [];
    let historyList = that.data.historyList;
    historyList.forEach((item, index) => {
        idList.push(item.id);
    })
    odata.idList = idList;
    subapi.train.deleteBatchSearchHistory(odata).then(function (res) {
      if (res.err == 0) {
        console.log('批量删除搜索记录', res);
        that.getSearchHistoryPageList();
      }
    })
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {

  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady() {

  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {
    let that = this;
    app.checkLogin(function () {
      // 获取搜索记录分页
      that.getSearchHistoryPageList();
    })
  },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide() {

  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload() {

  },

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh() {

  },

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom() {

  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {

  }
})