import create from '../../utils/create'
import store from '../../store/index'
import subapi from '../../api/subapi'
const moment = require('../../utils/moment.min.js');
import Dialog from '../../miniprogram_npm/@vant/weapp/dialog/dialog.js'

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
    'topLift',
    'signRule',
    'registerTime',
    'siteResources',
    'isTapShare'
  ],

  /**
   * 页面的初始数据
   */
  data: {
    pageSource:'扫码进入',
    pageTitle: '签到有礼',
    coinNum: 0,                      //签到获取珍珠币
    signDays: 0,                     //连续签到天数
    coins: 0,                        //额外获取珍珠币
    mySignDay: [],
    isSign: false,
    signType: 1,
    signSuccess: false,
    continuousSignInDay: 0,       // 本月连续签到天数
    signRuleLayer: false,         //显示活动规则浮层
    ruleTexts: '',                //活动规则
    nowMonthDate: moment(new Date()).valueOf(),  //日历当前显示月份
    minDate: moment(new Date(new Date().getFullYear(), new Date().getMonth(), 1)).valueOf(),
    maxDate: moment(new Date()).valueOf(),
    signedDateList: [],
    scrollTopNum: '',
    reissueScore: 0,                //补签消耗积分
    showDiv: false,
    changeKey: true,                //月份切换开关
    number: '',                     //可获奖励天数
    addScore: '',                   //签到增加积分
    finish: false,                  //本月奖励已领完
    activityId: '',
    isAddJoin: false,
    signExplain: '',
    reissueExplain: '',
    signKey: true,
    isSignSubscribe: false,        //是否已订阅
    shareImgUrl : 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/3c491404-1035-4362-bdb6-096eb96177ae.png'
  },

  // 回顶部
  goScrollTop() {
    this.setData({ scrollTopNum: 0 });
  },

  // 更新日历显示
  updateCalendar(day) {
    this.setData({ showDiv: true });
  },

  // 签到规则浮层
  showRuleLayer() {
    if (app.showDialog('签到活动页')) return;
    this.setData({ signRuleLayer: true });
  },
  closeRuleLayer() {
    this.setData({ signRuleLayer: false });
  },

  // 获取签到是否开启
  getsignRule() {
    subapi.integral.getsignRule({}).then(res => {
      if (res.err === 0 && res.data.list.length > 0) {
        const signRule = res.data.list[0];
        this.data.activityId = signRule.id;
        this.store.data.activityId = signRule.id;
        this.store.data.signRule = signRule;
        
        const formatText = (text) => text.length > 12 ? `${text.substr(0, 12)}\n${text.substr(12)}` : text;
        
        this.setData({
          signExplain: formatText(signRule.signExplain),
          reissueExplain: formatText(signRule.reissueExplain),
          ruleTexts: signRule.rulesExplain || ''
        });
        
        app.addActVisit(this.data.activityId, this.store.data.openid);
      } else if (res.err !== 0) {
        app.myShowToast(res.msg);
      }
    });
  },
  
  // 获取是否已签到
  getBeSignIn() {
    subapi.integral.getBeSignIn({ openid: this.store.data.openid }).then(res => {
      if (res.err === 0) {
        this.setData({ isSign: res.data });
      } else {
        app.myShowToast(res.msg);
      }
    });
  },

  // 添加订阅记录  status: 0 允许    1 取消
  addSignSubscribe(signType, status, remark) {
    const odata = {
      openid: this.store.data.openid,
      type: signType,
      beUsed: status
    };
    if (remark) odata.remark = remark;
    
    subapi.integral.addSignSubscribe(odata).then(res => {
      if (res.err === 0) {
        this.setData({ isSignSubscribe: true });
      } else {
        app.myShowToast(res.msg);
      }
    });
  },

  // 获取签到列表
  getSignList(callback) {
    subapi.integral.getSignList({ openid: this.store.data.openid }).then(res => {
      if (res.err === 0) {
        var arr = res.data.list.map(function(item) { return { date: item.checkInTime }; });

        this.data.changeKey = true;
        this.data.mySignDay = arr;

        var signDates = arr.map(function(item) { return item.date; });

        this.setData({
          coinNum: res.data.dailyIntegral || 0,
          signedDateList: signDates
        });
        
        if (callback) {
          callback(res.data);
        } else {
          this.setData({
            number: res.data.number || 0,
            signDays: res.data.continuousSignInDay || 0,
            coins: res.data.continuousSignIntegral || 0,
            finish: res.data.status || false
          });
        }
        
        this.updateCalendar(arr);
      } else {
        app.myShowToast(res.msg);
      }
    });
  },

  // 日历月份切换回调
  onCalendarMonthChange(e) {
    var detail = e.detail;
    var year = detail.year;
    var month = detail.month;
    var now = new Date();
    var regTime = this.store.data.registerTime;

    // 限制不能早于注册月
    if (regTime) {
      var regYM = moment(regTime).format('YYYYMM');
      var targetYM = '' + year + (month < 10 ? '0' + month : month);
      if (targetYM < regYM) {
        // 回退到当前月
        var cal = this.selectComponent('#signCalendar');
        if (cal) cal.setMonth(now.getFullYear(), now.getMonth() + 1);
        return;
      }
    }

    // 限制不能超过当前月
    var nowYM = moment(now).format('YYYYMM');
    var tgtYM = '' + year + (month < 10 ? '0' + month : month);
    if (tgtYM > nowYM) {
      var cal2 = this.selectComponent('#signCalendar');
      if (cal2) cal2.setMonth(now.getFullYear(), now.getMonth() + 1);
      return;
    }

    this.setData({
      minDate: new Date(year, month - 1, 1).getTime(),
      maxDate: tgtYM === nowYM ? now.getTime() : new Date(year, month, 0).getTime(),
      nowMonthDate: new Date(year, month - 1, 1).getTime()
    });

    this.data.changeKey = false;
    
    this.getSignList();
  },

  // 获取补签分值
  getReissueScore() {
    subapi.integral.getReissueScore({}).then(res => {
      if (res.err === 0) {
        this.data.reissueScore = res.data || 0;
      } else {
        app.myShowToast(res.msg);
      }
    });
  },

  // 统计参与人数
  addActJoinNum() {
    if (this.data.isAddJoin) return;
    app.addActJoinNum(this.data.activityId, this.store.data.openid, () => {
      this.data.isAddJoin = true;
    });
  },

  // 签到
  addSign() {
    if (app.showDialog('签到活动页') || this.data.isSign) return;
    
    const today = moment(new Date()).format('YYYY-MM-DD');
    
    if (this.store.data.signRule.activityTime === '2') {
      const nowTime = parseInt(moment(new Date()).format('HH:mm').replace(':', ''));
      const startTime = parseInt(this.store.data.signRule.startTime.replace(':', ''));
      const endTime = parseInt(this.store.data.signRule.endTime.replace(':', ''));
      
      if (nowTime < startTime) {
        app.myShowToast('尚未开启签到\r\n请等待今日签到活动开启～');
      } else if (nowTime > endTime) {
        app.myShowToast('今日签到时间已过\r\n请明天早来签到吧～');
      } else {
        this.setSign(today, 1);
      }
    } else {
      this.setSign(today, 1);
    }
  },
  setSign(signDate, signType) {
    // 1正常签到 2补签
    if (!this.data.isSignSubscribe) {
      subapi.integral.getSignSubscribe({ openid: this.store.data.openid }).then(res => {
        if (res.err === 0) {
          if (res.data === 1) {
            this.signApi(signDate, signType);
          } else {
            this.sendDYMessage(signDate, signType);
          }
        } else {
          app.myShowToast(res.msg);
        }
      });
    } else {
      this.signApi(signDate, signType);
    }
  },
  
  signApi(signDate, signType) {
    if (!this.data.signKey) return;
    
    this.data.signKey = false;
    const odata = {
      checkInTime: signDate,
      openid: this.store.data.openid,
      type: signType
    };
    
    wx.showLoading({ title: '提交中', mask: true });
    
    if (this.data.activityId) this.addActJoinNum();
    
    subapi.integral.addSignIn(odata).then(res => {
      if (res.err === 0) {
        this.getBeSignIn();
        this.getSignList(datas => {
          wx.hideLoading();
          this.setData({
            signType,
            signSuccess: true,
            number: datas.number || 0,
            signDays: datas.continuousSignInDay || 0,
            coins: datas.continuousSignIntegral || 0,
            continuousSignInDay: res.data.maxContinuousDay || 0,
            addScore: res.data.continuousSignIntegral > 0 
              ? (signType === 1 ? res.data.continuousSignIntegral + this.data.coinNum : res.data.continuousSignIntegral) 
              : (signType === 1 ? this.data.coinNum : 0),
            finish: datas.status
          });
        });
      } else {
        app.myShowToast(res.msg);
      }
      this.data.signKey = true;
    });
  },

  // 点击日期
  clickDay(e) {
    const clickedDate = moment(e.detail).format('YYYY-MM-DD');
    const clickedYearMonth = parseInt(moment(e.detail).format('YYYYMM'));
    const currentYearMonth = parseInt(moment(new Date()).format('YYYYMM'));
    const clickedDayInt = parseInt(moment(e.detail).format('YYYYMMDD'));
    const todayInt = parseInt(moment(new Date()).format('YYYYMMDD'));
    
    const isAlreadySigned = this.data.mySignDay.find(item => item.date === clickedDate);
    const isFutureDate = clickedDayInt > todayInt;
    const isNotCurrentMonth = clickedYearMonth !== currentYearMonth;
    
    if (isNotCurrentMonth || isAlreadySigned || isFutureDate) return;
    
    if (app.showDialog('签到活动页')) return;
    
    if (clickedDayInt === todayInt) {
      this.addSign();
    } else {
      this.showDialog(clickedDate);
    }
  },

  // 补签浮层
  showDialog(signDate) {
    Dialog.confirm({
      confirmButtonText: '是',
      cancelButtonText: '否',
      message: `补签需要消耗${this.data.reissueScore}珍珠币\n是否确认补签？`,
      customStyle: 'color:#353535;font-weight:500'
    })
    .then(() => this.setSign(signDate, 2))
    .catch(() => this.closeLayer());
  },

  // 关闭浮层
  closeLayer() {
    this.setData({ signSuccess: false });
  },

  // 订阅信息
  sendDYMessage(signDate, signType) {
    const tmplIds = ['FYbJdDXqsfJwpbLja9HIIKo-iEg_CCGXCaXx17WlInk'];
    
    wx.requestSubscribeMessage({
      tmplIds,
      success: (res) => {
        if (res[tmplIds[0]] === 'accept') {
          app.myShowToast('订阅成功', 'success');
          this.addSignSubscribe(signType, 0);
        } else if (res[tmplIds[0]] === 'reject') {
          this.addSignSubscribe(signType, 1, '点击了取消按钮');
        }
      },
      complete: () => this.signApi(signDate, signType)
    });
  },

  /**
   * 生命周期函数--监听页面加载
   * [perf] 优先加载签到列表（首屏核心数据），延迟次要API调用
   */
  onLoad(options) {
    this.data.activityId = options?.id || '';
    this.store.data.activityId = options?.id || this.store.data.activityId;
    this.store.data.inviteOpenid = options?.inviteOpenid || this.store.data.inviteOpenid;

    if (options?.pageSource) {
      const pageSourceMap = {
        'SY': '首页悬浮按钮',
        'HD': '活动页面',
        'FX': '分享',
        'WD': '我的'
      };
      this.setData({
        pageSource: pageSourceMap[options.pageSource] || '其他'
      });
    }

    let that = this;
    app.checkLogin(() => {
      // 首屏核心: 签到列表（日历数据）+ 签到状态
      that.getSignList();
      that.getBeSignIn();
      // [perf] 延迟加载次要数据（补签分值 + 签到规则），不影响首屏展示
      setTimeout(function () {
        that.getReissueScore();
        that.getsignRule();
      }, 200);
    });
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow: function () {
    
  },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide: function () {
    
  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload: function () {
    
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {
    this.store.data.isTapShare = true;
    
    if (this.data.activityId) {
      this.addActJoinNum();
      app.addActivityForward(this.data.activityId, this.store.data.openid);
    }
    
    const storeIdParam = this.store.data.userInfo.storeId ? `&storeId=${this.store.data.userInfo.storeId}` : '';
    const path = `/pages/home/index?redirectUrl=${encodeURIComponent('/pages/integral/signin')}&pageSource=FX&id=${this.data.activityId}&inviteOpenid=${this.store.data.openid}${storeIdParam}`;
    
    return {
      title: this.store.data.signRule.pageExplain,
      path,
      imageUrl: this.data.shareImgUrl
    };
  }
})