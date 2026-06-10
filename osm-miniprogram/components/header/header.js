import create from '../../utils/create'

//获取应用实例
const app = getApp()

create.Component({
  use: [
    'topLift',
    'logo',
    'siteResources',
    'headSearch'
  ],

  externalClasses: ['header-bg', 'title-style'],

  /**
   * 组件的属性列表
   */
  properties: {
    isArrow: {
      type: Boolean,
      value: false
    },
    headTitle: {
      type: String,
      value: '',
      observer: function (val) {
        this.changeTitle(val);
      }
    },
    backPageNo: {
      type: Number,
      value: 1
    },
    backPageUrl: {
      type:String,
      value: ''
    },
    hasBorder: {
      type: Boolean,
      value: false
    },
    customLogo: {
      type: String,
      value: ''
    }
  },

  /**
   * 组件的初始数据
   */
  data: {
    logoimg: '',
    top: '',
    headHeight: '',    //自定义header高度
    title: '',         //标题
    owidth: '',        //胶囊宽度
    oheight: '',       //胶囊高度
    twidth: '',        //标题宽度
    tmargin: '',      //标题左外边距
    isHomePage: false, //仅首页路由允许渲染搜索 icon，防止 headSearch 全局状态在跨 tab 时残留污染非首页
  },

  /**
   * 组件的方法列表
   */
  methods: {
    changeTitle(val){
      this.setData({
        title: val
      })
      if(this.store){ 
        this.store.data.topLift = (val || this.properties.customLogo) ? this.data.headHeight : Math.floor(this.data.windowW / (375 / 88))
      }
    },
    goHome(){
      wx.switchTab({
        url: '/pages/home/index',
        success: function (e) {
          var page = getCurrentPages().pop();
          if (page == undefined || page == null) return;
          app.globalData.linkParams = {};
          page.onLoad();
        }
      })
    },
    goBack(){
      this.triggerEvent('clickBack');
      let pages = getCurrentPages();
      if (pages.length == 1){
        wx.switchTab({
          url: '/pages/home/index'
        })
      }else{
        let currPage = pages[pages.length - 2];
        if (this.properties.backPageUrl && currPage.route != 'pages/home/index' && currPage.route != 'pages/home/topics' && currPage.route.indexOf('pages/activity') == -1){
          if(/\/index$/.test(this.properties.backPageUrl)){
            wx.switchTab({
              url: this.properties.backPageUrl
            })
          }else{
            wx.navigateTo({
              url: this.properties.backPageUrl
            })
          }
        }else{
          wx.navigateBack({
            delta: this.properties.backPageNo
          })
        }
      }
    },
    goTop(){
      if(wx.pageScrollTo){
        wx.pageScrollTo({
          scrollTop: 0,
          duration: 500
        })
      }
      this.triggerEvent('goScrollTop')
    }
  },
  ready() {
    let vm = this;
    const isHome = getCurrentPages()[getCurrentPages().length - 1].route == 'pages/home/index'
    vm.setData({ isHomePage: isHome })
    if(!isHome){
      vm.store.data.headSearch = false
    }
    app.checkLogin(function(){
      vm.setData({
        logoimg: vm.store.data.logo || vm.store.data.siteResources.logo
      })
      const ev = wx.getWindowInfo();
      // 获取右上角胶囊的位置信息
      const info = wx.getMenuButtonBoundingClientRect();
      vm.data.windowW = ev.windowWidth;
      vm.setData({
        top:  info.top  /  (ev.windowWidth  /  750),
        owidth: info.width,
        oheight: info.height,
        twidth: info.left - info.width - (ev.windowWidth - info.right),
        tmargin: ev.windowWidth - info.right,
        headHeight: info.top + info.height + 10
      })
      vm.store.data.topLift = (vm.data.title || vm.properties.customLogo) ? info.top + info.height + 10 : Math.floor(ev.windowWidth/(375/88))
    })
  },
  pageLifetimes: {
    show(){
      if (this.store) { 
        this.store.data.topLift = (this.data.title || this.properties.customLogo) ? this.data.headHeight : Math.floor(this.data.windowW / (375 / 88))
      }
    }
  }
})