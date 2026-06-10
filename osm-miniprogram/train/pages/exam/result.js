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
    isfrom: ''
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
    // if (options && options.isfrom) {
    //   this.setData({
    //     isfrom: options.isfrom
    //   })
    // }
    // getCurrentPages
    let pages = getCurrentPages();
    let prevPage = pages[pages.length - 2]; //上一个页面
    if (prevPage) {
      let prevPageUrl = prevPage.route
      if (prevPageUrl == 'train/pages/exam/history') {
        that.setData({
          isfrom: 'list'
        })
      }else{
        that.setData({
          isfrom: ''
        })
      }
    }

    // 如果上上上个页面为train/pages/course/index
    // isfrom为course
    let prevPage2 = pages[pages.length - 4]; //上上上一个页面
    // 课程-》考试概率-》答题页-》结果页
    if (prevPage2) {
      let prevPageUrl = prevPage2.route
      if (prevPageUrl == 'train/pages/course/index') {
        that.setData({
          isfrom: 'course'
        })
      }
    }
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
      that.getExamInfoById();
    })
  },


  getExamInfoById() {
    let that = this;
    let odata = {
      id: that.data.id
    }
    subapi.train.loadExamUserInfo(odata).then(function (res) {
      let questions = res.data.questions
      questions.forEach(element => {
        element.answers.sort((a, b) => {
          return a.title.charCodeAt() - b.title.charCodeAt()
        })
        // 计算题目是否正确
        // if 0element.answers里面每一个isCheck和isRight都相同，那么这个题目就是正确的
        let isAnserRight = true
        let rightString = ''
        element.answers.forEach(item => {
          if (item.isCheck == item.isRight) {

          } else {
            isAnserRight = false
          }

          if (item.isRight == '1') {
            // item.title的第一位是A，B，C，D
            rightString += item.title.charAt(0)
          }

        })
        element.isAnserRight = isAnserRight
        // 如果是多选题，那么rightString每个字母之间用、隔开
        if (element.type == '2') {
          rightString = rightString.split('').join('、')
        }
        element.rightString = rightString

      });
      let examInfo = res.data
      examInfo.questions = questions
      that.setData({
        examInfo: examInfo

      })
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
    let that = this;
    let isfrom = that.data.isfrom
    if (isfrom == 'list') {
   
    }else if (isfrom == 'course') {
      // 返回上上上一页
      let odata = {
        id : that.data.id
      }
      // 获取课程详情
      mrzzapi.exam.getExamUserInfo(odata).then(function (res) {
        if(res.code == 200){
          let examInfo = res.data
          let courseId = examInfo.id
          wx.navigateTo({
            url: '/train/pages/course/index?id='+courseId,
          })
        }else{
          wx.navigateTo({
            url: '/train/pages/train/index',
          })
        }
      })
    } else {
      // 返回上一页直接变成返回列表页
      wx.navigateTo({
        url: '/train/pages/exam/list',
      })
    }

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