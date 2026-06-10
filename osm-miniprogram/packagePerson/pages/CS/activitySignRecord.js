import create from '../../../utils/create'
import store from '../../../store/index'
import mrzzapi from '../../../apimrzz/mrzzapi'
import subapi from '../../../api/subapi'

const app = getApp()

create.Page(store, {

  use: [
    'isVip',          //是否会员
    'isGuide',        //是否导购
  ],
  /**
   * 页面的初始数据
   */
  data: {
    showPage: false,     //显示页面
    isSkeleton: true,   //显示加载屏
    timeLine: [],
    isEmpty: false, // 是否为空
    total: 0,
    platform:{
      isIos:false,
    }
  },

  // 初始化
  init() {
    let that = this;
    // 显示页面
    that.setData({
      showPage: true
    });
  },

  // 获取时间轴
  getTimeLine() {
    let that = this;
    let odata = {
      storeid : that.store.data.userInfo.storeId,
      activityid : '966b3aa9d19149d084f0bd4c9e410001'
    }
    mrzzapi.cs.getRecordList(odata).then(res => {
      if (res.code == 200) {
        if(res.data.total == 0){
          that.setData({
            isEmpty: true,
            isSkeleton: false,
            total: res.data.total
          });
        }else{
          that.setData({
            timeLine: res.data.list,
            isSkeleton: false,
            total: res.data.total
          });
        }
      }
    })
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    let that = this;
    // 初始化
    that.init();
    let isIos = that.store.data.isIos;
    that.setData({
      platform: {
        isIos: isIos
      }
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
      if (app.showDialog('德州签到活动页面')) { return };

    });
          // 获取时间轴
          that.getTimeLine();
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