import create from '../../../utils/create'
import store from '../../../store/index'
import subapi from '../../../api/subapi'
import mrzzapi from '../../../apimrzz/mrzzapi'

//获取应用实例
const app = getApp()

create.Page(store, {
  use: [],

  /**
   * 页面的初始数据
   */
  data: {
    id: '',
    type: '1',             // 1 avtivity exam  2 course exam
    title: '',
    activityRule: '',
    totalTime: '',
    timeLimit: true,
    totalQuestionCount: 0,
    totalScore: 0,
    courseInfo: '',          // 课程详情
    startTime: '',
    endTime: '',
    submitNumberLimit: '1',
    maxSubmitNumber: 0,
  },

  /** 生命周期函数--监听页面加载*/
  // type 1 活动考试 2 课程考试
  // id 考试id
  // otherid 活动id或课程id
  onLoad(options) {
    if (options && options.id && options.type) {
      this.setData({
        id: options.id,
        otherid: options.otherid,
        type: options.type
      })
    }
  },

  /** 生命周期函数--监听页面显示 */
  onShow() {
    let that = this;
    app.checkLogin(function () {
      that.loadExamInfoById();
      if (that.data.type == '1') {
        that.getExamActivityInfo();
      } else {
        // 获取课程详情
        that.getCourseDetail()
   
      }
    })
  },

  // 1.获取考试信息
  loadExamInfoById() {
    let that = this;
    let odata = {
      id: that.data.id
    }
    // get train-exam/detail 根据id获取考试信息
    subapi.train.loadExamInfoById(odata).then(function (res) {
      console.log('考试信息', res);
      if (res.err == 0) {
        let rs = res.data
        let totalQuestionCount = rs.multiCount + rs.judgeCount + rs.radioCount
        that.setData({
          totalTime: rs.totalTime,
          timeLimit: rs.timeLimit == '1' ? true : false,
          totalQuestionCount: totalQuestionCount,
          totalScore: rs.totalScore,
          submitNumberLimit: rs.submitNumberLimit,
          maxSubmitNumber: rs.maxSubmitNumber
        })
      }
    })
  },

  // 2.当type = 1时 获取活动考试信息
  getExamActivityInfo() {
    let that = this;
    let odata = {
      id: that.data.otherid
    }
    subapi.train.loadExamActivityById(odata).then(function (res) {
      if (res.err == 0) {
        let rs = res.data
        that.setData({
          title: rs.title,
          activityRule: rs.activityRule
        })
      }
    })
  },

  // 2.当type = 2时 获取课程信息
  getCourseDetail() {
    let that = this;
    let id = that.data.otherid;
    let odata = {
      id: id
    }
    subapi.train.getCourseDetail(odata).then(function (res) {
      if (res.err == 0) {
        let rs = res.data;
        that.setData({
          startTime: rs.startTime,
          endTime: rs.lastExamTime,
        })
      }
    })
  },

  // 3.进入考试页面
  goTestPage() {
    let that = this;
    let id = that.data.id;
    let type = that.data.type;
    let otherid = that.data.otherid;
    // 发起考试
    // joinExam
    let odata = {
      examId: id,
      openId:that.store.data.openid,
      phone:that.store.data.userInfo.phone,
      examType: type,
      dataId: otherid
    }
    subapi.train.joinExam(odata).then(function (res) {
      if (res.err == 0) {
        wx.navigateTo({
          url: '/train/pages/exam/test?id=' + id + '&type=' + type + '&otherid=' + otherid  + '&examuserid=' + res.data.id,
        })
        return
      }else{
        wx.showToast({
          title: res.msg,
          icon: 'none',
          duration: 2000
        })
      }
    })

  },

})