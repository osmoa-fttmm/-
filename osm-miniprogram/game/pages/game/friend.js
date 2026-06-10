import create from '../../../utils/create'
import store from '../../../store/index'
import mrzzapi from '../../../apimrzz/mrzzapi'
import subapi from '../../../api/subapi'

//获取应用实例
const app = getApp()

create.Page(store, {
  use: [],
  /**
   * 页面的初始数据
   */
  data: {
    friendopenid: '',        // 当前用户openid
    friendnickname: '',      // 当前用户昵称
    isTrends: false,          // 是否显示动态
    isNotice: false,          // 是否显示公告
    isOwner: false,           // 是否为所有者
    ismore: false,            // 是否显示更多
    isMussel: false,          // 是否显示贝壳
    isAdopting: true,        // 是否已领养
    canAdoptClamList: [],     // 可领养的贝壳列表
    adoptCalmId: '',          // 当前领养的贝壳id
    clamDetail: {},           // 当前领养的贝壳详情
    status: "0",              // 贝壳状态 1喂养中 2完成喂养 3完成奖励兑换
    algaeQuantity: 0,         // 藻类数量
    sunQuantity: 0,           // 太阳数量
    dynamicPageSize: 10,      // 动态分页大小
    dynamicList: [],          // 动态列表
    dynamicPage: 1,           // 动态页码
    dynamicPages: 1,          // 动态总页数
    dynamicType: [
      { name: "喂食阳光", value: "1" },
      { name: "喂食藻类", value: "2" },
      { name: "帮好友投喂阳光", value: "3" },
      { name: "帮好友投喂藻类", value: "4" },
      { name: "领养珍珠蚌", value: "5" },
    ],
    isShowDynamicList: false, // 是否显示动态列表

    noticeList: [],          // 公告列表
    noticePage: 1,           // 公告页码
    noticePages: 1,          // 公告总页数
    noticePageSize: 10,      // 公告分页大小
    noticeLoadText: '没有更多了~',
    isShowNoticeList: false,  // 是否显示公告列表
    processLength: 32,         // 进度条长度
    maxProcessLength: 118,      // 进度条最大长度
    currentProcess: 32,          // 当前进度
    isSkeleton: true,           // 是否显示骨架屏
    platform: {},               // 平台
    showPage: false,            // 是否显示页面
    musselImage:"https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/6b74b7d9-1f33-42a2-8722-fbe65e391b67.png",
    isFriendList: false,        // 是否显示好友列表
    friendPageSize: 10,         // 好友分页大小
    friendPage: 1,              // 好友页码
    friendPages: 1,             // 好友总页数
    friendList: [],               // 好友列表
    friendLoadText: '没有更多了~', // 好友加载文案
    sunImage: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/1ec952ec-ecf9-482b-9d5f-2193e589081a.png',
    feedImage: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/275182e5-7517-4c83-a817-3b56b6abca55.png',
    canFeed: false,                // 是否可以投喂
    canSun: false,                 // 是否可以投喂阳光
  },

  goFriend(e){
    let that = this;
    let friendopenid = e.currentTarget.dataset.friendopenid;
    let nickname = e.currentTarget.dataset.nickname;
    wx.navigateTo({
      url: '/game/pages/game/friend?friendopenid=' + friendopenid + '&nickname=' + nickname,
    })
  },

  // 查看当前好友今天是否投喂过
  loadUserFeedFollow(){
    let that = this;
    // type 1 阳光 2 藻类
    let odata = {
      adoptId : that.data.adoptCalmId,
      friendOpenid : that.data.friendopenid,
      openid : that.store.data.userInfo.openid,
    }
    subapi.clamGame.loadUserFeedFollow(odata).then(function (res) {
      if (res.err == 0) {
        that.setData({
          canFeed: res.data.canFeed,
          canSun: res.data.canSun,
        })
      } else {
        app.myShowToast(res.msg);
      }
    })
  },

  // 返回主页
  goBack() {
    wx.navigateTo({
      url: '/game/pages/game/index'
    })
  },

  // 获取用户养蚌记录
  // getUserAdoptingList
  getUserAdoptingList() {
    let that = this;
    let odata = {
      openid: that.data.friendopenid
    }
    subapi.clamGame.getUserAdoptingList(odata).then(function (res) {
      if (res.err == 0) {
        if (res.data == {} || res.data == null) {
        app.myShowToast('该用户未领养珍珠蚌');

          that.setData({
            isAdopting: false,
            isSkeleton: false
          })
          // go game/pages/game/index
          wx.navigateTo({
            url: '/game/pages/game/index'
          })
        } else {
          let currentProcess = 32;
          let add = (that.data.maxProcessLength - that.data.processLength) * (res.data.aggregateNumber / res.data.experienceNumber);
          currentProcess = currentProcess + add;
          that.setData({
            isAdopting: true,
            adoptCalmId: res.data.id,
            clamDetail: res.data,
            status: res.data.status,
            currentProcess: currentProcess,
            isSkeleton: false
          })
          that.loadClamGameStageByClamId();
          that.loadUserFeedFollow();
        }
      } else {
        app.myShowToast(res.msg);
      }
    })
  },


  // 投喂物品
  feedItem(e) {
    let that = this;
    let type = e.currentTarget.dataset.type;
    // if type = '1' 投喂阳光 ,check canSun
    // if type = '2' 投喂藻类 ,check canFeed
    if (type == '1' && !that.data.canSun) {
      app.myShowToast('不能投喂更多');
      return;
    }
    if (type == '2' && !that.data.canFeed) {
      app.myShowToast('不能投喂更多');
      return;
    }
    let odata = {
      adoptId: that.data.adoptCalmId,
      openid: that.store.data.userInfo.openid,
      friendOpenid: that.data.friendopenid,
      type: type
    }
    subapi.clamGame.feedItem(odata).then(function (res) {
      if (res.err == 0) {
        app.myShowToast('助力成功');
        // 重新获取用户养蚌记录
        that.getUserAdoptingList();
        // that.userKnapsack();
      } else if (res.err == 507) {
        app.myShowToast('今日次数已用完');

      } else {
        app.myShowToast(res.msg);
      }

    })
  },


  //初始化
  init() {
    let that = this;
    that.setData({
      showPage: true
    })
    that.getUserAdoptingList();
    // 设置页面名称
    wx.setNavigationBarTitle({
      title: that.data.friendnickname + '的珍珠蚌'
    })
  },

  // 获取珍珠蚌不同阶段
  loadClamGameStageByClamId() {
    let that = this;
    let odata = {
      id: that.data.clamDetail.clamId,
    }
    subapi.clamGame.loadClamGameStageByClamId(odata).then(function (res) {
      if (res.err == 0) {
        let musselImage = res.data.musselImage;
        // 如果clamDetail.stagesIndex 与 res.data[].indexNo相等，则设置musselImage = res.data[].musselImage
        res.data.forEach(element => {
          if (that.data.clamDetail.stagesIndex == element.indexNo) {
            musselImage = element.image;
          }
        });
        that.setData({
          musselImage: musselImage
        })
      } else {
        app.myShowToast(res.msg);
      }
    })
  },

  // 展示好友列表
  showFriendList() {
    let that = this;
    that.setData({
      isFriendList: true
    })
    that.loadFansFollowPageList();
  },

  // 获取好友列表
  loadFansFollowPageList() {
    let that = this;
    let odata = {
      currpage: that.data.friendPage,
      pagesize: that.data.friendPageSize
    }
    subapi.clamGame.loadFansFollowPageList(odata).then(function (res) {
      if (res.err == 0) {
        that.setData({
          friendList: res.data.list,
          friendPages: res.data.pages,
          friendLoadText: res.pages > that.data.friendPage ? '点击加载更多~' : '没有更多了~',
        })
      } else {
        app.myShowToast(res.msg);
      }
    })
  },

  // 获得更多好友
  getMoreFriend() {
    let that = this;
    if (that.data.friendPage >= that.data.friendPages) {
      that.setData({
        friendLoadText: '没有更多了~'
      })
      return;
    }
    that.setData({
      friendPage: that.data.friendPage + 1
    })
    that.loadFansFollowPageList();
  },

  // 关闭好友列表
  closeShowFriendList() {
    let that = this;
    that.setData({
      isFriendList: false,
      friendList: [],
      friendPages: 1,
      friendPage: 1,
    })
  },


  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    let that = this;
    let isIos = that.store.data.isIos;
    that.setData({
      platform: {
        isIos: isIos
      },
      showPage: false
    })
    if(options && options.friendopenid && options.nickname){
      that.setData({
        friendopenid:options.friendopenid,
        friendnickname:options.nickname
      })
    }
  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady() {

  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {
    let that = this;
    app.checkLogin(function () {
      that.init();
    })
  },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide() {

  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload() {

  },


})