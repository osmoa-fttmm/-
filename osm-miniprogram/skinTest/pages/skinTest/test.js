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
    testList: [],
    currentQuestionIndex: 0,
    currentQuestionName: "",
    currentQuestionChooseType: "",
    currentQuestionchooseMax: 0,
    currentQuestionchooseText: "",
    currentChooseList: [],
    currentChooseMaxTextLen: 0,
    percentage: 0,
    tmpList: [],
  },

  goBack() {
    wx.navigateBack({
      delta: 1
    })
  },


  nextQuestion() {
    let that = this;
    // 
    if (that.data.currentQuestionIndex == that.data.testList.length - 1) {
      let obj = this.data.tmpList;
      // obj内的对象为[{0:xx},{1:xx},{2:xx}] 转成数组[xx,xx]
      let skinTestQuestionsIdList = [];
      obj.forEach((item, index) => {
        skinTestQuestionsIdList.push(
          item
        )
      })
      console.log('skinTestQuestionsIdList', skinTestQuestionsIdList);
      let odata = {
        skinTestQuestionsIdList: skinTestQuestionsIdList
      }
      subapi.skintest.addResult(odata).then(function (res) {
        if (res.err == 0) {
          wx.navigateTo({
            url: '/skinTest/pages/skinTest/result?isfrom=test&id=' + res.data.resultId + '&isFirst=' + res.data.isFirst,
          })
          return
        }
      })

    } else {
      let newChooseIndex = that.data.currentQuestionIndex + 1;
      // 选项
      let chooseList = that.data.testList[newChooseIndex].skinTestQuestionList;
      let newChooseList = [];
      chooseList.forEach((item, index) => {
        newChooseList.push({
          chooseId: item.chooseId,
          name: item.name,
          isChoose: false,
          id: that.uuid(),
        })
      })
      let maxLen = 0;
      chooseList.forEach((item, index) => {
        if (item.name.length > maxLen) {
          maxLen = item.name.length;
        }
      })
      // 下一题
      that.setData({
        currentChooseMaxTextLen:Math.ceil(maxLen / 2) * 2,
        currentQuestionIndex: newChooseIndex,
        currentQuestionName: that.data.testList[newChooseIndex].name,
        currentQuestionChooseType: that.data.testList[newChooseIndex].chooseType,
        currentQuestionchooseMax: that.data.testList[newChooseIndex].chooseType == '1' ? 1 : parseInt(that.data.testList[newChooseIndex].chooseMax),
        currentQuestionchooseText: that.data.testList[newChooseIndex].chooseType == '1' ? '单选' : '多选,最多可选' + that.data.testList[newChooseIndex].chooseMax + '项',
        currentChooseList: newChooseList,
        percentage: that.data.percentage + 100 / that.data.testList.length,
      })
    }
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
  // wx-request
  getTestList() {
    let that = this;
    subapi.skintest.getQuestionList().then(function (res) {
      if (res.err == 0) {
        console.log(res)
        let rs = res.data.list;
        let testList = [];
        rs.forEach((item, index) => {
          let skinTestQuestionList = item.skinTestQuestionList;
          let newSkinTestQuestionList = [];
          skinTestQuestionList.forEach((item, index) => {
            newSkinTestQuestionList.push({
              chooseId: item.id,
              name: item.name,
              isChoose: false,
              id: that.uuid(),
            })
          })
          testList.push({
            id: item.id,
            name: item.name,
            chooseType: item.chooseType,
            chooseMax: item.chooseMax,
            skinTestQuestionList: newSkinTestQuestionList,
          })
        })
        // 计算testList[0].skinTestQuestionList数组中，每个name的长度，取最大值
        let maxLen = 0;
        testList[0].skinTestQuestionList.forEach((item, index) => {
          if (item.name.length > maxLen) {
            maxLen = item.name.length;
          }
        })
        // 取整
        that.setData({
          currentChooseMaxTextLen: Math.ceil(maxLen / 2) * 2,
          testList: testList,
          currentQuestionName: testList[0].name,
          currentQuestionChooseType: testList[0].chooseType,
          currentQuestionchooseMax: testList[0].chooseType == '1' ? 1 : parseInt(testList[0].chooseMax),
          currentQuestionchooseText: testList[0].chooseType == '1' ? '单选' : '多选,需选择' + testList[0].chooseMax + '项',
          currentChooseList: testList[0].skinTestQuestionList,
          percentage: 100 / testList.length,
        })
      }else{
        wx.showToast({
          title: res.msg || '获取失败',
          icon: 'none',
          duration: 2000
        })
      }
    })
  },

  goResultPage() {
    let that = this;
    console.log('goResultPage');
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
    // 如果是多选，选择的数量必须等于最大选择数量
    if (that.data.currentQuestionChooseType == '2') {
      if (chooseNum != that.data.currentQuestionchooseMax) {
        wx.showToast({
          title: '请选择' + that.data.currentQuestionchooseMax + '项',
          icon: 'none',
          duration: 2000
        })
        return;
      }
    }

    // 保存选择
    let tmpList = that.data.tmpList;
    // 遍历当前选择列表，如果已选择，则保存
    currentChooseList.forEach((item, index) => {
      if (item.isChoose) {
        tmpList.push(
          item.chooseId
        );
      }
    })
    that.setData({
      tmpList: tmpList
    })
    // 下一题
    that.nextQuestion();
  },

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


  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {

  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady() {

  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {
    let that = this;
    app.checkLogin(function () {
      that.getTestList();
    })
  },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide() {

  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload() {

  },

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh() {

  },

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom() {

  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {

  }
})