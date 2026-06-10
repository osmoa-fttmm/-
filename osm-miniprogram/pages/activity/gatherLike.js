import create from '../../utils/create'
import store from '../../store/index'
import subapi from '../../api/subapi'
import mrzzapi from '../../apimrzz/mrzzapi'
const moment = require('../../utils/moment.min.js');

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
    'siteResources',
    'deviceModel',     //设备型号
    'isTapShare',
    'isWxChat'
  ],

  /**
   * 页面的初始数据
   */
  data: {
    pageTitle: '集赞送礼',
    activityId: '',
    actTitle: '',
    bg1Img: '',
    bg2Img: '',
    nowLikes: '',
    allLikes: '',
    isLike: false,
    isLayer: false,              //显示活动规则
    ruleTexts: '',               //活动规则
    showDiv: false,
    isShare: false,
    fontColor: '',                 //集赞量字体颜色
    shareImage: '',                //分享图
    isAddJoin: false,              //已统计参与人数
    isSuccess: false,             //完成集赞
    showSucLayer: false,          //显示完成集赞浮层
    myAward: 0,                   //完成活动奖励
    intoTime: '',                  //进入页面时间
    subKey: true,
    isInvited: false,               //分享进入
    showLikeDialog: false,
    dialogTxt: '',                  //点赞后浮层文案
    dialogBtnTxt: '',               //点赞后浮层按钮文案
    noCanJoin: false,          //不满足参与条件
    pageSource: '未定义来源',
    activityType: '集赞',
    templateId: '',
  },

  //获取活动详情
  getActDetail() {
    let that = this;
    subapi.activitys.getActDetail({ id: that.data.activityId }).then(function (res) {
      if (res.err == 0) {
        if (res.data) {
          that.setData({
            activityId: res.data.id,
            actTitle: res.data.title,
            bg1Img: res.data.insideChart,
            bg2Img: res.data.praiseImage,
            allLikes: res.data.activityValue,
            fontColor: res.data.myFont || '#E02020',
            myAward: res.data.integralValue,
            ruleTexts: res.data.activityRule || '',
            showDiv: true,
            templateId: res.data.templateId,
          })
          // 埋点
          mrzzapi.template.getTemplateName({ templateId: res.data.templateId }).catch(function() {})
          if (app.checkJoinAct(res.data, 1, 1)) { that.data.noCanJoin = true };
          app.checkCustomer(res.data);
          that.data.shareImage = res.data.shareImage || that.store.siteResources.shareImg;
          if (app.showIconMask(res.data)) {
            that.setData({
              showIconMask: true
            })
          }
          if (app.checkTime(res.data)) { return }           //判断下线、开始、结束
          that.getNowPraise(function () {
            that.getActIsComplete()
          });
        }
      } else {
        app.myShowToast(res.msg);
      }
    })
  },

  //获取集赞状态
  getPraiseStatus() {
    let that = this;
    let odata = {
      activityId: that.data.activityId,
      please: that.store.data.openid,
      sharer: that.store.data.inviteOpenid
    }
    subapi.activitys.getPraiseStatus(odata).then(function (res) {
      if (res.err == 0) {
        if (res.data && res.data.status) {
          that.setData({
            isLike: true
          })
        }
      } else {
        app.myShowToast(res.msg);
      }
    })
  },

  //新增活动完成记录
  addActComplete() {
    let that = this;
    subapi.activitys.addActComplete({
      openid: (that.data.isInvited && that.store.data.inviteOpenid) ? that.store.data.inviteOpenid : that.store.data.openid,
      activityId: that.data.activityId,
      type: 2
    }).then(function (res) {
      if (res.err == 0) {
        that.setData({
          showSucLayer: true,
        })
        wx.setStorage({
          key: "likeActComp",
          data: that.data.activityId
        })
      } else {
        app.myShowToast(res.msg);
      }
    })
  },

  //获取活动是否已完成
  getActIsComplete() {
    let that = this;
    subapi.activitys.getActIsComplete({
      openid: (that.data.isInvited && that.store.data.inviteOpenid) ? that.store.data.inviteOpenid : that.store.data.openid,
      activityId: that.data.activityId,
      type: 2
    }).then(function (res) {
      if (res.err == 0) {
        that.setData({
          isSuccess: res.data,
          showSucLayer: false
        })

        if (that.data.nowLikes >= that.data.allLikes) {
          if (!that.data.isInvited) {
            if (!res.data) {
              wx.getStorage({
                key: 'likeActComp',
                success(res) {
                  if (that.data.activityId != res.data) {
                    that.addActComplete()
                  }
                },
                fail() {
                  that.addActComplete()
                }
              })
            }
          } else {
            if (that.store.data.inviteOpenid != that.store.data.openid) {
              wx.showModal({
                content: '来晚一步，您的好友已完成集赞',
                showCancel: false,
                confirmText: '知道了',
                success(res) {
                  if (res.confirm) {
                    wx.switchTab({
                      url: '/pages/activity/index',
                    })
                  }
                }
              })
            }
          }
        }
      } else {
        app.myShowToast(res.msg);
      }
    })
  },

  //获取当前集赞数
  getNowPraise(cb) {
    let that = this;
    let odata = {
      activityId: that.data.activityId,
      sharer: (that.data.isInvited && that.store.data.inviteOpenid) ? that.store.data.inviteOpenid : that.store.data.openid
    };
    subapi.activitys.getNowPraise(odata).then(function (res) {
      if (res.err == 0) {
        that.setData({
          nowLikes: res.data || 0
        })
        if (cb) {
          cb()
        }
      } else {
        app.myShowToast(res.msg);
      }
    })
  },

  //统计参与人数
  addActJoinNum() {
    let that = this;
    if (that.data.isAddJoin) { return }
    app.addActJoinNum(that.data.activityId, that.store.data.openid, function () {
      that.data.isAddJoin = true
    })
  },

  //显示规则浮层
  showLayer() {
    if (app.showDialog('点赞活动页')) { return };
    if (this.data.noCanJoin || !this.store.data.isWxChat) { this.checkAct(); return };
    this.setData({
      isLayer: true
    })
  },

  //关闭活动完成浮层
  closeSucLayer() {
    this.setData({
      showSucLayer: false
    })
  },

  //点击集赞
  clickLike() {
    let that = this;
    if (app.showDialog('点赞活动页') || !that.data.subKey) { return };
    if (that.data.noCanJoin || !that.store.data.isWxChat) { that.checkAct(); return };
    let odata = {
      activityId: that.data.activityId,
      please: that.store.data.openid,
      sharer: that.store.data.inviteOpenid
    };
    that.data.subKey = false;
    subapi.activitys.addPraise(odata).then(function (res) {
      if (res.err == 0) {
        that.setData({
          nowLikes: that.data.nowLikes + 1,
          isLike: true,
          dialogTxt: '你也可以得大奖\n500珍珠币等你拿\n快点击下方按钮参加吧！',
          dialogBtnTxt: '点赞活动',
          showLikeDialog: true
        })
      } else {
        app.myShowToast(res.msg);
      }
      that.data.subKey = true;
    })
  },

  //不满足活动参与条件
  checkAct() {
    let that = this;
    that.setData({
      dialogTxt: '该活动为专属活动\n正为你跳转更多活动！',
      dialogBtnTxt: '',
      showLikeDialog: true
    })
    setTimeout(function () {
      that.setData({
        dialogTxt: '',
        dialogBtnTxt: '',
        showLikeDialog: false
      })
      if (!that.store.data.isWxChat && that.store.data.isJumpWxChat) {
        wx.navigateTo({
          url: '/pages/companyWx/index/index',
        })
      } else {
        wx.switchTab({
          url: '/pages/activity/index',
        })
      }
    }, 3000)
  },

  //点击我也要集赞
  clickBtn() {
    wx.navigateTo({
      url: '/pages/activity/gatherLike?id=' + this.data.activityId,
    })
  },

  //停留时长监测
  stopTime() {
    let _time = Math.ceil((moment(new Date()).valueOf() - this.data.intoTime) / 1000);
    app.addDurationForward(this.data.activityId, this.store.data.openid, _time, 2);
  },

  //关闭被邀请人点赞后浮层
  closeDialog() {
    this.setData({
      dialogTxt: '',
      dialogBtnTxt: '',
      showLikeDialog: false,
    })
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    let that = this;
    app.checkLogin(function () {
      if (options) {
        app.addActVisit(options.id, that.store.data.openid);
        if (options.inviteOpenid && options.id) {
          app.addShareClick({
            activityId: options.id,
            invitedOpenid: options.inviteOpenid,
            type: 2
          })
        }
      }
    })
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow: function () {
    let that = this;
    let pages = getCurrentPages();
    let currPage = pages[pages.length - 1];
    that.data.intoTime = moment(new Date()).valueOf();
    that.data.activityId = (currPage.options && currPage.options.id) || '';
    that.store.data.activityId = (currPage.options && currPage.options.id) || that.store.data.activityId;
    that.store.data.inviteOpenid = (currPage.options && currPage.options.inviteOpenid) || that.store.data.inviteOpenid;
    if (currPage.options && currPage.options.inviteOpenid) {
      that.data.isInvited = true
    } else {
      that.data.isInvited = false
    };
    app.checkLogin(function () {
      that.getActDetail();
      if (currPage.options && currPage.options.inviteOpenid) {
        that.getPraiseStatus();
        that.setData({
          isShare: currPage.options.inviteOpenid != that.store.data.openid ? true : false
        })
      }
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
    this.stopTime()
  },

  // 参与事件埋点
  addActJoinEvent() {
    let that = this;
    // 埋点
    mrzzapi.template.getTemplateName({ templateId: that.data.templateId }).catch(function() {})
  },
  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function (res) {
    let that = this;
    that.store.data.isTapShare = true;
    that.addActJoinNum();
    that.addActJoinEvent();
    app.addActivityForward(that.data.activityId, that.store.data.openid);
    var _path = '/pages/home/index?redirectUrl=' + encodeURIComponent("/pages/activity/gatherLike") + '&id=' + that.data.activityId + '&inviteOpenid=' + that.store.data.openid + (that.store.data.userInfo.storeId ? '&storeId=' + that.store.data.userInfo.storeId : '');
    return {
      title: that.data.actTitle,
      path: _path,
      imageUrl: that.data.shareImage || that.store.data.siteResources.shareImg
    }
  }
})