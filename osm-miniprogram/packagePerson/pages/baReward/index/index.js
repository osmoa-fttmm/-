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
    'unReadNum'
  ],

  /**
   * 页面的初始数据
   */
  data: {
    pageTitle: '专项奖励',
    currpage: 1,
    pagesize: 10,
    allPages: 1,
    isLoaded: false,
    showMore: false,    //显示底部加载提示
    noMore: false,      //没有更多
    lists: [],
    tabIdx: '1',
    scrollTop: 0,
    hideLayer: false,               //显示规则说明
    ruleTexts: '',
  },

  //切换tab
  clickTab(e){
    if(e.target.dataset.idx){
      this.setData({
        tabIdx: e.target.dataset.idx,
        currpage: 1,
        lists: [],
        isLoaded: false,
        showMore: false
      })
      if(e.target.dataset.idx == 1){
        this.getBaRewardList();
      }else{
        this.getPageListByBaComplete();
      }
    }
  },

  //获取专项奖励规则
  getBaBasicRule(){
    let that = this;
    subapi.home.getPrivacy({}).then(function(res){
      if(res.err == 0){
        that.setData({
          ruleTexts: res.data.list[0].baBasicRewardRule
        })
      }else{
        app.myShowToast(res.msg)
      }
    })
  },

  //获取BA专项奖励详情列表
  getBaRewardList(){
    let that = this;
    subapi.getBaRewardList({}).then(function(res){
      if(res.err == 0){
        that.data.allPages = res.data.pages;
        if(res.data.list.length > 0){
          for(let i=0;i<res.data.list.length;i++){
            res.data.list[i].baLadderReward = JSON.parse(res.data.list[i].baLadderReward);
            res.data.list[i].startTime = res.data.list[i].startTime.split(' ')[0];
            res.data.list[i].endTime = res.data.list[i].endTime.split(' ')[0];
          }
        }
        that.setData({
          ['lists[' + (that.data.currpage - 1) + ']']: res.data.list.length > 0 ? res.data.list : [],
          isLoaded: true,
          showMore: false
        })
      }else{
        app.myShowToast(res.msg)
      }
    })
  },
  
  //获取专项奖励完成列表
  getPageListByBaComplete(){
    let that = this;
    let odata = {
      currpage: that.data.currpage,
      pagesize: that.data.pagesize,
      openid: that.store.data.openid
    };
    subapi.getPageListByBaComplete(odata).then(function(res){
      if(res.err == 0){
        that.data.allPages = res.data.pages;
        let arr = [];
        if(res.data.list.length > 0){
          for(let i=0;i<res.data.list.length;i++){
            arr.push({
              id: res.data.list[i].id,
              type: res.data.list[i].type,
              prizeImg: res.data.list[i].coverImage,
              prizeName: res.data.list[i].prizeName,
              time: moment(res.data.list[i].createAt).format('YYYY-MM-DD HH:mm'),
            })
          }
        }
        that.setData({
          ['lists[' + (that.data.currpage - 1) + ']']: arr,
          isLoaded: true,
          showMore: false
        })
      }else{
        app.myShowToast(res.msg);
      }
    })
  },

  //点击规则说明
  clickRuleBtn(){
    this.setData({
      hideLayer: true
    })
  },

  //分页加载
  getMore(){
    if (!this.data.isLoaded) { return };
    if (this.data.currpage >= this.data.allPages) {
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
      if(this.data.tabIdx == 1){
        this.getBaRewardList();
      }else{
        this.getPageListByBaComplete();
      }
    }
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    let that = this;
    app.checkLogin(function () {
      that.getBaBasicRule();
      if(that.data.tabIdx == 1){
        that.getBaRewardList();
      }else{
        that.getPageListByBaComplete();
      }
    });
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function () {

  }
})