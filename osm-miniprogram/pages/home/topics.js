import create from '../../utils/create'
import store from '../../store/index'
import subapi from '../../api/subapi'
import mrzzapi from '../../apimrzz/mrzzapi'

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
    'siteResources'
  ],

  /**
   * 页面的初始数据
   */
  data: {
    pageTitle: '话题中心',
    dataList: [],
    pagesize: 15,
    currpage: 1,
    themeId: [],      //话题id
    themeName: '',    //话题
    articleNum: 0,    //稿件数
    commsNum: 0,      //评论数
    likeNum: 0,       //获赞数
    isLoaded: false,
    showMore: false,    //显示底部加载提示
    noMore: false,      //没有更多
    scrollTopNum: '',
    
  },
  //回顶部
  goScrollTop() {
    this.setData({
      scrollTopNum: 0
    })
  },

  //获取稿件
  getListByThemeId(themeId){
    let that = this;
    wx.showLoading({
      title: '加载中',
      mask: true
    })
    let _themeId = [];
    _themeId.push(themeId);
    let odata = {
      currpage: that.data.currpage,
      pagesize: that.data.pagesize,
      type: 5,
      themeIdList: _themeId
    }
    that.data.isLoaded = false;
    mrzzapi.contribution.getPageList(odata).then(function(res){
      if(res.err == 0){
        let arr = [];
        if (res.data.list.length > 0) {
          for (let i = 0; i < res.data.list.length; i++) {
            arr.push({
              id: res.data.list[i].id,
              recommend: res.data.list[i].recommend,
              img: res.data.list[i].coverImage ? res.data.list[i].coverImage : res.data.list[i].picture.split(',')[0],
              title: res.data.list[i].title,
              headimg: res.data.list[i].headimgurl || that.store.data.siteResources.defaultAvatar,
              name: res.data.list[i].nickName || '注销用户',
              praise: res.data.list[i].praise,
              praiseStatus: res.data.list[i].voteStatus
            })
          }
        }
        // [perf] allpages 未在 WXML 中使用，改为实例属性
        that.allpages = res.data.pages
        that.setData({
          articleNum: res.data.total,
          dataList: arr,
          isLoaded: true,
          showMore: false
        })
        wx.hideLoading();
      }else{
        app.myShowToast(res.msg);
      }
      wx.hideLoading()
    })
  },

  //获取数据看板数据
  getRecordByThemeId(themeId){
    let that = this;
    mrzzapi.contribution.getRecordByThemeId({ themeId: themeId }).then(function(res){
      if(res.err == 0){
        that.setData({
          commsNum: res.data.replyCount || 0,
          likeNum: res.data.praiseCount || 0,
        })
      }else{
        app.myShowToast(res.msg);
      }
    })
  },

  //加载更多
  getMore(){
    if(!this.data.isLoaded){return};
    if (this.data.currpage >= this.allpages) {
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
      this.getListByThemeId(this.data.themeId);
    }
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    let that = this;
    that.allpages = 1; // [perf] 非渲染变量初始化
    if (options && options.themeId){
      wx.showLoading({
        title: '加载中',
        mask: true
      })
      this.data.themeId = options.themeId;
      that.setData({
        themeId: options.themeId,
        themeName: options.themeName
      })
      app.checkLogin(function(){
        that.getListByThemeId(options.themeId);
        that.getRecordByThemeId(options.themeId);
      })
    }
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function () {

  }
})