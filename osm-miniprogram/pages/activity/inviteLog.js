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
    'siteResources'
  ],

  /**
   * 页面的初始数据
   */
  data: {
    pageTitle: '邀请记录',
    allpages: 1,
    currpage: 1,
    pagesize: 10,
    logList: [],
    isLoaded: false,
    showMore: false,    //显示底部加载提示
    noMore: false,      //没有更多
    scrollTopNum: '',
    activityId: '',
  },

  //回顶部
  goScrollTop() {
    this.setData({
      scrollTopNum: 0
    })
  },

  //获取集赞记录
  getPraiseLogs(){
    let that = this;
    let odata = {
      currpage: that.data.currpage,
      pagesize: that.data.pagesize,
      activityId: that.data.activityId,
      sharer: that.store.data.openid
    };
    subapi.activitys.getPraiseLogs(odata).then(function(res){
      if(res.err == 0){
        that.data.allpages = res.data.pages;
        let arr = [];
        if(res.data.list.length>0){
          for (let i = 0; i < res.data.list.length; i++) {
            arr.push({
              id: res.data.list[i].id,
              headimg: res.data.list[i].fans && res.data.list[i].fans.headimgurl ? res.data.list[i].fans.headimgurl : that.store.data.siteResources.defaultAvatar,
              nickName: res.data.list[i].fans && res.data.list[i].fans.nickName ? res.data.list[i].fans.nickName : '注销用户',
              time: moment(res.data.list[i].thumbsUpTime).format('YYYY-MM-DD HH:mm')
            })
          }
        }
        that.setData({
          ['logList['+(that.data.currpage-1)+']']: arr,
          isLoaded: true
        })

      }else{
        app.myShowToast(res.msg);
      }
    })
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
      this.getPraiseLogs();
    }
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    let that = this;
    app.checkLogin(function(){
      if(options && options.id){
        that.data.activityId = options.id;
        that.getPraiseLogs();
      }
    })
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function () {

  }
})