import create from '../../../../utils/create'
import store from '../../../../store/index'
import subapi from '../../../../api/subapi'
const moment = require('../../../../utils/moment.min.js');
var wxParse = require('../../../../wxParse/wxParse.js');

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
    'isTapShare'
  ],
  /**
   * 页面的初始数据
   */
  data: {
    pageTitle: '拼团领奖',
    currpage: 1,
    pagesize: 10,
    proInfos: {},
    timeData: {},
    activityId: '',            //活动id
    shareTitle: '',            //分享标题
    shareImage: '',            //分享图片
    recordId: '',              //记录id
    productId: '',             //商品id
    collageOpenid: '',         //发起人openid
    groupsList: [],            //商品拼团记录
    showDiv: false,            //显示页面
    notice: '',                //注意事项
    intoTime: '',              //进入页面时间
    isAddJoin: false,          //已统计参与人数
    showActFinish: false,
    finishText: '',
  },

  //获取拼团详情
  getDetails(id){
    let that = this;
    subapi.collages.collageDetail({id:id}).then(function(res){
      if(res.err == 0){
        app.addActVisit(res.data.activityId, that.store.data.openid);
        if(app.checkTime(res.data.activity) || JSON.stringify(that.data.proInfos) != '{}'){ return }
        that.setData({
          notice: res.data.activity.noticeStr,
          status: res.data.status,
          proInfos: {
            id: res.data.id,
            img: res.data.coverImage || res.data.picture,
            title: res.data.prizeName,
            intros: res.data.productIntro,
            time: moment(res.data.activity.endTime).valueOf() - moment(new Date()).valueOf(),
            price: res.data.price,
            disPrice: res.data.disPrice,
            currentPrice: res.data.currentPrice,
            maxNumber: res.data.maxNumber
          },
          shareTitle: res.data.activity.haggleShareTitle,
          shareImage: res.data.activity.haggleSharePic + '',
          groupsList: res.data.collageRecordList,
          ruleList: res.data.groupRuleList,
          showDiv: true
        })
        that.data.finishText = res.data.activity.interceptTextEnd;
        that.data.collageOpenid = res.data.openid;
        that.data.activityId = res.data.activityId;
        that.store.data.activityId = res.data.activityId;
        that.data.productId = res.data.haggleId;
        that.data.recordId = res.data.id;
        wxParse.wxParse('content', 'html', res.data.activity.noticeStr, that, 0);
      }else{
        app.myShowToast(res.msg);
      }
    })
  },

  //倒计时
  cutTime(e){
    this.setData({
      timeData: e.detail,
    });
  },

  //生成海报
  creatPoster(){
    const child = this.selectComponent('#creatSharePoster');
    child.creatPoster(this.data.recordId,6,this.data.collageOpenid);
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
    that.store.data.activityId = (options && options.activityId) || that.store.data.activityId;
    that.store.data.inviteOpenid = (options && options.inviteOpenid) || that.store.data.inviteOpenid;
    app.checkLogin(function(){
      that.getDetails(options.id);
    })
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow: function () {
    let that = this;
    let pages = getCurrentPages();
    let currPage = pages[pages.length - 1];
    that.data.intoTime = moment(new Date()).valueOf();
    JSON.stringify(that.data.proInfos) != '{}' && that.getDetails(currPage.options.id)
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
    app.addActivityForward(that.data.activityId, that.store.data.openid);
    var _path = '/pages/home/index?redirectUrl=' + encodeURIComponent("/saleAct/pages/collage/joins/index") + '&id=' + that.data.recordId + '&activityId=' + that.data.activityId + '&collageOpenid=' + (that.data.collageOpenid || that.store.data.openid) + '&inviteOpenid=' + that.store.data.openid + (that.store.data.userInfo.storeId ? '&storeId=' + that.store.data.userInfo.storeId : '');

    return {
      title: that.data.shareTitle,
      path: _path,
      imageUrl: that.data.shareImage || that.store.data.siteResources.shareImg
    }
  }
})