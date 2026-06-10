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
    clockInActivityList: [],
    isEmpty: true
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {
    let that = this;
    app.checkLogin(function () {
      that.getSignList();
    })
  },

  //获取打卡活动列表
  getSignList() {
    let that = this;
    subapi.train.loadUserCouldJoinClockActivityList({}).then(function (res) {
      if (res.err == 0) {
        that.setData({
          clockInActivityList: res.data,
          isEmpty: res.data.length == 0 ? true : false
        })
      } else {
        app.myShowToast(res.msg);
      }
    })
  },

  goDetail(e) {
    let id = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: '/train/pages/clockin/detail?id=' + id,
    })
  },

  historyList(e){
    let activityid = e.currentTarget.dataset.activityid;
    wx.navigateTo({
      url: '/train/pages/clockin/history?id=' + activityid+'&name='+e.currentTarget.dataset.name,
    })
  }
})