import create from '../../utils/create'
import store from '../../store/index'
import subapi from '../../api/subapi'
import util from '../../utils/util.js'

//获取应用实例
const app = getApp()

create.Page(store, {
  use: [
    'userInfo',       //个人信息
    'inviteOpenid',   //邀请人openid
    'openid',
    'storeId',
    'isVip',
    'isBan'
  ],

  /**
   * 页面的初始数据
   */
  data: {
    link: '',
    message: {},
    params: '',
    gameUrl: '',
    timer: null
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    let that = this;
    let pageUrl = decodeURIComponent(options.link);
    this.store.data.inviteOpenid = options?.inviteOpenid || this.store.data.inviteOpenid;
    this.store.data.inviteStoreId = options?.storeId || this.store.data.inviteStoreId;
    while(pageUrl.substring(0,8)!="https://"){
      pageUrl=decodeURIComponent(pageUrl);
    }
    that.data.params = util.gstring.makeVarsObj(pageUrl);
    that.data.gameUrl = pageUrl.split('token')[0];
    that.store.data.activityId = that.data.params.activityFunId || that.store.data.inviteOpenid;
    if(options?.inviteOpenid){
      app.checkLogin(function(){
        if(app.showDialog('H5嵌入外链页')){ wx.hideShareMenu(); return };
        wx.showShareMenu({ withShareTicket: true });
        if(!that.data.params.activityFunId){ 
          wx.redirectTo({
            url: '/pages/games/index',
          })
          return
        }
        if(that.store.data.inviteStoreId && !that.store.data.userInfo.storeId){
          that.checkStore(function () {
            that.getGameDetail(that.data.params.activityFunId);
          })
        }else{
          that.getGameDetail(that.data.params.activityFunId);
        }
      })
    }else{
      that.setData({
        link: pageUrl
      })
    }
  },

  onShareAppMessage: function () {
    return {
      title: this.data.message.shareTitle || (this.data.link.indexOf('wjx.cn') != -1 ? '欧诗漫问卷调查' : (this.data.link.indexOf('museum.osm') != -1 ? '欧诗漫珍珠之旅' : '即刻加入欧诗漫')),
      path: '/pages/home/index?redirectUrl=' + encodeURIComponent('/pages/weblink/index?link=' + encodeURIComponent(this.data.link)) + '&inviteOpenid=' + this.store.data.openid + (this.store.data.userInfo.storeId ? '&storeId=' + this.store.data.userInfo.storeId : ''),
    }
  },

  //获取分享信息
  getMessage(e){
    this.data.message = e.detail.data[0].shareInfo
  },

  //获取游戏详情
  getGameDetail(id){
    let that = this;
    subapi.games.getGameDetail({id: id}).then(function(res){
      if(res.err == 0){
        if(app.checkJoinAct(res.data,2,1) || app.checkTime(res.data)){return};
        app.checkCustomer(res.data,2,function(res2){
          if(res2){
            that.getGameToken(res.data.gameId)
          }else{
            app.noJoinDialog(2)
          }
        })
      }else{
        if(res.msg.indexOf('暂无权限访问') != -1){
          if(res.err == '602'){
            app.getWxChatDetail(id,2,function (back) {
              if(back == 1){
                that.store.data.isWxChat = false;
                that.store.data.isJumpWxChat = true;
              }
              app.noJoinDialog(2)
            })
          }else{
            app.noJoinDialog(2)
          }
        }else{
          app.myShowToast(res.msg)
        }
      }
    })
  },

  //获取游戏token参数
  getGameToken(gameId){
    let that = this;
    subapi.games.getGameToken({
      nickName: that.store.data.userInfo.nickName,
      headImgUrl: that.store.data.userInfo.headimgurl,
      gameId: gameId,
      uid: that.store.data.userInfo.openid
    }).then(function(res){
      if(res.err == 0){
        let _link = that.data.gameUrl + 'token=' + res.data.token + '&timestamp=' + res.data.timestamp + '&nickname=' + res.data.encoderNickName + '&headimgurl=' + res.data.encoderHeadImgUrl + '&uid=' + res.data.uid;
        that.setData({
          link: _link
        })
      }else{
        app.myShowToast(res.msg)
      }
    })
  },

  //检查是否已继承分享者门店
  checkStore: function (cb) {
    let that = this;
    if(that.store.data.userInfo.storeId){
      cb();
    }else{
      that.data.timer = setInterval(function () {
        if(that.store.data.userInfo.storeId) {
          clearInterval(that.data.timer);
          that.data.timer = null;
          cb();
        }
      }, 20)
    }
  },

})