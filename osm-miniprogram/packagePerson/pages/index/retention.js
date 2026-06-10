import create from '../../../utils/create'
import store from '../../../store/index'
import mrzzapi from '../../../apimrzz/mrzzapi'

const app = getApp()

create.Page(store, {

  use: [
    'isGuide',        //是否导购
    'isTapShare',     //是否点击分享
  ],

  /**
   * 页面的初始数据
   */
  data: {
    title: '顾客留资收集',
    options: [
      { name: '微信', icon: 'wechat' ,openType: 'share'},
      // { name: '留资二维码', icon: 'qrcode' },
      // { name: '朋友圈', icon: 'wechat-moments' },
      // {
      //   name: '门店链接',
      //   icon: 'link',
      //   description: '消费者点此链接绑定门店',
      // },
      // {
      //   name: '门店海报',
      //   icon: 'poster',
      //   description: '在门店管理中设置',
      // }

    ],
    showShare: false,
    retentionType: 1, // 1 收件地址 
  },

  // 关闭门店分享弹窗
  onCloseShare() {
    let that = this;
    that.setData({ showShare: false });
  },

  // 显示门店分享弹窗
  shareRetention() {
    // console.log('shareStore');
    let that = this;
    that.setData({
      showShare: true
    })
  },

  // 选择分享方式
  onSelectShareType(event) {
    // console.log(event.detail.name);
    let that = this;
    if (event.detail.name == '留资二维码') {
      // console.log('留资二维码分享');

      // that.setData({
      //   showShare: false,
      //   showQrcode: true
      // })
    }else if(event.detail.name == '微信'){
      // console.log('微信分享');
      // 触发分享
      // that.setData({
      //   showShare: false,
      // })
      // that.onShareAppMessage();
    } 
    // console.log(event.detail);
    // Toast(event.detail.name);
    // this.onCloseShare();
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    wx.hideShareMenu()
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
  onShareAppMessage: function (res){
    let that = this;
    that.store.data.isTapShare = true;
    let _storeid = that.store.data.userInfo.storeId;
    let _baphone = that.store.data.userInfo.phone;
    var imageUrl = 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/f0081543-2cdc-4601-8563-307b35d388b9.jpg';
    var _path = '/pages/home/index?redirectUrl=' + encodeURIComponent("/packagePerson/pages/index/retentionaddress") + '&storeid='+_storeid+'&baphone='+_baphone;
    return {
      title: that.data.title,
      path: _path,
      imageUrl:imageUrl
    }
  }
})