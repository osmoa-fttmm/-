import create from '../../../utils/create'
import store from '../../../store/index'
import mrzzapi from '../../../apimrzz/mrzzapi'



const app = getApp()

create.Page(store, {

  /**
   * 页面的初始数据
   */
  data: {
    checked: true,
    statusText:'未上架'
  },
  onChange({ detail }) {
    if(detail){
      this.setData({
        statusText:'已上架',
        checked: detail
      })
    }else{
      this.setData({
        statusText:'未上架',
        checked: detail
      })
    }
  },

  // 拉起手机通讯录，选择联系人。
  chooseAddress() {
    // console.log('chooseAddress')
    wx.chooseAddress({
      success(res) {
        // errMsg: "chooseAddress:ok"

        // provinceName: "浙江省" // 省
        // cityName: "杭州市" // 市
        // countyName: "上城区" // 区
        // detailInfo: "九堡街道九盛路9号东方电子商务园27栋A座3层" // 详细收货地址信息

        // streetName: "九堡街道" // 街道名称
        // detailInfoNew: "九盛路9号东方电子商务园27栋A座3层" // 详细收货地址信息
        

        // postalCode: "310002" // 邮编
        // nationalCode: "330102" // 国家码
        // nationalCodeFull: "330102018" // 国家码+地区码

        // userName: "Abel" // 收货人姓名
        // telNumber: "13821610652" // 收货人手机号码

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
      // that.printSystemInfo()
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