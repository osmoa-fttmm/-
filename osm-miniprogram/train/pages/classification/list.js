import create from '../../../utils/create'
import store from '../../../store/index'
import subapi from '../../../api/subapi'
import mrzzapi from '../../../apimrzz/mrzzapi'
import { formatCourlist } from '../../utils/train-format'

//获取应用实例
const app = getApp()

create.Page(store, {
  use: [

  ],

  /**
   * 页面的初始数据
   */
  data: {
    id:'',            // 分类id
    courseList: [],   // 课程列表
    coursesNum: 0,    // 课程数量
    classStatisticsName: '', // 分类名称
    page: 1,
    pages: 1,
    limit: 10,
    total: 0,
    loadText: '加载中...',
    isEmpty: true,
  },

  /** 页面逻辑 */
  // onLoad 获取分类id
  // 1.获取分类下的课程列表 getClassStatisticsCourseList
  // 2.课程数据处理函数
  // 3.重新设置页面标题 分类名+课程数量
  // 4.跳转到课程详情页，携带课程id

  /** 1.获取分类下的课程列表 */
  getClassStatisticsCourseList() {
    let that = this;
    let odata = {
      phone: that.store.data.userInfo.phone,
      id: that.data.id,
      page: that.data.page,
      limit: that.data.limit
    }
    mrzzapi.trainCategoryCourse.getCourseList(odata).then(function (res) {
      if (res.code == 200) {
        let rs = res.data;
        let courseList = [];
        if(rs.total > 0){
          courseList = rs.list;
          courseList = formatCourlist(courseList);
        }
        let lastCourseList = that.data.courseList;
        that.setData({
          courseList: lastCourseList.concat(courseList),
          pages: rs.pages,
          total: rs.total,
          loadText: rs.pages > that.data.page ? '下拉加载更多~' : '没有更多了~',
          isEmpty: rs.total == 0 ? true : false
        })
        that.resetPageTitle();
      }
    })
  },

  /** 3.重新设置页面标题 分类名+课程数量 */
  resetPageTitle(){
    let that = this;
    let classStatisticsName = that.data.classStatisticsName;
    let total = that.data.total;
    wx.setNavigationBarTitle({
      title: classStatisticsName + '(' + total + ')',
    })
  },

   // 点击加载更多
   getMore() {
    let that = this;
    // 判断当前页数是否小于等于总页数
    let page = that.data.page;
    let totalPage = that.data.pages;
    if (page < totalPage) {
      page++;
      that.setData({
        page: page
      });
      that.getNormalList();
    } else {
      that.setData({
        loadText: '没有更多了~'
      })
    }
  },

  /** 4.跳转到课程详情页，携带课程id */
  goCourse(e){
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
    if(options && options.id){
      that.setData({
        id: options.id,
        classStatisticsName:options.title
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
  onReady() {
    let that = this;
    app.checkLogin(function () {
      // 1.获取分类下的课程列表
      that.getClassStatisticsCourseList();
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