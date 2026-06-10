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
  ],
  /**
   * 页面的初始数据
   */
  data: {
    pageSource: '活动导航',
    pageTitle: '拼团领奖',
    currpage: 1,
    pagesize: 10,
    proInfos: {},
    timeData: {},
    id: '',
    activityId: '',            //活动id
    shareTitle: '',            //分享标题
    shareImage: '',            //分享图片
    recordId: '',              //记录id
    productId: '',             //商品id
    maxNumber: '',             //成团人数
    groupsList: [],            //商品拼团记录
    showDiv: false,            //显示页面
    ruleList: [],              //成团规则
    notice: '',                //注意事项
    subKey: true,              //去开团开关
    productBgPic: '',          //商品背景海报
    showActFinish: false,
    finishText: '',
  },

  //获取拼团详情
  getDetails(){
    let that = this;
    let odata = {
      id: that.data.id,
      activityId: that.data.activityId
    };
    subapi.collages.getCollageGoodsDetail(odata).then(function(res){
      if(res.err == 0){
        console.log(res.data);
        let arr = [];
        if(app.checkTime(res.data.activity)){ return }
        if(res.data.collageRecordList.length > 0){
          for(let i=0;i<res.data.collageRecordList.length;i++){
            if(res.data.collageRecordList[i].fans.phone){
              arr.push({
                id: res.data.collageRecordList[i].id,
                headImg: res.data.collageRecordList[i].fans.headimgurl,
                nickName: res.data.collageRecordList[i].fans.nickName,
                disNum: res.data.collageRecordList[i].differNumber,
                endTime: moment(res.data.activity.endTime).valueOf(),
                openid: res.data.collageRecordList[i].openid,
                parentId: res.data.collageRecordList[i].id,
                storeId: res.data.collageRecordList[i].fans.storeId
              })
            }
          }
        }
        // 埋点
        mrzzapi.template.getTemplateName({ templateId: res.data.activity.templateId }).catch(function() {})
        that.setData({
          notice: res.data.activity.noticeStr,
          status: res.data.status,
          maxNumber: res.data.maxNumber,
          proInfos: {
            id: res.data.productBase.id,
            img: res.data.productBase.productCover || res.data.productBase.productPicture,
            title: res.data.productBase.productName,
            intros: res.data.productBase.productIntro,
            time: moment(res.data.activity.endTime).valueOf() - moment(new Date()).valueOf(),
            price: res.data.price,
            disPrice: res.data.disPrice,
            nowStockNum: res.data.activitySub.stockNumImage,
            productBgPic: res.data.activity.productSharePic
          },
          shareTitle: res.data.activity.hagglePlazaShareTitle,
          shareImage: res.data.activity.hagglePlazaSharePic + '',
          groupsList: arr,
          ruleList: res.data.groupRuleList,
          showDiv: true
        })
        that.data.finishText = res.data.activity.interceptTextEnd;
        that.data.activityId = res.data.activitySub.activityId;
        that.store.data.activityId = res.data.activitySub.activityId;
        that.data.productId = res.data.activitySub.productId;
        that.data.recordId = res.data.id;
        wxParse.wxParse('content', 'html', res.data.activity.noticeStr, that, 0);
      }else{
        app.myShowToast(res.msg);
      }
    })
  },

  //去开团
  goCollage(e){
    let that = this;
    if(app.showDialog('拼团活动页') || e.currentTarget.dataset.num <= 0 || app.actBinStore()){return}
    if(!that.data.isAddJoin){
      app.addActJoinNum(that.data.activityId, that.store.data.openid, function(){
        that.data.isAddJoin = true
      });
    }
    that.addCollage();
  },

  //去参加
  goJoin(e){
    if(app.showDialog('拼团活动页')){return}
    wx.navigateTo({
      url: '/saleAct/pages/collage/joins/index?id=' + e.currentTarget.dataset.id + '&inviteOpenid=' + e.currentTarget.dataset.openid + '&storeId=' + e.currentTarget.dataset.storeid,
    })
  },

  //添加开团记录
  addCollage(){
    let that = this;
    if(!that.data.subKey){return};
    let odata = {
      activityId: that.data.activityId,
      haggleId: that.data.productId,
      joinOpenid: that.store.data.openid,
      openid: that.store.data.openid,
      type: 1
    };
    that.data.subKey = false;
    subapi.collages.goCollage(odata).then(function(res){
      if(res.err == 0){
        let _tmplIds = ['PGoBlccpc2BObCTSdpJUrQUw3RSa9G8NhvW29YfFMmk'];
        wx.requestSubscribeMessage({
          tmplIds: _tmplIds,
          success(res) {
            if (res[_tmplIds[0]] == 'accept') {
              app.myShowToast('订阅成功', 'success');
            }
          },
          complete(){
            wx.redirectTo({
              url: '/saleAct/pages/collage/collageStart/index?id=' + res.data.id,
            })
          }
        })
      }else{
        app.myShowToast(res.msg);
      }
      that.data.subKey = true;
    })
  },

  //倒计时
  cutTime(e){
    this.setData({
      timeData: e.detail,
    });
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
    that.data.id = (currPage.options && currPage.options.id) || '';
    that.data.activityId = (currPage.options && currPage.options.activityId) || '';
    app.checkLogin(function(){
      that.getDetails()
    })
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function (res) {
    
  }
})