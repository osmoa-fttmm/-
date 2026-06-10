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
    id: '',                  // 讲师id
    academicTitle: '',       // 讲师职称
    courseInfo: '',          // 主讲课程
    coverImage: '',          // 讲师主图
    styleInfo: '',           // 风格介绍
    experienceInfoList: '',  // 经历介绍
    developCourseListNum: 0, // 主讲课程数量
    developCourseList: [],   // 主讲课程列表
    lectureCourseListNum: 0, // 开设课程数量
    lectureCourseList: [],   // 开设课程列表
    courseList: [],          // 课程列表
  },

  /**
   * 获取讲师详情
   * @param id 讲师id 
   * @apiModule mrzzapi
   * @apiPath train/getMiniLecturerDetail
   */
  getMiniLecturerDetail() {
    let that = this;
    let odata = {
      id: that.data.id
    }
    subapi.train.getMiniLecturerDetail(odata).then(function (res) {
      if (res.err == 0) {
        console.log('获取讲师详情', res);
        // experienceInfo string 转换为数组
        let rs = res.data;
        let experienceInfo = rs.experienceInfo;
        let experienceInfoList = [];
        if (experienceInfo) {
          experienceInfoList = experienceInfo.split(';');
        }
        that.setData({
          academicTitle: rs.academicTitle,
          courseInfo: rs.courseInfo,
          coverImage: rs.coverImage,
          styleInfo: rs.styleInfo,
          experienceInfoList: experienceInfoList,
          developCourseListNum: rs.developCourseList.length,
          developCourseList: rs.developCourseList,
          lectureCourseListNum: rs.lectureCourseList.length,
          lectureCourseList: rs.lectureCourseList,
        })
        // 重写课程列表
        that.resetCourseList(rs.developCourseList);
        // 设置页面标题
        wx.setNavigationBarTitle({
          title: rs.name
        })
      }
    })
  },

  resetCourseList(rs){
    let that = this;
    let courseList = [];
    rs.forEach(element => {
      let trainIncentiveTemplatesLen = element.trainIncentiveTemplates ? element.trainIncentiveTemplates.length : 0;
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
      courseList:courseList
    })
    console.log('课程列表', courseList);
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    let that = this;
    console.log('options', options)
    if(options && options.id){
      that.setData({
        id: options.id
      })
    }else{
      wx.navigateTo({
        url: '/train/pages/train/index',
      })
    }
  },

  goCourse(e){
    let that = this;
    let id = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: '/train/pages/course/index?id='+id,
    })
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
      that.getMiniLecturerDetail();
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