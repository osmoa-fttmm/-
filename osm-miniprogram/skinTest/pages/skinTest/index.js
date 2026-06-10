import create from '../../../utils/create'
import store from '../../../store/index'
import subapi from '../../../api/subapi'
import mrzzapi from '../../../apimrzz/mrzzapi'


//获取应用实例
const app = getApp()

create.Page(store, {
  use: [
    'screenHeight',
    'topLift',
    'bottomLift',     //底部需要提升高度
    'isBan',          //是否封禁
    'isVip',          //是否会员
    'isLogin',        //成功获取个人信息
    'userInfo',       //个人信息
    'userIdentity',   //用户身份
    'isGuide',        //是否导购
    'inviteOpenid',   //邀请人openid
    'openid',
    'deviceModel',     //设备型号
    'isTapShare',
    'isWxChat',
  ],
  /**
   * 页面的初始数据
   */
  data: {

    posterImageUrl:'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/532ffe3e-249d-4101-a6c0-e4e6756ed03b.png',
    posterTitle:'肌肤测试~',
  },

  creatPoster(event){
    // this.onCloseShowShareBox();
    const child = this.selectComponent('#creatSharePoster');
    child.creatPoster('1', 25);
  },

    //检查权限
    checkActJoin() {
      if (app.showDialog('肌肤测试')) { return }
    },

  goTestPage() {
    if (app.showDialog('肌肤测试')) { return }
    wx.navigateTo({
      url: '/skinTest/pages/skinTest/test',
    })
  },

  goRecordPage() {
    if (app.showDialog('肌肤测试')) { return }
    wx.navigateTo({
      url: '/skinTest/pages/skinTest/record',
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
    let that = this;
    that.store.data.isTapShare = true;

    var imageUrl = 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/d16157fb-5558-4b60-b421-25d7799a4150.png';
    var _path = '/pages/home/index?redirectUrl=' + encodeURIComponent("/skinTest/pages/skinTest/index") + '&inviteOpenid=' + that.store.data.userInfo.openid + (that.store.data.userInfo.storeId ? '&storeId=' + that.store.data.userInfo.storeId : '');
    var title = '肌肤测试~';
    return {
      title: title,
      path: _path,
      imageUrl: imageUrl,
    }
  }
})