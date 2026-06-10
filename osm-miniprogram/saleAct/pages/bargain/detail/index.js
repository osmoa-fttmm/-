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
    'isTapShare',
    'isWxChat'
  ],
  /**
   * 页面的初始数据
   */
  data: {
    pageTitle: '特价领商品',
    currpage: 1,
    pagesize: 10,
    proInfos: {},
    timeData: {},
    activityId: '',            //活动id
    shareTitle: '',            //分享标题
    shareImage: '',            //分享图片
    recordId: '',              //记录id
    productId: '',             //商品id
    progress: '',              //砍价进度条
    status: '',                //砍价状态
    bargains: [],              //商品砍价记录
    isLayer: false,            //活动规则浮层
    ruleTexts: '',             //活动规则
    popupShow: false,
    showDiv: false,            //显示页面
    choosePro: {},             //选择砍价的商品
    notice: '',                //注意事项
    bargainkey: true,          //开始砍价开关
    isAddJoin: false,          //已统计参与人数
    showActFinish: false,
    finishText: '',
    showIconMask: false,
    noCanJoin: false,          //不满足参与条件
  },

  //获取砍价详情
  getDetails(id){
    let that = this;
    subapi.bargains.getBargainDetail({id:id}).then(function(res){
      if(res.err == 0){
        if(app.checkTime(res.data.activity)){ return }
        if(res.data.status == 2){
          app.showActStopMsg('砍价已完成','/saleAct/pages/bargain/record/index?activityId=' + res.data.activityId + '&index=2', 1);
          return
        }
        that.setData({
          notice: res.data.activity.noticeStr,
          status: res.data.status,
          proInfos: {
            id: res.data.productBase.id,
            img: res.data.productBase.productPicture || res.data.productBase.productCover,
            title: res.data.productBase.productName,
            intros: res.data.productBase.productIntro,
            time: moment(res.data.activity.endTime).valueOf() - moment(new Date()).valueOf(),
            cutPrice: res.data.haggleCut,
            lavePrice: res.data.haggleLeft,
            progress: res.data.haggleCut > 0 ? (res.data.haggleCut / (res.data.haggleCut + res.data.haggleLeft) * 100).toFixed(1) : 0,
            residueNum: res.data.residueNum,
            disPrice: res.data.productHaggle.disPrice
          },
          shareTitle: res.data.activity.haggleShareTitle,
          shareImage: res.data.activity.haggleSharePic + '',
          bargains: res.data.helpList,
          ruleTexts: res.data.activity.activityRule || '',
          showDiv: true
        })
        if(app.showIconMask(res.data.activity)){
          that.setData({
            showIconMask: true
          })
        }
        that.data.finishText = res.data.activity.interceptTextEnd;
        that.data.activityId = res.data.activityId;
        that.data.productId = res.data.haggleId;
        that.data.recordId = res.data.id;
        wxParse.wxParse('content2', 'html', res.data.activity.noticeStr, that, 0);
        if(app.checkJoinAct(res.data.activity,1)){ that.data.noCanJoin = true };
        app.checkCustomer(res.data.activity);
        that.getMoreRecommPro();
      }else{
        app.myShowToast(res.msg);
      }
    })
  },

  //获取推荐商品
  getMoreRecommPro(){
    let that = this;
    let odata = {
      activityId: that.data.activityId,
      productId: that.data.productId,
      type: 6
    };
    subapi.bargains.getRecommBarginPro(odata).then(function(res){
      if(res.err == 0){
        let arr = [];
        if(res.data.list.length > 0){
          for(let i=0;i<res.data.list.length;i++){
            let _disPrice = res.data.list[i].disPrice.toString().split('.');
            arr.push({
              id: res.data.list[i].id,
              proId: res.data.list[i].productId,
              img: res.data.list[i].productCover,
              title: res.data.list[i].productName,
              intros: res.data.list[i].productIntro || '',
              oldPrice: res.data.list[i].price,
              disPrice: res.data.list[i].disPrice,
              intPrice: _disPrice[0],
              decPrice: _disPrice[1] || '',
              nowStockNum: res.data.list[i].stockNumImage
            })
          }
          that.setData({
            moreList: arr
          })
        }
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

  //显示规则浮层
  showLayer(){
    this.setData({
      isLayer: true
    })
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
        that.setData({
          choosePro: that.data.moreList[e.target.dataset.index],
          popupShow: true
        })
      }
      return
    };
    if(e.target.dataset.id){
      wx.navigateTo({
        url: '/saleAct/pages/bargain/productDetail/index?id='+ e.target.dataset.id + '&activityId=' + that.data.activityId
      })
    }
  },

  //开始砍价
  startBargain(){
    let that = this;
    if(app.showDialog('砍价活动页')) { return };
    if(that.data.noCanJoin || !that.store.data.isWxChat) { app.noJoinDialog(); return };
    if(that.data.stockNumImage <= 0 || !that.data.bargainkey || app.actBinStore()){return};
    let odata = {
      activityId: that.data.activityId,
      haggleId: that.data.choosePro.proId,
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

  //生成海报
  creatPoster(){
    if(app.showDialog('砍价活动页')) { return };
    if(this.data.noCanJoin || !this.store.data.isWxChat) { app.noJoinDialog(); return };
    this.JoinStatistics();
    const child = this.selectComponent('#creatSharePoster');
    child.creatPoster(this.data.recordId,4);
  },

  //分享按钮阻止
  checkActJoin(){
    if(app.showDialog('砍价活动页')) { return };
    if(this.data.noCanJoin || !this.store.data.isWxChat) { app.noJoinDialog(); return };
  },

  //统计参与
  JoinStatistics(){
    let that = this;
    if(!that.data.isAddJoin){
      app.addActJoinNum(that.data.activityId, that.store.data.openid, function(){
        that.data.isAddJoin = true
      })
    };
  },

  //活动结束
  actFinish(){
    if(this.data.showActFinish){return}
    app.showActStopMsg(this.data.finishText);
    this.data.showActFinish = true
    return
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow: function () {
    let that = this;
    let pages = getCurrentPages();
    let currPage = pages[pages.length - 1];
    app.checkLogin(function(){
      
      that.store.data.activityId = (currPage.options && currPage.options.id) || that.store.data.activityId;
      that.store.data.inviteOpenid = (currPage.options && currPage.options.inviteOpenid) || that.store.data.inviteOpenid;
      (currPage.options && currPage.options.id) && that.getDetails(currPage.options.id)
    })
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function (res) {
    let that = this;
    that.store.data.isTapShare = true;
    that.JoinStatistics();
    app.addActivityForward(that.data.activityId, that.store.data.openid);
    var _path = '/pages/home/index?redirectUrl=' + encodeURIComponent("/saleAct/pages/bargain/helper/index") + '&id=' + that.data.recordId + '&inviteOpenid=' + that.store.data.openid + (that.store.data.userInfo.storeId ? '&storeId=' + that.store.data.userInfo.storeId : '');

    return {
      title: that.data.shareTitle,
      path: _path,
      imageUrl: that.data.shareImage || that.store.data.siteResources.shareImg
    }
  }
})