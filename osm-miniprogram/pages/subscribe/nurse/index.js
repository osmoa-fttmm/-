import create from '../../../utils/create'
import store from '../../../store/index'
import subapi from '../../../api/subapi'
import moment from '../../../utils/moment.min'

//获取应用实例
const app = getApp()

create.Page(store, {
  use: [
    'bottomLift',
    'isBan',          //是否封禁
    'isVip',          //是否会员
    'isLogin',        //成功获取个人信息
    'userInfo',       //个人信息
    'inviteOpenid',   //邀请人openid
    'isTapShare',
    'userIdentity'
  ],

  /**
   * 页面的初始数据
   */
  data: {
    showPage: false,
    pageTitle: '护理预约',
    bannerList: [],     //banner列表
    tabIdx: '1',
    lists: [],          //列表
    currpage: 1,        //列表分页
    pagesize: 10,       //列表每页数量
    allpages: 1,        //列表总页数
    isLoaded: false,    //接口请求完成
    showMore: false,    //显示底部加载提示
    noMore: false,      //没有更多
    shareTitle: '',     //分享标题
    shareImg: '',       //分享图
    sharePosterTitle: '',   //分享海报标题
    sharePosterImg: '',     //分享海报图
    showDialog: false,            //显示浮层
    timers: null,                 //判断是否核销定时器
    details: {},                  //护理预约详情
    qrCode: '',                   //核销二维码
    total_reservation_count: 0,   //埋点事件属性_预约总数
  },

  //非深注册或封禁用户不能填写
  clickPageMask(){
    if(app.showDialog('护理预约活动页')){return}
  },
  
  //切换tab
  clickTab(e){
    if(e.target.dataset.id){
      this.setData({
        tabIdx: e.target.dataset.id,
        currpage: 1,
        allpages: 1,
        lists: [],
        isLoaded: false,
        showMore: false,
        noMore: false
      })
      if(e.target.dataset.id == 1){
        this.nursingOrderDeploy()
      }else{
        this.getExchangeGifts()
      }
    }
  },

  //获取是否可参与预约
  newOrderButton(){
    let that = this;
    subapi.subscribe.newOrderButton({type:2}).then(function(res){
      if(res.err == 0){
        if(!that.store.data.userInfo.storeId || res.data.list.length <= 0){
          wx.showModal({
            content: '当前活动为专属活动，暂不满足参与条件',
            showCancel: false,
            confirmText: '知道了',
            success (res){
              if(res.confirm){
                wx.switchTab({
                  url: '/pages/personal/index',
                })
              }
            }
          })
        }else{
          that.getBanner();
          that.data.tabIdx == 1 ? that.nursingOrderDeploy() : that.getExchangeGifts();
          that.prefectureShare();
          that.setData({
            showPage: true
          })
        }
      }else{
        app.myShowToast(res.msg)
      }
    })
  },

  //获取banner
  getBanner(){
    let that = this;
    subapi.games.getGameBanner({type:6}).then(function(res){
      if(res.err == 0){
        let arr = [];
        if(res.data.list.length > 0){
          for(let i=0;i<res.data.list.length;i++){
            arr.push({
              img: res.data.list[i].picture,
              url: res.data.list[i].link
            })
          }
        }
        that.setData({
          bannerList: arr
        })
      }else{
        app.myShowToast(res.msg);
      }
    })
  },

  //获取护理列表
  nursingOrderDeploy(){
    let that = this;
    subapi.subscribe.nursingOrderDeploy({}).then(function(res){
      if(res.err == 0){
        if(res.data.list.length > 0){
          for(let i=0;i<res.data.list.length;i++){
            res.data.list[i].status = moment(new Date()).valueOf() < moment(res.data.list[i].applyStartTime).valueOf() ? 1 : (moment(new Date()).valueOf() >= moment(res.data.list[i].applyEndTime).valueOf() ? 3 : 2);
            res.data.list[i].applyEndTime = moment(res.data.list[i].applyEndTime).format('YYYY-MM-DD');
          }
        }
        that.setData({
          ['lists['+(that.data.currpage-1)+']']: res.data.list,
          showMore: false,
          isLoaded: true
        })
      }else{
        app.myShowToast(res.msg)
      }
    })
  },

  //点击护理申请按钮
  clickNurseBtn(e){
    if(e.currentTarget.dataset.status != 2 || e.currentTarget.dataset.isreserve == 1){ return }
    app.addSubscrideStatistics(e.currentTarget.dataset.id,3);
    if(e.currentTarget.dataset.guidejoin == 2 && this.store.data.userIdentity && this.store.data.userIdentity != 2){
      app.myShowToast('该护理预约工作人员不可参与');
      return
    }
    if(e.currentTarget.dataset.limit == 1){
      app.myShowToast('该护理预约您已达预约上限');
      return
    }
    if(e.currentTarget.dataset.orderintegral > e.currentTarget.dataset.userintegral){
      app.myShowToast('珍珠币不足');
      return
    }
    app.globalData.subscribeRules = e.currentTarget.dataset.rules || '';
    wx.navigateTo({
      url: '/pages/subscribe/forms/index?id=' + e.currentTarget.dataset.id + '&name=' + e.currentTarget.dataset.name + '&orderIntegral=' + e.currentTarget.dataset.orderintegral + '&type=2&hourNumber=' + e.currentTarget.dataset.hournum,
    })
  },

  //获取已预约记录
  getExchangeGifts(){
    let that = this;
    let odata = {
      currpage: that.data.currpage,
      pagesize: that.data.pagesize,
      fansId: that.store.data.userInfo.openid,
      type: 3
    }
    subapi.integral.getExchangeGifts(odata).then(function(res){
      if(res.err == 0){
        that.data.allpages = res.data.pages;
        that.setData({
          ['lists[' + (that.data.currpage - 1) + ']']: res.data.list,
          showMore: false,
          isLoaded: true,
          total_reservation_count: res.data.total
        })
        // 上报埋点数据
        that.reportData();
      }else{
        app.myShowToast(res.msg);
      }
    })
  },

  // 上报埋点数据
  reportData(){
    let that = this;

  },

  //加载更多
  getMoreLog(){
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
      if(this.data.tabIdx == 1){
        this.nursingOrderDeploy()
      }else{
        this.getExchangeGifts()
      }
    }
  },

  //获取分享配置
  prefectureShare(){
    let that = this;
    subapi.prefectureShare({type:3}).then(function(res){
      if(res.err == 0){
        if(res.data.list.length > 0){
          that.setData({
            sharePosterTitle: res.data.list[0].integralExchangePosterTitle,
            sharePosterImg: res.data.list[0].integralExchangePosterPicture
          })
          that.data.posterTypeId = res.data.list[0].id;
          that.data.shareTitle = res.data.list[0].integralExchangeShareTitle;
          that.data.shareImg = res.data.list[0].integralExchangerSharePicture;
        }
      }else{
        app.myShowToast(res.msg)
      }
    })
  },

  //生成海报
  creatPoster(){
    const child = this.selectComponent('#creatSharePoster');
    child.creatPoster(this.data.posterTypeId,14);
  },

  //查看护理预约详情
  lookDetail(e){
    let datas = this.data.lists[e.currentTarget.dataset.pindex][e.currentTarget.dataset.index];
    if(datas.goodsExpirationTime && moment(new Date()).valueOf() > moment(datas.goodsExpirationTime).valueOf()){
      app.myShowToast('抱歉！护理体验期限已过');
      return
    }
    this.setData({
      details: datas,
      qrCode: datas.qrCode ? 'data:image/png;base64,' + datas.qrCode.replace(/[\r\n]/g, "") : '',
      showDialog: true
    })
    if (datas.exchangeStatus == '1') {
      clearTimeout(this.data.timers);
      this.getExchangeStatus(datas.id,e.currentTarget.dataset.pindex,e.currentTarget.dataset.index)
    }
  },

  //关闭预约信息浮层
  closeDialog(){
    clearTimeout(this.data.timers);
    this.setData({
      showDialog: false
    })
  },

  //获取核销状态
  getExchangeStatus(id,pindex,index) {
    let that = this;
    subapi.integral.getExchangeStatus({ id: id }).then(function (res) {
      if (res.err == 0) {
        if (res.data == '1') {
          that.data.timers = setTimeout(function () {
            that.getExchangeStatus(id)
          }, 1000)
        } else if (res.data == '2') {
          clearTimeout(that.data.timers);
          that.setData({
            ['lists['+pindex+']['+index+'].exchangeStatus']: res.data
          })
        }
      }
    })
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    let that = this;
    that.store.data.activityId = (options && options.id) || that.store.data.activityId;
    that.store.data.inviteOpenid = (options &&　options.inviteOpenid) || that.store.data.inviteOpenid;
    that.setData({
      tabIdx: (options &&　options.tabIdx) || that.data.tabIdx
    })
    app.checkLogin(function(){
      that.newOrderButton()
    })
  },

  onHide: function () {
    this.data.timers && clearTimeout(this.data.timers)
  },

  onUnload: function () {
    this.data.timers && clearTimeout(this.data.timers)
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function () {
    let that = this;
    that.store.data.isTapShare = true;
    var _path = '/pages/home/index?redirectUrl=' + encodeURIComponent("/pages/subscribe/nurse/index") + '&id=' + that.data.posterTypeId + '&inviteOpenid=' + that.store.data.openid + (that.store.data.userInfo.storeId ? '&storeId=' + that.store.data.userInfo.storeId : '');

    return {
      title: that.data.shareTitle,
      path: _path,
      imageUrl: that.data.shareImg || that.store.data.siteResources.shareImg
    }
  }
})