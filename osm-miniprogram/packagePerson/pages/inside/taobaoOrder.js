import create from '../../../utils/create'
import store from '../../../store/index'

const app = getApp()

create.Page(store, {

  use: [],

  /**
   * 页面的初始数据
   */
  data: {
    phone:'',
    type: '',
    orderList: [],
    handleData:{}
  },

  // 查询消费者订单
  getCustomerOrderByPhone() {
    let that = this;
    let odata = {
      phone: that.data.phone,
      type: that.data.type
    }
    wx.request({
      url: 'https://api.osmyxy.com/v1/shuyun.order/getCustomerOrderByPhone',
      data: odata,
      header: {'content-type':'application/json'},
      method: 'POST',
      dataType: 'json',
      responseType: 'text',
      success: (result)=>{
        // console.log(result)
        if(result.data.code == 200){
          that.setData({
            orderList: result.data.data.orderData,
            handleData: result.data.data.handleData
          });
        }else if(result.data.code == 400){
          wx.showToast({
            title: result.data.data,
            icon: 'none',
            image: '',
            duration: 1500,
            mask: false,
            success: (result)=>{
              
            },
            fail: ()=>{},
            complete: ()=>{}
          });
        }else{
          wx.showToast({
            title: '系统内部错误',
            icon: 'none',
            image: '',
            duration: 1500,
            mask: false,
            success: (result)=>{
              
            },
            fail: ()=>{},
            complete: ()=>{}
          });
        }

      },
      fail: ()=>{
        wx.showToast({
          title: '查询失败',
          icon: 'none',
          image: '',
          duration: 1500,
          mask: false,
          success: (result)=>{
            
          },
          fail: ()=>{},
          complete: ()=>{}
        });
      },
      complete: ()=>{}
    });
  }, 

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    let that = this;
    // 初始化
    that.setData({
      phone: options.phone,
      type: options.type
    });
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
    app.checkLogin(function () {
      if (app.showDialog('淘宝用户订单页')) { return };
      // 构建查询参数
      that.getCustomerOrderByPhone();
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