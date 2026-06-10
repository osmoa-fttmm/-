import create from '../../utils/create'
import store from '../../store/index'
import subapi from '../../api/subapi'
var wxParse = require('../../wxParse/wxParse.js');
const moment = require('../../utils/moment.min.js');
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
    'xcxVersion',
    'deviceModel',     //设备型号
  ],

  /**
   * 页面的初始数据
   */
  data: {
    authorInfos: {},
    bannerList: [],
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
    intoTime: '',                  //进入页面时间
    subKey: true,
    showPayDiv: false, //是否展示跳转按钮
    yzBuyPath: '', //跳转有赞微商城链接
    yzBuyDefaultPath:'#小程序://欧诗漫/Xk4AxfkVZt7nUMm', //默认跳转地址
    isScrolled: false, //是否滚动
  },
  // 返回上一页
  goBack() {
    wx.navigateBack();
  },
  // 监听页面滚动
  onPageScroll(e) {
    const scrollTop = e.scrollTop;
    const isScrolled = scrollTop > 50;
    if (this.data.isScrolled !== isScrolled) {
      this.setData({ isScrolled });
    }
  },
  //长按保存图片
  saveImgs(e) {
    app.saveImgs(e.target.dataset.imgsrc)
  },
  //获取详情
  getDetail(id){
    let that = this;
    that.setData({
      recomms: []
    })
    wx.showLoading({
      title: '加载中',
      mask: true
    })
    subapi.brands.getBrandProDetail({id:id}).then(function(res){
      if(res.err == 0){
  
        if(res.data){
          // 获取remark并进行判断处理
          var newRemark = res.data.remark ? res.data.remark : 'noData';
          if(newRemark.includes('yzBuy')){
            let pos = newRemark.indexOf(";");
            if(pos===-1){
              that.setData({ yzBuyPath:that.data.yzBuyDefaultPath });
            }else{
              let newPath = newRemark.substring(pos+1);
              that.setData({ yzBuyPath:newPath });
            }
            that.setData({ showPayDiv: true })
          }
          let _imgs = [];
          let arr = [];
          let _pics = res.data.picture.split(',');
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
          let _infos;
          if(res.data.fans){
            _infos = {
              id: res.data.fans.id,
              headimg: res.data.fans.headimgurl || '',
              name: res.data.fans.name || decodeURIComponent(res.data.fans.nickName),
              attentionId: that.store.data.openid,
              followedId: res.data.fans.openid,
              isFollow: false
            };
          }
          if (res.data.productsList && res.data.productsList.length > 0){
            for(let i=0;i<res.data.productsList.length;i++){
              arr.push({
                id: res.data.productsList[i].id,
                img: res.data.productsList[i].coverImage ? res.data.productsList[i].coverImage : res.data.productsList[i].picture.split(',')[0],
                title: res.data.productsList[i].title,
              })
            }
          }
          let _cont = res.data.content.replace(/\<p/gi, '<p class="p-txt"').replace(/(.jpg|.png|.gif|.webp)/gi, '$1');
          wxParse.wxParse('content', 'html', _cont, that, 15);
          that._prodId = res.data.id;
          that.setData({
            authorInfos: _infos || '',
            bannerList: _imgs,
            title: res.data.title,
            pageTitle: res.data.title,
            recomms: arr,
            showDiv: true
          })
          that.getFollowStatus(res.data.fans.openid)
          // 埋点
          // 获取品类名称（仅在id有值时调用）
          var _fetchSortNames = function() {
            if (res.data.topCategory) {
              mrzzapi.productsSort.getSortNameById({ id: res.data.topCategory }).catch(function() {})
            }
            if (res.data.secondarySort) {
              mrzzapi.productsSort.getSortNameById({ id: res.data.secondarySort }).catch(function() {})
            }
          }
          if(res.data.templateId){
            mrzzapi.template.getTemplateName({ templateId: res.data.templateId }).then(function() {
              _fetchSortNames()
            }).catch(function() {})
          }else{
            _fetchSortNames()
          }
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
    if (this.data.videocontext) {
      this.data.videocontext.stop();
    }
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

  //显示取消关注浮层
  showFollowPicker() {
    this.setData({
      followPicker: true
    })
  },

  //隐藏取消关注浮层
  hideFollowPicker() {
    this.setData({
      followPicker: false
    })
  },

  //确定取消关注
  cancelFollow() {
    let that = this;
    if(!that.data.subKey){return};
    that.data.subKey = false;
    let odata = {
      attentionId: that.store.data.openid,
      followedId: that.data.authorInfos.followedId,
      status: 2
    }
    subapi.home.setFollow(odata).then(function (res) {
      if (res.err == 0) {
        app.myShowToast('已取消关注', 'success');
        that.data.authorInfos.isFollow = false
        that.setData({
          authorInfos: that.data.authorInfos,
          followPicker: false
        })
      } else {
        app.myShowToast(res.msg);
      }
      that.data.subKey = true;
    })
  },

  //获取关注状态
  getFollowStatus(followedId) {
    let that = this;
    let odata = {
      attentionId: that.store.data.openid,
      followedId: followedId
    };
    subapi.personal.getFollowStatus(odata).then(function (res) {
      if (res.err == 0) {
        if (res.data.followStatus == 1){
          that.data.authorInfos.isFollow = true
        }else{
          that.data.authorInfos.isFollow = false
        }
        that.setData({
          authorInfos: that.data.authorInfos
        })
      } else {
        app.myShowToast(res.msg);
      }
    })
  },

  //停留时长监测
  stopTime(){
    let _time = Math.ceil((moment(new Date()).valueOf() - this.data.intoTime)/1000);
    app.addDurationForward(this._prodId, this.store.data.openid,_time,3);
  },

  //跳转并埋点
  goYzLink(){
    let that = this;
    // 先跳转
    wx.navigateToMiniProgram({
      shortLink: that.data.yzBuyPath,
      envVersion: 'release',
      success(res) {
        // 跳转成功再埋点
        wx.request({
          url: 'https://zfs.osmyxy.com/osm-api-data/api/v1/bp/addBp',
          method:'POST',
          data: {
            openid: that.store.data.openid,
            platform: "wx-mini-prod"+that.data.yzBuyPath,
            type:that._prodId
          },
          header:{
            'content-type': 'application/json'
          },
          enableHttp2: true,
          success(res){}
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
    let pages = getCurrentPages();
    let currPage = pages[pages.length - 1];
    app.checkLogin(function () {
      that.getDetail(currPage.options.id);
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
    
  }
})