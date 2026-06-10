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
    keyword: '',        // 搜索关键字
    courseList: [],     // 课程列表
    len: 0,             // 课程数量
  },

  
  // 查询搜索结果
  getSearchResult() {
    let that = this;
    let odata = {
      title: that.data.keyword
    }
    subapi.train.queryMpCourseSearchPage(odata).then(function (res) {
      if (res.err == 0) {
        let len = res.data.list.length;
        let rs = res.data.list;
        let courseList = [];
        rs.forEach(element => {
          let trainIncentiveTemplatesLen = element.trainIncentiveTemplates.length;
          let pointNumber = 0
          if(trainIncentiveTemplatesLen > 0){
            let trainIncentiveTemplates = element.trainIncentiveTemplates;
            trainIncentiveTemplates.forEach(item => {
              if(item.type == '1'){
                pointNumber = item.integralNo + pointNumber;
              }
            })
          }


          // 1 未学习
          let statusMode = 1;
          if(element.studyHistory){
            // 2学习中
            statusMode = 2;
          }
          // 3 已完课
          // 4 已考试
          courseList.push({
            id: element.id,
            title: element.title,
            coverImage: element.coverImage,
            courseStudyStatus: element.courseStudyStatus ? element.courseStudyStatus : false,
            learning : element.learning ? true : false,
            reqNeedLearnTime: element.reqNeedLearnTime,
            lecturerId: element.lecturerId,
            statusMode :statusMode,
            lecturerName: element.lecturerName,
            pointNumber: pointNumber,
          });
        });
        that.setData({
          len: len,
          courseList: courseList
        })
        console.log('搜索结果', res);
      }
    })
  },

  goCourse(e){
    let that = this;
    let id = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: '/train/pages/course/index?id='+id,
    })
  },


  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    let that = this;
    if(options && options.value){
      that.setData({
        keyword: options.value
      })

      // 设置页面标题
      wx.setNavigationBarTitle({
        title: '搜索'+ '"'+options.value+'"',
      })
    }else{
      wx.navigateTo({
        url: '/train/pages/search/index',
      })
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
      // 获取搜索记录分页
      that.getSearchResult();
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