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
    'activityId',
    'inviteOpenid'
  ],

  /**
   * 页面的初始数据
   */
  data: {
    pageTitle: '游戏中心',
    currpage: 1,
    pagesize: 10,
    allpages: 1,
    list: [],
    bannerList: [],
    autoplay: true,
    isLoaded: false,        //加载完毕
    showMore: false,        //显示底部加载提示
    noMore: false,          //没有更多
    shareTitle: '',         //分享标题
    shareImage: '',         //分享图
    sharePostTitle: '',     //海报分享标题
    sharePostImage: '',     //海报分享图
  },

  //获取分享配置
  getGameShare(){
    let that = this;
    subapi.games.getGameShare({}).then(function(res){
      if(res.err == 0){
        if(res.data.list.length > 0){
          that.setData({
            shareTitle: res.data.list[0].shareTitle,
            shareImage: res.data.list[0].shareImage,
            sharePostTitle: res.data.list[0].posterTitle,
            sharePostImage: res.data.list[0].posterImage
          })
        }
      }else{
        app.myShowToast(res.msg);
      }
    })
  },

  //获取banner
  getGameBanner(){
    let that = this;
    subapi.games.getGameBanner({type:1}).then(function(res){
      if(res.err == 0){
        let arr = [];
        let datas = res.data.list || [];
        datas.forEach(item => {
          item.gameId = item.link.split('?')[0].split('game_id/')[1];
          arr.push(item)
        });
        that.setData({
          bannerList: arr
        })
      }else{
        app.myShowToast(res.msg);
      }
    })
  },

  //获取游戏
  getGamesList(){
    let that = this;
    let odata = {
      currpage: that.data.currpage,
      pagesize: that.data.pagesize
    }
    subapi.games.getGameList(odata).then(function(res){
      if(res.err == 0){
        that.data.allpages = res.data.pages;
        let arr = [];
        if(res.data.list.length >0){
          for(let i=0;i<res.data.list.length;i++){
            arr.push({
              id: res.data.list[i].id,
              gameImg: res.data.list[i].coverImage || '',
              gameSubtitle: res.data.list[i].subtitle || '',
              gameId: res.data.list[i].gameId,
              gameTitle: res.data.list[i].gameTitle,
              gameUrl: res.data.list[i].gameUrl,
              endTime: res.data.list[i].endTime || '',
              startTime: res.data.list[i].startTime || '',
              status: res.data.list[i].status
            })
          }
        }
        that.setData({
          ['list['+(that.data.currpage - 1)+']']: arr,
          showMore: false,
          isLoaded: true
        })
      }else{
        app.myShowToast(res.msg);
      }
    })
  },

  //检查权限
  checkActJoin(){
    if (app.showDialog('游戏活动页')) { return }
  },

  //跳转24好玩
  gotoGame(e){
    if (app.showDialog('游戏活动页')) { return };
    if(e.target.dataset.gameid){
      app.gotoGame(e.target.dataset.gameurl,e.target.dataset.gameid,e.target.dataset.actid);
    }
  },

  //加载更多
  getMore() {
    if (!this.data.isLoaded) { return };
    if (this.data.currpage >= this.data.allpages) {
      this.setData({
        showMore: true,
        noMore: true
      })
    } else {
      this.setData({
        isLoaded: false,
        showMore: true,
        noMore: false,
      })
      this.data.currpage++;
      this.getGamesList();
    }
  },

  //banner链接跳转
  goBannerLink(e){
    if (app.showDialog('游戏活动页')) { return };
    let _link = e.currentTarget.dataset.gameurl;
    if(/^\/pages/i.test(_link)){
      wx.navigateTo({
        url: _link,
      })
    }else{
      this.gotoGame(e)
    }
  },

   //生成海报
   creatPoster(){
    const child = this.selectComponent('#creatSharePoster');
    child.creatPoster('9a9b9c9d',9);
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    if(options){
      this.store.data.activityId = options.id || this.store.data.activityId;
      this.store.data.inviteOpenid = options.inviteOpenid || this.store.data.inviteOpenid;
    }
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow: function () {
    let that = this;
    app.checkLogin(function(){
      that.getGameShare()
      that.getGameBanner()
      that.getGamesList()
      that.setData({
        autoplay: true
      })
    })
  },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide: function () {
    this.setData({
      currpage: 1,
      allpages: 1,
      list: [],
      bannerList: [],
      autoplay: false
    })
  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload: function () {
    this.setData({
      currpage: 1,
      allpages: 1,
      list: [],
      bannerList: [],
      autoplay: false
    })
  },


  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function () {
    let that = this;
    app.addActivityForward('9a9b9c9d', that.store.data.openid);
    var _path = '/pages/home/index?redirectUrl=' + encodeURIComponent("/pages/games/index") + '&id=9a9b9c9d&inviteOpenid=' + that.store.data.openid + (that.store.data.userInfo.storeId ? '&storeId=' + that.store.data.userInfo.storeId : '');

    return {
      title: that.data.shareTitle || that.data.pageTitle,
      path: _path,
      imageUrl: that.data.shareImage || that.store.data.siteResources.shareImg
    }
  }
})
 