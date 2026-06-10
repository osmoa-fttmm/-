// index/manualInput.js
Page({

  /**
   * 页面的初始数据
   */
  data: {
    item_name: '',
    series_name: '',
    price: 0.00,
    brand_name: '欧诗漫',
    item_specification: '',
    code_69: '',
    item_code: '',
    showPage: false,     //显示页面
    isSkeleton: true,   //显示加载屏
    platform:{
      isIos:false,
    }
  },
  // 初始化
  init() {
    let that = this;
    // 显示页面
    that.setData({
      showPage: true
    });
  },
  // 保存商品信息到本地
  saveProductInfo() {
    let that = this;
    // 判断是否有商品名称
    if (!that.data.item_name) {
      wx.showToast({
        title: '请输入商品名称',
        icon: 'none',
        duration: 2000
      })
      return;
    }
    // 判断是否有价格
    if (!that.data.price) {
      wx.showToast({
        title: '请输入商品价格',
        icon: 'none',
        duration: 2000
      })
      return;
    }
    let product = {};
    product.brand_name = that.data.brand_name;
    product.code_69 = that.data.code_69;
    product.item_code = that.data.item_code;
    product.item_name = that.data.item_name;
    product.price = that.data.price ? that.data.price : 0;
    product.series_name = that.data.series_name;
    product.item_specification = that.data.item_specification;
    wx.setStorageSync('product', product);
    wx.navigateBack({
      delta: 1
    })
  },

  // 取消手动录入
  cancelManualInput() {
    wx.navigateBack({
      delta: 1
    })
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    let that = this;
    // 初始化
    that.init();
    let isIos = that.store.data.isIos;
    that.setData({
      platform: {
        isIos: isIos
      }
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
    // 初始化
    that.init();
    that.setData({
      isSkeleton: false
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