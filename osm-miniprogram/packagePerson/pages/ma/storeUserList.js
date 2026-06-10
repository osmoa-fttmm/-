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
    id: '',                    // 门店id
    userList: [],              // 门店角色列表
    totalNum: 0,               // 门店角色总数
    isfrom: '',                // 进入方式
  },

  /**
   * request: 获取门店角色列表
   */
  getStoreUsrList(){
    let that = this
    let odata = {
      id: that.data.id
    }
    mrzzapi.fans.getStoreRoleList(odata).then(res => {
      if (res.code == 200) {
        if(res.data.total > 0){
          let userList = res.data.list;
          let NewUserList = [];
          userList.forEach(element => {
            let obj = {};
            if(element.enable != '1'){
              // 跳过循环
            }else{
              obj.isInMiniProgram = element.isInMiniProgram;
              obj.phone = element.phone;
              obj.name = element.name;
              obj.roleType = element.roleType;
              obj.isMine = element.isMine == that.store.data.userInfo.phone ? true : false;
              obj.headImage = element.headImage;
              obj.roleColor = element.roleColor;
              NewUserList.push(obj);
            }
          });
          that.setData({
            userList: NewUserList,
            totalNum: res.data.total
          })
        }
      }
    })
  },

  /**
   * function: 打电话
   */
  callPhone(e){
    let that = this;
    let phone = e.currentTarget.dataset.phone;
    wx.makePhoneCall({
      phoneNumber: phone,
    })
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    let that = this;
    if(options && options.id){
      that.setData({
        id: options.id
      })
    }else{
      wx.showModal({
        title: '提示',
        content: '非正常进入，请重试',
        showCancel: false,
        success(res) {
          if (res.confirm) {
            wx.switchTab({
              url: '/pages/home/index'
            });
          }
        }
      })
    }
    if(options && options.isfrom){
      that.setData({
        isfrom: options.isfrom
      })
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
    console.log('storeUserList onShow');
    let that = this;
    app.checkLogin(function(){
      that.getStoreUsrList();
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