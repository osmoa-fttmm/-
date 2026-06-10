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
    pageTitle: '我的粉丝',
    followPicker:false,
    attentionid: '',
    followedid: '',
    followForm: {},
    subKey: true,
    isLoaded: false,
    showMore: false,    //显示底部加载提示
    noMore: false,      //没有更多
  },

  //获取列表
  getMyFans() {
    let that = this;
    wx.showLoading({
      title: '加载中',
      mask: true
    })
    let odata = {
      currpage: that.data.currpage,
      pagesize: that.data.pagesize,
      followedId: that.store.data.openid
    }
    subapi.personal.myFans(odata).then(function (res) {
      if (res.err == 0) {
        // 上报埋点事件
  
        that.data.allPages = res.data.pages;
        let arr = [];
        if (res.data.list.length > 0) {
          for (let i = 0; i < res.data.list.length; i++) {
            arr.push({
              id: res.data.list[i].id,
              fid: res.data.list[i].fans ? res.data.list[i].fans.openid : '',
              attentionId: res.data.list[i].attentionId,
              followedId: res.data.list[i].followedId,
              headimg: res.data.list[i].fans && res.data.list[i].fans.headimgurl ? res.data.list[i].fans.headimgurl : that.store.data.siteResources.defaultAvatar,
              name: res.data.list[i].fans && res.data.list[i].fans.nickName ? decodeURIComponent(res.data.list[i].fans.nickName) : '注销用户',
              isFollow: res.data.list[i].followStatus == 1 ? true : false
            })
          }
        }
        that.setData({
          lists: that.data.lists.length > 0 ? that.data.lists.concat(arr) : arr,
          isLoaded: true,
          showMore: false
        })
      } else {
        app.myShowToast(res.msg);
      }
      wx.hideLoading();
    })
  },

  //隐藏取消关注浮层
  hideFollowPicker() {
    this.setData({
      followPicker: false
    })
  },

  //关注、取消关注
  clickFollow(e){
    let that = this;
    that.data.followForm.attentionId = e.currentTarget.dataset.followedid;
    that.data.followForm.followedId = e.currentTarget.dataset.attentionid;
    that.data.followForm.status = e.currentTarget.dataset.status ? 2 : 1;
    if (e.currentTarget.dataset.status){                             //取消关注
      this.setData({
        followPicker: true
      })
    }else{                                                           //关注
      that.setFollow();
    }
  },
  setFollow(){
    let that = this;
    if(!that.data.subKey){return}
    that.data.subKey = false;
    subapi.home.setFollow(that.data.followForm).then(function (res) {
      if (res.err == 0) {
        if (that.data.followForm.status == 2) {
          app.myShowToast('已取消关注', 'success');
          that.setData({
            followPicker: false
          })
          that.data.lists.find(function (item) { return item.attentionId == that.data.followForm.followedId }).isFollow = false;
        } else {
          app.myShowToast('已关注' + (res.data.score ? (' +' + res.data.score + '币') : ''), 'success');
          that.data.lists.find(function (item) { return item.attentionId == that.data.followForm.followedId }).isFollow = true;
        }
        that.setData({
          lists: that.data.lists
        })
      } else {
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
      that.getMyFans();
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
      this.getMyFans();
    }
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function () {

  }
})