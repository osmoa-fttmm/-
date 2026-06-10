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
    musselImage: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/6b74b7d9-1f33-42a2-8722-fbe65e391b67.png",
    isFriendList: false,        // 是否显示好友列表
    friendPageSize: 10,         // 好友分页大小
    friendPage: 1,              // 好友页码
    friendPages: 1,             // 好友总页数
    friendList: [],               // 好友列表
    friendLoadText: '没有更多了~', // 好友加载文案
    sunImage: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/1ec952ec-ecf9-482b-9d5f-2193e589081a.png',
    feedImage: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/275182e5-7517-4c83-a817-3b56b6abca55.png',
    isShowTask: false,            // 是否显示任务
    shareTitle: '一起来养蚌', // 分享标题
    sharePath: '/game/pages/game/index', // 分享路径
    shareImageUrl: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/7a3005b4-452f-4e7c-b2e4-6e78713793f5.jpg', // 分享图片
    posterTitle: '一起来养蚌', // 海报标题
    posterPath: '/game/pages/game/index', // 海报路径
    posterImageUrl: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/ccc81400-8c51-48a0-8a65-a39bb5ceb83e.jpg', // 海报图片
    isFeeding: false,           // 是否正在喂养
  },

  /**
   * 页面onShow时触发
   * 1、登录日志记录
   * 2、获取用户养蚌记录,如果有，转6，如果无，转3
   * 3、获取当前可领取的珍珠蚌
   * 4、领养珍珠蚌，转2
   * 5、查询用户背包
   */

  // 1、登录日志记录
  loginClamGame() {
    console.log('登录贝壳游戏')
    let that = this;
    let odata = {
      openId: that.store.data.userInfo.openid
    }
    subapi.clamGame.loginClamGame(odata).then(function (res) {
      if (res.err == 0) {
        console.log('登录成功')
        that.getUserAdoptingList();
      } else {
        app.myShowToast(res.msg);
      }
    })
  },

  // 2、获取用户养蚌记录
  // getUserAdoptingList
  getUserAdoptingList() {
    console.log('查询用户是否有养蚌记录')
    let that = this;
    let odata = {
      openid: that.store.data.userInfo.openid
    }
    subapi.clamGame.getUserAdoptingList(odata).then(function (res) {
      if (res.err == 0) {
        console.log('查询用户是否有养蚌记录成功')
        console.log(res.data)

        // 如果res.data为[],则转3，并且设置isAdopting为false
        if (res.data == {} || res.data == [] || res.data == null || res.data == undefined || res.data == '') {
          that.setData({
            isAdopting: false,
            isSkeleton: false
          })
          that.getMpClamList();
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
          that.userKnapsack();
          that.loadClamGameStageByClamId();
        }
      } else {
        app.myShowToast(res.msg);
      }
    })
  },

  // 3、如果无养蚌记录，获取当前可领取的珍珠蚌
  // getMpClamList
  getMpClamList() {
    console.log('无养蚌记录，获取当前可领取的珍珠蚌列表')
    let that = this;
    let odata = {}
    subapi.clamGame.getMpClamList(odata).then(function (res) {
      if (res.err == 0) {
        console.log('获取可领取的珍珠蚌列表成功')
        console.log(res.data)
        that.setData({
          canAdoptClamList: res.data
        })
      } else {
        app.myShowToast(res.msg);
      }
    })
  },

  // 4、领养珍珠蚌
  // adoptClam
  adoptClam(e) {
    let that = this;
    let odata = {
      id: e.currentTarget.dataset.id,
    }
    subapi.clamGame.adoptClam(odata).then(function (res) {
      if (res.err == 0) {
        console.log('领养成功')
        that.setData({
          isAdopting: true
        })
        that.getUserAdoptingList();
      } else {
        app.myShowToast(res.msg);
      }
    })
  },


  // 5、查询用户背包
  // userKnapsack
  userKnapsack() {
    console.log('查询用户背包')
    let that = this;
    let odata = {}
    subapi.clamGame.userKnapsack(odata).then(function (res) {
      if (res.err == 0) {
        that.setData({
          algaeQuantity: res.data.algaeQuantity,
          sunQuantity: res.data.sunQuantity,
          isFeeding: false
        })
      } else {
        app.myShowToast(res.msg);
      }
    })
  },

  // 投喂物品
  feedItem(e) {
    let that = this;
    if (that.data.isFeeding) {
      app.myShowToast('喂养中');
      return;
    }
    let number = e.currentTarget.dataset.number;
    if (number == 0) {
      app.myShowToast('数量不足');
      return;
    }
    let odata = {
      adoptId: that.data.adoptCalmId,
      openid: that.store.data.userInfo.openid,
      type: e.currentTarget.dataset.type
    }
    that.setData({
      isFeeding: true
    })
    subapi.clamGame.feedItem(odata).then(function (res) {
      if (res.err == 0) {
        app.myShowToast('经验+' + res.data);
        // 重新获取用户养蚌记录
        that.getUserAdoptingList();
      } else if (res.err == 507) {
        app.myShowToast('今日次数已用完');

      } else {
        app.myShowToast(res.msg);
      }

    })
  },

  // 获取动态列表
  getUserDynamicPageList() {
    let that = this;
    if (that.data.dynamicPage > that.data.dynamicPages) {
      that.setData({
        dynamicNoticeLoadText: '没有更多了~'
      })
      return;
    }

    // dynamicPageSize: 10,      // 动态分页大小
    // dynamicList: [],          // 动态列表
    // dynamicPage: 1,           // 动态页码
    // dynamicPages: 1,          // 动态总页数
    let odata = {
      currpage: that.data.dynamicPage,
      pagesize: that.data.dynamicPageSize,
      adoptId: that.data.adoptCalmId
    }


    subapi.clamGame.getUserDynamicPageList(odata).then(function (res) {
      if (res.err == 0) {
        console.log('获取动态列表成功')
        let dynamicList = res.data.records;
        // 构建动态文案
        dynamicList.forEach(element => {
          let content = '';
          if (element.operateType == '1') {
            content = '喂食阳光，经验+' + element.experienceNumber;
          } else if (element.operateType == '2') {
            content = '喂食藻类，经验+' + element.experienceNumber;
          } else if (element.operateType == '3') {
            content = '帮好友投喂阳光';
          } else if (element.operateType == '4') {
            content = '帮好友投喂藻类';
          } else if (element.operateType == '5') {
            content = '领养珍珠蚌';
          }
          element.content = content;
        });

        that.setData({
          isShowDynamicList: true,
          dynamicList: that.data.dynamicList.concat(dynamicList),
          dynamicPages: res.data.pages,
          dynamicNoticeLoadText: res.data.pages > that.data.dynamicPage ? '点击加载更多~' : '没有更多了~',
        })
        console.log(res.pages)
      } else {
        app.myShowToast(res.msg);
      }
    })
  },

  // 关闭动态列表
  closeShowDynamicList() {
    let that = this;
    that.setData({
      isShowDynamicList: false,
      dynamicList: [],
      dynamicPages: 1,
      dynamicPage: 1,

    })
  },

  // 获取更多动态
  getMoreLog() {
    let that = this;
    console.log('dynamicPage', that.data.dynamicPage)
    console.log('dynamicPages', that.data.dynamicPages)
    if (that.data.dynamicPage >= that.data.dynamicPages) {
      that.setData({
        dynamicNoticeLoadText: '没有更多了~'
      })
      console.log('没有更多了')
      return;
    }
    that.setData({
      dynamicPage: that.data.dynamicPage + 1
    })
    console.log('获取更多')
    that.getUserDynamicPageList();
  },

  // 获取公告列表
  // getNoticePageList
  getNoticePageList() {
    let that = this;
    if (that.data.noticePage > that.data.noticePages) {
      that.setData({
        noticeLoadText: '没有更多了~'
      })
      return;
    }
    // noticeList: [],          // 公告列表
    // noticePage: 1,           // 公告页码
    // noticePages: 1,          // 公告总页数
    let nowTime = new Date().getTime();
    let odata = {
      currpage: that.data.noticePage,
      pagesize: that.data.noticePageSize,
      status: '1',
      startTime: nowTime,
    }
    subapi.clamGame.getNoticePageList(odata).then(function (res) {
      if (res.err == 0) {
        console.log('获取公告列表成功')
        that.setData({
          isShowNoticeList: true,
          noticeList: that.data.noticeList.concat(res.data.list),
          noticePages: res.data.pages,
          noticeLoadText: res.pages > that.data.noticePage ? '点击加载更多~' : '没有更多了~',
        })
      } else {
        app.myShowToast(res.msg);
      }
    })
  },

  // 关闭公告列表
  closeShowNoticeList() {
    let that = this;
    that.setData({
      isShowNoticeList: false,
      noticeList: [],
      noticePages: 1,
      noticePage: 1,
    })
  },

  // 获取更多公告
  getMoreNotice() {
    let that = this;
    if (that.data.noticePage >= that.data.noticePages) {
      that.setData({
        noticeLoadText: '没有更多了~'
      })
      return;
    }
    that.setData({
      noticePage: that.data.noticePage + 1
    })
    that.getNoticePageList();
  },

  // 返回首页
  goHome() {
    wx.switchTab({
      url: '/pages/home/index',
    });
  },

  //初始化
  init() {
    let that = this;
    that.setData({
      showPage: true
    })
    that.loginClamGame();
  },

  // 获取珍珠蚌不同阶段
  loadClamGameStageByClamId() {
    let that = this;
    let odata = {
      id: that.data.clamDetail.clamId,
    }
    subapi.clamGame.loadClamGameStageByClamId(odata).then(function (res) {
      if (res.err == 0) {
        console.log('获取珍珠蚌不同阶段成功')
        console.log(res.data)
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
        console.log('获取好友列表成功')
        console.log(res.data)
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

  // 前往公告详情页
  goDetail(e) {
    let that = this;
    let linkflag = e.currentTarget.dataset.linkflag;
    if (linkflag == '1') {
      let linkurl = e.currentTarget.dataset.linkurl;
      // 先用navigateTo跳转，如果失败，则用switchTab跳转
      wx.navigateTo({
        url: linkurl,
        fail: function (res) {
          wx.switchTab({
            url: linkurl,
          })
        }
      })
    } else {
      return;
    }
  },

  //生成海报
  creatPoster() {
    const child = this.selectComponent('#creatSharePoster');
    child.creatPoster('1', 18);
  },

  //检查权限
  checkActJoin() {
    if (app.showDialog('养蚌游戏首页')) { return }
  },

  goFriend(e){
    let that = this;
    let friendopenid = e.currentTarget.dataset.friendopenid;
    let nickname = e.currentTarget.dataset.nickname;
    wx.navigateTo({
      url: '/game/pages/game/friend?friendopenid=' + friendopenid + '&nickname=' + nickname,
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
    console.log('onUnload')
      // 拦截并跳回到首页
      wx.switchTab({
        url: '/pages/home/index',
      })
  },


  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {
    let that = this;
    that.store.data.isTapShare = true;
    var imageUrl = that.data.shareImageUrl;
    // https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/2a6165c4-f399-40bd-a822-4e8edc28e40d.gif
    // var imageUrl = 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/2a6165c4-f399-40bd-a822-4e8edc28e40d.gif';

    var _path = '/pages/home/index?redirectUrl=' + encodeURIComponent("/game/pages/game/index") + '&inviteOpenid=' + that.store.data.userInfo.openid + (that.store.data.userInfo.storeId ? '&storeId=' + that.store.data.userInfo.storeId : '');
    var title = that.data.shareTitle;
    return {
      title: title,
      path: _path,
      imageUrl: imageUrl,
    }
  }
})