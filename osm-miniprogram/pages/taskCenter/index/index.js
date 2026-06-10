import create from '../../../utils/create'
import store from '../../../store/index'
import subapi from '../../../api/subapi'
import Toast from '../../../miniprogram_npm/@vant/weapp/toast/toast.js'
const moment = require('../../../utils/moment.min.js');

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
    'isTapShare',
    'activityId'
  ],

  /**
   * 页面的初始数据
   */
  data: {
    pageTitle: '任务中心',
    pageBackground: '',         //页面背景图
    taskTitleColour: '',        //任务主标题颜色  
    taskSubTitleColour: '',     //任务副标题颜色
    taskButtonColour: '',       //按钮颜色
    taskButtonCopy: '',         //按钮文案
    taskTypefaceColour: '',     //按钮文案颜色  
    progressValueColor: '',     //任务进度颜色
    prizeCopyColor: '',         //奖品文案颜色
    shareTitle: '',             //分享标题
    shareImage: '',             //分享图
    posterShareTitle: '',       //海报分享标题
    posterShareImage: '',       //海报分享图
    tabIdx: 1,
    bannerList: [],
    autoplay: true,
    currpage: 1,
    pagesize: 10,
    allpages: 1,
    list: [],               //任务列表
    isLoaded: false,        //加载完毕
    showMore: false,        //显示底部加载提示
    noMore: false,          //没有更多
    showDialog: false,      //显示奖励详情\
    goodsType: '',          //奖励类型  1珍珠币，2实物奖励，3珍珠币+实物奖
    integral: '',           //奖励珍珠币数量
    goodsPicture: '',       //实物奖励产品图
    prizeName: '',          //实物奖励产品名
    goodsExplain: '',       //实物奖励产品介绍
    taskRule: '',           //任务规则
  },

  //切换tab
  clickTabBtn(e){
    let _id = e.target.dataset.id;
    if(_id){
      this.setData({
        tabIdx: _id,
        currpage: 1,
        allpages: 1,
        list: []
      })
      if(_id == 2){
        this.getTaskCompletedPageList()
      }else{
        this.getTaskList()
      }
    }
  },

  //获取banner
  getTaskBanner(){
    let that = this;
    subapi.games.getGameBanner({type:3}).then(function(res){
      if(res.err == 0){
        let arr = [];
        let datas = res.data.list || [];
        datas.forEach(item => {
          arr.push({
            img: item.picture,
            url: item.link
          })
        });
        that.setData({
          bannerList: arr
        })
      }else{
        app.myShowToast(res.msg);
      }
    })
  },

  //获取任务列表
  getTaskList(){
    let that = this;
    let odata = {
      currpage: that.data.currpage,
      pagesize: that.data.pagesize
    }
    subapi.getTaskList(odata).then(function(res){
      if(res.err == 0){
        that.data.allpages = res.data.pages;
        that.setData({
          ['list['+(that.data.currpage - 1)+']']: res.data.list.length > 0 ? res.data.list : [],
          showMore: false,
          isLoaded: true
        })
      }else{
        app.myShowToast(res.msg);
      }
    })
  },

  //获取已完成列表
  getTaskCompletedPageList(){
    let that = this;
    let odata = {
      currpage: that.data.currpage,
      pagesize: that.data.pagesize,
    }
    subapi.getTaskCompletedPageList(odata).then(function(res){
      if(res.err == 0){
        that.data.allpages = res.data.pages;
        that.setData({
          ['list['+(that.data.currpage - 1)+']']: res.data.list.length > 0 ? res.data.list : [],
          showMore: false,
          isLoaded: true
        })
      }else{
        app.myShowToast(res.msg);
      }
    })
  },

  //获取自定义样式
  getTaskCustomStyle(){
    let that = this;
    subapi.getTaskCustomStyle({}).then(function(res){
      if(res.err == 0){
        if(res.data.list.length > 0){
          that.store.data.activityId = res.data.list[0].id;
          that.setData({
            pageBackground: res.data.list[0].pageBackground,
            taskTitleColour: res.data.list[0].taskTitleColour,  
            taskSubTitleColour: res.data.list[0].taskSubTitleColour,
            taskButtonColour: res.data.list[0].taskButtonColour,
            taskButtonCopy: res.data.list[0].taskButtonCopy,
            taskTypefaceColour: res.data.list[0].taskTypefaceColour,
            progressValueColor: res.data.list[0].progressValueColor,
            prizeCopyColor: res.data.list[0].prizeCopyColor,
            posterShareTitle: res.data.list[0].taskCenterPosterTitle,
            posterShareImage: res.data.list[0].taskCenterPosterPicture
          })
          that.data.shareImage = res.data.list[0].taskCenterSharePicture;
          that.data.shareTitle = res.data.list[0].taskCenterShareTitle;
        }
      }else{
        app.myShowToast(res.msg);
      }
    })
  },

  //查看详情
  goDetail(e){
    if(e.target.dataset.id){
      let _pindex = e.target.dataset.pindex;
      let _index = e.target.dataset.index;
      this.setData({
        goodsType: this.data.list[_pindex][_index].goodsType,
        integral: this.data.list[_pindex][_index].integral,
        goodsPicture: this.data.list[_pindex][_index].goodsPicture || '',
        prizeName: this.data.list[_pindex][_index].prizeName ||　'',
        goodsExplain: this.data.list[_pindex][_index].goodsExplain || '',
        taskRule: this.data.list[_pindex][_index].taskRule || '',
        showDialog: true
      })
    }
  },

  //关闭详情浮层
  closeDialog(){
    this.setData({
      showDialog: false
    })
  },

  //点击任务按钮
  clickLeadTask(e){
    let that = this;
    if (app.showDialog('任务中心页')) { return };
    if(e.currentTarget.dataset.isreceived == 2 && e.currentTarget.dataset.iscomplete != 2){
      that.goLink(e.currentTarget.dataset.link);
      return
    }
    let nowTime = moment(new Date()).valueOf();
    if (e.currentTarget.dataset.status == '1' || nowTime < moment(e.currentTarget.dataset.start).valueOf()){
      Toast({message: '任务还没正式开始呢，请等任务开始了再来领取吧！', forbidClick: true});
    } else if (e.currentTarget.dataset.status == '3' || nowTime > moment(e.currentTarget.dataset.end).valueOf()){
      Toast({message: '任务结束了呢，请领取其他任务吧！', forbidClick: true});
    }else{
      let odata = {
        openid: that.store.data.userInfo.openid,
        taskId: e.currentTarget.dataset.id,
        taskType: e.currentTarget.dataset.type
      }
      subapi.getDrawTask(odata).then(function(res){
        if(res.err == 0){
          that.setData({
            ['list['+(e.currentTarget.dataset.pindex)+']['+e.currentTarget.dataset.index+'].isReceived']: 2
          })
          that.goLink(e.currentTarget.dataset.link)
        }else{
          app.myShowToast(res.msg);
        }
      })
    }
  },
  goLink(link){
    wx.showModal({
      content: '任务领取成功,快去完成吧！',
      confirmText: '去完成',
      cancelText: '再逛逛',
      success (res) {
        if (res.confirm) {
          link && app.goCustomLink(link)
        } else if (res.cancel) {
          
        }
      }
    })
  },

  //检查权限
  checkActJoin(){
    if (app.showDialog('任务中心页')) { return }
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
      if(this.data.tabIdx == 2){
        this.getTaskCompletedPageList();
      }else{
        this.getTaskList();
      }
    }
  },

  //生成海报
  creatPoster(){
    const child = this.selectComponent('#creatSharePoster');
    child.creatPoster(this.store.data.activityId,10);
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    this.store.data.activityId = (options && options.id) || this.store.data.activityId;
    this.store.data.inviteOpenid = (options && options.inviteOpenid) || this.store.data.inviteOpenid;
    this.store.data.fmsource = ((options && options.inviteOpenid) || this.store.data.inviteOpenid) ? 'taskCenter' : ''
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow: function () {
    let that = this;
    app.checkLogin(function(){
      that.getTaskBanner()
      that.getTaskCustomStyle()
      if(that.data.tabIdx == 2){
        that.getTaskCompletedPageList();
      }else{
        that.getTaskList();
      }
      that.setData({
        autoplay: true
      })
    })
  },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide: function () {
    this.setData({
      currpage: 1,
      allpages: 1,
      list: [],
      bannerList: [],
      autoplay: false
    })
  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload: function () {
    this.setData({
      currpage: 1,
      allpages: 1,
      list: [],
      bannerList: [],
      autoplay: false
    })
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function () {
    let that = this;
    that.store.data.isTapShare = true;
    var _path = '/pages/home/index?redirectUrl=' + encodeURIComponent("/pages/taskCenter/index/index") + '&id=' + that.store.data.activityId + '&inviteOpenid=' + that.store.data.openid + (that.store.data.userInfo.storeId ? '&storeId=' + that.store.data.userInfo.storeId : '');

    return {
      title: that.data.shareTitle,
      path: _path,
      imageUrl: that.data.shareImage || that.store.data.siteResources.shareImg
    }
  }
})
 