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
    examInfo: {},
    isSkeleton: true,               // 骨架屏状态
    pageReady: false,               // 入场动效触发
    _loadCount: 0,                  // API 加载计数
    title: '',                  // 活动考试标题
    activityRule: '',           // 活动考试规则
    totalTime: '',              // 考试总时间 分钟
    timeLimit: true,            // 是否限时考试
    totalQuestionCount: 0,      // 试题总数
    totalScore: 0,              // 试卷总分
    startTime: '',              // 考试开始时间
    endTime: '',                // 考试结束时间
    submitNumberLimit: '1',     // 提交次数限制 1不限制 0限制
    maxSubmitNumber: 0,         // 最大提交次数

    questionList: [],          // 试题列表
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    let that = this;
    console.log('onLoad', options)
    if (options && options.id) {
      that.setData({
        id: options.id
      })
    }
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {
    let that = this;
    app.checkLogin(function () {
      that.loadexam();
      that.loadExamInfoById();
      that.loadQuestions();
    })
  },
  _checkAllLoaded() {
    let that = this
    let count = that.data._loadCount + 1
    that.setData({ _loadCount: count })
    if (count >= 3) {
      that.setData({ isSkeleton: false })
      setTimeout(function() { that.setData({ pageReady: true }) }, 80)
    }
  },
  loadExamInfoById() {
    let that = this;
    mrzzapi.bhfexam.loadExamInfo({}).then(res => {
      if (res.code == 200) {
        that.setData({
          totalTime: res.data.totalTime / (1000 * 60),
          timeLimit: res.data.timeLimit,
          totalQuestionCount: res.data.totalQuestionCount,
          totalScore: res.data.totalScore,
          submitNumberLimit: res.data.submitNumberLimit,
          maxSubmitNumber: res.data.maxSubmitNumber,
          title: res.data.title,
          startTime: res.data.startTime,
          endTime: res.data.endTime,
        })
        that._checkAllLoaded()
      } else {
        wx.showModal({
          title: '提示',
          content: '服务器开小差了，请稍后再试~',
          showCancel: false,
          success(res) {
            if (res.confirm) {
              wx.switchTab({
                url: '/pages/home/index'
              });
            }
          }
        })
      }
    })

  },
  loadexam() {
    let that = this;
    mrzzapi.bhfexam.getExamRecordDetail({
      exam_id: that.data.id
    }).then(res => {
      if (res.code == 200) {
        that.setData({
          examInfo: res.data
        })
        that._checkAllLoaded()
      }
    })
  },

  loadQuestions() {
    let that = this;
    mrzzapi.bhfexam.getQuestionAndExamSelectList({
      exam_id: that.data.id
    }).then(function (res) {
      let questions = res.data.list
      let wrongIndex = 0
      questions.forEach(function(element, i) {
        // 计算题目是否正确
        // if 0element.answers里面每一个isCheck和isRight都相同，那么这个题目就是正确的
        let isAnserRight = true
        let rightString = ''
        let chooseString = ''
        element.answerList.forEach(item => {
          if(item.isCheck == "1"){
            // 如果有一个选项是错误的，那么这个题目就是错误的
            if (item.isRight == "2") {
              isAnserRight = false
            }
          }else{
            // 如果有一个选项是正确的，那么这个题目就是错误的
            if (item.isRight == "1") {
              isAnserRight = false
            }
          }
        })
        element.isAnserRight = isAnserRight
        // 如果是多选题，那么rightString每个字母之间用、隔开
        if (element.type == '2') {
          let rightStringArr = []
          element.answerList.forEach(item => {
            if (item.isRight == '1') {
              rightStringArr.push(item.sort)
            }
          })
          rightString = rightStringArr.join('、')

          let chooseStringArr = []
          element.answerList.forEach(item => {
            if (item.isCheck == '1') {
              chooseStringArr.push(item.sort)
            }
          })
          chooseString = chooseStringArr.join('、')
        }else{
          // 正确答案
          element.answerList.forEach(item => {
            if (item.isRight == "1") {
              rightString = item.sort
            }
          })

          // 选择答案
          element.answerList.forEach(item => {
            if (item.isCheck == "1") {
              chooseString = item.sort
            }
          })
        }
        element.rightString = rightString
        // chooseString 去掉最后一个逗号、
        
        element.chooseString = chooseString
        if (!element.isAnserRight) {
          element._delay = (wrongIndex * 80) + 'ms'
          wrongIndex++
        }

      });
      that.setData({
        questionList: questions
      })
      that._checkAllLoaded()
    })
  },

  goPreviewPage() {
    wx.navigateTo({
      url: '/saleAct/pages/bhfbatest/preview?id=' + this.data.id,
    })
  },

})