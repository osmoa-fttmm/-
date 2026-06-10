// packagePerson/pages/live/index.js
Page({

  /**
   * 页面的初始数据
   */
  data: {
    options:{}  // 页面初始参数
  },



  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    let that = this;
    // console.log('options',options)
    let currentOptions = options;
    that.setData({
      options: currentOptions
    })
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
    let options = that.data.options;
    if(options && options.roomid){
      // 从投流进入
      // console.log('从投流进入')
      let roomid = options.roomid;
      // 重置页面的参数
      that.setData({
        options: {}
      })
      wx.navigateTo({
        url: `plugin-private://wx2b03c6e691cd7370/pages/live-player-plugin?room_id=${roomid}`,
        success: function (res) {
        }
      })
    }else{
      // 从直播间进入
      // console.log('从直播间进入')
      wx.switchTab({
        url: '/pages/liveBroadcast/index',
        success: function (res) {
          // console.log(res)
        }
      })
    }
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