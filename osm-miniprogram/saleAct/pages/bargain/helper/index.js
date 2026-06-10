import create from '../../../../utils/create'
import store from '../../../../store/index'
import subapi from '../../../../api/subapi'
const moment = require('../../../../utils/moment.min.js');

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
    'isWxChat'
  ],
  /**
   * 页面的初始数据
   */
  data: {
    pageTitle: '特价领商品',
    showDiv: false,            //显示页面
    activityId: '',
    proInfos: {},
    timeData: {},
    progress: '',              //砍价进度条
    bargains: [],              //商品砍价记录
    isLayer: false,            //活动规则浮层
    ruleTexts: '',             //活动规则
    showResult: false,         //砍价结果浮层
    resultText: '',            //砍价结果文案
    helpMoney: '',             //帮砍金额
    isBargained: false,        //已经帮砍了
    bargainStatus: 0,          //砍价状态
    recordId: '',              //记录id
    recordOpenid: '',          //发起人openid
    subkey: true,              //帮砍开关
    intoTime: '',              //进入页面时间
    cutType: '',
    bargainkey: true,
    showActFinish: false,
    finishText: '',
    noCanJoin: false,          //不满足参与条件
  },

  //获取砍价详情
  getDetails(isSetdata){
    let that = this;
    let _setdata = isSetdata ? isSetdata : true;
    subapi.bargains.getBargainDetail({id:that.data.recordId}).then(function(res){
      if(res.err == 0){
        if(!_setdata){ return };
        that.store.data.activityId = res.data.activityId;
        app.addActVisit(res.data.activityId, that.store.data.openid);
        if(that.store.data.inviteOpenid){
          app.addShareClick({
            activityId: res.data.activityId,
            invitedOpenid: that.store.data.inviteOpenid,
            type: 6
          })
        }
        if(app.checkTime(res.data.activity)){ return }
        if(that.data.recordOpenid == that.store.data.openid){
          if(res.data.status == 2){
            app.showActStopMsg('哇！该商品您已砍到最低价了','/saleAct/pages/bargain/record/index?activityId=' + res.data.activityId + '&index=2')
          }else{
            wx.redirectTo({
              url: '/saleAct/pages/bargain/detail/index?id=' + res.data.id,
            })
          }
          return
        }
        that.setData({
          recordId: res.data.id,
          cutType: res.data.productHaggle.type,
          notice: res.data.activity.noticeStr,
          isBargained: res.data.haggleStatus == 2 ? true : false,
          bargainStatus: res.data.status,
          bargains: res.data.helpList,
          helpMoney: res.data.userHaggleMoney,
          proInfos: {
            id: res.data.productBase.id,
            img: res.data.productBase.productPicture || res.data.productBase.productCover,
            title: res.data.productBase.productName,
            intros: res.data.productBase.productIntro,
            time: moment(res.data.activity.endTime).valueOf() - moment(new Date()).valueOf(),
            residueNum: res.data.residueNum,
          },
          ruleTexts: res.data.activity.activityRule || '',
          showDiv: true
        })
        that.data.finishText = res.data.activity.interceptTextEnd;
        that.data.activityId = res.data.activityId;
        that.data.productId = res.data.haggleId;
        if(app.checkJoinAct(res.data.activity,1)){ that.data.noCanJoin = true };
        app.checkCustomer(res.data.activity);
      }else{
        app.myShowToast(res.msg);
      }
    })
  },

  //砍更多
  goBarginHome(){
    if(app.showDialog('砍价活动页')) { return };
    if(this.data.noCanJoin || !this.store.data.isWxChat) { app.noJoinDialog(); return };
    wx.navigateTo({
      url: '/saleAct/pages/bargain/index/index?pageSource=MORE&id=' + this.data.activityId,
    })
  },

  //倒计时
  cutTime(e){
    this.setData({
      timeData: e.detail,
    });
  },

  //点击帮他砍一刀
  clickBargain(){
    let that = this;
    if(app.showDialog('砍价活动页') || !that.data.subkey){return}
    let odata = {
      recordId: that.data.recordId,
      helpOpenid: that.store.data.openid,
      recordOpenid: that.data.recordOpenid,
      cutType: that.data.cutType
    };
    that.data.subkey = false;
    subapi.bargains.addHelper(odata).then(function(res){
      if(res.err == 0){
        that.setData({
          helpMoney: res.data.helpMoney,
          resultText: '你已成功帮助好友砍价',
          isBargained: true
        })
        that.getDetails();
      }else{
        app.myShowToast(res.msg);
      }
      that.data.subkey = true;
    })
  },

  //点击我也要砍这个
  clickJoin(){
    let that = this;
    if(app.showDialog('砍价活动页') || !that.data.bargainkey) { return };
    if(that.data.noCanJoin || !that.store.data.isWxChat) { app.noJoinDialog(); return };
    let odata = {
      activityId: that.data.activityId,
      haggleId: that.data.productId,
      openid: that.store.data.openid
    };
    that.data.bargainkey = false;
    subapi.bargains.addBargainRecord(odata).then(function(res){
      if(res.err == 0){
        let _tmplIds = ['rpNMH6HRkTem_tJgmifxCazfRRceGubo6oNPPXLUAdg'];
        wx.requestSubscribeMessage({
          tmplIds: _tmplIds,
          success(res2) {
            if (res2[_tmplIds[0]] == 'accept') {
              
            }
          },
          complete(){
            wx.navigateTo({
              url: '/saleAct/pages/bargain/detail/index?id='+ res.data.id,
            })
          }
        })
      }else{
        app.myShowToast(res.msg);
      }
      that.data.bargainkey = true;
    })
  },

  //显示规则浮层
  showLayer(){
    if(app.showDialog('砍价活动页')) { return };
    if(this.data.noCanJoin || !this.store.data.isWxChat) { app.noJoinDialog(); return };
    this.setData({
      isLayer: true
    })
  },

  //关闭规则浮层
  closeLayer() {
    this.setData({
      isLayer: false,
    })
  },

  //显示结果
  showResult(){
    this.setData({
      showResult: true,
    })
  },

  //关闭结果浮层
  closeResult(){
    this.setData({
      showResult: false
    })
  },

  //停留时长监测
  stopTime(){
    let _time = Math.ceil((moment(new Date()).valueOf() - this.data.intoTime)/1000);
    app.addDurationForward(this.data.activityId, this.store.data.openid,_time,2);
  },

  //活动结束
  actFinish(){
    if(this.data.showActFinish){return}
    app.showActStopMsg(this.data.finishText);
    this.data.showActFinish = true
    return
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    let that = this;
    that.data.recordId = (options && options.id) || '';
    that.data.recordOpenid = (options && options.inviteOpenid) || '';
    that.store.data.inviteOpenid = (options && options.inviteOpenid) || that.store.data.inviteOpenid;
    app.checkLogin(function(){
      that.getDetails();
    })
  },

  onShow: function () {
    JSON.stringify(this.data.proInfos) != '{}' && this.getDetails(false);
  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady: function () {

  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow: function () {
    this.data.intoTime = moment(new Date()).valueOf();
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
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh: function () {

  },

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom: function () {

  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function () {

  }
})