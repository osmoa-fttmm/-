import create from '../../../utils/create'
import store from '../../../store/index'
import mrzzapi from '../../../apimrzz/mrzzapi'

const app = getApp()

create.Page(store, {

  use: [],

  /**
   * 页面的初始数据
   */
  data: {
    showPage: false,     //显示页面
    isSkeleton: true,   //显示加载屏
    orderList: [],   // 订单列表
  },

  
  // 初始化
  init() {
    let that = this;
    // 显示页面
    that.setData({
      showPage: true
    });
  },


  // 获取订单列表
  getOrderList() {
    let that = this;
    let odata = {
      "user_id": that.store.data.openid
    }
    // getPriceListByUserId
    mrzzapi.live.getPriceListByUserId(odata).then(res => {
      if (res.code == 200) {
        console.log(res)
        that.setData({
          orderList: res.data,
          isSkeleton: false
        });
      }
    })
  },

    // 跳转查看物流信息
    goLogistics(event) {
      let that = this;
      let issend = event.currentTarget.dataset.issend;
      if(issend == '0'){
        wx.showToast({
          title: '暂未发货',
          icon: 'none',
          image: '',
          duration: 1500,
          mask: false,
          success: (result)=>{
            
          },
        });
        return;
      }
      let num = event.currentTarget.dataset.emscode;
      let phone = event.currentTarget.dataset.phone || '';
      console.log(num)
      wx.navigateTo({
        url: '/packagePerson/pages/poll/index?nu=' + num + '&phone=' + phone,
      })
  
    },



  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    let that = this;
    // 初始化
    that.init();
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
    // 初始化
    that.init();
    app.checkLogin(function () {
      if (app.showDialog('礼盒订单页')) { return };
      // 获取订单列表
      that.getOrderList();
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