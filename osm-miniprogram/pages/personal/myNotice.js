import create from '../../utils/create'
import store from '../../store/index'
import subapi from '../../api/subapi'
const moment = require('../../utils/moment.min.js');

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
    'unReadNum'
  ],

  /**
   * 页面的初始数据
   */
  data: {
    allPages: 1,
    currpage: 1,
    pagesize: 15,
    lists: [],
    pageTitle: '我的通知',
    hideTip: true,
    isLoaded: false,
    showMore: false,    //显示底部加载提示
    noMore: false,      //没有更多
    subKey: true
  },

  //获取列表
  getMyNotice() {
    let that = this;
    wx.showLoading({
      title: '加载中',
      mask: true
    })
    let odata = {};
    odata.currpage = that.data.currpage;
    odata.pagesize = that.data.pagesize;
    odata.userId = that.store.data.openid;
    subapi.personal.myNotice(odata).then(function (res) {
      if (res.err == 0) {
        that.data.allPages = res.data.pages;
        let arr = [];
        if (res.data.list.length > 0) {
          for(let i=0;i<res.data.list.length;i++){
            // 如果content包含“人工审核通过”，将之替换为“发布成功”
            if (res.data.list[i].infoContent.indexOf('人工审核通过') != -1) {
              res.data.list[i].infoContent = res.data.list[i].infoContent.replace('人工审核通过', '发布成功');
            }
            // 如果title包含”审核通过”，将之替换为”发布成功”
            if (res.data.list[i].infoName.indexOf('审核通过') != -1) {
              res.data.list[i].infoName = res.data.list[i].infoName.replace('审核通过', '发布成功');
            }
            // 反馈回复通知：标题改为”客户回复”
            if (res.data.list[i].infoName.indexOf('感谢您的反馈') != -1) {
              res.data.list[i].infoName = '客服回复';
            }
            arr.push({
              id: res.data.list[i].id,
              infoSource: res.data.list[i].infoSource,
              title: res.data.list[i].infoName,
              time: moment(res.data.list[i].publishAt).format('YYYY-MM-DD HH:mm'),
              content: res.data.list[i].infoContent,
              status: res.data.list[i].readYet
            })
          }
        }
        // 统计当前页实际未读数并同步到 store
        let unreadCount = 0;
        for (let i = 0; i < res.data.list.length; i++) {
          if (res.data.list[i].readYet == 0) unreadCount++;
        }
        if (that.data.currpage == 1) {
          that.store.data.unReadNum = unreadCount;
        } else {
          that.store.data.unReadNum = (that.store.data.unReadNum || 0) + unreadCount;
        }

        that.setData({
          isLoaded: true,
          lists: that.data.lists.length > 0 ? that.data.lists.concat(arr) : arr,
          showMore: false
        })
      } else {
        app.myShowToast(res.msg);
      }
      wx.hideLoading();
    })
  },

  //全部标记已读
  clickAll(){
    let that = this;
    if(that.store.data.unReadNum <= 0 || !that.data.subKey){return}
    that.data.subKey = false;
    subapi.personal.allReadYet({}).then(function(res){
      if(res.err == 0){
        that.setData({
          hideTip: false,
          currpage: 1
        })
        that.store.data.unReadNum = 0;
        setTimeout(function(){
          that.setData({
            hideTip: true
          })
        },1000)
        that.data.lists = [];
        that.getMyNotice();
      }else{
        app.myShowToast(res.msg);
      }
      that.data.subKey = true;
    })
  },

  //评论通知点击标题跳转稿件页面
  goLink(e){
    wx.navigateTo({
      url: '/pages/home/detail?id=' + e.target.dataset.cid + '&noticeid=' + e.target.dataset.noticeid + '&fm=notice',
    })
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow: function () {
    let that = this;
    app.checkLogin(function () {
      that.setData({
        currpage:1,
        isLoaded: false,
        lists:[]
      })
      that.getMyNotice();
    });
  },

  /**
   * scroll-view 触底加载（ISSUE-128：页面禁滚 + 内部 scroll-view 滑动，原 onReachBottom 迁移到此）
   */
  getMore: function () {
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
      this.getMyNotice();
    }
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function () {

  }
})