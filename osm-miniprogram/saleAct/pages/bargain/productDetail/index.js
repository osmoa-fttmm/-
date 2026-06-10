import create from '../../../../utils/create'
import store from '../../../../store/index'
import subapi from '../../../../api/subapi'
import mrzzapi from '../../../../apimrzz/mrzzapi'
var wxParse = require('../../../../wxParse/wxParse.js');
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
    'xcxVersion',
    'deviceModel',     //设备型号
    'isWxChat'
  ],

  /**
   * 页面的初始数据
   */
  data: {
    authorInfos: {},
    bannerList: [],
    prodId: '',                   //产品id
    title: '',
    content: '',
    recomms: [],
    followPicker: false,          //取消关注浮层
    bannerIndex: 0,
    bannerShow: false,            //banner浮层
    showDiv: false,
    pageTitle: '',                //页面标题
    videocontext: null,           //视频元素
    videoHight: '',               //视频高度
    intoTime: '',                 //进入页面时间
    subKey: true,
    bargainkey: true,             //开始砍价开关
    activityId: '',               //活动id
    prodId: '',                   //产品id
    stockNumImage: '',            //剩余库存
    noCanJoin: false,          //不满足参与条件
    pageSource:'未定义来源',
    templatename: '', 
    activity_id: '',
    activity_name: '',
    template_id: '',
  },

  // 砍价事件埋点
  bargainEvent(activity_id,activity_name,template_id){
    let that = this;

  },

  // 发起砍价事件埋点
  bargainStartEvent(){
    let that = this;

  },

  //长按保存图片
  saveImgs(e) {
    app.saveImgs(e.target.dataset.imgsrc)
  },

  //获取详情
  getDetail(id){
    let that = this;
    let odata = {
      id: id,
      activityId: that.data.activityId
    };
    wx.showLoading({
      title: '加载中',
      mask: true
    })
    subapi.bargains.getBargainProDetail(odata).then(function(res){
      if(res.err == 0){
        if(res.data){
          let _imgs = [];
          let _pics = res.data.productBase.productPicture.split(',');
          if (res.data.video && that.store.data.xcxVersion == 'release'){
            _imgs.push({
              video: res.data.video
            })
          }
          for (let i = 0; i < _pics.length; i++) {
            _imgs.push({
              img: _pics[i]
            })
          }
          let _cont = res.data.productBase.productDetail.replace(/\<p/gi, '<p class="p-txt"').replace(/(.jpg|.png|.gif|.webp)/gi, '$1');
          wxParse.wxParse('content', 'html', _cont, that, 15);
          console.log(res.data)
          that.setData({
            bannerList: _imgs,
            prodId: res.data.id,
            title: res.data.productBase.productName,
            intros: res.data.productBase.productIntro,
            price: res.data.price,
            disPrice: res.data.disPrice,
            pageTitle: res.data.productBase.productName,
            stockNumImage: res.data.activitySub.stockNumImage,
            showDiv: true,
            activity_id: res.data.activity.id,
            activity_name: res.data.activity.title,
            template_id: res.data.activity.templateId,
            template_name: that.data.templatename,
          })  
          // 获取模板名称
          let _templateid = res.data.activity.templateId;
          mrzzapi.template.getTemplateName({ templateId: _templateid }).then(function(result) {
            that.setData({
              templatename: (result && result.data && result.data.templateName) || ''
            })
            that.bargainEvent(res.data.activity.id, res.data.activity.title, res.data.activity.templateId);
          }).catch(function() {})
          
          that.data.activityInfos = res.data.activity;
          if(app.checkJoinAct(res.data.activity,1)){ that.data.noCanJoin = true };
          app.checkCustomer(res.data.activity);
        }
      }else{
        app.myShowToast(res.msg);
      }
      wx.hideLoading()
    })
  },

  //获取当前banner
  getBannerIndex(e) {
    this.setData({
      bannerIndex: e.detail
    })
  },

  //获取banner视频尺寸
  videoLoaded(e) {
    this.setData({
      videoHight: Math.floor(750 / (e.detail.width / e.detail.height))
    })
  },

  //显示banner浮层
  showBannerLayer() {
    this.setData({
      bannerShow: true
    })
    this.data.videocontext = wx.createVideoContext('myvideo', this);
    if (this.data.bannerIndex == 0) {
      this.data.videocontext.play();
    }
  },

  //隐藏banner浮层
  hideBannerLayer() {
    this.data.videocontext.stop();
    this.setData({
      bannerShow: false
    })
  },

  //banner浮层切换图片
  changeBanner(e) {
    this.setData({
      bannerIndex: e.detail.current
    })
    if (e.detail.current != 0 && this.data.videocontext) {
      this.data.videocontext.pause();
    }
    this.selectComponent('#myBanner').setCurrent(e.detail.current)
  },

  //开始砍价
  startBargain(){
    let that = this;
    if(app.showDialog('砍价活动页')) { return };
    if(that.data.noCanJoin || !that.store.data.isWxChat) { app.noJoinDialog(); return };
    if(that.data.stockNumImage <= 0 || !that.data.bargainkey || app.actBinStore()){return}
    let odata = {
      activityId: that.data.activityId,
      haggleId: that.data.prodId,
      openid: that.store.data.openid
    };
    that.data.bargainkey = false;
    subapi.bargains.addBargainRecord(odata).then(function(res){
      if(res.err == 0){
        that.bargainStartEvent();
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

  /**
   * 生命周期函数--监听页面显示
   */
  onShow: function () {
    let that = this;
    that.data.intoTime = moment(new Date()).valueOf();
    let pages = getCurrentPages();
    let currPage = pages[pages.length - 1];
    that.data.activityId = currPage.options.activityId;
    // 如果options中有pageSource，则修改pageSource
    if (currPage.options.pageSource) {
      that.data.pageSource = currPage.options.pageSource;
    }

    app.checkLogin(function () {
      that.getDetail(currPage.options.id);
    })
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function () {
    
  }
})