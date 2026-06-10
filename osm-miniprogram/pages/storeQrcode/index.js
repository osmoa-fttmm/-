import create from '../../utils/create'
import store from '../../store/index'
import subapi from '../../api/subapi'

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
    'inviteOpenid',   //邀请人openid
    'openid',
  ],

  /**
   * 页面的初始数据
   */
  data: {

  },

  //更新fans信息
  updateFans(odata) {
    let that = this;
    subapi.personal.updateFans(odata).then(function (res) {
      if (res.err == 0) {
        that.store.data.userInfo = res.data;
        app.myShowToast('绑定门店成功', 'success');
        setTimeout(function () {
          wx.switchTab({
            url: '/pages/home/index',
          })
        }, 1500)
      } else {
        app.myShowToast(res.msg);
      }
      that.data.subKey = true;
    })
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    let that = this;
    app.checkLogin(function () {
      if(options && options.scene) {
        subapi.personal.getStoreQrCodeDetail({ id: options.scene }).then(function (res) {
          if (res.err == 0 && res.data) {
            let flag = getCurrentPages().length > 1 && getCurrentPages()[getCurrentPages().length-2].route == 'pages/home/index';
            if (!that.store.data.userInfo || !that.store.data.userInfo.nickName){
              if(flag){
                wx.navigateTo({
                  url: '/pages/index/index?storeId=' + res.data.storeId,
                })
              }else{
                app.globalData.linkParams = '?redirectUrl=' + encodeURIComponent("/pages/index/index") + '&storeId=' + res.data.storeId;
                wx.switchTab({
                  url: '/pages/home/index',
                })
              }
            } else if (!that.store.data.userInfo.phone){
              if(flag){
                wx.navigateTo({
                  url: '/pages/index/logint?wherefrom=门店二维码&storeId=' + res.data.storeId,
                })
              }else{
                app.globalData.linkParams = '?redirectUrl=' + encodeURIComponent("/pages/index/logint") + '&storeId=' + res.data.storeId + '&wherefrom=门店二维码';
                wx.switchTab({
                  url: '/pages/home/index',
                })
              }
            }else{
              if(!that.store.data.userInfo.storeId){
                that.updateFans({ id: that.store.data.userInfo.id, storeId: res.data.storeId})
              }else{
                app.myShowToast('您已绑定了门店');
                setTimeout(function(){
                  wx.switchTab({
                    url: '/pages/home/index',
                  })
                }, 1500)
              }
            }
            subapi.personal.addStoreScanCode({
              openid: that.store.data.openid,
              storeId: res.data.storeId,
              type: res.data.type
            }).then(function (res2){
              if(res2.err == 0){

              }else{

              }
            })
          } else {
            app.myShowToast(res.msg);
          }
        })
      }
    })
  },

})