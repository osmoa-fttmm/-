import create from '../../../utils/create'
import store from '../../../store/index'
import mrzzapi from '../../../apimrzz/mrzzapi'

const app = getApp()

create.Page(store, {
  use: [],

  data: {
    examid: '',
    examTitle: '',
    score: 0,
    questionList: [],
    rightCount: 0,
    wrongCount: 0,
    totalCount: 0,
    filterMode: 'all',       // 'all' | 'wrong'
    previewMode: 2,          // 1=全部显示 2=仅错题（后台配置）
    showCorrectAnswer: false,
    pageReady: false,
    isSkeleton: true,
    _loadCount: 0,
  },

  onLoad(options) {
    if (options && options.id) {
      this.setData({ examid: options.id })
    }
  },

  onShow() {
    let that = this
    app.checkLogin(function () {
      that.loadAllData()
    })
  },

  loadAllData() {
    let that = this
    that.setData({ _loadCount: 0, isSkeleton: true, pageReady: false })

    // 1. 加载考试信息（获取 endTime 判断是否可揭示正确答案）
    mrzzapi.bhfexam.loadExamInfo({}).then(res => {
      if (res.code == 200) {
        const endTime = new Date(res.data.endTime.replace(/-/g, '/'))
        const showCorrectAnswer = new Date() >= endTime
        var previewMode = res.data.preview_mode || 2
        that.setData({
          examTitle: res.data.title,
          showCorrectAnswer: showCorrectAnswer,
          previewMode: previewMode,
          filterMode: previewMode == 2 ? 'wrong' : 'all'
        })
      }
      that._checkAllLoaded()
    })

    // 2. 加载考试记录（获取分数）
    mrzzapi.bhfexam.getExamRecordDetail({
      exam_id: that.data.examid
    }).then(res => {
      if (res.code == 200) {
        that.setData({ score: res.data.score })
      }
      that._checkAllLoaded()
    })

    // 3. 加载题目和作答详情
    mrzzapi.bhfexam.getQuestionAndExamSelectList({
      exam_id: that.data.examid
    }).then(res => {
      if (res.code == 200) {
        let list = res.data.list
        let rightCount = 0
        let wrongCount = 0

        list.forEach((item, index) => {
          item.sort = index + 1
          item.typeText = item.type == '1' ? '单选题' : item.type == '2' ? '多选题' : '判断题'

          // 判断对错
          let isAnserRight = true
          let userChoose = []
          let rightAnswer = []

          item.answerList.forEach(answer => {
            if (answer.isRight == '1') rightAnswer.push(answer.title)
            if (answer.isCheck == '1') userChoose.push(answer.title)
            if (answer.isRight == '1' && answer.isCheck != '1') isAnserRight = false
            if (answer.isRight != '1' && answer.isCheck == '1') isAnserRight = false
          })

          item.isAnserRight = isAnserRight
          item.userChoose = userChoose.join(', ')
          item.rightAnswer = rightAnswer.join(', ')
          item._delay = (index * 60) + 'ms'

          if (isAnserRight) {
            rightCount++
          } else {
            wrongCount++
          }
        })

        that.setData({
          questionList: list,
          rightCount: rightCount,
          wrongCount: wrongCount,
          totalCount: list.length
        })
      }
      that._checkAllLoaded()
    })
  },

  _checkAllLoaded() {
    let that = this
    let count = that.data._loadCount + 1
    that.setData({ _loadCount: count })
    if (count >= 3) {
      that.setData({ isSkeleton: false })
      setTimeout(function () {
        that.setData({ pageReady: true })
      }, 80)
    }
  },

  switchFilter(e) {
    this.setData({ filterMode: e.currentTarget.dataset.mode })
  },
})
