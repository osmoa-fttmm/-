// pages/activity/qwqrcode.js
import create from '../../utils/create'
import store from '../../store/index'
import subapi from '../../api/subapi'
const fansApi = require('../../apimrzz/modules/fans')
const mrzzapi = require('../../apimrzz/mrzzapi')

const app = getApp()

create.Page(store, {

  use: [
    'isBan',          //是否封禁
    'isVip',          //是否会员
    'isLogin',        //成功获取个人信息
    'userInfo',       //个人信息
    'openid'
  ],

  /**
   * 页面的初始数据
   */
  data: {

    isFrom:'',
    userOpenid : '默认',
    vip: '0',
    userId : '',
    backgroundImageUrl:'',
    items: [
      {value: '22552f936aa84a7abfdb81cff18d3f1e', name: '  No1.兰州西太华商场。门店地址：兰州市七里河区甘肃省兰州市七里河区西津西路68号', checked: 'true'},
      {value: '712f97373ff34a9f948a92cda398c10e', name: '  No2.兰州王府井百货。门店地址：兰州市城关区城关区瑞德摩尔1999号'},
      {value: '9d1a23a176dd405bbbc9b53cfaaf1301', name: '  No3.虹盛购物广场。门店地址：兰州市西固区庄浪西路174号'},
      {value: 'da1091c70d15416b9de7f073e04709f9', name: '  No4.兰州欣大百货。门店地址：兰州市城关区甘肃省兰州市城关区雁滩路3113号'},
    ],
    chooseStoreId:'22552f936aa84a7abfdb81cff18d3f1e',
    isChecked:false
  },

  radioChange(e) {
    const items = this.data.items
    for (let i = 0, len = items.length; i < len; ++i) {
      items[i].checked = items[i].value === e.detail.value
    }
    this.setData({
      items,
      chooseStoreId:e.detail.value,
      isChecked:true
    })
  },

  //提示注册
  showDialog() {
    wx.navigateTo({
      url: '/pages/index/logint',
    });
    return true
  },

  getMpToken(){
    let that = this;
    mrzzapi.fans.insertFansTag({
      openid: that.data.userOpenid,
      user_tag_id: 'b294580fa25d481ba668d279a9f27f40'
    }).then(res => {
    })
  },

  setFanStore(){
    let that = this;
    // 如果未选择，则必须选择先
    if(!that.data.isChecked){
      wx.showToast({
        title: '请先选择门店',
        icon: 'error',
        mask: true,
        duration: 2000
      })
      return
    }
    if(that.data.vip == '0'){
      // 注册
      that.showDialog()
    }
    fansApi.updateStore(that.store.data.openid, that.data.chooseStoreId).then(res => {
      if (res.code === 1) {
        subapi.personal.getLoginDetail({ openid: that.store.data.userInfo.openid }).then(function (res) {
          if (res.err == 0) {
            that.store.data.userInfo = res.data;
            app.setUserPower(res.data);
          }
          that.store.data.isLogin = true;
          wx.redirectTo({
            url: '/pages/subscribe/nurse/index',
          })
        })
      }
    })
  },
  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    let that = this;
    app.checkLogin(function(){
      if(options){
        let isFrom = options.isfrom ? options.isfrom : '';
        if(isFrom == ''){
          wx.navigateTo({
            url: '/pages/index/index',
          })
        }else{
          that.setData({
            isFrom : options.isfrom
          })
        }
      }
    })
  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady() {
    let that = this;
    wx.hideShareMenu()
    subapi.login().then(function(res){
      if (res.err == 0) {
        subapi.personal.getLoginDetail({ openid: res.data.openid }).then(function (res) {
          if (res.err == 0) {
            that.setData({
              userOpenid : res.data.openid,
              vip : res.data.phone ? '1' : '0',
              userId : res.data.id
            })
            // 打标签
            that.getMpToken();
            if(that.data.vip == '0'){
              // 注册
              that.showDialog()
            }
          }
        })
      }
    })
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

})