import create from '../../../utils/create'
import store from '../../../store/index'
import mrzzapi from '../../../apimrzz/mrzzapi'

const app = getApp()

create.Page(store, {

  use: [
    'isGuide',        //是否导购
  ],

  /**
   * 页面的初始数据
   */
  data: {
    active: 0,
    currentHaveData: false,
    page: 1,
    limit: 10,
    currentActivityList: [],
    totalPage: 1,
    totalCount: 0,
    type: '' 
  },

  onChange(event) {
    let that = this
    let odata = {
      page: that.data.page,
      limit: that.data.limit
    }
    if(event.detail.index == 0){
      that.setData({
        active: event.detail.index,
        type: '2',
      })
      odata.type = '2'
      odata.initiateValue = that.store.data.userInfo.storeId
    }else{
      that.setData({
        active: event.detail.index,
        type: '1',
      })
      odata.type = '1'
      
    }

    that.getGiftDetail(odata)

  },

  // 获取活动清单
  getGiftDetail(odata) {
    let that = this

    mrzzapi.crm.getActivityList(odata).then(res => {
      if(res.code == 200) {
        // console.log(res.total)
        that.setData({
          currentActivityList: res.data.list,
          totalPage: res.data.totalPage,
          totalCount: res.data.totalCount,
          currentHaveData: res.data.total > 0 ? true : false
        })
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
      if (app.showDialog('开单助手首页')) { return };
    });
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