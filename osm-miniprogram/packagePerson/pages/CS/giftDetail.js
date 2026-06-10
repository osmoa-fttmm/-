import create from '../../../utils/create'
import store from '../../../store/index'
import mrzzapi from '../../../apimrzz/mrzzapi'
var wxParse = require('../../../wxParse/wxParse.js')
const app = getApp()

create.Page(store, {


  /**
   * 页面的初始数据
   */
  data: {
    id:'', // 礼品id
    giftDetail: {}, // 礼品详情
    content: '', // 富文本
  },

  getGiftDetail() {
    let that = this
    let odata = {
      id: that.data.id
    }
    mrzzapi.cs.getCsGiftDetail(odata).then(res => {
      if(res.code == 200) {
        let _cont = res.data.content.replace(/\<p/gi, '<p class="p-txt"').replace(/(.jpg|.png|.gif|.webp)/gi, '$1');
        wxParse.wxParse('content', 'html', _cont, that, 15);
        that.setData({

          giftDetail: res.data
        })
      }else {
        wx.showToast({
          title: res.msg,
          icon: 'error',
        })
      }
    })
  },

  // 返回上一页
  goback() {
    wx.navigateBack({
      delta: 1
    })
  },

  // 敬请期待
  onClickButton() {
    wx.showToast({
      title: '敬请期待',
      icon: 'none'
    })
  },

  onClickIcon(){
    wx.showToast({
      title: '敬请期待',
      icon: 'none'
    })
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    let that = this
    if(options && options.id) {
      that.setData({
        id: options.id
      })
      that.getGiftDetail()
    }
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