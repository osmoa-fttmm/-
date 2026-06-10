import create from '../../utils/create'
import store from '../../store/index'
import subapi from '../../api/subapi'
import mrzzapi from '../../apimrzz/mrzzapi'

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
    allPages: 1,
    currpage: 1,
    pagesize: 12,
    classifys: [],
    classIndex: 0,
    topCategory: '',             //一级分类id
    secondarySort: '',           //二级分类id
    activeId: 0,
    rightLists: [],
    tagIdx:0,
    arrowUp: false,
    isLoaded: false,        //加载完毕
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

  // 前往产品详情页
  goProDetail(e) {
    console.log('goProDetail')
    console.log(e)
    let odata = {
      id: e.currentTarget.dataset.id,
    }
    // 获取该产品的一二级分类名称以及千人千面模板
    mrzzapi.fans.getProdDetails(odata).then(function(res){

      wx.navigateTo({
        url: '/pages/prod/proDetail?id=' + e.currentTarget.dataset.id,
        success: (result)=>{
          
        }
      });
    })

  },

  //获取分类
  getProdClass(){
    let that = this;
    subapi.brands.getProdClass({}).then(function(res){
      if(res.err == 0){
        let arr = [];
        let childArr = [];
        if(res.data.list.length>0){
          for (let i = 0; i < res.data.list.length; i++) {
            childArr = [];
            if (res.data.list[i].subList && res.data.list[i].subList.length>0){
              for (let j = 0; j < res.data.list[i].subList.length;j++){
                childArr.push({
                  id: res.data.list[i].subList[j].id,
                  pid: res.data.list[i].subList[j].parentId,
                  text: res.data.list[i].subList[j].sortName
                })
              }
              if (childArr.length > 0) {
                childArr.unshift({
                  id: '',
                  pid: res.data.list[i].id,
                  text: '全部'
                })
              }
            }
            arr.push({
              id: res.data.list[i].id,
              text: res.data.list[i].sortName,
              topImg: res.data.list[i].picture,
              link: res.data.list[i].link,
              childs: childArr
            })
          }
          that.setData({
            classifys: arr
          })
          that.data.topCategory = res.data.list[0].id;
          that.getBrandPro();
        } else {
          that.setData({ isSkeleton: false, isLoaded: true })
        }
      }else{
        that.setData({ isSkeleton: false })
        app.myShowToast(res.msg);
      }
    })
  },

  //获取产品
  getBrandPro: function () {
    let that = this;
    that.setData({
      isLoaded: false
    })
    wx.showLoading({
      title: '加载中',
      mask: true
    })
    let odata = {};
    odata.currpage = that.data.currpage;
    odata.pagesize = that.data.pagesize;
    odata.productsStatus = 1;
    odata.topCategory = that.data.topCategory;
    if(that.data.secondarySort){odata.secondarySort = that.data.secondarySort};
    subapi.brands.getBrandPro(odata).then(function(res){
      if (res.err == 0) {
        that.data.allPages = res.data.pages;
        let arr = [];
        let startIndex = that.data.rightLists.length;
        if(res.data.list.length > 0){
          for (let i = 0; i < res.data.list.length;i++){
            arr.push({
              id: res.data.list[i].id,
              name: res.data.list[i].title,
              img: res.data.list[i].coverImage ? res.data.list[i].coverImage : res.data.list[i].picture.split(',')[0],
              delay: ((startIndex + i) * 60) + 'ms'
            })
          }
        }
        that.setData({
          rightLists: that.data.rightLists.length > 0 ? that.data.rightLists.concat(arr) : arr,
          isLoaded: true,
          isSkeleton: false
        })
        // 延迟触发分步入场动效
        if (!that.data.pageReady) {
          setTimeout(function() {
            that.setData({ pageReady: true })
          }, 80)
        }
        setTimeout(function () {
          that.setData({
            showMore: false
          })
        }, 500)
      }else{
        that.setData({ isSkeleton: false })
        app.myShowToast(res.msg);
      }
      wx.hideLoading()
    })
  },

  //点击左侧分类
  onClickNav(e){
    let index = parseInt(e.currentTarget.dataset.index);
    this.setData({
      classIndex: index,
      tagIdx: 0,
      rightLists: [],
      showMore: false,
      pageReady: false
    })
    this.data.topCategory = this.data.classifys[index].id;
    this.data.secondarySort = '';
    this.data.currpage = 1;
    this.getBrandPro();
  },

  //展开更多右侧分类
  clickArrowUp(){
    this.setData({
      arrowUp: !this.data.arrowUp,
    })
  },

  //点击右侧分类
  clickChildTag(e){
    if(e.target.dataset.idx >= 0){
      this.setData({
        tagIdx: e.target.dataset.idx,
        rightLists: [],
        showMore: false,
        pageReady: false
      })
      this.data.topCategory = e.target.dataset.pid;
      this.data.secondarySort = e.target.dataset.id;
      this.data.currpage = 1;
      this.getBrandPro();
    }
  },

  //加载更多
  getMore() {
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
      this.getBrandPro()
    }
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    let that = this;
    app.checkLogin(function(){
      that.getProdClass()
    })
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