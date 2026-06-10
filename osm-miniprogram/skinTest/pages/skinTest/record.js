import create from '../../../utils/create'
import store from '../../../store/index'
import subapi from '../../../api/subapi'
import mrzzapi from '../../../apimrzz/mrzzapi'

//获取应用实例
const app = getApp()

create.Page(store, {
  use: [],
  /**
   * 页面的初始数据
   */
  data: {
    startTime: '',
    endTime: '',
    recordList: [],
    recordNumber: 0,
    currpage: 1,                       // 当前页码
    pages: 1,                  // 总页数
    lastText: '没有更多了~',
    isLastPages: false,
  },

  // 近半年
  formatteTabTimeOne() {
    let that = this;
    // 初始化时间 半年内
    let now = new Date();
    let nowYear = now.getFullYear();
    let nowMonth = now.getMonth() + 1;
    let nowDay = now.getDate();
    let lastYear = nowYear - 1;
    let lastMonth = nowMonth;
    let lastDay = nowDay;
    if (nowMonth <= 6) {
      lastYear = nowYear - 1;
      lastMonth = 12 + nowMonth - 6;
    } else {
      lastYear = nowYear;
      lastMonth = nowMonth - 6;
    }
    let startTime = lastYear + '-' + lastMonth + '-' + lastDay + ' 00:00:00';
    let endTime = nowYear + '-' + nowMonth + '-' + nowDay + ' 23:59:59';
    console.log('startTime', startTime)
    console.log('endTime', endTime)
    that.setData({
      startTime: startTime,
      endTime: endTime,
    })
    // 获取我的记录列表
    that.getDatas()
  },

  // 半年前
  formatteTabTimeTwo() {
    let that = this;
    // 初始化时间 半年内
    let now = new Date();
    let nowYear = now.getFullYear();
    let nowMonth = now.getMonth() + 1;
    let nowDay = now.getDate();
    let lastYear = nowYear - 1;
    let lastMonth = nowMonth;
    let lastDay = nowDay;
    if (nowMonth <= 6) {
      lastYear = nowYear - 1;
      lastMonth = 12 + nowMonth - 6;
    } else {
      lastYear = nowYear;
      lastMonth = nowMonth - 6;
    }
    let endTime = lastYear + '-' + lastMonth + '-' + lastDay + ' 00:00:00';
    console.log('endTime', endTime)
    that.setData({
      endTime: endTime,
      startTime: '',
    })
    // 获取我的记录列表
    that.getDatas()
  },
  goTestPage() {
    wx.navigateTo({
      url: '/skinTest/pages/skinTest/test',
    })
  },

  // getDatas
  getDatas() {
    let that = this;
    that.getRecordList()
  },

  /**
   * 获取测肤记录列表
   */
  getRecordList() {
    let that = this;
    let odata = {};
    if (that.data.startTime != '') {
      odata = {
        startTime: that.data.startTime,
        endTime: that.data.endTime,
        currpage: that.data.currpage,
        pagesize: 10,
      }

  
    } else {
      odata = {
        startTime: '2023-01-01 00:00:00',
        endTime: that.data.endTime,
        currpage: that.data.currpage,
        pagesize: 10,
      }
    }
    subapi.skintest.getRecordList(odata).then(function (res) {
      console.log('res', res)
      if (res.err == 0) {
        let newRecordList = [];

        newRecordList = res.data.list;
        let recordList = that.data.recordList.concat(newRecordList);
        recordList.forEach((item, index) => {
          // createAt: "2023-12-15T18:15:36" 转为 2023-12-15
          let createAt = item.createAt;
          let createAtArr = createAt.split('T');
          item.createAt = createAtArr[0];
        })

        let recordNumber = recordList.length;
        let pages = res.data.pages > 0 ? res.data.pages : 1;
        that.setData({
          recordList: recordList,
          recordNumber: recordNumber,
          pages: pages,
          lastText: pages > that.data.currpage ? '点击加载更多~' : '没有更多了~',
          isLastPages: pages > that.data.currpage ? false : true,
        })
      }
    })

  },



  // 变更tab
  onChangeTab(event) {
    let that = this;
    let active = event.detail.name;
    that.setData({
      active: active,
      currpage: 1,
      recordList: [],
      lastText: '点击加载更多~',
      pages:1
    })
    if (active == 0) {
      that.formatteTabTimeOne()
    } else if (active == 1) {
      that.formatteTabTimeTwo()
    }
  },

  goResultPage(e) {
    let id = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: '/skinTest/pages/skinTest/result?id=' + id,
    })
  },

  // getMore
  getMore() {

    let that = this;
    // 判断当前页数是否小于等于总页数
    let currpage = that.data.currpage;
    let pages = that.data.pages;
    if (currpage < pages) {
      currpage++;
      that.setData({
        currpage: currpage,
        lastText: '下拉加载更多~'
      });
      that.getDatas();
    } else {
      that.setData({
        lastText: '没有更多了~'
      });
    }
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
    let that = this;
    app.checkLogin(function () {
      that.setData({
        recordList: [],
        currpage: 1,
        lastText: '没有更多了~',
        pages: 1, 
        active: 0,
      })
      that.formatteTabTimeOne()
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
  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {

  }
})