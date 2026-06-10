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
    tag: [],
    option1: [
      { text: '全部商品', value: 0 },
      { text: '新款商品', value: 1 },
      { text: '活动商品', value: 2 },
    ],
    option2: [
      { text: '默认排序', value: 'a' },
      { text: '好评排序', value: 'b' },
      { text: '销量排序', value: 'c' },
    ],
    value1: 0,
    value2: 'a',
    belongDept: '',
    name: '',
    ruleName: '',
    headimgurl: '',
    courseProcess: 0,
    examProcess: 0,
    courseTotal: 0,
    examTotal: 0,
    courseDone: 0,
    examDone: 0,
    courseList: [],
    userPoint: 0,
    dataOver: {
      total: 0,
      is_study: 0,
      is_exam: 0,
      study_percent: 0,
      exam_percent: 0,
    },
    limit: 10,
    page: 1,
    pages: 1,
    total: 0,
    loadText: '加载中...',
    isEmpty: true,
    isRoleAgent: false,                  // 是否是省份角色管理代理商
    agentString: '',  // 省份角色管理代理商
    agentList:[],
    goContactsLink: '/packagePerson/pages/ma/userlist',
  },

  // 获取用户全部关联角色信息（管理侧）
  getFansRoleByPhone() {
    let that = this
    let odata = {
      phone: that.store.data.userInfo.phone
    }
    mrzzapi.fans.getFansRoleByPhone(odata).then(res => {
      if (res.code == 200) {
        let dataLength = res.data.total
        if (dataLength > 0) {
          let belongDept = ''
          let agentString = ''
          let isRoleAgent = false
          let goContactsLink = '/packagePerson/pages/ma/userlist'
          if (res.data.defaultRoleSortInfo.role_id.indexOf('J') != -1) {
            belongDept = res.data.defaultRoleSortInfo.storeSortInfo.name
            let id = res.data.defaultRoleSortInfo.storeSortInfo.id
            goContactsLink = '/packagePerson/pages/ma/storeUserList?&id=' + id
          } else {
            belongDept = res.data.defaultRoleSortInfo.storeSortInfo.sort_name
          }
          if (res.data.defaultRoleSortInfo.role_id.indexOf('D') != -1) {
            // 为D角色
            if (res.data.defaultRoleSortInfo.userStoreroleAgentsInfo.total > 0) {
              isRoleAgent = true
              let agentList = res.data.defaultRoleSortInfo.userStoreroleAgentsInfo.list
              agentList.forEach((v, i) => {
                if (v.sort_id == res.data.defaultRoleSortInfo.sort_id) {
                  if (agentString != '') {
                    agentString += '、' + v.sub_sort_name
                  } else {
                    agentString += v.sub_sort_name
                  }
                }

              })
            }
          }
          that.setData({
            belongDept: belongDept,
            ruleName: res.data.defaultRoleSortInfo.roleSortInfo.role_name,
            name: res.data.defaultRoleSortInfo.userroleInfo.name,
            isRoleAgent: isRoleAgent,
            agentString: agentString,
            agentList:res.data.defaultRoleSortInfo.userStoreroleAgentsInfo.list,
            goContactsLink: goContactsLink
          })
        }
      }
    })

  },

  // 获取课程完成概览
  getStudyHistoryOverview() {
    let that = this
    let odata = {
      phone: that.store.data.userInfo.phone,
      study_type: '1'
    }
    mrzzapi.trainStudyHistory.getStudyHistoryOverview(odata).then(res => {
      if (res.code == 200) {

        that.setData({
          dataOver: res.data
        })

      } else {
        app.myShowToast(res.msg)
      }
    })
  },

  // 获取课程完成情况 getUserCoursePlan
  getUserCoursePlan() {
    let that = this
    let odata = {
      type: '1'
    }
    subapi.train.getUserCoursePlan(odata).then(res => {
      if (res.err == 0) {
        that.setData({
          courseProcess: res.data[0].proportion,
          courseTotal: res.data[0].courseSum,
          courseDone: res.data[0].courseDone,
        })
        console.log('课程完成情况', res.data.courseSum);
      } else {
        app.myShowToast(res.msg)
      }
    })
  },

  // 获取课程完成情况 getUserCoursePlan
  getUserExamPlan() {
    let that = this
    let odata = {
      type: '2'
    }
    subapi.train.getUserCoursePlan(odata).then(res => {
      if (res.err == 0) {
        that.setData({
          examProcess: res.data[0].proportion,
          examTotal: res.data[0].courseSum,
          examDone: res.data[0].courseDone,
        })
      } else {
        app.myShowToast(res.msg)
      }
    })
  },

  goCourse(e) {
    let that = this;
    let id = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: '/train/pages/course/index?id=' + id,
    })
  },
  getUndoNormalList() {
    let that = this;
    let odata = {
      phone: that.store.data.userInfo.phone,
      limit: that.data.limit,
      page: that.data.page,
      study_type: '1'
    }
    mrzzapi.trainStudyHistory.getUndoNormalList(odata).then(res => {
      console.log('待完成课程列表', res);
      let rs = res.data
      let studyList = rs.list;
      let courseList = [];
      // studyList.course_info组成数组
      studyList.forEach((v, i) => {
        let course_info = v.course_info;
        courseList.push(course_info);
      })
      courseList = formatCourlist(courseList);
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

  // 待完成课程列表
  queryCourseTodoList() {
    let that = this
    let odata = {}
    subapi.train.queryCourseTodoList(odata).then(res => {
      console.log('待完成课程列表', res);

      if (res.err == 0) {
        let courseList = res.data;
        courseList = formatCourlist(courseList);
        that.setData({
          courseList: courseList,
          coursesNum: courseList.length
        })
        console.log('待完成课程列表', courseList);
      } else {
        app.myShowToast(res.msg)
      }
    })
  },

  // 获取用户头衔记录
  getFansTitlePageList() {
    let that = this
    let odata = {
      currpage: 1,
      pagesize: 10,
      openid: that.store.data.openid,
    }
    subapi.train.getFansTitlePageList(odata).then(res => {
      console.log('获取用户头衔记录', res);

      if (res.err == 0) {

      } else {
        app.myShowToast(res.msg)
      }
    })
  },

  // 获取当前用户的积分
  getUserCoursePoints() {
    let that = this
    let odata = {
      openid: that.store.data.openid,
    }
    subapi.train.getUserCoursePoints(odata).then(res => {
      console.log('获取当前用户的积分', res);

      if (res.err == 0) {
        that.setData({
          userPoint: res.data == null ? 0 : res.data
        })
      } else {
        app.myShowToast(res.msg)
      }
    })
  },

  goMistakePage() {
    wx.navigateTo({
      url: '/train/pages/user/mistake',
    })
  },

  goExamRecordHistoryPage() {
    wx.navigateTo({
      url: '/train/pages/exam/history',
    })
  },

  goPointlistPage() {
    wx.navigateTo({
      url: '/train/pages/user/pointlist',
    })
  },

  goCaListPage() {
    wx.navigateTo({
      url: '/train/pages/user/calist',
    })
  },

  goStudyhisPage() {
    wx.navigateTo({
      url: '/train/pages/user/studyhis',
    })
  },

  goRanking() {
    wx.navigateTo({
      url: '/train/pages/user/ranking'
    })
  },

  goFriend() {
    wx.navigateTo({
      url: '/train/pages/friend/index',
    })
    return
  },

  goContacts() {
    wx.navigateTo({
      url: this.data.goContactsLink,
    })
    return
  },

  unReady(){
    app.unReady()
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
    // console.log('train onShow');
    let that = this;
    app.checkLogin(function () {
      that.getFansRoleByPhone();
      that.setData({
        headimgurl: that.store.data.userInfo.headimgurl,
        limit: 10,
        page: 1,
        courseList: [],
        total: 0,
        loadText: '加载中...',
        isEmpty: true,
        pages: 1

      })
      // 获取课程完成概览
      that.getStudyHistoryOverview();
      // 获取课程完成情况
      // that.getUserCoursePlan();
      // 获取考试完成情况
      // that.getUserExamPlan();
      // 待完成课程列表
      that.getUndoNormalList();
      // 获取用户头衔记录
      that.getFansTitlePageList();
      // 获取当前用户的积分
      that.getUserCoursePoints();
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