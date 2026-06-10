import create from '../../../../utils/create'
import store from '../../../../store/index'
import subapi from '../../../../api/subapi'
import mrzzapi from '../../../../apimrzz/mrzzapi'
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
    'isTapShare',
    'actEndTime'
  ],

  /**
   * 页面的初始数据
   */
  data: {
    pageTitle: '拼团广场',
    showDiv: false,
    currpage: 1,
    pagesize: 10,
    allpages: 1,
    activityId: '',           //活动id
    tabLists: [],             //分类tab项
    tabIdx: 0,                //当前分类
    bannerList: [],           //banner列表
    swiperHeight: '',         //swiper高度
    indicatorDots: true,
    autoplay: true,
    interval: 2000,
    duration: 500,
    list: [],                 //拼团商品
    prodTypeId: '',           //产品分类id
    searchValue: '',          //搜索内容
    isLoaded: false,          //商品列表请求完
    showMore: false,          //显示加载提示
    noMore: false,            //没有更多
    shareImage: '',           //分享图片
    shareTitle: '',           //分享标题
    intoTime: '',              //进入页面时间
    isAddJoin: false,          //已统计参与人数
    finishText: '',            //活动结束文案
    showActFinish: false,      //显示活动结束提示
    page_source: '未定义来源',  //埋点事件_页面来源
    template_id: '',           //埋点事件_模板id
    template_name: '',         //埋点事件_模板名称
    activity_id: '',           //埋点事件_活动id
    activity_name: '',         //埋点事件_活动名称
    product_id: '',            //埋点事件_产品id
    product_name: '',          //埋点事件_产品名称
    group_purchase_count: '',  //埋点事件_拼团人数
    group_purchase_price: '',  //埋点事件_拼团价格
    action: '',                //埋点事件_动作
  },

  // 拼图浏览埋点
  collageEvent(){
    let that = this;
    mrzzapi.template.getTemplateName({ templateId: that.data.template_id }).catch(function() {})
  },    

  //获取活动详情
  getActDetail(){
    let that = this;
    subapi.activitys.getActDetail({id: that.data.activityId}).then(function(res){
      if(res.err == 0){
        that.setData({
          activity_id: res.data.id,
          activity_name: res.data.title,
          template_id: res.data.templateId,
        })
        that.collageEvent();
        if(app.checkJoinAct(res.data,2,1)){return}
        if(app.checkTime(res.data)){ return }
        app.checkCustomer(res.data,1,function(back){
          if(back){
            that.store.data.actEndTime = res.data.endTime
            that.data.finishText = res.data.interceptTextEnd
            that.setData({
              shareImage: res.data.hagglePlazaSharePic + '',
              shareTitle: res.data.hagglePlazaShareTitle
            })
            that.getBanners();
          }else{
            app.noJoinDialog();
          }
        });
      }else{
        app.myShowToast(res.msg);
      }
    })
  },

  //获取商品分类
  getProdClass(){
    let that = this;
    subapi.collages.getProdClass({activityId: that.data.activityId}).then(function(res){
      if(res.err == 0){
        let arr = [{
          id: '',
          name: '今日热拼',
          status: 1
        }];
        if(res.data.list.length > 0){
          for(let i=0;i<res.data.list.length;i++){
            arr.push({
              id: res.data.list[i].id,
              name: res.data.list[i].sortName,
              status: res.data.list[i].status
            })
          }
        }
        that.setData({
          tabLists: arr
        })
        that.getGoods();
      }else{
        app.myShowToast(res.msg);
      }
    })
  },

  //获取拼团商品列表
  getGoods(prodName){
    let that = this;
    let odata = {
      currpage: that.data.currpage,
      pagesize: that.data.pagesize,
      activityId: that.data.activityId,
      goodsSortId: that.data.prodTypeId,
      type: 7
    }
    if(prodName){odata.productName = prodName }
    subapi.bargains.getPageList(odata).then(function(res){
      if(res.err == 0){
        let arr = [];
        that.data.allpages = res.data.pages;
        if(res.data.list.length > 0){
          for(let i=0;i<res.data.list.length;i++){
            arr.push({
              id: res.data.list[i].id,
              prodId: res.data.list[i].productId,
              actId: res.data.list[i].activityId,
              title: res.data.list[i].productName,
              intros: res.data.list[i].productIntro,
              prodImg: res.data.list[i].productCover,
              price: res.data.list[i].price,
              disPrice: res.data.list[i].disPrice,
              nowStockNum: res.data.list[i].stockNumImage,
              endTime: moment(that.store.data.actEndTime).valueOf()
            })
          }
        }
        that.setData({
          ['list['+(that.data.currpage-1)+']']: arr,
          isLoaded: true,
          showDiv: true,
          showMore: false
        })
      }else{
        app.myShowToast(res.msg);
      }
    })
  },

  //获取banner
  getBanners(){
    let that = this;
    let odata = {
      activityId: that.data.activityId,
      type: 1
    };
    subapi.collages.getCollageBanner(odata).then(function(res){
      if(res.err == 0){
        let arr = [];
        if(res.data.list.length > 0){
          for(let i=0;i<res.data.list.length;i++){
            arr.push(
              {
                id: res.data.list[i].id,
                img: res.data.list[i].url,
                url: res.data.list[i].link
              }
            )
          }
        }
        that.setData({
          bannerList: arr
        })
        that.getProdClass();
      }else{
        app.myShowToast(res.msg);
      }
    })
  },

  //获取输入内容
  getSearchTxt(e){
    this.setData({
      searchValue: e.detail
    })
  },

  //取消搜索
  clearSearch(){
    this.getGoods()
  },
  
  //搜索
  searchProd(){
    if(!this.data.searchValue){
      app.myShowToast('请先输入商品名称');
      return
    }
    this.getGoods(this.data.searchValue)
  },

  //点击商品
  clickPro(e){
    let that = this;
    if(e.target.dataset.type == 'btn'){
      if(e.target.dataset.num <= 0){return}
      wx.navigateTo({
        url: '/saleAct/pages/collage/details/index?id='+ e.target.dataset.id + '&activityId=' + that.data.activityId
      })
    }else if(e.target.dataset.id){
      wx.navigateTo({
        url: '/saleAct/pages/collage/productDetail/index?id='+ e.target.dataset.id + '&activityId=' + that.data.activityId
      })
    }
  },

  //切换tab
  clickTab(e){
    if(e.target.dataset.idx >= 0){
      this.data.currpage = 1;
      this.setData({
        list: [],
        isLoaded: false,
        noMore: false,
        showMore: true,
        tabIdx: e.target.dataset.idx,
        searchValue: ''
      })
      this.data.prodTypeId = e.target.dataset.id;
      this.getGoods()
    }
  },

  //生成海报
  creatPoster(){
    this.JoinStatistics();
    const child = this.selectComponent('#creatSharePoster');
    child.creatPoster(this.data.activityId,5);
  },

  //我的拼团商品
  goMyCollages(){
    wx.navigateTo({
      url: '/saleAct/pages/collage/orders/index?activityId=' + this.data.activityId,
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
      this.getGoods();
    }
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
    that.setData({
      activityId: (options && options.id) || ''
    })
    that.store.data.activityId = (options && options.id) || that.store.data.activityId;
    that.store.data.inviteOpenid = (options && options.inviteOpenid) || that.store.data.inviteOpenid;
    app.checkLogin(function(){
      if(options){
        app.addActVisit(options.id, that.store.data.openid)
        if(options.inviteOpenid && options.id){
          app.addShareClick({
            activityId: options.id,
            invitedOpenid: options.inviteOpenid,
            type: 7
          })
        }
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
      that.getActDetail();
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
    var _path = '/pages/home/index?redirectUrl=' + encodeURIComponent("/saleAct/pages/collage/index/index") + '&id=' + that.data.activityId + '&inviteOpenid=' + that.store.data.openid + (that.store.data.userInfo.storeId ? '&storeId=' + that.store.data.userInfo.storeId : '');
 
    return {
      title: that.data.shareTitle,
      path: _path,
      imageUrl: that.data.shareImage || that.store.data.siteResources.shareImg
    }
  }
})