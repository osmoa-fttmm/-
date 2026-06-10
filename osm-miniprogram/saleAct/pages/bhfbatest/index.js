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
    onLoadOptionLoad: false,          // 是否加载完成
    isSkeleton: true,                 // 骨架屏状态
    pageReady: false,                 // 入场动效触发
    isSubmitting: false,              // 提交按钮 loading
    questionTransition: false,        // 题目切换动效

    examid: '',                       // 考试记录ID

    testList: [{}],                   // 试题列表
    currentQuestionIndex: 0,          // 当前题目索引
    currentQuestionName: "",          // 当前题目名称
    currentQuestionChooseType: "",    // 当前题目类型 1 单选 2 多选
    currentQuestionchooseMax: 0,      // 当前题目最大选择数量
    currentQuestionchooseMinx: 0,     // 当前题目最小选择数量
    currentQuestionchooseText: "",    // 当前题目选择提示
    currentChooseList: [],            // 当前题目选择列表
    currentChooseMaxTextLen: 0,       // 当前题目选择列表最大长度
    percentage: 0,                    // 进度条百分比
    tmpList: [],                      // 临时存储答案列表
    totalTime: 0,                     // 考试总时间
    timeLimit: true,                  // 是否限时考试
    totalQuestionCount: 0,            // 试题总数
    totalScore: 0,                    // 试卷总分
    submitNumberLimit: '1',           // 提交次数限制 1不限制 0限制
    maxSubmitNumber: 0,               // 最大提交次数
    quentionList: [],                 // 试题列表
    isOnlyOneQuestion: true,          // 是否只有一题
    isIndexOne: true,                 // 是否是第一题
    upQuestion: [],                   // 上一题问题及选择
  },

  onLoad(options) {
    if (options && options.examid) {
      this.setData({
        examid: options.examid,
        onLoadOptionLoad: true,
      })
    } else {
      this.setData({
        onLoadOptionLoad: false
      })
    }
    wx.enableAlertBeforeUnload({
      message: '答题进度已自动保存，下次可继续作答。确定退出吗？'
    })
  },

  onUnload() {
    wx.disableAlertBeforeUnload()
  },

  onShow() {
    let that = this;
    app.checkLogin(function () {
      that.loadQuestions();
    })
  },

  loadQuestions() {
    let that = this;
    mrzzapi.bhfexam.getQuestionSelectList({}).then(res => {
      if (res.code == 200) {
        let testList = res.data.list;
        let newTestList = [];
        let sort = 1;
        testList.forEach((item, index) => {
          let newAnswerList = [];
          item.answerList.forEach((item, index) => {
            newAnswerList.push({
              chooseId: item.id,
              title: item.title,
              isRight: item.isRight,
              id: that.uuid(),
              isChoose: false
            })
          })
          // newAnswerList中的title为A. B. C. D.，根据首字母排序
          newAnswerList.sort(function (a, b) {
            return a.title.charCodeAt(0) - b.title.charCodeAt(0)
          })
          newTestList.push({
            id: item.id,
            title: item.title,
            type: item.type,
            typeText: item.type == '1' ? '单选' : item.type == '2' ? '多选' : '判断',
            minChooseNum: item.type == '1' || item.type == '3' ? 1 : 2,
            maxChooseNum: item.type == '1' || item.type == '3' ? 1 : item.answerList.length,
            answerList: newAnswerList,
            sort: sort
          })
          sort++;
        })
        // 获取当前题目
        let currentQuestionIndex = 0;
        mrzzapi.bhfexam.getExamRecordDetail({
          exam_id: that.data.examid,
        }).then(res => {
          if (res.code == 200) {
            currentQuestionIndex = res.data.cur_qus_index;
            let maxLen = 0;
            newTestList[currentQuestionIndex].answerList.forEach((item, index) => {
              if (item.title.length > maxLen) {
                maxLen = item.title.length;
              }
            })

            // 获取总共考试题目
            let totalQuestionCount = newTestList.length;
            // 如果只有1题
            let isOnlyOneQuestion = totalQuestionCount == 1 ? true : false;

            // 取整
            that.setData({
              testList: newTestList,
              currentChooseMaxTextLen: Math.ceil(maxLen / 2) * 2,
              currentQuestionName: newTestList[currentQuestionIndex].title,
              isOnlyOneQuestion: isOnlyOneQuestion,
              currentQuestionChooseType: newTestList[currentQuestionIndex].type,
              currentQuestionchooseMax: newTestList[currentQuestionIndex].maxChooseNum,
              currentQuestionchooseMin: newTestList[currentQuestionIndex].minChooseNum,
              currentQuestionchooseText: newTestList[currentQuestionIndex].typeText + ',最多可选择' + newTestList[currentQuestionIndex].maxChooseNum + '项,最少选择' + newTestList[currentQuestionIndex].minChooseNum + '项',
              currentChooseList: newTestList[currentQuestionIndex].answerList,
              percentage: 100 / (newTestList.length + 1),
              currentQuestionIndex: currentQuestionIndex,
              isSkeleton: false,
            })
            setTimeout(function() { that.setData({ pageReady: true, questionTransition: true }) }, 80)
          }
        })

      }
    })
  },


  goBack() {
    wx.navigateBack({
      delta: 1
    })
  },

  // 随机uuid生成
  uuid() {
    let s = [];
    let hexDigits = "0123456789abcdef";
    for (let i = 0; i < 36; i++) {
      s[i] = hexDigits.substr(Math.floor(Math.random() * 0x10), 1);
    }
    // bits 12-15 of the time_hi_and_version field to 0010
    s[14] = "4";
    // bits 6-7 of the clock_seq_hi_and_reserved to 01
    s[19] = hexDigits.substr((s[19] & 0x3) | 0x8, 1);
    // bits 8-11 of the clock_seq_low to 0110
    s[8] = s[13] = s[18] = s[23];
    let uuid = s.join("");
    return uuid;
  },

  // 2.选择答案
  clickChoose(e) {
    let that = this;
    let id = e.currentTarget.dataset.id;
    let currentChooseList = that.data.currentChooseList;
    let currentQuestionchooseMax = that.data.currentQuestionchooseMax;
    let currentQuestionChooseType = that.data.currentQuestionChooseType;
    let chooseNum = 0;
    if (currentQuestionChooseType == '1') {
      // 单选
      currentChooseList.forEach((item, index) => {
        if (item.chooseId == id) {
          item.isChoose = true;
        } else {
          item.isChoose = false;
        }

      })
    } else {
      // 非单选
      currentChooseList.forEach((item, index) => {
        if (item.isChoose) {
          chooseNum++;
        }
      })
      if (chooseNum < currentQuestionchooseMax) {
        currentChooseList.forEach((item, index) => {
          if (item.chooseId == id) {
            item.isChoose = !item.isChoose;
          }
        })
      } else if (chooseNum == currentQuestionchooseMax) {
        // 如果id在已选中的列表中，则取消选中 如果不在已选中的列表中，则提示已达到最大选择数量
        let isChoose = false;
        currentChooseList.forEach((item, index) => {
          if (item.isChoose) {
            if (item.chooseId == id) {
              isChoose = true;
            }
          }
        })
        if (isChoose) {
          currentChooseList.forEach((item, index) => {
            if (item.chooseId == id) {
              item.isChoose = false;
            }
          })
        } else {
          wx.showToast({
            title: '最多可选' + currentQuestionchooseMax + '项',
            icon: 'none',
            duration: 2000
          })
          return;
        }
      }
    }
    that.setData({
      currentChooseList: currentChooseList
    })
  },

  // 3.提交当前题目答案
  goResultPage() {
    let that = this;
    let currentChooseList = that.data.currentChooseList;
    // 校验是否已达成选择数量
    let chooseNum = 0;
    currentChooseList.forEach((item, index) => {
      if (item.isChoose) {
        chooseNum++;
      }
    })
    if (chooseNum == 0) {
      wx.showToast({
        title: '请选择',
        icon: 'none',
        duration: 2000
      })
      return;
    }
    // 如果是多选，选择的数量必须大等于最小选择数量且小等于最大选择数量
    if (that.data.currentQuestionChooseType == '2') {
      if (chooseNum < that.data.currentQuestionchooseMin || chooseNum > that.data.currentQuestionchooseMax) {
        wx.showToast({
          title: '请至少选择' + that.data.currentQuestionchooseMin + '项',
          icon: 'none',
          duration: 2000
        })
        return;
      }
    }

    let answerInfo = {
      answerIds: [],
      exam_id: that.data.examid,
      question_id: that.data.testList[that.data.currentQuestionIndex].id,
      shortAnswer: '',
      cur_qus_index: that.data.currentQuestionIndex,
    }

    currentChooseList.forEach((item, index) => {
      if (item.isChoose) {
        answerInfo.answerIds.push(
          item.chooseId
        )
      }
    })
    answerInfo.choose_res = answerInfo.answerIds.join(',');
    // 直接判断是否对
    answerInfo.right_res = '1';
    that.setData({ isSubmitting: true })
    mrzzapi.bhfexam.submitChooseAnswer(answerInfo).then(function (res) {
      if (res.code == 200) {
        let tmpList = that.data.tmpList;
        tmpList.push(
          answerInfo
        );
        that.setData({
          tmpList: tmpList
        })
        if (that.data.currentQuestionIndex == that.data.testList.length - 1) {
          // 提交试卷
          mrzzapi.bhfexam.submitExamPaper({
            exam_id: that.data.examid
          }).then(function (res) {
            console.log('提交试卷', res);
            that.goExamResultPage();
          })
        } else {
          that.nextQuestion();
        }
      } else {
        that.setData({ isSubmitting: false })
        wx.showToast({
          title: res.msg,
          icon: 'none',
          duration: 2000
        })
      }
    })
  },

  // 4.下一题
  nextQuestion() {
    let that = this;
    let newChooseIndex = that.data.currentQuestionIndex + 1;
    // 选项
    let chooseList = that.data.testList[newChooseIndex].answerList;
    let newChooseList = [];
    chooseList.forEach((item, index) => {
      newChooseList.push({
        chooseId: item.chooseId,
        title: item.title,
        isRight: item.isRight,
        isChoose: false,
        id: that.uuid(),
      })
    })

    let maxLen = 0;
    chooseList.forEach((item, index) => {
      if (item.title.length > maxLen) {
        maxLen = item.title.length;
      }
    })

    // 下一题
    that.setData({
      questionTransition: false,
      isIndexOne: false,
      currentChooseMaxTextLen: Math.ceil(maxLen / 2) * 2,
      currentQuestionIndex: newChooseIndex,
      currentQuestionName: that.data.testList[newChooseIndex].title,
      currentQuestionChooseType: that.data.testList[newChooseIndex].type,
      currentQuestionchooseMax: that.data.testList[newChooseIndex].maxChooseNum,
      currentQuestionchooseMin: that.data.testList[newChooseIndex].minChooseNum,
      currentQuestionchooseText: that.data.testList[newChooseIndex].typeText + ',最多可选择' + that.data.testList[newChooseIndex].maxChooseNum + '项,最少选择' + that.data.testList[newChooseIndex].minChooseNum + '项',
      currentChooseList: newChooseList,
      percentage: that.data.percentage + 100 / that.data.testList.length,
    })
    setTimeout(function() { that.setData({ questionTransition: true }) }, 80)
  },

  goUpperQuestion() {
    let that = this;
    let newChooseIndex = that.data.currentQuestionIndex - 1;
    // 选项
    let chooseList = that.data.testList[newChooseIndex].answerList;
    let newChooseList = [];
    let answerIds = that.data.tmpList[newChooseIndex].answerIds;
    chooseList.forEach((item, index) => {
      // isChoose 取决于chooseId是否在answerIds中
      console.log('answerIds', answerIds);
      console.log('chooseId', item.chooseId);


      newChooseList.push({
        chooseId: item.chooseId,
        title: item.title,
        isRight: item.isRight,
        isChoose: answerIds.includes(item.chooseId),
        id: that.uuid(),
      })
    })
    let maxLen = 0;
    chooseList.forEach((item, index) => {
      if (item.title.length > maxLen) {
        maxLen = item.title.length;
      }
    })

    let isIndexOne = false;
    if (that.data.isOnlyOneQuestion) { } else {
      console.log('newChooseIndex', newChooseIndex);
      if (newChooseIndex == 0) { isIndexOne = true } else { }
    }

    // 上一题
    that.setData({
      questionTransition: false,
      isIndexOne: isIndexOne,
      currentChooseMaxTextLen: Math.ceil(maxLen / 2) * 2,
      currentQuestionIndex: newChooseIndex,
      currentQuestionName: that.data.testList[newChooseIndex].title,
      currentQuestionChooseType: that.data.testList[newChooseIndex].type,
      currentQuestionchooseMax: that.data.testList[newChooseIndex].maxChooseNum,
      currentQuestionchooseMin: that.data.testList[newChooseIndex].minChooseNum,
      currentQuestionchooseText: that.data.testList[newChooseIndex].typeText + ',最多可选择' + that.data.testList[newChooseIndex].maxChooseNum + '项,最少选择' + that.data.testList[newChooseIndex].minChooseNum + '项',
      currentChooseList: newChooseList,
      percentage: that.data.percentage - 100 / that.data.testList.length,
    })
    setTimeout(function() { that.setData({ questionTransition: true }) }, 80)

  },

  // goExamResultPage
  goExamResultPage() {
    let that = this;
    wx.showToast({
      title: '考试已完成',
      icon: 'none',
      duration: 2000
    })
    wx.redirectTo({
      url: '/saleAct/pages/bhfbatest/result?id=' + that.data.examid,
    })
  },


})