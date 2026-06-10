import create from '../../../utils/create'
import store from '../../../store/index'
import subapi from '../../../api/subapi'
import mrzzapi from '../../../apimrzz/mrzzapi'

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
  ],

  /**
   * 页面的初始数据
   */
  data: {
    pageTitle: '搜索',
    tagList: [],           //热门标签
    initSearchTxt: '',     //默认搜索词
    searchTxt: '',         //输入搜索词
    isSearch: false,       //显示搜索结果
    isLoaded: false,        //加载完毕
    showMore: false,        //显示底部加载提示
    noMore: false,          //没有更多
    typeChange: true,
    isMinH: false,          //瀑布流容器最小高度
    partUpdate: false,      //瀑布流点赞状态局部更新
    tabList: [              //搜索结果分类
      {
        id: '111',
        name: '全部'
      },
      {
        id: '111',
        name: '最新'
      },
      {
        id: '111',
        name: '官方'
      },
      {
        id: '111',
        name: '用户'
      },
      {
        id: '111',
        name: '话题'
      }
    ],
    resultList: [],
    showTab: true,
    tabIdx: 0,
    subKey: true,
    followOpenid: '',             //点击关注的用户
    followPicker: false,          //取消关注浮层
    followKey: true,
    followPage: '',               //点击的用户是第几页的
    followIndex: '',              //点击的用户是第几个
    trackSearchType: '直接搜索',           //搜索类型
  },

  //返回
  goback(){
    if(this.data.isSearch){
      this.searchId = [];
      this.setData({
        isSearch: false,
        searchTxt: '',
      })
      return
    }
    wx.navigateBack({
      delta: 0,
    })
  },

  // 埋点
  pointerEvent(e){

    wx.navigateTo({
      url: '/pages/home/detail/index?id=' + e.currentTarget.dataset.id,
    })

   
  },

  //获取搜索词
  getSearchText(e){
    this.data.searchTxt = e.detail.value,
    this.searchId = ''
  },

  //新增关键字搜索的记录
  addSearchKeywords(){
    subapi.home.addSearchKeywords({
      keywords: this.data.searchTxt,
      openid: this.store.data.openid,
      type: 1
    }).then(function(res){
      if(res.err == 0){

      }else{
        app.myShowToast(res.msg);
      }
    })
  },

  //点击搜索
  clickSearch(e){

    this.currpage = 1;
    this.allpages = 1;
    this.setData({
      isSearch: true,
      showTab: false,
      resultList: [],
      typeChange: true
    })
    if(e.target.dataset.id){

      this.searchId = e.target.dataset.id.split(',');
      this.setData({
        searchTxt: e.target.dataset.name,
        trackSearchType: '热门标签'
      })
    }else{

      if(!this.data.searchTxt){
        this.searchId = this.initSearchId;
        this.setData({
          searchTxt: this.data.initSearchTxt,
          trackSearchType: '直接搜索'
        })
      }else{
        this.setData({
          trackSearchType: '直接搜索'
        })
      }

    }
    this.addSearchKeywords();
    switch(this.data.tabIdx){
      case 0:
        this.getList(2);
        break;
      case 1:
        this.getList(3);
        break;
      case 2:
        this.getList(4);
        break;
      case 3: 
        this.getSearchUser();
        break;
      case 4: 
        this.getTopicList();
        break;
    }
  },

  //热门标签
  getTags: function (){
    let that = this;
    subapi.personal.getTags({}).then(function(res){
      if(res.err == 0){
        let arr = [];
        if(res.data.list.length > 0){
          for(let i=0;i<res.data.list.length;i++){
            arr.push({
              id: res.data.list[i].id,
              name: res.data.list[i].themeName,
            })
          }
          // arr 保留最多10个
          if(arr.length > 10){
            arr = arr.slice(0,10);
          }
          that.initSearchId = arr[0].id.split(',');
          that.setData({
            tagList: arr,
            initSearchTxt: arr[0].name,
            showTab: true
          })
        }
      }else{
        app.myShowToast(res.msg);
      }
    })
  },

  //切换tab
  clickTab(e){
    let that = this;
    if(e.target.dataset.id){
      that.currpage = 1;
      that.allpages = 1;
      that.pagesize = 9;
      that.setData({
        tabIdx: e.target.dataset.index,
        resultList: [],
        isLoaded: false,
        showMore: false,
        typeChange: true
      })
      switch(e.target.dataset.index){
        case 0:
          that.getList(2);
          break;
        case 1:
          that.getList(3);
          break;
        case 2:
          that.getList(4);
          break;
        case 3: 
          that.getSearchUser();
          break;
        case 4: 
          that.getTopicList();
          break;
        default:
          break;
      }
    }
  }, 

  //搜索稿件
  getList(type){
    let that = this;
    // 添加搜索事件

    if(!that.data.subKey){return};
    that.data.subKey = false;
    let odata = {};
    odata.type = type;
    odata.pagesize = that.pagesize;
    odata.currpage = that.currpage;
    if (that.searchId.length > 0 ) { odata.themeIdList = that.searchId};
    if (!that.searchId.length > 0 && that.data.searchTxt) { odata.queryWord = that.data.searchTxt };
    mrzzapi.contribution.getPageList(odata).then(function(res){
      if (res.err == 0) {
        let arr = [];
        if (res.data.list.length > 0) {

          for (let i=0;i<res.data.list.length;i++){
            arr.push({
              id: res.data.list[i].id,
              recommend: res.data.list[i].recommend,
              img: res.data.list[i].coverImage ? res.data.list[i].coverImage : res.data.list[i].picture.split(',')[0],
              title: res.data.list[i].title,
              headimg: res.data.list[i].headimgurl || that.store.data.siteResources.defaultAvatar,
              name: res.data.list[i].nickName || '注销用户',
              praise: res.data.list[i].praise,
              praiseStatus: res.data.list[i].voteStatus
            })
          }
        }else{

        }
        that.allpages = res.data.pages;
        that.setData({
          isLoaded: true,
          ['resultList[0]']: arr,
          typeChange: false,
          showTab: true
        })
      }else{
        app.myShowToast(res.msg);
      }
      that.data.subKey = true
    })
  },

  //搜索用户
  getSearchUser(){
    let that = this;
    if(!that.data.subKey){return};
    that.data.subKey = false;
    let odata = {
      currpage: that.currpage,
      pagesize: that.pagesize,
      nickName: that.data.searchTxt
    }
    subapi.home.getSearchUser(odata).then(function(res){
      if(res.err == 0){
        that.allpages = res.data.pages;
        let arr = [];
        let datas = res.data.list || [];
        if(datas.length > 0){
          datas.forEach(item => {
            item.pindex = that.currpage - 1;
            arr.push(item)
          });
        }
        that.setData({
          ['resultList['+(that.currpage-1)+']']: arr,
          isLoaded: true,
          showTab: true
        })
      }else{
        app.myShowToast(res.msg);
      }
      that.data.subKey = true;
    })
  },

  //搜索话题
  getTopicList(){
    let that = this;
    subapi.home.getTopicList({
      currpage: that.currpage,
      pagesize: that.pagesize,
      title: that.data.searchTxt
    }).then(function(res){
      if(res.err == 0){
        that.allpages = res.data.pages;
        that.setData({
          ['resultList['+(that.currpage-1)+']']: res.data.list.length > 0 ? res.data.list : [],
          isLoaded: true,
          showTab: true
        })
      }else{
        app.myShowToast(res.msg);
      }
    })
  },

  //加载更多
  getMore: function(){
    if(!this.data.isLoaded){return};
    if (this.currpage >= this.allpages) {
      this.setData({
        showMore: true,
        noMore: true
      })
    } else {
      this.setData({
        isLoaded: false,
        showMore: true,
        noMore: false,
        typeChange: false
      })
      this.currpage++;
      switch(this.data.tabIdx){
        case 0:
          this.getList(2);
          break;
        case 1:
          this.getList(3);
          break;
        case 2:
          this.getList(4);
          break;
        case 3: 
          this.getSearchUser();
          break;
        case 4: 
          this.getTopicList();
          break;
      }
    }
  },

  //隐藏取消关注浮层
  hideFollowPicker() {
    this.setData({
      followPicker: false
    })
  },

  //点击关注按钮
  clickFollow(e){
    this.data.followPage = e.currentTarget.dataset.pidx;
    this.data.followIndex = e.currentTarget.dataset.idx;
    if(e.currentTarget.dataset.status == 1){
      this.setData({
        followPicker: true,
      })
      this.data.followOpenid = e.currentTarget.dataset.userid
    }else{
      this.sureFollow(e.currentTarget.dataset.userid, 1);
    }
  },
  //确认取消关注
  cancelFollow(){
    this.sureFollow(this.data.followOpenid, 2);
  },

  //关注、取消关注
  sureFollow(followedId,status){
    let that = this;
    if(!that.data.followKey){return};
    that.data.followKey = false;
    let odata = {
      attentionId: that.store.data.openid,
      followedId: followedId,
      status: status
    }
    subapi.home.setFollow(odata).then(function (res) {
      if (res.err == 0) {
        app.myShowToast(status == 1 ? '关注成功' : '已取消关注', 'success');
        that.setData({
          followPicker: false,
          ['resultList['+that.data.followPage+']['+that.data.followIndex+'].followStatus']: status
        })
      } else {
        app.myShowToast(res.msg);
      }
      that.data.followKey = true;
    })
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    let that = this;
    // 非渲染变量初始化（不走 setData）
    that.currpage = 1;
    that.allpages = 1;
    that.pagesize = 9;  // 非渲染变量，不走 setData
    that.initSearchId = [];
    that.searchId = [];
    app.checkLogin(function(){
      that.getTags();
    })
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow: function () {
    this.setData({
      partUpdate: !this.data.partUpdate,
    })
  },

  onTopicImgLoad(e) {
    const { pidx, tidx, ridx } = e.currentTarget.dataset;
    this.setData({ [`resultList[${pidx}][${tidx}].recordList[${ridx}]._loaded`]: true });
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function () {

  }
})