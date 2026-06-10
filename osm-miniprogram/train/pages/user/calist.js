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
    caList: [],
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
      page: that.data.page
    }
    mrzzapi.trainCertificateRecord.getNormalList(odata).then(res => {
      let rs = res.data
      let caList = rs.list;
      let hisCaList = that.data.caList;
      that.setData({
        caList: hisCaList.concat(caList),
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
    wx.navigateTo({
      url: '/train/pages/course/ca?name='+name+'&course='+title+'&year='+year+'&month='+month+'&day='+day,
    })
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {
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