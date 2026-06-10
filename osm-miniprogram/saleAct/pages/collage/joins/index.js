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
    parentId: '',              //发起人创建的记录id
    collageOpenid: '',         //发起人openid
    groupsList: [],            //商品拼团记录
    joinLogs: [],              //成团记录
    showDiv: false,            //显示页面
    notice: '',                //注意事项
    joinkey: true,             //参团开关
    isJoin: false,             //已加入当前团
    showResult: false,         //显示加入结果
    isAddJoin: false,          //已统计参与人数
    joinInfo: '',              //当前进入团员的信息
    inviteOpenid2: '',
    goodsType: '1'             //拼团商品类型  1-普通  2-高阶版1    3-高阶版2
  },

  //获取拼团详情
  getDetails(id){
    let that = this;
    subapi.collages.collageDetail({id:id}).then(function(res){
      if(res.err == 0){
        if(app.checkJoinAct(res.data.activity,2,1)){return};
        if(app.checkTime(res.data.activity)){ return };
        app.checkCustomer(res.data.activity,1,function(back){
          if(back){
            if(res.data.collageRecordList.length > 0){
              for(let i=0;i<res.data.collageRecordList.length;i++){
                if(res.data.collageRecordList[i].joinOpenid == that.store.data.openid){
                  that.setData({
                    joinInfo: res.data.collageRecordList[i],
                    isJoin: true
                  })
                  break;
                }
              }
            }
            if(that.data.inviteOpenid2 && ((res.data.goodsType == 1 && res.data.status == 2 && that.data.isJoin) || (res.data.goodsType != 1 && that.data.isJoin && that.data.joinInfo.status == 2))){
              app.showActStopMsg('哇！该商品您已完成拼团了','/saleAct/pages/collage/orders/index?activityId=' + res.data.activityId + '&index=2')
              return
            }
            that.data.productId = res.data.haggleId;
            that.data.recordId = res.data.goodsType == 2 ? (that.data.isJoin ? that.data.joinInfo.id : res.data.id) : res.data.id;
            that.data.parentId = res.data.goodsType == 2 ? (that.data.isJoin ? that.data.joinInfo.id : res.data.id) : res.data.parentId;
            that.data.collageOpenid = res.data.goodsType == 2 ? (that.data.isJoin ? that.data.joinInfo.joinOpenid : res.data.joinOpenid) : res.data.openid;
            if(res.data.goodsType == 2 && that.data.isJoin && res.data.joinOpenid != that.store.data.userInfo.openid){
              that.getDetails(that.data.joinInfo.id);
              return
            }
            if((!res.data.inviteOpenid && res.data.joinOpenid == that.store.data.userInfo.openid) || res.data.inviteOpenid == that.store.data.userInfo.openid){
              wx.redirectTo({
                url: '/saleAct/pages/collage/collageStart/index?id=' + res.data.id,
              })
              return
            }
            that.setData({
              notice: res.data.activity.noticeStr,
              status: res.data.status,
              proInfos: {
                id: res.data.id,
                img: res.data.coverImage || res.data.picture,
                title: res.data.prizeName,
                intros: res.data.productIntro || '',
                time: moment(res.data.activity.endTime).valueOf() - moment(new Date()).valueOf(),
                price: res.data.price,
                disPrice: res.data.disPrice,
                currentPrice: res.data.currentPrice
              },
              shareTitle: res.data.activity.haggleShareTitle,
              shareImage: res.data.activity.haggleSharePic + '',
              groupsList: res.data.collageRecordList,
              ruleList: res.data.groupRuleList,
              activityId: res.data.activityId,
              goodsType: res.data.goodsType,
              showDiv: true
            })
            wxParse.wxParse('content', 'html', res.data.activity.noticeStr, that, 0);
          }else{
            app.noJoinDialog();
          }
        });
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

  //成为团员
  joinCollage(){
    let that = this;
    if(!that.data.joinkey){return}
    let odata = {
      activityId: that.data.activityId,
      haggleId: that.data.productId,
      joinOpenid: that.store.data.openid,
      openid: that.data.collageOpenid,
      inviteOpenid: that.store.data.inviteOpenid,
      parentId: that.data.parentId,
      type: 2
    };
    that.data.joinkey = false;
    that.JoinStatistics();
    let _tmplIds = ['PGoBlccpc2BObCTSdpJUrQUw3RSa9G8NhvW29YfFMmk'];
    wx.requestSubscribeMessage({
      tmplIds: _tmplIds,
      success(res) {
        if (res[_tmplIds[0]] == 'accept') {
          that.joinApi(odata)
        }else{
          that.joinApi(odata)
        }
      },
      fail(){
        that.joinApi(odata)
      }
    })
  },
  joinApi(odata){
    let that = this;
    subapi.collages.goCollage(odata).then(function(res){
      if(res.err == 0){
        that.setData({
          isJoin: true,
          showResult: true
        })
        that.getDetails(res.data.id)
      }else{
        app.myShowToast(res.msg);
      }
      that.data.joinkey = true;
    })
  },

  //点我拼更多
  goCollageHome(){
    wx.navigateTo({
      url: '/saleAct/pages/collage/index/index?id=' + this.data.activityId,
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

  //我也要拼团
  clickCollage(){
    wx.navigateTo({
      url: '/saleAct/pages/collage/details/index?id=' + this.data.productId + '&activityId=' + this.data.activityId
    })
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

  //生成海报
  creatPoster(){
    const child = this.selectComponent('#creatSharePoster');
    child.creatPoster(this.data.recordId,6,this.data.collageOpenid);
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    let that = this;
    app.checkLogin(function(){
      app.addActVisit(options.activityId, that.store.data.openid)
      if(options.inviteOpenid && options.activityId){
        app.addShareClick({
          activityId: options.activityId,
          invitedOpenid: options.inviteOpenid,
          type: 7
        })
      }
    })
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow: function () {
    let that = this;
    let pages = getCurrentPages();
    let currPage = pages[pages.length - 1];
    if(currPage.options){
      that.data.inviteOpenid2 = currPage.options.inviteOpenid || '';
      that.store.data.inviteOpenid = currPage.options.inviteOpenid || that.store.data.inviteOpenid;
      that.store.data.activityId = currPage.options.activityId || that.store.data.activityId;
      app.checkLogin(function(){
        that.getDetails(currPage.options.id);
        if(currPage.options.storeId && !that.store.data.userInfo.storeId){
          that.store.data.userInfo.storeId = currPage.options.storeId;
          that.store.data.inviteStoreId = currPage.options.storeId;
          if(that.store.data.userInfo && that.store.data.userInfo.nickName && that.store.data.userInfo.phone){
            subapi.personal.updateFans({ 
              id: that.store.data.userInfo.id,
              storeId: that.store.data.userInfo.storeId
            }).then(function (res) {
              if (res.err == 0) {
                that.store.data.userInfo = res.data;
              } else {
                app.myShowToast(res.msg);
              }
            })
          }
        }
      })
    }
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function (res) {
    let that = this;
    that.store.data.isTapShare = true;
    that.JoinStatistics();
    app.addActivityForward(that.data.activityId, that.store.data.openid);
    var _path = '/pages/home/index?redirectUrl=' + encodeURIComponent("/saleAct/pages/collage/joins/index") + '&id=' + that.data.recordId + '&activityId=' + that.data.activityId + '&collageOpenid=' + (that.data.collageOpenid || that.store.data.openid) + '&inviteOpenid=' + that.store.data.openid + (that.store.data.userInfo.storeId ? '&storeId=' + that.store.data.userInfo.storeId : '');

    return {
      title: that.data.shareTitle,
      path: _path,
      imageUrl: that.data.shareImage || that.store.data.siteResources.shareImg
    }
  }
})