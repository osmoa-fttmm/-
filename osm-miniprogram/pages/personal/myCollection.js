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
    isLoaded: false,
    showMore: false,    //显示底部加载提示
    noMore: false,      //没有更多
    allPages: 1,
    currpage: 1,
    pagesize: 10,
    lists: [],
    pageTitle: '我的收藏'
  },

  //获取列表
  getMyCollect() {
    let that = this;
    wx.showLoading({
      title: '加载中',
    })
    let odata = {};
    odata.currpage = that.data.currpage;
    odata.pagesize = that.data.pagesize;
    odata.userId = that.store.data.openid;
    subapi.personal.myCollect(odata).then(function (res) {
      if (res.err == 0) {
        // 上报埋点事件
 
        that.data.allPages = res.data.pages;
        let arr = [];
        if (res.data.list.length > 0) {
          for (let i = 0; i < res.data.list.length;i++){
            arr.push({
              id: res.data.list[i].id,
              img: res.data.list[i].coverImage ? res.data.list[i].coverImage : res.data.list[i].picture.split(',')[0],
              title: res.data.list[i].title,
              author: res.data.list[i].fans.name || decodeURIComponent(res.data.list[i].fans.nickName),
              status: res.data.list[i].manuscriptStatus
            })
          }
        }
        that.setData({
          isLoaded: true,
          lists: that.data.lists.length > 0 ? that.data.lists.concat(arr) : arr,
          showMore: false
        })
      } else {
        app.myShowToast(res.msg);
      }
      wx.hideLoading();
    })
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow: function () {
    let that = this;
    app.checkLogin(function () {
      that.setData({
        currpage:1,
        isLoaded: false,
        lists:[]
      })
      that.getMyCollect();
    });
  },

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom: function () {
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
      this.getMyCollect();
    }
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function () {

  }
})