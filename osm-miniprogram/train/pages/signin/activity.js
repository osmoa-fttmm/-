import create from '../../../utils/create'
import store from '../../../store/index'
import subapi from '../../../api/subapi'
import mrzzapi from '../../../apimrzz/mrzzapi'

const moment = require('../../../utils/moment.min.js');

//获取应用实例
const app = getApp()

create.Page(store, {
  use: [
  ],

  /**
   * 页面的初始数据
   */
  data: {
    id: '',
    activityDetail: {},
    ruleList: [],
    currentIsSignin: false, // 当前是否已经签到
    signInPassword: '', // 口令
    isFeedback: false, // 是否已经评价
    feddbackId: '', // 评价id
  },
  /**
 * 生命周期函数--监听页面加载
 */
  onLoad(options) {
    let that = this;
    if (options && options.id) {
      that.setData({
        id: options.id
      })
    }
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow: function () {
    let that = this;

    app.checkLogin(function () {
      that.getActivitySignInDetail();
      that.getSigninRecord();
      that.getNormalCount();
    })
  },

  goFeedBack() {
    let isFeedback = this.data.isFeedback;
    if (isFeedback) {
      wx.navigateTo({
        url: '/train/pages/clockin/preFeedback?recordid=' + this.data.feddbackId + '&id=' + this.data.id,
      })
      return
    }
    wx.navigateTo({
      url: '/train/pages/clockin/feedback?id=' + this.data.id,
    })
  },

  // 获取是否评价
  getNormalCount() {
    let that = this;
    let odata = {
      sign_in_id: that.data.id,
      phone: that.store.data.userInfo.phone
    }
    mrzzapi.feedback.getNormalCount(odata).then(function (res) {
      if (res.code == 200) {
        that.setData({
          isFeedback: res.data == false ? false : true,
          feddbackId: res.data == false ? '' : res.data
        })
      }
    })
  },

  // 扫码
  scanCode() {
    let that = this;
    wx.scanCode({
      onlyFromCamera: true,
      success(res) {
        if (res.result) {
          console.log('扫码结果', res.result);
          that.setData({
            signInPassword: res.result
          })
          that.clickSignin();
        } else {
          app.myShowToast('扫码失败');
        }
      }
    })
  },

  // 获取打卡记录
  getSigninRecord() {
    let that = this;
    let odata = {
      openid: that.store.data.openid,
    }
    subapi.train.selectClockInRecordList(odata).then(function (res) {
      if (res.err == 0) {
        // 如果list不为空，说明已经签到过了
        let currentIsSignin = false
        let rs = res.data.list;
        if (rs.length > 0) {
          currentIsSignin = true
        }
        that.setData({
          currentIsSignin: currentIsSignin
        })
      } else {
        wx.showToast({
          title: res.msg,
          icon: 'none',
          duration: 2000
        })
      }
    })
  },

  // 打卡校验
  clickSignin() {
    let that = this;
    // 判断是否已经签到
    let currentIsSignin = that.data.currentIsSignin;
    if (currentIsSignin) {
      wx.showToast({
        title: '已经签到过啦~',
        icon: 'none',
        duration: 2000
      })
      return
    }

    // ，检查口令
    let activityDetail = that.data.activityDetail;

    if (that.data.signInPassword == '') {
      let _title = activityDetail.signInMode == '1' ? '请扫码' : activityDetail.signInMode == '2' ? '请输入口令' : '请扫码或输入口令';
      wx.showToast({
        title: _title,
        icon: 'none',
        duration: 2000
      })
      return
    } else {
      // 检查口令是否正确
      let signInPassword = that.data.signInPassword;
      let activitySignInPassword = activityDetail.signInPassword;
      if (signInPassword != activitySignInPassword) {
        let _title = activityDetail.signInMode == '1' ? '二维码不正确' : activityDetail.signInMode == '2' ? '口令错误' : '请扫描正确的二维码或输入正确的口令';
        wx.showToast({
          title: _title,
          icon: 'none',
          duration: 2000
        })
        return
      }
    }
  
    // 判断当前日期是否在活动时间范围内
    let nowTime = moment().format('YYYY-MM-DD HH:mm:ss');
    let signInStartTime = activityDetail.signInStartTime;
    let signInEndTime = activityDetail.signInEndTime;
    if (nowTime < signInStartTime) {
      wx.showToast({
        title: '活动未开始',
        icon: 'none',
        duration: 2000
      })
      return
    }
    if (nowTime > signInEndTime) {
      wx.showToast({
        title: '活动已结束',
        icon: 'none',
        duration: 2000
      })
      return
    }

    that.signIn();
  },

  // 打卡
  signIn() {
    let that = this;
    let odata = {
      openid: that.store.data.openid,
      signInTime: moment().format('YYYY-MM-DD HH:mm:ss'),
      activityId: that.data.id
    }
    subapi.train.addClockInRecord(odata).then(function (res) {
      if (res.err == 0) {
        console.log('点击打卡', res);
        that.getSigninRecord();
        wx.showToast({
          title: '签到成功~',
          icon: 'none',
          duration: 2000
        })
      } else {
        wx.showToast({
          title: res.msg,
          icon: 'none',
          duration: 2000
        })
      }
    })
  },

  // getActivitySignInDetail
  // 获取活动详情
  getActivitySignInDetail() {
    let that = this;
    let odata = {
      id: that.data.id,
    }
    subapi.train.getActivitySignInDetail(odata).then(function (res) {
      if (res.err == 0) {
        let ruleList = [];
        let text1 = '1.活动名称：' + res.data.title + '；';
        let text2 = '2.活动时间：' + res.data.signInStartTime + '至' + res.data.signInEndTime + '；';
        let text3 = '3.签到地点：' + res.data.place + '；';
        let text4 = '4.签到方式：';
        let signInMode = res.data.signInMode;
        if (signInMode == '1') {
          text4 = text4 + '扫码签到；';
        }
        if (signInMode == '2') {
          text4 = text4 + '口令签到；';
        }
        if (signInMode == '3') {
          text4 = text4 + '扫码或口令签到；';
        }
        let text5 = '5.活动说明：' + res.data.description + '；';
        ruleList.push(text1);
        ruleList.push(text2);
        ruleList.push(text3);
        ruleList.push(text4);
        ruleList.push(text5);
        that.setData({
          activityDetail: res.data,
          ruleList: ruleList
        })
        // 设置页面标题
        wx.setNavigationBarTitle({
          title: res.data.title
        })
      } else {
        wx.showToast({
          title: res.msg,
          icon: 'none',
          duration: 2000
        })
      }
    })
  },



})