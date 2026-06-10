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
    seriesList:[],
    activeKey: 0,
    activeKeyText: '',
    currentSeriesList: [],
  },

  // 是否有商品库自定义权限
  getGroupBySeriesNameResult() {
    let that = this
    mrzzapi.crm.getGroupBySeriesNameResult().then(res => {
      if (res.code == 200) {
        let arr = []
        arr = res.data
        let newArr = []
        let key = 0
        arr.forEach( element => {
          newArr.push({
            name: element.series_name,
            key: key++
          })
        });
        that.setData({
          seriesList: newArr,
          activeKey: 0,
          activeKeyText: newArr[0].name
        })
      }
      that.getItemListBySeriesName()
    })
  },

    // 是否有商品库自定义权限
    getItemListBySeriesName() {
      let that = this
      let obj = {
        seriesName: that.data.activeKeyText
      }
      mrzzapi.crm.getItemListBySeriesName(obj).then(res => {
        if (res.code == 200) {
          that.setData({
            currentSeriesList: res.data
          })
        }
      })
    },

    // 更该changeSidebar
    changeSidebar(event) {
      let that = this
      let key = event.currentTarget.dataset.key
      let name = event.currentTarget.dataset.name
      that.setData({
        activeKey: key,
        activeKeyText: name
      })
      that.getItemListBySeriesName()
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
      that.getGroupBySeriesNameResult();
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