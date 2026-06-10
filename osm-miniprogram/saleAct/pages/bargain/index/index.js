import create from '../../../../utils/create'
import store from '../../../../store/index'
import subapi from '../../../../api/subapi'
import mrzzapi from '../../../../apimrzz/mrzzapi'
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
    'isTapShare',
    'isWxChat'
  ],
  /**
   * 页面的初始数据
   */
  data: {
    pageTitle: '砍价广场',
    showDiv: false,           //显示页面
    currpage: 1,
    pagesize: 10,
    allpages: 1,              //总页数
    activityId: '',           //活动id
    activity_name: '',        //活动名称
    actTitle: '好友助力 特价领取',             //活动标题
    subTitle: '全场特价：快来挑选你喜欢的商品吧',             //活动副标题
    notice: '',               //
    insideChart: '',          //banner位产品图
    list: [],                 //特价商品列表
    myReceives: [],           //我正在砍价的商品
    choosePro: {},            //选择砍价的商品
    popupShow: false,         //显示确认砍价浮层
    isLoaded: false,          //特价商品接口完成
    showMore: false,          //显示底部加载提示
    noMore: false,            //没有更多
    bargainkey: true,         //开始砍价开关
    pindex: '',
    index: '',
    shareTitle: '',            //分享文案
    shareImage: '',            //分享图
    showIconMask: false,       //禁止悬浮分享按钮
    intoTime: '',              //进入页面时间
    isAddJoin: false,          //已统计参与人数
    showActFinish: false,
    finishText: '',
    noCanJoin: false,          //不满足参与条件
    pageSource: '未定义来源',
    template_id: '',           //千人千面模板id
    templateName: '',           //千人千面模板名称
  },

  // 砍价事件埋点
  bargainEvent(activity_id,activity_name,template_id){
    let that = this;
    // 获取模板名称后，上报埋点
    mrzzapi.template.getTemplateName({ templateId: template_id }).then(function(result) {
      that.setData({
        templateName: (result && result.data && result.data.templateName) || ''
      })
    }).catch(function() {})
  },

  //获取活动详情
  getActDetails(){
    let that = this;
    subapi.activitys.getActDetail({ id: that.data.activityId }).then(function(res){
      if(res.err == 0){
        if(res.data){
          if(app.checkTime(res.data)){ return }
          that.setData({
            activityId: res.data.id,
            actTitle: res.data.mainTitle || that.data.actTitle,
            activity_name: res.data.title,
            subTitle: res.data.subTitle || that.data.subTitle,
            insideChart: res.data.insideChart,
            notice: res.data.noticeStr,
            shareImage: res.data.hagglePlazaSharePic + '',
            shareTitle: res.data.hagglePlazaShareTitle,
            template_id: res.data.templateId
          })
          // 砍价事件埋点
          that.bargainEvent(res.data.id,res.data.title,res.data.templateId);
          if(app.showIconMask(res.data)){
            that.setData({
              showIconMask: true
            })
          }
          that.data.finishText = res.data.interceptTextEnd;
          wxParse.wxParse('content', 'html', res.data.noticeStr, that, 0);
          if(app.checkJoinAct(res.data,1)){ that.data.noCanJoin = true };
          app.checkCustomer(res.data);
          that.getBarginList();
          that.getProducts();
        }
      }else{
        app.myShowToast(res.msg);
      }
    })
  },

  //获取特价商品
  getProducts(){
    let that = this;
    let odata = {
      currpage: that.data.currpage,
      pagesize: that.data.pagesize,
      activityId: that.data.activityId,
      type: 6
    };
    subapi.bargains.getPageList(odata).then(function(res){
      if(res.err == 0){
        let arr = [];
        let cutArr = [];
        that.data.allpages = res.data.pages;
        if(res.data.list.length > 0){
          for(let i=0;i<res.data.list.length;i++){
            let _disPrice = res.data.list[i].disPrice.toString().split('.');
            arr.push({
              id: res.data.list[i].id,
              proId: res.data.list[i].productId,
              cutType: res.data.list[i].cutType,
              currpage: res.data.currpage,
              img: res.data.list[i].productCover,
              title: res.data.list[i].productName,
              intros: res.data.list[i].productIntro,
              oldPrice: res.data.list[i].price,
              disPrice: res.data.list[i].disPrice,
              intPrice: _disPrice[0],
              decPrice: _disPrice[1] || '',
              remark: res.data.list[i].remark,
              nowStockNum: res.data.list[i].stockNumImage
            })
            cutArr.push()
          }
        }
        that.setData({
          ['list['+(that.data.currpage-1)+']']: arr,
          showDiv: true,
          showMore: false,
          isLoaded: true
        })
      }else{
        app.myShowToast(res.msg);
      }
    })
  },

  //获取我的砍价中
  getBarginList(){
    let that = this;
    let odata = {
      pagesize: 4,
      openid: that.store.data.openid,
      activityId: that.data.activityId,
      status: 0
    };
    subapi.bargains.getBarginList(odata).then(function(res){
      if(res.err == 0){
        let arr = [];
        if(res.data.list.length > 0){
          for(let i=0;i<res.data.list.length;i++){
            arr.push({
              id: res.data.list[i].id,
              img: res.data.list[i].productBase.productCover || res.data.list[i].productBase.productPicture,
              cutPrice: res.data.list[i].haggleCut,
              lavePrice: res.data.list[i].haggleLeft,
              progress: res.data.list[i].haggleCut ? (res.data.list[i].haggleCut / (res.data.list[i].haggleCut + res.data.list[i].haggleLeft)*100).toFixed(2) : 0,
              endTime: moment(res.data.list[i].activity.endTime).valueOf()
            })
          }
        }
        that.setData({
          myReceives: arr,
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
      this.getProducts();
    }
  },

  //关闭确认浮层
  popupClose(){
    this.setData({
      popupShow: false
    })
  },

  //点击商品
  clickPro(e){
    let that = this;
    if(e.target.dataset.type == 'btn'){
      if(e.target.dataset.num > 0){
        if(app.showDialog('砍价活动页')) { return };
        if(that.data.noCanJoin || !that.store.data.isWxChat) { app.noJoinDialog(); return };
        that.setData({
          choosePro: that.data.list[e.target.dataset.pindex-1][e.target.dataset.index],
          pindx: e.target.dataset.pindex-1,
          index: e.target.dataset.index,
          popupShow: true
        })
      }
      return
    };
    if(e.target.dataset.id){
      wx.navigateTo({
        url: '/saleAct/pages/bargain/productDetail/index?pageSource=活动首页&templatename='+ that.data.templateName + '&id='+ e.target.dataset.id + '&activityId=' + that.data.activityId
      })
    }
  },

    // 发起砍价事件埋点
    bargainStartEvent(activityId){
      let that = this;

    },

  //开始砍价
  startBargain(){
    let that = this;
    if(app.showDialog('砍价活动页')) { return };
    if(that.data.noCanJoin || !that.store.data.isWxChat) { app.noJoinDialog(); return };
    if(!that.data.bargainkey || app.actBinStore()){return}
    let odata = {
      activityId: that.data.activityId,
      haggleId: that.data.choosePro.proId,
      openid: that.store.data.openid
    };
    that.data.bargainkey = false;
    subapi.bargains.addBargainRecord(odata).then(function(res){
      if(res.err == 0){
        that.bargainStartEvent(that.data.activityId);
        let _tmplIds = ['rpNMH6HRkTem_tJgmifxCazfRRceGubo6oNPPXLUAdg'];
        wx.requestSubscribeMessage({
          tmplIds: _tmplIds,
          success(res2) {
            if (res2[_tmplIds[0]] == 'accept') {

            }
          },
          complete(){
            that.JoinStatistics();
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

  //生成海报
  creatPoster(){
    if(app.showDialog('砍价活动页')) { return };
    if(this.data.noCanJoin || !this.store.data.isWxChat) { app.noJoinDialog(); return };
    this.JoinStatistics();
    const child = this.selectComponent('#creatSharePoster');
    child.creatPoster(this.data.activityId,3);
  },

  //我的特价商品
  goMyLogs(){
    if(app.showDialog('砍价活动页')) { return };
    if(this.data.noCanJoin || !this.store.data.isWxChat) { app.noJoinDialog(); return };
    wx.navigateTo({
      url: '/saleAct/pages/bargain/record/index?activityId='+ this.data.activityId,
    })
  },

  //继续砍价
  clickContinue(e){
    let that = this;
    if(app.showDialog('砍价活动页')) { return };
    if(this.data.noCanJoin || !this.store.data.isWxChat) { app.noJoinDialog(); return };
    wx.navigateTo({
      url: '/saleAct/pages/bargain/detail/index?pageSource=活动首页&templatename='+ that.data.templateName + '&id=' + e.currentTarget.dataset.id,
    })
  },

  //分享按钮阻止
  checkActJoin(){
    if(app.showDialog('砍价活动页')) { return };
    if(this.data.noCanJoin || !this.store.data.isWxChat) { app.noJoinDialog(); return };
  },

  //停留时长监测
  stopTime(){
    let _time = Math.ceil((moment(new Date()).valueOf() - this.data.intoTime)/1000);
    app.addDurationForward(this.data.activityId, this.store.data.openid,_time,2);
  },

  //统计参与
  JoinStatistics(){
    let that = this;
    if(!that.data.isAddJoin){
      app.addActJoinNum(that.data.activityId, that.store.data.openid, function(){
        that.data.isAddJoin = true
      });
    }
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
    that.data.activityId = (options && options.id) || '';
    that.store.data.activityId = (options && options.id) || that.store.data.activityId;
    that.store.data.inviteOpenid = (options &&　options.inviteOpenid) || that.store.data.inviteOpenid;
    if (options && options.pageSource) {
      if (options.pageSource == 'HD') {
        that.setData({
          pageSource: '活动页-热门活动'
        })
      } 
    }
    app.checkLogin(function(){
      app.addActVisit(options.id, that.store.data.openid)
      if(options.inviteOpenid && options.id){
        app.addShareClick({
          activityId: options.id,
          invitedOpenid: options.inviteOpenid,
          type: 6
        })
      }
    })
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow: function () {
    let that = this;

    that.data.intoTime = moment(new Date()).valueOf();
    app.checkLogin(function(){
      that.getActDetails();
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
  onShareAppMessage: function () {
    let that = this;
    that.store.data.isTapShare = true;
    that.JoinStatistics();
    app.addActivityForward(that.data.activityId, that.store.data.openid);
    var _path = '/pages/home/index?redirectUrl=' + encodeURIComponent("/saleAct/pages/bargain/index/index") +'&pageSource=CHATSHARE' + '&id=' + that.data.activityId + '&inviteOpenid=' + that.store.data.openid + (that.store.data.userInfo.storeId ? '&storeId=' + that.store.data.userInfo.storeId : '');

    return {
      title: that.data.shareTitle,
      path: _path,
      imageUrl: that.data.shareImage || that.store.data.siteResources.shareImg
    }
  }
})