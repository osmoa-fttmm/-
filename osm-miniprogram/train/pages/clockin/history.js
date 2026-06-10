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
    clockList: [],
    total: 0,
    loadText: '没有更多了~',
    isEmpty: true,
    activityId: '',
    name:'',
  },

   /**
   * 生命周期函数--监听页面加载
   */
   onLoad: function (options) {
    let that = this;
    if (options && options.id) {
      that.setData({
        activityId: options.id
      })
    }
    if (options && options.name) {
      that.setData({
        name: options.name
      })
    }
  },

  // 获取打开记录明细
  // loadActivityClockUserRecordByActivityId
  loadActivityClockUserRecordByActivityId(){
    let that = this;
    let odata = {
      activityId: that.data.activityId,
      currpage: that.data.page,
      pagesize: that.data.limit
    }
    subapi.train.loadActivityClockUserRecordByActivityId(odata).then(res => {
      let rs = res.data
      that.setData({
        clockList: rs,
        total: rs.length,
        isEmpty: rs.length == 0 ? true : false
      })
    })
  },

  // 前往打卡详情
  goDetail(e){
    let id = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: '/train/pages/clockin/preDetail?id=' + id
    })
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {
    let that = this;
    app.checkLogin(function () {
      that.setData({
        total: 0,
        loadText: '没有更多了~',
        isEmpty: true,
        clockList: []
      });
      that.loadActivityClockUserRecordByActivityId();
    });
  },

})