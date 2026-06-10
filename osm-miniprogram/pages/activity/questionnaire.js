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
    'deviceModel',     //设备型号
    'isTapShare',
    'isWxChat'
  ],

  /**
   * 页面的初始数据
   */
  data: {
    topImg: '',
    title: '',
    link: '',
    isAddJoin: false,        //已统计参与人数
    activityId: '',
    actTitle: '',
    shareImage: '',
    floatIconLeft: '',
    floatIconTop: '',
    moveFinish: true,
    showDiv: false,
    intoTime: '',                  //进入页面时间
    showIconMask: false,
    isLayer: false,               //显示活动规则浮层
    ruleTexts: '',                //活动规则
    noCanJoin: false,          //不满足参与条件
    isShowFloatmenu: true,
    pageSource: 'HD'
  },

  //显示规则浮层
  showLayer() {
    if (app.showDialog('问卷详情活动页')) { return };
    if (this.data.noCanJoin || !this.store.data.isWxChat) { app.noJoinDialog(); return };
    this.setData({
      isLayer: true
    })
  },

  //获取活动详情
  getActDetail() {
    let that = this;
    subapi.activitys.getActDetail({ id: that.data.activityId }).then(function (res) {
      if (res.err == 0) {
        if (res.data && !that.data.title) {
          that.setData({
            actTitle: res.data.title,
            topImg: res.data.insideChart,
            title: res.data.title,
            link: res.data.link,
            ruleTexts: res.data.activityRule || '',
            showDiv: true
          })
          if (app.checkJoinAct(res.data, 1, 1)) { that.data.noCanJoin = true };
          app.checkCustomer(res.data);
          that.data.shareImage = res.data.shareImage;
          if (app.showIconMask(res.data)) {
            that.setData({
              showIconMask: true
            })
          }
          if (app.checkTime(res.data)) { return }           //判断下线、开始、结束
        }
      } else {
        app.myShowToast(res.msg);
      }
    })
  },

  //跳转填写
  goEditor(e) {
    if (app.showDialog('问卷详情活动页')) { return };
    if (this.data.noCanJoin || !this.store.data.isWxChat) { app.noJoinDialog(); return };
    this.addActJoinNum();
    let _link;
    if (e.currentTarget.dataset.link) {
      _link = e.currentTarget.dataset.link
      if (_link.includes("https://osmzfs")) {
        _link = e.currentTarget.dataset.link + '?sojumpparm=' + this.store.data.openid + ';' + this.data.activityId
        wx.navigateTo({
          url: '/pages/weblink/index?link=' + encodeURIComponent(_link),
        })
      } else {
        let pos = _link.indexOf("/s2/");
        // 获取后面整个问卷地址
        let strTotal = _link.substring(pos + 4);
        let pos1 = strTotal.indexOf("/");
        // 获取问卷Sid
        let strSid = strTotal.substring(0, pos1);
        // 获取问卷Hash
        let strHash = strTotal.substring(pos1 + 1);
        strHash = strHash.replace('/', '')
        _link = 'pages/survey/index?sid=' + strSid + '&hash=' + strHash + '&openid=' + this.store.data.openid + ';' + this.data.activityId + ';' + this.data.pageSource+'&navigateBackMiniProgram=true';

        // 打开小程序
        // this.openMiniProgram(_link)
        console.log('打开半屏小程序路径')
        console.log(_link)
        // 半屏打开小程序
        let openid = this.store.data.openid
        let activityId = this.data.activityId
        this.openMiniProgramHalf(_link,openid,activityId)

      }
    }
  },

  // 跳转小程序
  openMiniProgram(link) {
    wx.navigateToMiniProgram({
      appId: 'wxebadf544ddae62cb',
      path: link,
      envVersion: 'release',
      success(res) {
        // 打开成功
      }
    })
  },

  // 半屏打开小程序
  openMiniProgramHalf(link,openid,activityId) {
    wx.openEmbeddedMiniProgram({
      appId: 'wxebadf544ddae62cb',
      envVersion: 'release',
      extraData: {
        openid: openid,
        activityid: activityId
      },
      path: link,
    });
  },

  //统计参与人数
  addActJoinNum() {
    let that = this;
    if (that.data.isAddJoin) { return }
    app.addActJoinNum(that.data.activityId, that.store.data.openid, function () {
      that.data.isAddJoin = true
    })
  },

  //停留时长监测
  stopTime() {
    let _time = Math.ceil((moment(new Date()).valueOf() - this.data.intoTime) / 1000);
    app.addDurationForward(this.data.activityId, this.store.data.openid, _time, 2);
  },

  //悬浮按钮权限检查
  checkActJoin() {
    if (app.showDialog('问卷详情活动页')) { return };
    if (this.data.noCanJoin || !this.store.data.isWxChat) { app.noJoinDialog(); return };
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    let that = this;
    app.checkLogin(function (res) {

      if (options) {
        that.data.activityId = options.id || '';
        that.store.data.activityId = options.id || that.store.data.activityId;
        that.store.data.inviteOpenid = options.inviteOpenid || that.store.data.inviteOpenid;
        // that.store.data.userInfo = res.data
        that.getActDetail();
        app.addActVisit(options.id, that.store.data.openid);
        if (options.inviteOpenid && options.id) {
          app.addShareClick({
            activityId: options.id,
            invitedOpenid: options.inviteOpenid,
            type: 5
          })
        }
      }
    })
    if (options.id == '697882374a1549ee913f7786471032b1') {
      that.setData({
        isShowFloatmenu: false
      })
    }
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow: function (options) {
    this.data.intoTime = moment(new Date()).valueOf();
    this.data.title && this.getActDetail();
    console.log('onShow')
    console.log(options)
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
    var _path = '/pages/home/index?redirectUrl=' + encodeURIComponent("/pages/activity/questionnaire") + '&id=' + that.data.activityId + '&inviteOpenid=' + that.store.data.openid + (that.store.data.userInfo.storeId ? '&storeId=' + that.store.data.userInfo.storeId : '');
    return {
      title: that.data.actTitle,
      path: _path,
      imageUrl: that.data.shareImage || that.store.data.siteResources.shareImg
    }
  }
})