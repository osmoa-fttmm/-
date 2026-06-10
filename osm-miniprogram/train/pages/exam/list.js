import create from '../../../utils/create'
import store from '../../../store/index'
import subapi from '../../../api/subapi'

//获取应用实例
const app = getApp()

create.Page(store, {
  use: [
  ],
  /**
   * 页面的初始数据
   */
  data: {
    clockInActivityList: [],
    type: '1',                      // default: activity exam
    dividerText:'没有更多了~',      // default: 没有更多了~  
    activeNames: [],               
  },

  openRecord(e){
    console.log(e)
    let index = e.currentTarget.dataset.index;
    let isopen = e.currentTarget.dataset.isopen;
    // 开变关，关变开
    let that = this;
    let clockInActivityList = that.data.clockInActivityList;
    clockInActivityList[index].openRecord = !isopen;
    that.setData({
      clockInActivityList: clockInActivityList
    })
  },

  onChange(event) {
    this.setData({
      activeNames: event.detail,
    });
  },
  //get underway exam list
  getExamlist () {
    let that = this;
    let odata = {
      examType      : that.data.type,
    }
    subapi.train.loadExamUserPageList(odata).then(function (res) {
      if (res.err == 0) {
        let rs          = res.data
        let clockInActivityList = rs;
        clockInActivityList.forEach((item, index) => {
          item.openRecord = false;
        })
        that.setData({
          clockInActivityList: clockInActivityList
        })
      } else {
        app.myShowToast(res.msg)
      }
    })
  },

  // change tab
  onChange(e) {
    let that = this;
    if (e.detail.index == 1) {
      // course exam
      that.setData({
        type      : '2',
        clockInActivityList : []
      });
    } else {
      // activity exam
      that.setData({
        type      : '1',
        clockInActivityList : []
      });
    }
    // do getExamList
    that.getExamlist();
  },

  // go exam detail
  goDetail(e) {
    let that = this;
    let id = e.currentTarget.dataset.id;
    let otherid = e.currentTarget.dataset.otherid;
    wx.navigateTo({
      url: '/train/pages/exam/detail?id='+id+'&type='+that.data.type+'&otherid='+otherid,
    })
  },

  goDetailCourseExam(e){
    let that = this;
    let lasttime = e.currentTarget.dataset.lasttime;
    // 检查是否过期
    // 2024-12-31 23:59:59
    let now = new Date();
    let last = new Date(lasttime);
    if (now > last) {
      app.myShowToast('课程考试已过最后参与时间')
      return
    }
    let status = e.currentTarget.dataset.status;
    if (status == '3') {
      app.myShowToast('已通过考试，无需再次参与')
      return
    }
    let id = e.currentTarget.dataset.id;
    let otherid = e.currentTarget.dataset.otherid;
    wx.navigateTo({
      url: '/train/pages/exam/detail?id='+id+'&type='+that.data.type+'&otherid='+otherid,
    })
  },

  // pageMpExamUserList
  // 获取历史考试记录
  pageMpExamUserList(){
    let that = this
    let odata = {
      currpage: that.data.currpage,
      pagesize: that.data.pagesize,
    }
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {
    let that = this;
    app.checkLogin(function () {
      that.getExamlist ();
    })
  },

  onUnload() {
    let that = this;
    // 返回上一页直接变成返回列表页
    wx.navigateTo({
      url: '/train/pages/train/index',
    })
  },
})