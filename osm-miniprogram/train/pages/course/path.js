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
    id: '',
    tagList: [],
    title: '课程路线',
    difficultyNo: 0,
    reqNeedLearnTime: '',
    trainCoursePathStages: [],
    trainIncentiveTemplates: [],
    isHaveIncentive: false,
    courseTotal: 0,
    isStadyNum: 0,
    examTotal: 0,
    isExam: 0,
    studyPercentage: 0,
    examPercentage: 0,
    currentStagesId: '',
    pages: 1,
    page: 1,
    limit: 10,
    total: 0,
    loadText: '加载中...',
    isEmpty:true,
    courseList: [],
    dataView:{
      total: 0,
      isStudy: 0,
      isExam: 0,
      isStudy_percent: 0,
      isExam_percent: 0,
    }
  },


  // 获取课程详情
  getCoursePathDetail() {
    let that = this;
    let id = that.data.id;
    let odata = {
      id: id
    }
    subapi.train.getCoursePathDetail(odata).then(function (res) {
      if (res.err == 0) {
        let rs = res.data;
        let tagList = [];
        let tag = rs.tag;
        if (tag) {
          tagList = tag.split(',');
          // 清除空字符串
          for (let i = 0; i < tagList.length; i++) {
            if (tagList[i] == '') {
              tagList.splice(i, 1);
              i--;
            }
          }
        }
        let trainCoursePathStages = rs.trainCoursePathStages;
        // 按照indexNo排序 
        trainCoursePathStages.sort(function (a, b) {
          return a.indexNo - b.indexNo
        })

        // 计算课程总数
        let courseTotal = 0;
        let isStadyNum = rs.learning;
        let isExam = rs.examing;
        trainCoursePathStages.forEach(element => {
          courseTotal = element.courses.length + courseTotal;
        });
        let studyPercentage = 0;
        if(isStadyNum == 0){
          
        }else{
          studyPercentage = (isStadyNum / courseTotal) * 100;
        }
        let examTotal = courseTotal;

        let examPercentage = 0;
        if(isExam == 0){}
        else{
          examPercentage = (isExam / courseTotal) * 100;
        }

        let rs1 = trainCoursePathStages[0].courses;
        let courseList = formatCourlist(rs1)
        // 路线额外奖励
        let trainIncentiveTemplates = rs.trainIncentiveTemplates;
        let isHaveIncentive = false;
        if(trainIncentiveTemplates.length > 0){
          isHaveIncentive = true;
        }
        that.setData({

          tagList: tagList,
          trainIncentiveTemplates: trainIncentiveTemplates,
          isHaveIncentive: isHaveIncentive,
          title: rs.title,
          difficultyNo: rs.difficultyNo,
          reqNeedLearnTime: rs.reqNeedLearnTime,
          info: rs.info,
          trainCoursePathStages: trainCoursePathStages,
          courseTotal: courseTotal,
          examTotal: examTotal,
          isStadyNum: isStadyNum,
          isExam: isExam,
          studyPercentage: studyPercentage,
          examPercentage: examPercentage,
          currentStagesId: trainCoursePathStages[0].id,
        })
        that.setNavigationBarTitle();
        // 获取课程列表
        that.getStagesCourseList();
      }
    })
  },

  getStagesCourseList() {
    let that = this;
    let odata = {
      phone: that.store.data.userInfo.phone,
      id: that.data.currentStagesId,
      page: that.data.page,
      limit: that.data.limit
    }
    mrzzapi.trainCourseRoute.getCourseList(odata).then(function (res) {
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
          loadText: rs.pages > that.data.page ? '下拉加载更多~' : '当前阶段没有更多课程了~',
          isEmpty: rs.total == 0 ? true : false
        })
      }
    })
  },

  getStageSummary() {
    let that = this;
    let odata = {
      id: that.data.id,
      phone: that.store.data.userInfo.phone,
    }
    mrzzapi.trainCourseRoute.getStageSummary(odata).then(function (res) {
      console.log(res);
      if (res.code == 200) {
        let rs = res.data;
        that.setData({
          dataView: rs
        })
      }
    })
  },

  // 设置页面标题
  setNavigationBarTitle() {
    let that = this;
    let title = that.data.title;
    wx.setNavigationBarTitle({
      title: title
    })
  },

  goCourse(e){
    let that = this;
    let id = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: '/train/pages/course/index?id='+id,
    })
  },
  onChangeTab(e){
    console.log(e);
    let that = this;
    let index = e.currentTarget.dataset.index;
    let trainCoursePathStages = that.data.trainCoursePathStages;
    let id = trainCoursePathStages[index].id;
    that.setData({
      currentStagesId: id,
      page: 1,
      courseList: [],
      total: 0,
      loadText: '加载中...',
      isEmpty: true,
      pages: 1
    })
    that.getStagesCourseList();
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
        that.getStagesCourseList();
      } else {
        that.setData({
          loadText: '当前阶段没有更多课程了~'
        })
      }
    },
  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    let that = this;
    that.setData({
      id: options.id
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
      that.setData({
        page: 1,
        limit: 10,
        courseList: [],
        total: 0,
        loadText: '加载中...',
        isEmpty: true,
        pages: 1
      })
      that.getCoursePathDetail();
      that.getStageSummary();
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