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
    id: '',                     // 考试id
    otherid: '',                // 活动id或课程id
    type: '1',                  // 1 活动考试  2 课程考试
    examuserid: '',             // 用户考试记录id
    testList: [{}],
    currentQuestionIndex: 0,
    currentQuestionName: "",
    currentQuestionChooseType: "",
    currentQuestionchooseMax: 0,
    currentQuestionchooseMinx: 0,
    currentQuestionchooseText: "",
    currentChooseList: [],
    currentChooseMaxTextLen: 0,
    percentage: 0,
    tmpList: [],
    totalTime: 0,
    timeLimit: true,
    totalQuestionCount: 0,
    totalScore: 0,
    submitNumberLimit: '1',
    maxSubmitNumber: 0,
    quentionList: [],
    isOnlyOneQuestion: true,  // 是否只有一题
    isIndexOne: true,   // 是否是第一题
    upQuestion: [],      // 上一题问题及选择
  },

  /** 生命周期函数--监听页面加载 */
  onLoad(options) {
    if (options && options.id && options.type) {
      this.setData({
        id: options.id,
        otherid: options.otherid,
        type: options.type,
        examuserid: options.examuserid
      })
    }
  },

  /** 生命周期函数--监听页面显示 */
  onShow() {
    let that = this;
    app.checkLogin(function () {
      that.loadHisQuestionsByExamId();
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

  getTestList() {
    let that = this;
    let testList = [
      {
        id: "15c021fae127e3cacafb68780205c73b",
        title: "【珍珠白】珍珠白净透润白精华液价格与规格（     ）？",
        type: "1",
        typeText: '单选',
        minChooseNum: 1,
        maxChooseNum: 1,
        answerList: [
          {
            chooseId: "15c021fa",
            id: that.uuid(),
            isRight: '1',
            title: '选择1',
            sort: '1',
            isChoose: false,
          },
          {
            chooseId: "15c021fb",
            id: that.uuid(),
            isRight: '0',
            title: '选择2',
            sort: '2',
            isChoose: false,
          },
        ],
        sort: '1'
      },
      {
        id: "15c021fae127e3cacafb68780205c731",
        title: "【多选】xxxx？",
        type: "2",
        typeText: '多选',
        minChooseNum: 2,
        maxChooseNum: 3,
        answerList: [
          {
            chooseId: "15c021fc",
            id: that.uuid(),
            isRight: '1',
            title: '选择1',
            sort: '1',
            isChoose: false,
          },
          {
            chooseId: "15c021fd",
            id: that.uuid(),
            isRight: '1',
            title: '选择2',
            sort: '2',
            isChoose: false,
          },
          {
            chooseId: "15c021fe",
            id: that.uuid(),
            isRight: '0',
            title: '选择3',
            sort: '3',
            isChoose: false,
          },
          {
            chooseId: "15c021ff",
            id: that.uuid(),
            isRight: '0',
            title: '选择4',
            sort: '4',
            isChoose: false,
          },
        ],
        sort: '2'
      },
      {
        id: "15c021fae127e3cacafb68780205c732",
        title: "【判断】xxxxx？",
        type: "3",
        typeText: '判断',
        minChooseNum: 1,
        maxChooseNum: 1,
        answerList: [
          {
            chooseId: "15c021fg",
            id: that.uuid(),
            isRight: '1',
            title: '选择1',
            sort: '1',
            isChoose: false,
          },
          {
            chooseId: "15c021fh",
            id: that.uuid(),
            isRight: '0',
            title: '选择2',
            sort: '2',
            isChoose: false,
          },
        ],
        sort: '3'
      },
    ]
    let maxLen = 0;
    testList[0].answerList.forEach((item, index) => {
      if (item.title.length > maxLen) {
        maxLen = item.title.length;
      }
    })
    // 取整
    that.setData({
      testList: testList,
      currentChooseMaxTextLen: Math.ceil(maxLen / 2) * 2,
      currentQuestionName: testList[0].title,
      currentQuestionChooseType: testList[0].type,
      currentQuestionchooseMax: testList[0].minChooseNum,
      currentQuestionchooseText: testList[0].typeText + ',最多可选择' + testList[0].maxChooseNum + '项',
      currentChooseList: testList[0].answerList,
      percentage: 100 / testList.length,
    })
  },

  // 1.获取考试信息
  loadHisQuestionsByExamId() {
    let that = this;
    let odata = {
      id: that.data.id
    }
    subapi.train.loadHisQuestionsByExamId(odata).then(function (res) {
      let testList = res.data;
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
      let maxLen = 0;
      newTestList[0].answerList.forEach((item, index) => {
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
        currentQuestionName: newTestList[0].title,
        isOnlyOneQuestion: isOnlyOneQuestion,
        currentQuestionChooseType: newTestList[0].type,
        currentQuestionchooseMax: newTestList[0].maxChooseNum,
        currentQuestionchooseMin: newTestList[0].minChooseNum,
        currentQuestionchooseText: newTestList[0].typeText + ',最多可选择' + newTestList[0].maxChooseNum + '项,最少选择' + newTestList[0].minChooseNum + '项',
        currentChooseList: newTestList[0].answerList,
        percentage: 100 / (newTestList.length + 1),
      })
    })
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
      examUserId: that.data.examuserid,
      quHisId: that.data.testList[that.data.currentQuestionIndex].id,
      shortAnswer: '',
    }

    currentChooseList.forEach((item, index) => {
      if (item.isChoose) {
        answerInfo.answerIds.push(
          item.chooseId
        )
      }
    })
    subapi.train.commitQuestion(answerInfo).then(function (res) {
      if (res.err == 0) {
        let tmpList = that.data.tmpList;
        tmpList.push(
          answerInfo
        );
        that.setData({
          tmpList: tmpList
        })
        that.nextQuestion();
      } else {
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
    // 
    if (that.data.currentQuestionIndex == that.data.testList.length - 1) {
      let obj = this.data.tmpList;
      // obj内的对象为[{0:xx},{1:xx},{2:xx}] 转成数组[xx,xx]
      let testResult = {
        answer: obj,
        examUserId: that.data.examuserid,
      };
      // 提交试卷
      subapi.train.commitQuestionFinal(testResult).then(function (res) {
        console.log('提交试卷', res);
        that.goExamResultPage();

      })
    } else {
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
    }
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
      if (newChooseIndex == 0) {isIndexOne = true } else {}
    }

    // 上一题
    that.setData({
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

  },

  // goExamResultPage
  goExamResultPage() {
    let that = this;
    wx.navigateTo({
      url: '/train/pages/exam/result?id=' + that.data.examuserid,
    })
  },


})