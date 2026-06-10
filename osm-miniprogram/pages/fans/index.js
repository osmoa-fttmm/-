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
    'siteResources'
  ],

  /**
   * 页面的初始数据
   */
  data: {
    isSkeleton: true,            // 骨架屏状态
    pageReady: false,            // 入场动效触发
    followLoading: false,        // 关注按钮 loading 态
    headimg: '',
    name: '',
    sex: '',
    tag: '',
    signature: '',
    isFollow: false,
    followNum: 0,
    fansNum: 0,
    replayNum: 0,
    likeNum: 0,
    dataList: [],
    pageTitle: '个人资料',
    followPicker: false,
    attentionid: '',
    followForm: {},
    followKey:true,
    isLoaded: false,
    tabId: 1,
    tabName: '动态',
    nums: 0,
    tabChange: false,
    currpage: 1,
    pagesize: 15,
    allPages: 1,
    showMore: false,    //显示底部加载提示
    noMore: false,      //没有更多
    partUpdate: false,      //瀑布流点赞状态局部更新
    subKey: true
  },

  //获取个人信息
  getUserInfo(id){
    let that = this;
    subapi.personal.getFansDetail({ id: id }).then(function (res) {
      if (res.err == 0) {
        if(res.data){
          // [perf] followedid 未在 WXML 中使用，改为实例属性
          that.followedid = res.data.openid
          that.setData({
            headimg: res.data.headimgurl || that.store.data.siteResources.defaultAvatar,
            name: res.data.nickName ? decodeURIComponent(res.data.nickName) : '注销用户',
            sex: res.data.sex || '',
            tag: res.data.titleTag ? res.data.titleTag.name : '',
            signature: res.data.signature ? app.signBranch(res.data.signature,15) : '',
            isSkeleton: false,
          })
          setTimeout(function() { that.setData({ pageReady: true }) }, 80)
          that.getFollowStatus(res.data.openid);
          that.getFollowNums(res.data.openid);
          that.getFansNums(res.data.openid);
          that.getReplyCount(res.data.openid);
          that.getLikeNums(res.data.openid);
          that.getContributeList(res.data.openid);

        }
      } else {
        app.myShowToast(res.msg);
      }
    })  
  },

  //设置数组
  setList(data, total){
    let arr = [];
    if (data.length > 0) {
      for (let i = 0; i < data.length; i++) {
        arr.push({
          id: data[i].id,
          img: data[i].coverImage ? data[i].coverImage : data[i].picture.split(',')[0],
          title: data[i].title,
          headimg: data[i].fans && data[i].fans.headimgurl ? data[i].fans.headimgurl : that.store.data.siteResources.defaultAvatar,
          name: data[i].fans && data[i].fans.nickName ? data[i].fans.nickName : '注销用户',
          praise: data[i].praise,
          praiseStatus: data[i].voteStatus,
          status: data[i].manuscriptStatus
        })
      }
    }
    this.setData({
      dataList: arr,
      nums: total,
      isLoaded: true,
      showMore: false
    })
  },

  //获取稿件列表
  getContributeList: function () {
    let that = this;
    let odata = {};
    odata.currpage = that.data.currpage;
    odata.pagesize = that.data.pagesize;
    odata.userId = that.followedid;
    odata.manuscriptStatus = 1;
    subapi.personal.getMyContributeList(odata).then(function (res) {
      if (res.err == 0) {
        that.data.allPages = res.data.pages;
        that.setList(res.data.list, res.data.total);
      } else {
        app.myShowToast(res.msg);
      }
      that.data.subKey = true
    })
  },

  //获取收藏列表
  getMyCollect() {
    let that = this;
    let odata = {};
    odata.currpage = that.data.currpage;
    odata.pagesize = that.data.pagesize;
    odata.userId = that.followedid;
    subapi.personal.myCollect(odata).then(function (res) {
      if (res.err == 0) {
        that.data.allPages = res.data.pages;
        that.setList(res.data.list, res.data.total);
      } else {
        app.myShowToast(res.msg);
      }
      that.data.subKey = true
    })
  },

  //获取赞过列表
  getPriseList() {
    let that = this;
    let odata = {};
    odata.currpage = that.data.currpage;
    odata.pagesize = that.data.pagesize;
    odata.userId = that.followedid;
    subapi.personal.getPriseList(odata).then(function (res) {
      if (res.err == 0) {
        that.data.allPages = res.data.pages;
        that.setList(res.data.list, res.data.total);
      } else {
        app.myShowToast(res.msg);
      }
      that.data.subKey = true
    })
  },

  //获取关注状态
  getFollowStatus(followedId){
    let that = this;
    let odata = {
      attentionId: that.store.data.openid,
      followedId: followedId
    };
    subapi.personal.getFollowStatus(odata).then(function(res){
      if(res.err == 0){
        if(res.data){
          if (res.data.followStatus == 1){
            that.setData({
              isFollow: true
            })
          }else{
            that.setData({
              isFollow: false
            })
          }
        }
      }else{
        app.myShowToast(res.msg);
      }
    })
  },

  //获取关注数
  getFollowNums(attentionId){
    let that = this;
    subapi.personal.getFollowNums({ attentionId: attentionId }).then(function(res){
      if(res.err == 0){
        that.setData({
          followNum: res.data || 0
        })
      }else{
        app.myShowToast(res.msg);
      }
    })  
  },

  //获取粉丝数
  getFansNums(followedId) {
    let that = this;
    subapi.personal.getFansNums({ followedId: followedId }).then(function (res) {
      if (res.err == 0) {
        that.setData({
          fansNum: res.data || 0
        })
      } else {
        app.myShowToast(res.msg);
      }
    })
  },

  //获取评论数
  getReplyCount(userId){
    let that = this;
    subapi.personal.getReplyCount({ userId: userId }).then(function(res){
      if(res.err == 0){
        that.setData({
          replayNum: res.data || 0
        })
      }else{
        app.myShowToast(res.msg);
      }
    })  
  },

  //获取点赞数
  getLikeNums(userId) {
    let that = this;
    subapi.personal.getLikeNums({ userId: userId }).then(function (res) {
      if (res.err == 0) {
        that.setData({
          likeNum: res.data || 0
        })
      } else {
        app.myShowToast(res.msg);
      }
    })
  },

  //切换tab
  changeTab(e){
    let that = this;
    if(e.target.dataset.id){
      // [perf] currpage 未绑定 WXML, 直接赋值不走 setData
      that.data.currpage = 1;
      that.setData({
        dataList: [],
        tabChange: true,
        isLoaded: false,
        showMore: false,
        noMore: false,
        tabId: e.target.dataset.id,
        tabName: e.target.dataset.name
      })
      if(!that.data.subKey){return}
      that.data.subKey = false
      if (e.target.dataset.id == 1) {
        that.getContributeList();
      }
      if (e.target.dataset.id == 2){
        that.getMyCollect();
      }
      if (e.target.dataset.id == 3){
        that.getPriseList();
      }
    }
  },

  //隐藏取消关注浮层
  hideFollowPicker() {
    this.setData({
      followPicker: false
    })
  },

  //关注、取消关注
  clickFollow() {
    let that = this;
    if (app.showDialog('个人动态页')) { return };
    if (that.data.isFollow) {                             //取消关注
      this.setData({
        followPicker: true
      })
    } else {                                              //关注
      that.setFollow();
    }
  },
  setFollow() {
    let that = this;
    if (!that.data.followKey) { return }
    let odata = {};
    odata.attentionId = that.store.data.openid;
    odata.followedId = that.followedid;
    odata.status = that.data.isFollow ? 2 : 1;
    that.data.followKey = false;
    that.setData({ followLoading: true })

    subapi.home.setFollow(odata).then(function (res) {
      if (res.err == 0) {
        if (that.data.isFollow) {
          app.myShowToast('已取消关注', 'success');
          that.setData({
            followPicker: false
          })
        } else {
          app.myShowToast('已关注' + (res.data.score ? (' +' + res.data.score + '币') : ''), 'success');
        }
        that.setData({
          isFollow: !that.data.isFollow,
          followLoading: false,
        })
      } else {
        that.setData({ followLoading: false })
        app.myShowToast(res.msg);
      }
      that.data.followKey = true;
    })
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    let that = this;
    app.checkLogin(function(){
      if (options && options.id){
        that.getUserInfo(options.id);
      }
    })
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow: function () {
    this.setData({
      partUpdate: !this.data.partUpdate
    })
  },

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom: function () {
    if(!this.data.isLoaded){return};
    if (this.data.currpage >= this.data.allPages) {
      this.setData({
        showMore: true,
        noMore: true
      })
    } else {
      this.setData({
        isLoaded: false,
        showMore: true,
        noMore: false,
        tabChange: false
      })
      this.data.currpage++;
      if (this.data.tabId == 1) {
        this.getContributeList();
      }
      if (this.data.tabId == 2) {
        this.getMyCollect();
      }
      if (this.data.tabId == 3) {
        this.getPriseList();
      }
    }
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function () {

  }
})