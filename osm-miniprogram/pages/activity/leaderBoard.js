import create from '../../utils/create'
import store from '../../store/index'
import subapi from '../../api/subapi'
import mrzzapi from '../../apimrzz/mrzzapi'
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
    'siteResources',
    'deviceModel',     //设备型号
    'isTapShare',
    'isWxChat'
  ],

  /**
   * 页面的初始数据
   */
  data: {
    pageSource: '扫码进入',
    pageTitle: '排行榜',
    showDiv: false,             //显示页面
    activityId: '',             //活动id
    isLayer: false,             //显示活动规则浮层
    ruleTexts: '',              //活动规则
    bgImg: '',                  //背景
    time: '',                   //时间段
    ranking: '',                //名次
    lists: [],                  //排行榜
    isAddJoin: false,           //已统计参与人数
    actTitle: '',
    shareImage: '',
    floatIconLeft: '',
    floatIconTop: '',
    moveFinish: true,
    isLoaded: false,
    intoTime: '',                  //进入页面时间
    showIconMask: false,
    noCanJoin: false,          //不满足参与条件
    templateId: '', //模板id
  },

  //显示规则浮层
  showLayer() {
    if (app.showDialog('排行榜活动页')) { return };
    if (this.data.noCanJoin || !this.store.data.isWxChat) { app.noJoinDialog(); return };
    this.setData({
      isLayer: true
    })
  },

  //去发稿
  goPublish(e) {
    if (app.showDialog('排行榜活动页')) { return };
    if (this.data.noCanJoin || !this.store.data.isWxChat) { app.noJoinDialog(); return };
    this.addActJoinNum();
    wx.navigateTo({
      url: '/pages/personal/newContribute?activityid=' + this.data.activityId,
    })
  },

  //统计参与人数
  addActJoinNum() {
    let that = this;
    if (that.data.isAddJoin) { return }
    app.addActJoinNum(that.data.activityId, that.store.data.openid, function () {
      that.data.isAddJoin = true
    })
  },

  //获取活动详情
  getActDetail() {
    let that = this;
    subapi.activitys.getActDetail({ id: that.data.activityId }).then(function (res) {
      if (res.err == 0) {
        if (res.data) {
          if (app.checkTime(res.data)) { return }           //判断下线、开始、结束
          that.setData({
            actTitle: res.data.title,
            shareImage: res.data.shareImage,
            bgImg: res.data.insideChart,
            time: moment(res.data.startTime).format('YYYY/M/D') + '-' + moment(res.data.endTime).format('YYYY/M/D'),
            ruleTexts: res.data.activityRule || '',
            templateId: res.data.templateId || ''
          })
          if (app.checkJoinAct(res.data, 1, 1)) { that.data.noCanJoin = true };
          app.checkCustomer(res.data);
          if (app.showIconMask(res.data)) {
            that.setData({
              showIconMask: true
            })
          }
          that.getRankingList();
        }
      } else {
        app.myShowToast(res.msg);
      }
    })
  },

  //获取排行榜
  getRankingList() {
    let that = this;
    let odata = {
      activityId: that.data.activityId
    };
    subapi.activitys.getRankingList(odata).then(function (res) {
      if (res.err == 0) {
        let arr = [];
        if (res.data.list.length > 0) {
          for (let i = 0; i < res.data.list.length; i++) {
            if (res.data.list[i].userId == that.store.data.openid) {
              that.setData({
                ranking: res.data.list[i].rankingValue
              })
            }
            arr.push({
              id: res.data.list[i].id,
              userId: res.data.list[i].userId,
              headImg: res.data.list[i].headimgurl,
              name: res.data.list[i].nickName,
              likesNum: res.data.list[i].activityPraise || 0
            })
          }
        }
        let _templateid = that.data.templateId;
        mrzzapi.template.getTemplateName({ templateId: _templateid }).catch(function() {})
        that.setData({
          isLoaded: true,
          lists: arr,
          showDiv: true
        })
      } else {
        app.myShowToast(res.msg);
      }
    })
  },

  //停留时长监测
  stopTime() {
    let _time = Math.ceil((moment(new Date()).valueOf() - this.data.intoTime) / 1000);
    app.addDurationForward(this.data.activityId, this.store.data.openid, _time, 2);
  },

  //右侧悬浮按钮权限检查
  checkActJoin() {
    if (app.showDialog('排行榜活动页')) { return };
    if (this.data.noCanJoin || !this.store.data.isWxChat) { app.noJoinDialog(); return };
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    let that = this;
    if (options) {
      this.data.activityId = options.id || '';
      this.store.data.activityId = options.id || this.store.data.activityId;
      this.store.data.inviteOpenid = options.inviteOpenid || this.store.data.inviteOpenid
      if (options && options.pageSource) {
        if (options.pageSource == 'HD') {

          that.setData({
            pageSource: '活动页面'
          })
        } else if (options.pageSource == 'FX') {
          that.setData({
            pageSource: '抽奖界面分享'
          })
        } else {
          that.setData({
            pageSource: '其他'
          })
        }

      }
      if (options.inviteOpenid && options.id) {
        app.checkLogin(function () {
          app.addShareClick({
            activityId: options.id,
            invitedOpenid: options.inviteOpenid,
            type: 4
          })
        })
      }
    }
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow: function () {
    let that = this;
    let pages = getCurrentPages();
    let currPage = pages[pages.length - 1];
    that.data.intoTime = moment(new Date()).valueOf();
    app.checkLogin(function () {
      app.addActVisit(currPage.options.id, that.store.data.openid);
      that.getActDetail();
    })
  },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide: function () {
    this.stopTime();
  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload: function () {
    this.stopTime();
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function (res) {
    let that = this;
    that.store.data.isTapShare = true;
    that.addActJoinNum();
    app.addActivityForward(that.data.activityId, that.store.data.openid);
    var _path = '/pages/home/index?redirectUrl=' + encodeURIComponent("/pages/activity/leaderBoard") +'&pageSource=FX'+ '&id=' + that.data.activityId + '&inviteOpenid=' + that.store.data.openid + (that.store.data.userInfo.storeId ? '&storeId=' + that.store.data.userInfo.storeId : '');
    return {
      title: that.data.actTitle,
      path: _path,
      imageUrl: that.data.shareImage || that.store.data.siteResources.shareImg
    }
  }
})