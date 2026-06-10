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
    'activityId',
    'storeId'
  ],
  data: {
    showView: false,
  },

  //点击开启按钮
  clickBtn(){
    this.getScreenAdvert();
  },

  //获取开屏广告（带 500ms 超时，避免慢接口阻塞首次进入）
  getScreenAdvert(){
    let that = this;
    let odata = {};
    if (that.store.data.userInfo && that.store.data.userInfo.storeId) {
      odata.storeId = that.store.data.userInfo.storeId
    }
    if (that.store.data.userInfo && that.store.data.userInfo.realRfmTagId) {
      odata.rfmTagId = that.store.data.userInfo.realRfmTagId
    }
    // [perf] 超时保护：500ms 后直接跳首页，不再等广告接口
    let settled = false;
    let goHome = function() {
      if (settled) return;
      settled = true;
      wx.switchTab({ url: '/pages/activity/index' });
    };
    let timer = setTimeout(goHome, 500);

    subapi.home.getScreenAdvert(odata).then(function(res){
      clearTimeout(timer);
      if (settled) return;
      settled = true;
      if (res.err == 0 && res.data && res.data.list && res.data.list.length > 0) {
        wx.redirectTo({ url: '/pages/activity/advert' });
      } else {
        wx.switchTab({ url: '/pages/activity/index' });
      }
    }).catch(function() {
      clearTimeout(timer);
      goHome();
    });
  },

  onShow: function () {
    // 每次页面显示时检查失效状态，防止从失效页返回首页白屏
    if (this.store.data.userInfo && this.store.data.userInfo.accountStatus == '3') {
      wx.reLaunch({ url: '/pages/personal/deactivated/index' })
    }
  },

  onLoad: function (options) {
    let that = this;
    app.checkLogin(function(){
      // 已失效账户拦截到失效页
      if (that.store.data.userInfo && that.store.data.userInfo.accountStatus == '3') {
        wx.reLaunch({ url: '/pages/personal/deactivated/index' })
        return
      }
      if(options) {
        if(options.inviteOpenid){ that.store.data.inviteOpenid = options.inviteOpenid };
        if(options.id){ that.store.data.activityId = options.id };
        if(options.storeId){
          const cleanStoreId = String(options.storeId).replace(/[\r\n\s]/g, '');
          that.store.data.userInfo.storeId = cleanStoreId;
          that.store.data.inviteStoreId = cleanStoreId;
        };
        if(options.inviteOpenid && options.id){
          app.addShareClick({
            activityId: options.id,
            invitedOpenid: options.inviteOpenid,
            type: 3
          })
        }
      }
      if (that.store.data.userInfo?.nickName) {
        that.setData({
          showView: false
        })
        that.getScreenAdvert();
      } else {
        that.setData({
          showView: true
        })
      }
    })
  },
  
  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function () {

  }
})
