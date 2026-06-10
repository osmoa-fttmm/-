import create from '../../utils/create'
import store from '../../store/index'
import subapi from '../../api/subapi'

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
    'openid'
  ],

  /**
   * 页面的初始数据
   */
  data: {
    titleBg: '',
    title: '',
    allpages: 1,
    currpage: 1,
    pagesize: 10,
    type: '1',
    lists: [],
    isLoaded: false,
    showMore: false,    //显示底部加载提示
    noMore: false,      //没有更多
    scrollTopNum: '',
    isSkeleton: true,   //显示骨架屏
    pageReady: false,    //分步入场动效
    platform:{
      isIos:false,
    }
  },

  //回顶部
  goScrollTop() {
    this.setData({
      scrollTopNum: 0
    })
  },

  //获取详情
  getBrandListDetail(id){
    let that = this;
    subapi.brands.getBrandListDetail({id:id}).then(function(res){
      if(res.err == 0){
        that.setData({
          titleBg: res.data.insideChart + '' || '',
          title: res.data.title || that.data.title
        })
      }else{
        app.myShowToast(res.msg);
      }
    })
  },

  //获取列表
  getnewsList(type){
    let that = this;
    subapi.brands.getnewsList({
      currpage: that.data.currpage,
      pagesize: that.data.pagesize,
      brandType: type,
      storyStatus: 1
    }).then(function (res) {
      if (res.err == 0) {
        that.data.allpages = res.data.pages;
        let arr = [];
        let startIndex = that.data.lists.length;
        for(let i=0;i<res.data.list.length;i++){
          arr.push({
            id: res.data.list[i].id || '',
            img: res.data.list[i].coverImage || '',
            title: res.data.list[i].title,
            viewNum: res.data.list[i].clickCount,
            delay: ((startIndex + i + 1) * 80) + 'ms'
          })
        }
        that.setData({
          lists: that.data.lists.length > 0 ? that.data.lists.concat(arr) : arr,
          showMore: false,
          isLoaded: true,
          isSkeleton: false
        })
        // 延迟触发分步入场动效
        if (!that.data.pageReady) {
          setTimeout(function() {
            that.setData({ pageReady: true })
          }, 80)
        }
      } else {
        app.myShowToast(res.msg);
      }
    })
  },

  //加载更多
  getMore() {
    if(!this.data.isLoaded){return};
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
      this.getnewsList(this.data.type);
    }
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    let that = this;
    if(options){
      that.setData({
        type: options.type
      })
      app.checkLogin(function () {
        that.getBrandListDetail(options.id);
        that.getnewsList(options.type);
      })
    }
    let isIos = that.store.data.isIos;
    that.setData({
      platform: {
        isIos: isIos
      }
    })
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function () {

  }
})