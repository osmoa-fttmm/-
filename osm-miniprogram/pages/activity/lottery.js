import create from '../../utils/create'
import store from '../../store/index'
import subapi from '../../api/subapi'
import mrzzapi from '../../apimrzz/mrzzapi'
const moment = require('../../utils/moment.min.js');
import Toast from '../../miniprogram_npm/@vant/weapp/toast/toast.js'
import Dialog from '../../miniprogram_npm/@vant/weapp/dialog/dialog.js';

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
    'userIdentity',   //用户身份
    'isGuide',        //是否导购
    'inviteOpenid',   //邀请人openid
    'openid',
    'deviceModel',     //设备型号
    'isTapShare',
    'isWxChat',
  ],

  /**
   * 页面的初始数据
   */
  data: {
    pageSource: '扫码进入',
    pageTitle: '抽奖转盘',
    activityId: '',
    actTitle: '',                 //活动标题
    shareImage: '',               //分享图
    lotteryBg: '',                //背景图
    showDiv: false,               //显示页面
    turnBg: '',                   //转盘图片
    turnPoint: '',                //转盘指针图
    angleNum: 0,                  //停止角度
    gifts: [],                    //奖品信息
    giftType: '',                 //抽中奖品类型
    giftName: '',                 //抽中奖品名称
    winerList: [],                //中奖名单跑马灯
    winerIndex: -1,               //跑马灯显示下标
    lotteryCoins: 0,              //抽奖一次消耗珍珠币
    myWinRecord: [],              //我的中奖记录
    luckyDrawFont: '',            //我的珍珠币字体颜色
    myFont: '',                   //抽奖消耗字体颜色
    isLayer: false,               //显示活动规则浮层
    ruleTexts: '',                //活动规则
    lotteryKey: true,
    errMsg: '',                   //抽奖接口错误提示
    luckyDraw: '',                //抽奖有无限制
    luckyDrawCount: '',           //每日抽奖次数
    lotteryDrawCount: '',         //每天已抽奖次数
    lastAngle: 0,                 //转盘旋转值
    moveTimer: null,
    isAddJoin: false,             //已统计参与人数
    marqueeTimer: null,           //中奖名单定时器
    prizeId: '',                  //奖品id
    intoTime: '',                  //进入页面时间
    showIconMask: false,
    guidePartake: 1,               //导购是否可参与    1 可参与   2 不可参与
    sharePostImage: '',        //分享海报图片
    sharePostTitle: '',        //分享海报标题
    isFillInAddress: false,         //是否需要填地址
    awardedId: '',                  //记录id
    noCanJoin: false,          //不满足参与条件

    showQrPopup: false, //显示弹窗
    havingShow: 0, //弹窗计数
    mainContent: '', //弹窗文字主体
    mainContentColor: '', //弹窗文字主体颜色
    secondaryContent: '', //弹窗文字副
    secondaryContentColor: '', //弹窗文字副颜色
    buttonContent: '',  //弹窗按钮文字
    buttonContentColor: '', //弹窗按钮文字颜色
    buttonBackgroundColor: '', //弹窗按钮文字背景颜色
    QRUrl: '',  //弹窗二维码

    showGoExchange: false, //显示去兑换专区浮层
    templateId: '', //模板id
    templateName: '', //模板名称
    showShareCom: true, //显示分享组件
    isShowTitle: '2', //标题是否展示到小程序中（1是 2否，默认隐藏）
    statusBarHeight: 0, //状态栏高度（px，自定义导航用）
  },

  // 自定义导航返回按钮事件
  onBack() {
    let pages = getCurrentPages();
    if (pages.length <= 1) {
      // 分享/扫码进入无栈历史时兜底
      wx.reLaunch({
        url: '/pages/home/index'
      });
      return;
    }
    wx.navigateBack({
      delta: 1,
      fail: () => {
        wx.reLaunch({ url: '/pages/home/index' });
      }
    });
  },

  // 读取远程页面配置
  getPagesJson() {
    let that = this;
    wx.request({
      url: 'https://mrzzgzh.osmyxy.com/assets/json/wechat-miniprogram/QRPopup_20221115_yaya.json',
      header: {
        'content-type': 'application/json'
      },
      success(res) {
        that.setData({
          mainContent: res.data.data.pages.mainContent ? res.data.data.pages.mainContent : '11月22日，代言人同款产品&新周边的会员兑换上线！扫码进群，参加会员福利哦~',
          mainContentColor: res.data.data.pages.mainContentColor ? res.data.data.pages.mainContentColor : '#E02020',
          secondaryContent: res.data.data.pages.secondaryContent ? res.data.data.pages.secondaryContent : 'ps:群内不定期开展送周边礼物哦！',
          secondaryContentColor: res.data.data.pages.secondaryContentColor ? res.data.data.pages.secondaryContentColor : '#000000',
          buttonContent: res.data.data.pages.buttonContent ? res.data.data.pages.buttonContent : '关闭',
          buttonContentColor: res.data.data.pages.buttonContentColor ? res.data.data.pages.buttonContentColor : '#FFFFFF',
          buttonBackgroundColor: res.data.data.pages.buttonBackgroundColor ? res.data.data.pages.buttonBackgroundColor : '#E8C496',
          QRUrl: res.data.data.pages.QRUrl ? res.data.data.pages.QRUrl : "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/bc1cb3a3-5068-414b-9ae1-dc9809434aef.png"
        })
        if (res.data.data.activity.configEnable && (that.data.activityId == res.data.data.activity.activityId)) {
        } else {
          that.setData({
            havingShow: 2
          })
        }
      }
    })
  },
  //关闭弹窗
  closePopup() {
    let that = this;
    that.setData({
      showQrPopup: false
    })
  },
  //打开弹窗
  openPopup() {
    let that = this;
    that.setData({
      havingShow: that.data.havingShow + 1
    })
    if (that.data.havingShow <= 1) {
      this.setData({
        showQrPopup: true
      })
    }
  },
  // 延迟弹窗
  delayPopup() {
    let that = this;
    this._delayPopupTimer = setInterval(() => {
      that.openPopup();
    }, 1000)
  },

  //显示页面
  showPage() {
    this.setData({
      showDiv: true
    })
  },

  //显示规则浮层
  showLayer() {
    if (app.showDialog('签到活动页')) { return };
    if (this.data.noCanJoin || !this.store.data.isWxChat) { app.noJoinDialog(); return }
    this.setData({
      isLayer: true
    })
  },

  //获取活动详情
  getActDetail() {
    let that = this;
    subapi.activitys.getActDetail({ id: that.data.activityId }).then(function (res) {
      if (res.err == 0) {
        if (res.data && !that.data.turnBg) {
          that.setData({
            guidePartake: res.data.guidePartake,
            actTitle: res.data.title,
            isShowTitle: res.data.isShowTitle || '2',
            lotteryCoins: res.data.activityValue,
            lotteryBg: res.data.insideChart,
            turnBg: res.data.diskImage || that.data.turnBg,
            turnPoint: res.data.goImage || that.data.turnPoint,
            luckyDrawFont: res.data.luckyDrawFont || '#000000',
            myFont: res.data.myFont || 'rgba(68,68,68,0.74)',
            luckyDraw: res.data.luckyDraw,
            luckyDrawCount: res.data.luckyDrawCount,
            lotteryDrawCount: res.data.lotteryDrawCount,
            sharePostImage: res.data.haggleSharePic || res.data.shareImage,
            sharePostTitle: res.data.haggleShareTitle || res.data.title,
            ruleTexts: res.data.activityRule || '',
            templateId: res.data.templateId || ''
          })
          // 埋点
          mrzzapi.template.getTemplateName({ templateId: res.data.templateId }).catch(function() {})
          if( that.data.activityId == '1abebe3641db495b865e04bc2d4b14f4' ){
            that.setData({
              showShareCom: false
            })
          }
          that.data.shareImage = res.data.shareImage;
          if (app.checkJoinAct(res.data, 1)) { that.data.noCanJoin = true };
          app.checkCustomer(res.data);
          if (app.showIconMask(res.data)) {
            that.setData({
              showIconMask: true
            })
          }
          if (app.checkTime(res.data)) { return }           //判断下线、开始、结束
        }
      } else {
        app.myShowToast(res.msg);
      }
    })
  },

  //获取我的中奖记录
  getPrizesLog() {
    let that = this;
    let odata = {
      activityId: that.data.activityId,
      openid: that.store.data.openid,
      type: 1
    }
    subapi.activitys.getPrizesLog(odata).then(function (res) {
      if (res.err == 0) {
        let arr = [];
        if (res.data.list.length > 0) {
          for (let i = 0; i < res.data.list.length; i++) {
            arr.push({
              id: res.data.list[i].id,
              time: moment(res.data.list[i].createAt).format('YYYY-MM-DD HH:mm'),
              gift: res.data.list[i].prizeName,
              giftType: res.data.list[i].giftType,
              isExpiration: res.data.list[i].isExpiration,
              goodsExpTime: res.data.list[i].goodsExpirationTime,
              isFillInAddress: res.data.list[i].isFillInAddress == '1' ? true : false
            })
          }
        }
        that.setData({
          myWinRecord: arr
        })
      } else {
        app.myShowToast(res.msg);
      }
    })
  },

  //获取所有奖品信息
  getPrizes() {
    let that = this;
    subapi.activitys.getPrizes({ activityId: that.data.activityId }).then(function (res) {
      if (res.err == 0) {
        let arr = [];
        if (res.data.list.length > 0) {
          for (let i = 0; i < res.data.list.length; i++) {
            arr.push({
              id: res.data.list[i].id,
              giftType: res.data.list[i].giftType,
              prizeName: res.data.list[i].prizeName,
              sort: res.data.list[i].sort
            })
          }
        }
        that.data.gifts = arr;
      } else {
        app.myShowToast(res.msg);
      }
    })
  },

  //获取中奖名单
  getWinners() {
    let that = this;
    let odata = {
      activityId: that.data.activityId,
      openid: that.store.data.openid
    }
    subapi.activitys.getWinners(odata).then(function (res) {
      if (res.err == 0) {
        let arr = [];
        if (res.data.list.length > 0) {
          for (let i = 0; i < res.data.list.length; i++) {
            arr.push({
              nickName: res.data.list[i].fans ? res.data.list[i].fans.nickName : '',
              prizeName: res.data.list[i].prizeName,
            })
          }
          that.setData({
            winerList: arr
          })
          clearTimeout(that.data.marqueeTimer);
          setTimeout(function () { that.winerMarquee() }, 1000);
        }
      } else {
        app.myShowToast(res.msg);
      }
    })
  },

  //中奖名单跑马灯
  winerMarquee() {
    let that = this;
    let _random = Math.ceil(Math.random() * 2) * 1000;
    that.setData({
      winerIndex: this.data.winerIndex > this.data.winerList.length ? 0 : this.data.winerIndex + 1
    })
    that.data.marqueeTimer = setTimeout(function () {
      that.winerMarquee();
    }, _random + 3000)
  },

  //点击转盘指针
  clickPoint() {

    if (app.showDialog('签到活动页') || this.checkGuide()) { return };
    if (this.data.noCanJoin || !this.store.data.isWxChat) { app.noJoinDialog(); return }
    if (this.store.data.userInfo.integral < this.data.lotteryCoins) {
      // Toast.fail('');
      wx.showToast({
        title: '珍珠币不足',
        icon: 'none',
        image: '',
        duration: 1500,
        mask: false,
        success: (result) => {

        },
        fail: () => { },
        complete: () => { }
      });
      // this.delayPopup();
      return;
    }
    if (this.data.luckyDraw == 2 && (this.data.lotteryDrawCount >= this.data.luckyDrawCount)) {
      // app.myShowToast('!');
      wx.showToast({
        title: '抽奖次数已用完',
        icon: 'none',
        image: '',
        duration: 1500,
        mask: false,
        success: (result) => {

        },
        fail: () => { },
        complete: () => { }
      });
      // this.delayPopup();
      return;
    }
    if (!this.data.lotteryKey) { return };
    this.data.lotteryKey = false;
    this.turnRotate();
    this.addActJoinNum();
    this.draw();
  },

  //转盘转动
  turnRotate() {

    let that = this;
    that.data.lastAngle = 0;
    that.move(12)
    setTimeout(function () { that.move(8) }, 1000)
    setTimeout(function () { that.move(4) }, 2000)
    setTimeout(function () { that.move(1) }, 3000)

  },
  move(speed) {

    let that = this;
    let sp = speed || 1;
    clearInterval(that.data.moveTimer);
    that.data.moveTimer = setInterval(() => {
      let lastAngle = that.data.lastAngle;
      lastAngle += sp;
      if (lastAngle >= 360) {
        lastAngle -= 360;
      }
      that.setData({
        lastAngle: lastAngle
      })
      if (sp == 1) {

        if (lastAngle == (360 / that.data.gifts.length) * that.data.angleNum) {
          clearInterval(that.data.moveTimer);

          if (that.data.isFillInAddress) {

            that.selectComponent('#addressForm').isAddAddress();
          } else {

            that.showDialog(1);
          }
          that.getPrizesLog();
        }
      }
    }, 10);
  },

  //抽奖接口
  draw() {

    let that = this;
    let odata = {
      activityId: that.data.activityId,
      openid: that.store.data.openid
    }
    if (that.store.data.userInfo.storeId) {
      odata.fansStoreId = String(that.store.data.userInfo.storeId).replace(/[\r\n\s]/g, '');
    }
    subapi.activitys.startDraw(odata).then(function (res) {
      if (res.err == 0) {
        if (res.data) {
          for (let j = 0; j < that.data.gifts.length; j++) {
            if (that.data.gifts[j].id == res.data.prizeId) {
              that.setData({
                angleNum: j,
                giftType: that.data.gifts[j].giftType,
                giftName: that.data.gifts[j].prizeName,
                prizeId: res.data.prizeId,
                awardedId: res.data.id
              })
              that.data.isFillInAddress = res.data.isFillInAddress == '1' ? true : false
              break;
            }
          }
        }
        that.store.data.userInfo.integral = res.data.currentIntegral || that.store.data.userInfo.integral;
        that.setData({
          lotteryDrawCount: parseInt(that.data.lotteryDrawCount) + 1,
        })
      } else {
        if (res.err == 507) {
          that.data.giftType = res.err;
        }
        that.data.errMsg = res.msg;
      }
      that.data.lotteryKey = true;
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
  // 展示领取新人福利浮层
  showNewUserDialog() {
    let that = this;
    that.setData({
      showGoExchange: true
    })
  },
  // 前往领取新人福利
  goExchange() {
    let that = this;
    that.setData({
      showGoExchange: false
    })
    wx.navigateTo({
      url: '/pages/integral/prefecture',
    })
  },
  // 关闭领取新人福利浮层
  onClose() {
    let that = this;
    that.setData({
      showGoExchange: false
    })
    if (that.data.giftType == '1') {
      that.sentMessage();
      that.delayPopup();
    } else if (that.data.giftType == '2') {
      that.delayPopup();
    } else {

    }
  },
  //确认门店浮层
  showDialog(type) {
    let that = this;
    let _templateid = that.data.templateId;
    mrzzapi.template.getTemplateName({ templateId: _templateid }).catch(function() {})
    if (that.data.giftType == '1') {

      Dialog.confirm({
        title: type == 1 ? '恭喜您抽中：' + that.data.giftName : '',
        message: that.store.data.userInfo.csStore ? '您绑定的线下门店为：' + that.store.data.userInfo.csStore + '\n请到该门店领取奖品' : '您还未绑定门店，为了保证顺利领取奖品，请先绑定线下门店',
        showCancelButton: that.store.data.userInfo.csStore ? false : true,
        confirmButtonText: that.store.data.userInfo.csStore ? '我收下了' : '去绑定',
        cancelButtonText: that.store.data.userInfo.csStore ? '取消确认' : '暂不绑定',
      }).then(() => {

        if (that.data.activityId == 'd1c28d3e3d804bcab2d65be687589e1d') {
          that.showNewUserDialog();
        } else {
          if (!that.store.data.userInfo.csStore) {
            wx.navigateTo({
              url: '/pages/fans/stores?fromType=3',
            })
          } else {
            that.sentMessage();
            // that.delayPopup();
          }
        }
      }).catch(() => {
        that.sentMessage();
      })
    } else if (that.data.giftType == '2') {

      Dialog.confirm({
        title: '恭喜您抽中：' + that.data.giftName,
        message: '',
        showCancelButton: false,
        confirmButtonText: '我收下了',
      }).then(() => {
        if (that.data.activityId == 'd1c28d3e3d804bcab2d65be687589e1d') {
          that.showNewUserDialog();
        } else {
          // that.delayPopup();
        }

      }).catch(() => {

      })
    } else if (that.data.giftType == '3') {
      app.myShowToast(that.data.giftName);
    } else {
      clearInterval(that.data.moveTimer);
      app.myShowToast(that.data.errMsg);
      // that.delayPopup();
    }
  },

  //订阅消息
  sentMessage() {
    let that = this;
    app.sendProdDYMessage(function () {
      subapi.activitys.awardedSendMessage({
        activityId: that.data.activityId,
        openid: that.store.data.openid,
        prizeId: that.data.prizeId
      }).then(function (res) {

      })
    }, 2);
  },

  //跳转奖品详情页
  goDetail(e) {
    if (app.showDialog('签到活动页')) { return };
    if (this.data.noCanJoin || !this.store.data.isWxChat) { app.noJoinDialog(); return }
    this.data.giftType = e.currentTarget.dataset.type;
    if (e.currentTarget.dataset.type == '1') {
      let _endTime = e.currentTarget.dataset.goodsexptime ? moment(e.currentTarget.dataset.goodsexptime).valueOf() : '';
      if (e.currentTarget.dataset.isexp == 1 || (_endTime && _endTime < moment(new Date()).valueOf())) {
        app.myShowToast('活动商品领取时间截止到' + e.currentTarget.dataset.goodsexptime + '，已过期！');
        return
      }
      if (e.currentTarget.dataset.address) {
        this.setData({
          awardedId: e.currentTarget.dataset.id,
        })
        this.selectComponent('#addressForm').isAddAddress();
        return
      }
      if (!this.store.data.userInfo.csStore) {
        this.showDialog(2);
        return
      }
      wx.navigateTo({
        url: '/pages/activity/prizeWiped?id=' + e.currentTarget.dataset.id,
      })
    }
  },

  //跳转绑定门店页
  bindStore(e) {
    if (app.showDialog('签到活动页')) { return };
    if (this.data.noCanJoin || !this.store.data.isWxChat) { app.noJoinDialog(); return }
    wx.navigateTo({
      url: '/pages/fans/stores?prizeLogId=' + e.currentTarget.dataset.logid + '&fromType=3',
    })
  },

  //停留时长监测
  stopTime() {
    let _time = Math.ceil((moment(new Date()).valueOf() - this.data.intoTime) / 1000);
    app.addDurationForward(this.data.activityId, this.store.data.openid, _time, 2);
  },

  //悬浮按钮参与权限检查
  checkActJoin() {
    if (app.showDialog('签到活动页')) { return };
    if (this.data.noCanJoin || !this.store.data.isWxChat) { app.noJoinDialog() }
  },

  //工作人员禁止抽奖
  checkGuide() {
    if (this.store.data.userIdentity && this.store.data.userIdentity != 2 && this.data.guidePartake == 2) {
      app.myShowToast('该活动内部人员无法参与');
      return true
    }
    return false
  },

  //生成海报
  creatPoster() {
    if (app.showDialog('签到活动页')) { return };
    if (this.data.noCanJoin || !this.store.data.isWxChat) { app.noJoinDialog(); return }
    this.addActJoinNum();
    const child = this.selectComponent('#creatSharePoster');
    child.creatPoster(this.data.activityId, 8);
  },

  //获取个人信息
  getInfos() {
    let that = this;
    subapi.personal.getFansDetail({ id: that.store.data.openid }).then(function (res) {
      if (res.err == 0) {
        if (res.data) {
          that.store.data.userInfo = res.data;
          app.setUserPower(res.data);
        }

        that.getActDetail();
        that.getPrizesLog();
        // that.getPagesJson();
      } else {
        app.myShowToast(res.msg);
      }
    })
  },

  // 重新刷新用户信息
  refreshUserInfo() {
    let that = this;
    subapi.personal.getFansDetail({ id: that.store.data.openid }).then(function (res) {
      if (res.err == 0) {
        if (res.data) {
          that.store.data.userInfo = res.data;
          app.setUserPower(res.data);
        }
        that.data.turnBg && that.getActDetail();
        that.getPrizes();
        that.getWinners();
      } else {
        app.myShowToast(res.msg);
      }
    })
  },


  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    let that = this;
    // 自定义导航：状态栏高度自适应 + 兜底 topLift（替代 x-header 的 ready 中 store.data.topLift 设置）
    try {
      const sys = wx.getWindowInfo ? wx.getWindowInfo() : wx.getSystemInfoSync();
      const menu = wx.getMenuButtonBoundingClientRect();
      that.setData({
        statusBarHeight: sys.statusBarHeight || 20
      });
      // topLift 用胶囊底部 + 10px，等价于 x-header headHeight，保证 lottery-bg / rule-btn / winlog-list 顶部偏移正确
      that.store.data.topLift = menu.bottom + 10;
    } catch (e) {
      that.setData({ statusBarHeight: 20 });
      that.store.data.topLift = 88;
    }
    if (options) {
      that.data.activityId = options.id || ''
      that.store.data.activityId = options.id || that.store.data.activityId
      that.store.data.inviteOpenid = options.inviteOpenid || that.store.data.inviteOpenid
      app.checkLogin(function () {

        if (options.inviteOpenid && options.id) {
          app.addShareClick({
            activityId: options.id,
            invitedOpenid: options.inviteOpenid,
            type: 1
          })
        }
        if (options && options.pageSource) {
          if (options.pageSource == 'SHARE') {
            that.setData({
              pageSource: '链接或二维码'
            })
          } else if (options.pageSource == 'HD') {
            that.setData({
              pageSource: '活动页面'
            })
          } else if (options.pageSource == 'FX') {
            that.setData({
              pageSource: '抽奖界面分享'
            })
          } else if (options.pageSource == 'CSRE') {
            that.setData({
              pageSource: 'CS渠道注册新人礼'
            })
          } else {
            that.setData({
              pageSource: '其他'
            })
          }

        }
        that.getInfos();
        app.addActVisit(options.id, that.store.data.openid);
      })
    }
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow: function () {
    let that = this;
    that.data.intoTime = moment(new Date()).valueOf();
    app.checkLogin(function () {

      // 重新刷新用户信息
      that.refreshUserInfo();
      // that.data.turnBg && that.getActDetail();
      // that.getInfos();
      // that.getPrizes();
      // that.getWinners();
    })
  },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide: function () {
    clearTimeout(this.data.marqueeTimer);
    clearInterval(this.data.moveTimer);
    clearInterval(this._delayPopupTimer);
    this.stopTime();
  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload: function () {
    clearTimeout(this.data.marqueeTimer);
    clearInterval(this.data.moveTimer);
    clearInterval(this._delayPopupTimer);
    this.stopTime();
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function (res) {
    let that = this;
    that.store.data.isTapShare = true;
    that.addActJoinNum();
    app.addActivityForward(that.data.activityId, that.store.data.openid);
    var _path = '/pages/home/index?redirectUrl=' + encodeURIComponent("/pages/activity/lottery") +'&pageSource=FX'+ '&id=' + that.data.activityId + '&inviteOpenid=' + that.store.data.openid + (that.store.data.userInfo.storeId ? '&storeId=' + that.store.data.userInfo.storeId : '');
    console.log(_path)
    return {
      title: that.data.actTitle,
      path: _path,
      imageUrl: that.data.shareImage || that.store.data.siteResources.shareImg
    }
  }
})