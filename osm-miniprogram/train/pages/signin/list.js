import create from '../../../utils/create'
import store from '../../../store/index'
import subapi from '../../../api/subapi'

//获取应用实例
const app = getApp()

create.Page(store, {
  use: [
  ],


  /**
   * 页面的初始数据
   */
  data: {
    activitySignInList: [], // 签到活动列表
  },

  // 获取签到活动记录
  getActivitySignInPageList() {
    let that = this;
    let odata = {}
    subapi.train.getActivitySignInPageList(odata).then(function (res) {
      if (res.err == 0) {
        let rs = res.data.list;
        rs.forEach(function (item, index) {
          rs[index].signInModeText = item.signInMode == '1' ? '扫码签到' : item.signInMode == '2' ? '口令签到' : '扫码或口令签到';
        })
        that.setData({
          activitySignInList: rs
        })
        console.log('签到活动记录', res);
      } else {
        wx.showToast({
          title: res.msg,
          icon: 'none',
          duration: 2000
        })
      }
    })
  },

  goDetail() {
    wx.navigateTo({
      url: '/train/pages/signin/normal',
    })
    return
  },

  goActivity(e){
    let that = this;
    let id = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: '/train/pages/signin/activity?id=' + id,
    })
    return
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
    console.log('签到活动列表');
    let that = this;
    app.checkLogin(function () {
      console.log('签到活动列表');
      that.getActivitySignInPageList();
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