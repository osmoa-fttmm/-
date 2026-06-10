import create from '../../../utils/create'
import store from '../../../store/index'
import subapi from '../../../api/subapi'
import mrzzapi from '../../../apimrzz/mrzzapi'
const moment = require('../../../utils/moment.min.js');
//获取应用实例
const app = getApp()

create.Page(store, {
  use: [],

  /**
   * 页面的初始数据
   */
  data: {
    active:0,                  // 1活动考试 2课程考试
    currpage:1,
    pagesize:10,
    page:1,
    isLastPage:false,
    isEmpty:false,
    examType:'1',               // 1活动考试 课程考试
    state:'1',                  // 1待考试 2进行中/中途退出 3未通过 4已通过
    examRecordList:[],          // 考试记录列表
    dividerText:'下拉加载更多~',   // default: 下拉加载更多~
  },

  // 切换
  onChangeTabs(event){
    let that = this
    let examType = parseInt(event.detail.name)+1
    that.setData({
      examType: examType,
      currpage: 1,
      examRecordList: [],
      page: 1,
      isEmpty: false,
      isLastPage: false,
      active: event.detail.name
    })
    that.pageMpExamUserList();
  },

  // 获取用户考试记录
  pageMpExamUserList(){
    let that = this
    let odata = {
      currpage: that.data.currpage,
      pagesize: that.data.pagesize,
      examType: that.data.examType,
      openId: that.store.data.openid,
      phone: that.store.data.userInfo.phone
    }
    subapi.train.pageMpExamUserList(odata).then(function (res) {
      if (res.err == 0) {
        console.log(res)
        let rs = res.data
        let pages = rs.pages
        let isLastPage = false
        let isEmpty = false
        if (rs.total == 0) {
          isEmpty = true
        }
        if (that.data.currpage >= pages) {
          isLastPage = true
        }
        let examRecordList = rs.list
        let dividerText = '下拉加载更多~'
        if (isLastPage) {
          dividerText = '没有更多了~'
        }
        examRecordList.forEach(element => {
          element.stateText = that.getExamStateText(element.state),
          element.stateClass = that.getExamStateClass(element.state),
          // 格式化时间
          element.joinExamTime = moment(element.joinExamTime).format('YYYY-MM-DD HH:mm:ss')
          element.endExamTime = moment(element.endExamTime).format('YYYY-MM-DD HH:mm:ss')
        });
        that.setData({
          examRecordList: rs.list,
          page: pages,
          isLastPage: isLastPage,
          isEmpty: isEmpty,
          dividerText: dividerText
        })
      } else {
        app.myShowToast(res.msg)
      }
    })
  },

  getExamStateText(state){
    // 0未考试 1进行中/中途退出 2未通过 3已通过
    let stateText = ''
    if (state == '0') {
      stateText = '未考试'
    } else if (state == '1') {
      stateText = '进行中/中途退出'
    } else if (state == '2') {
      stateText = '未通过'
    } else if (state == '3') {
      stateText = '已通过'
    }else{
      stateText = '未知'
    }
    return stateText
  },

  getExamStateClass(state){
    // 0未考试 1进行中/中途退出 2未通过 3已通过
    let stateClass = ''
    if (state == '0') {
      stateClass = 'primary'
    } else if (state == '1') {
      stateClass = 'warning'
    } else if (state == '2') {
      stateClass = 'danger'
    } else if (state == '3') {
      stateClass = 'success'
    }
    return stateClass
  },

  goExamResultPage(e) {
    let id = e.currentTarget.dataset.id
    wx.navigateTo({
      url: '/train/pages/exam/result?id=' + id + '&isfrom=history'
    })
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {
    let that = this;
    app.checkLogin(function () {
      that.setData({
        active: 0,
        examType: 1,
        currpage: 1,
        examRecordList: [],
        page: 1,
        isEmpty: false,
        isLastPage: false
      });
      that.pageMpExamUserList();
    })
  },

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom() {
    let that = this;
    // 判断当前页数是否小于等于总页数
    let page = that.data.currpage;
    let totalPage = that.data.page;
    if (page < totalPage) {
      page++;
      that.setData({
        currpage: page
      });
      that.pageMpExamUserList();
    } else {
      that.setData({
        isLastPage: true,
        dividerText: '没有更多了~'
      });
    }

  },
})