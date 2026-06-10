import create from '../../../utils/create'
import store from '../../../store/index'
import mrzzapi from '../../../apimrzz/mrzzapi'
import subapi from '../../../api/subapi'
import { formatCourlist } from '../../utils/train-format'
const app = getApp()

create.Page(store, {
  use: [],

  /**
   * 页面的初始数据
   */
  data: {
    courseList: [],
    page: 1,
    pages: 1,
    limit: 10,
    total: 0,
    loadText: '加载中...',
    isEmpty: true,
  },

  // 获取课程积分明细
  // getNormalList
  getNormalList(){
    let that = this;
    let odata = {
      phone: that.store.data.userInfo.phone,
      limit: that.data.limit,
      page: that.data.page,
      study_type: '1'
    }
    mrzzapi.trainStudyHistory.getStudyHistoryList(odata).then(res => {
      let rs = res.data
      let studyList = rs.list;
      let courseList = [];
      // studyList.course_info组成数组
      studyList.forEach((v,i) => {
        let course_info = v.course_info;
        courseList.push(course_info);
      })
      courseList = formatCourlist(courseList);
      console.log('courseList:', courseList)
      let hisCourseList = that.data.courseList;
      that.setData({
        courseList: hisCourseList.concat(courseList),
        pages: rs.pages,
        total: rs.total,
        loadText: rs.pages > that.data.page ? '点击加载更多~' : '没有更多了~',
        isEmpty: rs.total == 0 ? true : false
      })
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

  // 前往证书详情
  goCaDetail(e){
    let time = e.currentTarget.dataset.time;
    // 2024-02-28 18:49:11
    let year = time.substring(0, 4);
    let month = time.substring(5, 7);
    let day = time.substring(8, 10);
    let name = e.currentTarget.dataset.name;
    let title = e.currentTarget.dataset.title;
    // wx.navigateTo({
    //   url: '/train/pages/course/ca?name='+name+'&course='+title+'&year='+year+'&month='+month+'&day='+day,
    // })
  },

  goCourse(e) {
    let that = this;
    let id = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: '/train/pages/course/index?id=' + id,
    })
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onReady() {
    let that = this;
    app.checkLogin(function () {
      that.setData({
        page: 1,
        pages: 1,
        total: 0,
        loadText: '没有更多了~',
        isEmpty: true,
        caList: []
      });
      that.getNormalList();
    });
  },

})