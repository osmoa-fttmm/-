import create from '../../utils/create'
import store from '../../store/index'
import subapi from '../../api/subapi'
const moment = require('../../utils/moment.min.js');
import Toast from '../../miniprogram_npm/@vant/weapp/toast/toast.js'
const fansApi = require('../../apimrzz/modules/fans')
const mrzzapi = require('../../apimrzz/mrzzapi')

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
    'questionSuc'
  ],

  /**
   * 页面的初始数据
   */
  data: {
    pageTitle: '问卷调查',
    currpage: 1,
    pagesize: 10,
    allpages: 1,
    lists: [],
    isLoaded: false,
    showMore: false,    //显示底部加载提示
    noMore: false,      //没有更多
    scrollTopNum: '',
    showDiv: true,
    isOwnStore : '1',
    userId:'',
    storeId:'800fd354559f4577ba6e5ec15c726a4c',
    tagId:'963ff1e9251f42808a4c5e02313448d6',
    isSetTag:'0'
  },

    // 更改门店
  setFanStore(){
    let that = this;
    fansApi.updateStore(that.store.data.openid, that.data.storeId).then(res => {
      if (res.code === 1) {
        that.setData({
          isOwnStore : '1'
        })
        if (app.showDialog('问卷活动页')) { return }
        // 打标签，然后拉取问卷清单
        that.getQuesList()
      }
    })
  },

    // 打标签
    setUserTag(){
      let that = this;
      mrzzapi.fans.insertFansTag({
        openid: that.store.data.openid,
        user_tag_id: that.data.tagId
      }).then(res => {
        that.setData({
          isSetTag:"1"
        })
        subapi.personal.getLoginDetail({ openid: that.store.data.openid }).then(function (res) {
          if (res.err == 0) {
            store.data.userInfo = res.data;
          }
        })
        // 拉取问卷清单
        that.getQuesList()
      })
    },

  //回顶部
  goScrollTop() {
    this.setData({
      scrollTopNum: 0
    })
  },

  //获取问卷列表
  getQuesList(){
    let that = this;
    let odata = {
      currpage: that.data.currpage,
      pagesize: that.data.pagesize,
      type: 5
    };
    if (that.store.data.userInfo && that.store.data.userInfo.storeId) {
      odata.storeId = that.store.data.userInfo.storeId
    }
    subapi.activitys.getActList(odata).then(function (res) {
      if (res.err == 0) {
        that.data.allpages = res.data.pages;
        let arr = [];
        if (res.data.list.length > 0) {
          for (let i = 0; i < res.data.list.length; i++) {
            arr.push({
              id: res.data.list[i].id,
              title: res.data.list[i].title,
              startTime: res.data.list[i].startTime,
              startTimeVal: moment(res.data.list[i].startTime).valueOf(),
              endTime: res.data.list[i].endTime,
              coverImage: res.data.list[i].coverImage || res.data.list[i].insideChart,
              type: res.data.list[i].type,
              status: res.data.list[i].status,
              joinNum: res.data.list[i].participateCount || 0,
              newChoice: res.data.list[i].newChoice ? res.data.list[i].newChoice : '',
              isShowBanner: res.data.list[i].isShowBanner
            })
          }
          that.setData({
            ['lists[' + (that.data.currpage - 1) + ']']: arr,
          })
        }
        that.setData({
          showMore: false,
          isLoaded: true
        })
      } else {
        app.myShowToast(res.msg);
      }
    })
  },

  //跳转详情
  goLink(e) {
    if (app.showDialog('问卷活动页')) { return };
    let nowTime = moment(new Date()).valueOf();
    if(e.currentTarget.dataset.status == '2'){
      wx.navigateTo({
        url: '/pages/activity/questionnaire?id=' + e.currentTarget.dataset.id,
      })
    }else  if (e.currentTarget.dataset.status == '1' || nowTime < moment(e.currentTarget.dataset.start).valueOf()) {
      Toast({ message: '活动还没正式开始呢，请等活动开始了再来查看吧！', forbidClick: true});
    } else if (e.currentTarget.dataset.status == '3' || nowTime > moment(e.currentTarget.dataset.end).valueOf()) {
      Toast({ message: '活动结束了呢，请查看其他活动吧！', forbidClick: true});
    } else {
      return
    }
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
      this.getQuesList();
    }
  },
  
  //活动开始
  actStart(res){
    for(let i=0;i<this.data.lists.length;i++){
      for(let j=0;j<this.data.lists[i].length;j++){
        if(this.data.lists[i][j].id == res.detail){
          this.setData({
            ['lists['+i+']['+j+'].status']: 2
          })
        }
      }
    }
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    let that = this;
    if (options && options.isComplete == 1){
      that.setData({
        showDiv: false
      })
      that.store.data.questionSuc = true;
      wx.switchTab({
        url: '/pages/activity/index',
        success: function (e) {
          var page = getCurrentPages().pop();
          if (page == undefined || page == null) return;
          page.onShow();
        }
      })
      return
    }
    app.checkLogin(function(){
      if(options.storeId){
        const cleanOptionStoreId = String(options.storeId).replace(/[\r\n\s]/g, '');
        const cleanUserStoreId = that.store.data.userInfo.storeId
          ? String(that.store.data.userInfo.storeId).replace(/[\r\n\s]/g, '')
          : that.store.data.userInfo.storeId;
        if (cleanUserStoreId != cleanOptionStoreId) {
          wx.switchTab({
            url: '/pages/activity/index',
          })
          return
        }
      }

      // 2023/03/17 产品部及消费者洞察部美白产品调研问卷
      // 思路：user-》判断是否注册-》手机号匹配投放人群-》匹配上打上千人千面对应的用户标签-》显示千人千面问卷清单
      // isFrom=BHMBWJ20230317  百货美白问卷20230317

      // 判断是否注册，未注册先注册
      if (app.showDialog('问卷活动页')) { return }
      if(options && options.isFrom){
        if(options.isFrom == 'BHMBWJ20230317'){
          // 判断是否有门店，没有先绑定微信公众号门店
          that.setData({
            isOwnStore : that.store.data.userInfo.csStore ? '1' : '0',
            userId : that.store.data.userInfo.id

          })
          if(that.data.isOwnStore == '0'){
            // 无门店，去执行变更门店，然后再打标签，然后再拉取问卷清单
              that.setFanStore()
          }
          if(that.data.isSetTag == '0'){
            // 打标签，标签打上后，再拉取问卷清单
            that.setUserTag()
          }
        }

      }else{
        // 未命中，正常拉取问卷清单
        that.getQuesList()

      }
    })
    
  },

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom: function () {
    this.getMore()
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function () {

  }
})