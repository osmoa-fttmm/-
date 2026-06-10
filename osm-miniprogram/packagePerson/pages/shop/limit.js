// packagePerson/pages/shop/limit.js
const mrzzApiPub = require('../../../apimrzz/apiPub')

Page({

  /**
   * 页面的初始数据
   */
  data: {
    orderNum: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
    orderInfo: [],
    cityInfo: [],
    totalInfo: []
  },
  //点击复制文本
  copyText(e) {
    wx.setClipboardData({
      data: e.currentTarget.dataset.address,
      success: function (res) {

      }
    })
  },


  // 获取当前订单总价排名情况
  getLimitTop() {
    let that = this;
    mrzzApiPub.getAjax('get', 'api/Shop/getLimitTop', {}).then(result => {
      that.setData({
        orderInfo: result.data.data,
        cityInfo: result.data.data1,
        totalInfo: result.data.data2
      })
    }).catch(() => { });
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    let that = this;
    that.getLimitTop();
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
    that.getLimitTop();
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