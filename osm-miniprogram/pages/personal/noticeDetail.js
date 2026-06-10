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
    title: '',
    content: '',
    headimg: '',
    author: '',
    time: '',
    pageTitle: '通知详情'
  },

  //获取详情
  getDetail(id){
    let that = this;
    subapi.personal.noticeDetail({id:id}).then(function(res){
      if(res.err == 0){
        if(res.data){
          // 如果content包含“人工审核通过”，将之替换为“发布成功”
          if (res.data.infoContent.indexOf('人工审核通过') != -1) {
            res.data.infoContent = res.data.infoContent.replace('人工审核通过', '发布成功');
          }
          // 如果title包含“审核通过”，将之替换为“发布成功”
          if (res.data.infoName.indexOf('审核通过') != -1) {
            res.data.infoName = res.data.infoName.replace('审核通过', '发布成功');
          }
          that.setData({
            title: res.data.infoName,
            content: res.data.infoContent,
            headimg: res.data.createBy ? that.store.data.siteResources.officialAvatar : '',
            author: res.data.createBy ? '欧诗漫官方' : '',
            time: moment(res.data.publishAt).format('YYYY-MM-DD HH:mm')
          })
          if(res.data.readYet != 1){
            that.setReadYet(id);
          }
        }
      }else{
        app.myShowToast(res.msg);
      }
    })
  },

  //标记已读
  setReadYet(id){
    let that = this;
    subapi.personal.setReadYet({ infoId: id }).then(function(res){
      if(res.err == 0){
        that.store.data.unReadNum = that.store.data.unReadNum-1;
      }else{
        app.myShowToast(res.msg);
      }
    })
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    let that = this;
    app.checkLogin(function(){
      that.getDetail(options.id);
    })
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function () {

  }
})