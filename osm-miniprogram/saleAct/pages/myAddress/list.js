import create from '../../../utils/create'
import store from '../../../store/index'
import mrzzapi from '../../../apimrzz/mrzzapi'

const app = getApp()

create.Page(store, {

  data: {
    isNull:false,
    userAddressList:[],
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

  // 跳转到新增地址页
  toAddAddress(){
    wx.navigateTo({
      url: '/saleAct/pages/myAddress/add'
    });
  },

  // 跳转到编辑地址页
  toEditAddress(e){
    let _id = e.currentTarget.dataset.id;
    console.log(e);
    wx.navigateTo({
      url: '/saleAct/pages/myAddress/edit?id=' + _id
    });
  },

  // 跳转到地址详情页
  toOrderDetail(e) {
    let _id = e.currentTarget.dataset.id;
    console.log(e);
    wx.navigateTo({
      url: '/saleAct/pages/myAddress/edit?id=' + _id
    });
  },

  // 删除地址信息
  toDelAddress(e){
    let that = this;
    let _id = e.currentTarget.dataset.id;
    let odata = {
      id: _id
    }
    mrzzapi.fans.delUserAddress(odata).then(res => {
      console.log(res);
      if (res.code == 200) {
        wx.showToast({
          title: '删除成功',
          icon: 'none',
          duration: 2000
        })
        that.getUserAddressList();
      } 
    })
  },

  // 获取用户地址列表
  getUserAddressList(){
    let that = this;
    let openid = wx.getStorageSync('openid');
    let odata = {
      openid:openid
    }
    mrzzapi.fans.userAddressList(odata).then(res => {
      console.log(res);
      if (res.code == 200) {
        let isNull = false;
        if (res.data.count == 0){
          that.setData({
            userAddressList: [],
            isNull : isNull,
            isSkeleton: false
          })
        }else{
          // 循环将res.data.list.phone的中间四位替换为*
          for (let i = 0; i < res.data.list.length; i++) {
            let phone = res.data.list[i].phone;
            let phone1 = phone.substring(0, 3);
            let phone2 = phone.substring(7, 11);
            let phone3 = phone1 + '****' + phone2;
            res.data.list[i].phone = phone3;
          }
          that.setData({
            userAddressList: res.data.list,
            isNull : true,
            isSkeleton: false
          })
        }
      } else {
        wx.showToast({
          title: '获取地址列表失败',
          icon: 'none',
          duration: 2000
        })
      }
    })
  },

  // 设为默认地址
  setDefaultAddress(e){
    let that = this;
    let _id = e.currentTarget.dataset.id;
    let odata = {
      id: _id
    }
    mrzzapi.fans.setDefaultAddress(odata).then(res => {
      console.log(res);
      if (res.code == 200) {
        wx.showToast({
          title: '设置成功',
          icon: 'none',
          duration: 2000
        })
        that.getUserAddressList();
      } 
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
    app.checkLogin(function () {
      if (app.showDialog('用户地址列表页')) { return };
      that.getUserAddressList();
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