import create from '../../../utils/create'
import store from '../../../store/index'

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
    use_date_arr:[],
    selectData: '',
    ruleList: [],
    siginInList: [],
    currentIsSignin: false, // 当前选择的日期是否已经签到
  },

  changeDate(e){
    let that = this;
    let selectData = e.detail;
    that.setData({
      selectData: selectData
    })
    that.checkIsSingIn();
  },

  // 获取打卡记录
  getSigninRecord() {
    let that = this;
    let odata = {
      openid: that.store.data.openid,
    }
    subapi.train.selectClockInRecordList(odata).then(function (res) {
      if (res.err == 0) {
        let siginInList = []
        let rs = res.data.list;
        let use_date_arr = [];
        rs.forEach(function(item, index){
          let obj = {};
          // signInTime 2024-01-29 15:49:53 转成 2024-01-29
          let signInTime = item.signInTime;
          let signInTimeArr = signInTime.split(' ');
          let signInTimeDay = signInTimeArr[0];
          obj.signInTime = signInTimeDay;
          siginInList.push(obj);
          use_date_arr.push(signInTimeDay);
        })
        that.setData({
          siginInList: siginInList,
          use_date_arr: use_date_arr
        })
        console.log('获取打卡记录', use_date_arr);
        that.checkIsSingIn();
      } else {
        wx.showToast({
          title: res.msg,
          icon: 'none',
          duration: 2000
        })
      }
    })
  },

  // 判断当前选择的日期是否已经签到
  checkIsSingIn(){  
    let that = this;
    let selectData = that.data.selectData;
    let siginInList = that.data.siginInList;
    let currentIsSignin = false;

    siginInList.forEach(function(item, index){
        // 转成 时间戳
        let itemTime = moment(item.signInTime).format('YYYY-MM-DD');
        let selectDataTime = moment(selectData).format('YYYY-MM-DD');
        if(itemTime == selectDataTime){
          currentIsSignin = true;
        }
    })
    that.setData({
      currentIsSignin: currentIsSignin
    })
  },

  // 点击打卡
  clickSignin() {
    let that = this;
    // 判断当前选择的日期是否为今天，不是今天则不允许打卡
    let selectData = that.data.selectData;
    let selectDataTime = moment(selectData).format('YYYY-MM-DD');
    let nowTime = moment().format('YYYY-MM-DD');
    console.log('selectDataTime', selectDataTime);
    if(selectDataTime != nowTime){
      wx.showToast({
        title: '只能打卡今天哦~',
        icon: 'none',
        duration: 2000
      })
      return
    }
    // 如果当前选择的日期已经打卡，则不允许再次打卡
    let currentIsSignin = that.data.currentIsSignin;
    if(currentIsSignin){
      wx.showToast({
        title: '今天已经打过卡啦~',
        icon: 'none',
        duration: 2000
      })
      return
    }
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
        if(signInMode == '1'){
          text4 = text4 + '扫码签到；';
        }
        if(signInMode == '2'){
          text4 = text4 + '口令签到；';
        }
        if(signInMode == '3'){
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
      } else {
        wx.showToast({
          title: res.msg,
          icon: 'none',
          duration: 2000
        })
      }
    })
  },

  /**
 * 生命周期函数--监听页面加载
 */
  onLoad(options) {
    let that = this;
    if(options && options.id){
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

    app.checkLogin(function(){
      that.getActivitySignInDetail();
      // selectData 
      let selectData = moment().format('YYYY-MM-DD');
      that.setData({
        selectData: selectData
      })
      that.getSigninRecord();
    })
  },

})