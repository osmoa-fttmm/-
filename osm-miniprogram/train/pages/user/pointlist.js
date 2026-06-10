import create from '../../../utils/create'
import store from '../../../store/index'
import mrzzapi from '../../../apimrzz/mrzzapi'
import subapi from '../../../api/subapi'
const app = getApp()

create.Page(store, {
  use: [],

  /**
   * 页面的初始数据
   */
  data: {
    pointList: [],
    page: 1,
    pages: 1,
    limit: 10,
    total: 0,
    loadText: '加载中...',
    isEmpty: true,
    totalPoint: 0,
  },

  // 获取课程积分明细
  // getNormalList
  getNormalList(){
    let that = this;
    let odata = {
      phone: that.store.data.userInfo.phone,
      limit: that.data.limit,
      page: that.data.page
    }
    mrzzapi.trainFansPointRecord.getNormalList(odata).then(res => {
      let rs = res.data
      let pointList = rs.list;
      let hisPointList = that.data.pointList;
      that.setData({
        pointList: hisPointList.concat(pointList),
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

  // 获取课程积分概览
  // getNormalSummary
  getNormalSummary(){
    let that = this;
    let odata = {
      phone: that.store.data.userInfo.phone
    }
    mrzzapi.trainFansPointRecord.getNormalSummary(odata).then(res => {
      let rs = res.data
      that.setData({
        totalPoint: rs.total,
      })
    })
  },
  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {
    let that = this;
    app.checkLogin(function () {
      that.getNormalList();
      that.getNormalSummary();
    });
  },

})