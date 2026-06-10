// components/xx-calendar/xx-calendar.js
import calendarFormatter from "../../components/xx-calendar/index";
import create from '../../../utils/create'
import store from '../../../store/index'
import subapi from '../../../api/subapi'
const moment = require('../../../utils/moment.min.js');

//获取应用实例
const app = getApp()

create.Page(store, {
  use: [
  ],


  /**
   * 组件的初始数据
   */
  data: {
    // 本月指的是选择的当前月份
    year: new Date().getFullYear(),
    month: new Date().getMonth() + 1,
    weeksArr: ['日', '一', '二', '三', '四', '五', '六'],
    nowMonth: new Date().getMonth() + 1, //本月是几月
    nowDay: new Date().getDate(), //本月当天的日期
    lastMonthDays: [], //上一个月
    nowMonthDays: [], //本月 
    nextMonthDays: [], //下一个月
    use_date_arr: [],
    selectDate: '',
    isShowSignin: false, // 是否显示签到按钮
    isToDay : false, // 是否是今天
    ruleList: [
      '1.xxx',
      '2.xxx',
    ],
  },


  /** 总方法 */
  //创建日期
  createDays(year, month) {
    this.getLastMonthDays(year, month)
    this.getNowMonthDays(year, month)
    this.getNextMonthDays(year, month)
  },

  //获取当月天数
  getThisMonthDays(year, month) {
    return new Date(year, month, 0).getDate();
  },

  /** 获取上个月日期 */
  getLastMonthDays(year, month) {
    let nowMonthFirstDays = new Date(year, month - 1, 1).getDay()
    let lastMonthDays = []
    if (nowMonthFirstDays) { //判断当月的第一天是不是星期天
      //上个月显示多少天
      let lastMonthNums = month - 1 < 0 ? this.getThisMonthDays(year - 1, 12) : this.getThisMonthDays(year, month - 1); //判断是否会跨年
      //上个月从几号开始显示
      for (let i = lastMonthNums - nowMonthFirstDays + 1; i <= lastMonthNums; i++) {
        let time = new Date(year, month - 2, i).toLocaleDateString() //对应的时间
        lastMonthDays.push({
          date: i, //几号
          week: this.data.weeksArr[new Date(year, month - 2, i).getDay()], //星期几
          time,
          isNowMonthDay: ''
        });
      }
    }
    this.setData({
      lastMonthDays
    })
    // console.log(lastMonthDays);
  },

  /** 获取当月日期 */
  getNowMonthDays(year, month) {
    let {
      nowMonth,
      nowDay
    } = this.data
    let nowMonthDays = []
    let days = this.getThisMonthDays(year, month); //获取当月的天数
    for (let i = 1; i <= days; i++) {
      let d = new Date(year, month - 1, i)
      let years = d.getFullYear()
      let months = d.getMonth() + 1
      let day2 = d.getDate()
      let time = `${years + '/' + months + '/' + day2}` // 2022/3/3
      let timer = time.replace(/\//g, "-")
      let timer2 = timer.split('-')
      var day = calendarFormatter.solar2lunar(timer2[0], timer2[1], timer2[2]);
      let newdate
      if (day.IDayCn == '初一') {
        newdate = day.IMonthCn
      } else {
        newdate = day.IDayCn
      }
      nowMonthDays.push({
        date: i, //几号
        week: this.data.weeksArr[new Date(year, month - 1, i).getDay()], //星期几
        time,
        color: false,
        day: newdate,
        isNowMonthDay: (month == nowMonth && i == nowDay) ? "isNowMonthDay" : ""
      });
    }
    this.setData({
      nowMonthDays: nowMonthDays
    })

    // console.log(nowMonthDays);
  },

  /** 获取下个月日期 */
  getNextMonthDays(year, month) {
    let {
      lastMonthDays,
      nowMonthDays,
    } = this.data
    let nextMonthDays = []
    let nextMonthNums = (lastMonthDays.length + nowMonthDays.length) > 35 ? 42 - (lastMonthDays.length + nowMonthDays.length) : 35 - (lastMonthDays.length + nowMonthDays.length) //下个月显示多少天
    let nowYear = (parseInt(month) + 1) > 12 ? year + 1 : year //下一个月的年份
    let nowMonth = (parseInt(month) + 1) > 12 ? 1 : parseInt(month) + 1 //下一个月的月份
    if (nextMonthNums) { //判断当前天数是否大于零
      for (let i = 1; i <= nextMonthNums; i++) {
        let time = new Date(year, month - 1, i).toLocaleDateString()
        nextMonthDays.push({
          date: i, //几号
          week: this.data.weeksArr[new Date(nowYear, nowMonth - 1, i).getDay()], //星期几
          time,
          isNowMonthDay: ''
        });
      }
    }
    this.setData({
      nextMonthDays: nextMonthDays
    })
    // console.log(nextMonthDays)
  },

  /** 切换月份 */
  changeMonthFun(e) {
    let {
      year,
      month
    } = this.data
    let type = e.currentTarget.dataset.type //类型
    if (type == 'prev') { //上一个月
      year = month - 1 > 0 ? year : year - 1
      month = month - 1 > 0 ? month - 1 : 12
    } else { //next 下个月
      year = (parseInt(month) + 1) > 12 ? year + 1 : year
      month = (parseInt(month) + 1) > 12 ? 1 : parseInt(month) + 1
    }
    this.setData({
      year: year,
      month: month,
    })
    this.createDays(year, month)
  },

  /** 选择日期触发 */
  selectDate(e) {
    let type = e.currentTarget.dataset.type //选择的时间类型
    let index = e.currentTarget.dataset.index //选择的下标
    let date = e.currentTarget.dataset.item.time //选择的下标
    let selectDate = date.replace(/\//g, "-")
    // console.log("选择的时间", selectDate)
    // 自定义事件，父组件调用，回调 选择的时间selectDate
    //将选择的时间类型的 isNowMonthDay 全改为''
    this.data[type]?.forEach(item => {
      item.isNowMonthDay = ''
    })
    this.data[type]?.forEach((item, idx) => {
      if (index == idx) {
        item.isNowMonthDay = (item.time == new Date().toLocaleDateString() ? "isNowMonthDay" : "isNotNowMonthDay"); //判断当前选中的日期是否是当前时间
      } else {
        item.isNowMonthDay = ''
      }
    })
    let isToDay = false;
    if (selectDate == moment().format('YYYY-MM-DD')) {
      isToDay = true;
    }
    this.setData({
      [type]: this.data[type],
      selectDate: selectDate,
      isToDay: isToDay
    })
    this.checkIsSingIn(selectDate);
    console.log('选择的日期', this.data.selectDate);
  },

  /** 时间格式转换函数 */
  formatDate(dateStr) {
    const [year, month0, day0] = dateStr.split('/');
    const month = parseInt(month0, 10);
    const day = parseInt(day0, 10);

    return `${year}/${month <= 9 ? month : month0}/${day <= 9 ? day : day0}`;
  },



  /** 获取当月第一天 xxxx-xx-01 00:00:00 */
  getFirstDayOfMonth() {
    let that = this;
    let year = that.data.year;
    let month = that.data.month;
    let firstDayOfMonth = year + '-' + month + '-01 00:00:00';
    return firstDayOfMonth;
  },
  /** 获取当月最后一天 xxxx-xx-xx 23:59:59 */
  getLastDayOfMonth() {
    let that = this;
    let year = that.data.year;
    let month = that.data.month;
    let day = that.getThisMonthDays(year, month);
    let lastDayOfMonth = year + '-' + month + '-' + day + ' 23:59:59';
    return lastDayOfMonth;
  },

  /** 签到记录 */
  getDailySignInPageList() {
    let that = this;
    let _startTime = that.getFirstDayOfMonth();
    let _endTime = that.getLastDayOfMonth();
    let odata = {
      openid: that.store.data.openid,
      startTime: _startTime,
      endTime: _endTime
    }
    subapi.train.getDailySignInPageList(odata).then(function (res) {
      if (res.err == 0) {
        console.log('签到记录', res);
        let rs = res.data.list;
        let use_date_arr = [];
        rs.forEach(function (item, index) {
          let obj = {};
          // signInTime 2024-01-29 15:49:53 转成 2024-01-29
          let signInTime = item.signInTime;
          let signInTimeArr = signInTime.split(' ');
          let signInTimeDay = signInTimeArr[0];
          obj.signInTime = signInTimeDay;
          use_date_arr.push(signInTimeDay);
        })
        that.setData({
          use_date_arr: use_date_arr
        })
        let selectDate = that.data.selectDate;
        that.checkIsSingIn(selectDate);
        that.setSignDate()
      } else {
        wx.showToast({
          title: res.msg,
          icon: 'none',
          duration: 2000
        })
      }
    })
  },

    /** 设置已签到日期 */
    setSignDate() {
      console.log('use_date_arr', this.data.use_date_arr);
      this.data.use_date_arr.forEach(ele => {
        ele = ele.replace(/\-/g, "/")
        // 当前ele为2024/01/01的格式，需要转换为2024/1/1的格式
        ele = this.formatDate(ele)
  
        let nowMonthDays = this.data.nowMonthDays
  
        nowMonthDays.forEach(item => {
  
          if (ele == item.time) {
            item.color = true
          }
        })
        this.setData({
          nowMonthDays: nowMonthDays
        })
      })
    },

  /** 判断当前selectData是否已签到 */
  checkIsSingIn(selectDate) {
    let that = this;
    console.log('判断当前selectData是否已签到', selectDate);
    let use_date_arr = that.data.use_date_arr;
    let isShowSignin = false;
    use_date_arr.forEach(function (item, index) {

      console.log('formatDate item before', item);
      item = item.replace(/\-/g, "/")
      item = that.formatDate(item)
      console.log('formatDate item after', item);
      selectDate = selectDate.replace(/\-/g, "/")
      console.log('selectData', selectDate);
      if (selectDate == item) {
        isShowSignin = true;
      }

    })

    that.setData({
      isShowSignin: isShowSignin
    })
    console.log('isShowSignin', isShowSignin);
  },



  /** 签到 */
  addDailySignInRecord() {
    let that = this;
    let odata = {
      openid: that.store.data.openid,
      signInTime: moment().format('YYYY-MM-DD HH:mm:ss')
    }
    subapi.train.addDailySignInRecord(odata).then(function (res) {
      if (res.err == 0) {
        console.log('点击打卡', res);
        that.getDailySignInPageList();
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

  onShow() {
    let year = this.data.year
    let month = this.data.month
    // 初始化selectDate 2024-1-29
    let day = new Date().getDate()
    let selectDate = year + '-' + month + '-' + day;
    console.log('初始化selectDate', selectDate);
    this.setData({
      selectDate: selectDate,
      isToDay: true
    })
    this.createDays(year, month)
    this.getDailySignInPageList()
  },
})
