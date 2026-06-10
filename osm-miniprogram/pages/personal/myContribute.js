import create from '../../utils/create'
import store from '../../store/index'
import subapi from '../../api/subapi'
const moment = require('../../utils/moment.min.js')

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
    'siteResources'
  ],
  data: {
    currpage: 1,
    pagesize: 10,
    allPages: 1,
    isLoaded: false,
    showMore: false,    //显示底部加载提示
    noMore: false,      //没有更多
    lists: [],
    pageTitle: '我的笔记',
    routeFlag: false,       //新建页面是否加入页面栈
    type: 0,                // 0 我的稿件   1 我的动态
  },
  //获取所有稿件列表
  getContributeList: function () {
    let that = this;
    let odata = {};
    odata.currpage = that.data.currpage;
    odata.pagesize = that.data.pagesize;
    odata.userId = that.store.data.openid;
    if(that.data.type == 1){odata.manuscriptStatus = 1};
    subapi.personal.getMyContributeList(odata).then(function (res) {
      if (res.err == 0) {
        // 上报埋点事件

        that.data.allPages = res.data.pages;
        let arr = [];
        for(let i=0; i<res.data.list.length;i++){
          arr.push({
            id: res.data.list[i].id,
            img: res.data.list[i].coverImage ? res.data.list[i].coverImage : res.data.list[i].picture.split(',')[0],
            title: res.data.list[i].title,
            time: moment(res.data.list[i].createAt).format('YYYY-MM-DD HH:mm'),
            statusId: res.data.list[i].manuscriptStatus,
            status: that.store.data.siteResources.articleStatus.find(function (item) { return item.id == res.data.list[i].manuscriptStatus}).name,
            link: res.data.list[i].manuscriptStatus == 1 ? '/pages/home/detail?id=' + res.data.list[i].id : '/pages/personal/newContribute?id=' + res.data.list[i].id
          })
        }
        that.setData({
          isLoaded: true,
          lists: that.data.lists.length > 0 ? that.data.lists.concat(arr) : arr,
          showMore: false
        })
      } else {
        app.myShowToast(res.msg);
      }
    })
  },

  // [perf] 合并 onLoad 中多次 setData 为单次调用，消除循环中的 setData
  onLoad: function (options) {
    let updateData = {}
    if(options && options.type == 1){
      updateData.type = 1
      updateData.pageTitle = '我的动态'
    }
    let _pages = getCurrentPages();
    let _routeFlag = false;
    for(let i=0;i<_pages.length;i++){
      if(_pages[i].route == 'pages/personal/newContribute'){
        _routeFlag = true;
        break;
      }
    }
    updateData.routeFlag = _routeFlag;
    this.setData(updateData)
  },

  onShow: function () {
    let that = this;
    app.checkLogin(function () {
      that.setData({
        currpage: 1,
        lists: []
      })
      that.getContributeList();
    });
  },
  
  /**
   * scroll-view 触底加载（ISSUE-128：页面禁滚 + 内部 scroll-view 滑动，原 onReachBottom 迁移到此）
   */
  getMore: function () {
    if(!this.data.isLoaded){return};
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
      this.getContributeList();
    }
  },

  onImgLoad(e) {
    const idx = e.currentTarget.dataset.idx;
    this.setData({ [`lists[${idx}]._loaded`]: true });
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function () {

  }
})