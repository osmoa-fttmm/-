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
    lists: [],
    currpage: 1,
    pagesize: 20,
    allPages: 1,
    pageTitle: '我的关注',
    followPicker: false,          //取消关注浮层
    attentionid: '',
    followedid: '',
    isLoaded: false,
    showMore: false,    //显示底部加载提示
    noMore: false,      //没有更多
    subKey: true
  },

  //获取列表
  getMyFollow(){
    let that = this;
    wx.showLoading({
      title: '加载中',
      mask: true
    })
    let odata = {
      currpage: that.data.currpage,
      pagesize: that.data.pagesize,
      attentionId: that.store.data.openid
    };
    subapi.personal.myFollow(odata).then(function(res){
      if(res.err == 0){
        // 上报埋点事件
  
        that.data.allPages = res.data.pages;
        let arr = [];
        if(res.data.list.length > 0){
          for (let i = 0; i < res.data.list.length;i++){
            arr.push({
              id: res.data.list[i].id,
              fid: res.data.list[i].fans ? res.data.list[i].fans.openid : res.data.list[i].followedId,
              attentionid: res.data.list[i].attentionId,
              followedid: res.data.list[i].followedId,
              headimg: res.data.list[i].fans && res.data.list[i].fans.headimgurl ? res.data.list[i].fans.headimgurl : that.store.data.siteResources.defaultAvatar,
              name: res.data.list[i].fans && res.data.list[i].fans.nickName ? decodeURIComponent(res.data.list[i].fans.nickName) : '注销用户'
            })
          }
        }
        that.setData({
          isLoaded: true,
          lists: that.data.lists.length > 0 ? that.data.lists.concat(arr) : arr,
          showMore: false
        })
      }else{
        app.myShowToast(res.msg);
      }
      wx.hideLoading();
    })
  },

  //显示取消关注浮层
  showFollowPicker(e) {
    this.setData({
      followPicker: true,
      attentionid: e.currentTarget.dataset.attentionid,
      followedid: e.currentTarget.dataset.followedid
    })
  },

  //隐藏取消关注浮层
  hideFollowPicker() {
    this.setData({
      followPicker: false
    })
  },

  //取消关注
  removeFollow(e){
    let that = this;
    if(!that.data.subKey){return};
    that.data.subKey = false;
    let odata = {};
    odata.attentionId = that.data.attentionid;
    odata.followedId = that.data.followedid;
    odata.status = 2;
    subapi.home.setFollow(odata).then(function(res){
      if(res.err == 0){
        app.myShowToast('已取消关注', 'success');
        that.setData({
          lists: [],
          followPicker: false
        })
        that.getMyFollow();
      }else{
        app.myShowToast(res.msg);
      }
      that.data.subKey = true;
    })
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow: function () {
    let that = this;
    app.checkLogin(function () {
      that.setData({
        currpage: 1,
        isLoaded: false,
        lists: []
      })
      that.getMyFollow();
    });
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
      })
      this.data.currpage++;
      this.getMyFollow();
    }
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function () {

  }
})