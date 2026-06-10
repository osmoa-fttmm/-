import create from '../../../utils/create'
import store from '../../../store/index'
import subapi from '../../../api/subapi'
import mrzzapi from '../../../apimrzz/mrzzapi'

//获取应用实例
const app = getApp()

create.Page(store, {
  use: [

  ],

  /**
   * 页面的初始数据
   */
  data: {
    activeNames: [],
    pagesize: 10,
    currpage: 1,
    mistakeList: [],
    total: 0,
    totalPage: 1,
    isLastPages: false
  },

  onChange(event) {
    let index = event.currentTarget.dataset.index
    let mistakeList = this.data.mistakeList
    mistakeList[index].activeNames = event.detail
    this.setData({
      mistakeList: mistakeList
    })
  },

  delQuestion(e){
    let that = this
    let index = e.currentTarget.dataset.index
    // 数组中删除指定元素
    let mistakeList = that.data.mistakeList
    // 获取错题id
    let questionId = mistakeList[index].mistakeId
    mistakeList.splice(index, 1)
    let total = that.data.total
    if (total == 0) {
      total = 0
    }else{
      total = total - 1
    }
    that.setData({
      mistakeList: mistakeList,
      total: total
    })
   
    // 执行删除错题本接口
    that.deleteQuestionMistake(questionId)
  },

  // 删除错题本
  deleteQuestionMistake(questionId){
    let that = this
    let odata = {
      id: questionId
    }
    subapi.train.deleteQuestionMistake(odata).then(res => {
      if (res.err == 0) {
      }

    })
  },

  // 查询错题本列表
  queryMpExamQuestionMistakePage() {
    let that = this
    let odata = {
      currpage: that.data.currpage,
      pagesize: that.data.pagesize
    }
    subapi.train.queryMpExamQuestionMistakePage(odata).then(res => {
      if (res.err == 0) {
        let nowMistaList = that.data.mistakeList
        let mistakeList = res.data.records
        mistakeList.forEach(item => {
          item.activeNames = []
          // answer数组按照title排序 A.C.B.D => A.B.C.D
          item.answers.sort((a, b) => {
            return a.title.charCodeAt() - b.title.charCodeAt()
          })
        })
        
        that.setData({
          mistakeList: nowMistaList.concat(mistakeList),
          total: res.data.total,
          totalPage: res.data.pages,
          isLastPages: parseInt(res.data.pages) <= that.data.currpage ? true : false
        })
        // console.log(res.data.records)
      }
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
      that.queryMpExamQuestionMistakePage();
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
    let that = this;
    // 判断当前页数是否小于等于总页数
    let page = that.data.currpage;
    let totalPage = that.data.totalPage;
    if (page < totalPage) {
      page++;
      that.setData({
        currpage: page
      });
      that.queryMpExamQuestionMistakePage();
    } else {
      that.setData({
        isLastPages: true
      });
    }

  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {

  }
})