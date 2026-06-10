import create from '../../../utils/create'
import store from '../../../store/index'
import mrzzapi from '../../../apimrzz/mrzzapi'
var pageVisitMixin = require('./behaviors/pageVisitMixin')

const app = getApp()
create.Page(store, pageVisitMixin({


  /**
   * 页面的初始数据
   */
  data: {
    _pageName: 'sendLog',
    active: 0,
    giveOpenid: '',
    page: 1,
    limit: 10,
    totalPage: 1,
    list: [],
    loadText: '没有更多了~',
    isLastPages: true,
  },

  onChange(event) {
    let that = this;
    that.setData({
      active: parseInt(event.detail.index),
      page: 1,
      list: [],
      isLastPages: true,
      loadText: '没有更多了~',
      totalPage: 1,
    })
    if (that.data.active == 0) {
      that.getSendCardList()
    } else {
      that.getGiveCardList()
    }
  },

  // 获取赠送记录
  getSendCardList() {
    let that = this;
    let odata = {
      giveOpenid: that.store.data.userInfo.openid,
      page: that.data.page,
      limit: that.data.limit,
    }
    mrzzapi.muyu.getSendCardList(odata).then(res => {
      if (res.code == 200) {
        let list = res.data.list
        var statusTextMap = { '0': '可撤回', '1': '可撤回', '2': '已领取', '3': '已撤回' }
        list.forEach(element => {
          element.statusText = statusTextMap[String(element.status)] || '未知'
        });
        let currentList = that.data.list;
        let newList = currentList.concat(list)
        that.setData({
          list: newList,
          totalPage: res.data.totalPage,
          isLastPages: res.data.totalPage > that.data.page ? false : true,
          loadText: res.data.totalPage > that.data.page ? '上拉加载更多~' : '没有更多了~',
        })
        // console.log('list', newList)
      }
    })
  },

  // 获取领取记录
  getGiveCardList() {
    let that = this;
    let odata = {
      openid: that.store.data.userInfo.openid,
      page: that.data.page,
      limit: that.data.limit,
    }
    let list = that.data.list;

    mrzzapi.muyu.getGiveCardList(odata).then(res => {
      if (res.code == 200) {
        let newList = list.concat(res.data.list)
        that.setData({
          list: newList,
          totalPage: res.data.totalPage,
          isLastPages: res.data.totalPage > that.data.page ? false : true,
          loadText: res.data.totalPage > that.data.page ? '上拉加载更多~' : '没有更多了~',
        })
      }
    })
  },

  // 撤回卡片
  withdrawCard(e){
    let that = this;
    // 先做一个是否确认撤回的弹窗
    wx.showModal({
      title: '是否撤回',
      content: '',
      showCancel: true,
      cancelText: '取消',
      cancelColor: '#000000',
      confirmText: '确定',
      confirmColor: '#3CC51F',
      success: (result) => {
        if(result.confirm){
          let id = e.currentTarget.dataset.id;
          let status = e.currentTarget.dataset.status;
          if(status ==1 || status == '1'){
            let odata = {
              id: id,
              giveOpenid: that.store.data.userInfo.openid,
            }
            mrzzapi.muyu.revokeCard(odata).then(res => {
              if(res.code == 200){
                wx.showToast({
                  title: '撤回成功',
                  icon: 'none',
                  duration: 2000
                })
                that.setData({
                  page: 1,
                  list: [],
                  isLastPages: true,
                  loadText: '没有更多了~',
                  totalPage: 1,
                  active: 0,
                })
                that.getSendCardList()
              }else{
                wx.showToast({
                  title: res.msg || '撤回失败',
                  icon: 'none',
                  duration: 2000
                })
              }
            })
          }else{
            return;
          }
        }
      },
      fail: ()=>{},
      complete: ()=>{}
    });

   
  },
  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    // 从 card 页面传递过来的 activityId，用于埋点
    this._currentActivityId = (options && options.activityId) || ''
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
    // 埋点：记录页面访问开始时间
    that._startPageVisit();
    app.checkLogin(function () {
      that.getSendCardList();
    });
  },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide() {
    this._reportPageVisit();
  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload() {
    this._reportPageVisit();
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

    let that = this;
    // 判断当前页数是否小于等于总页数
    let page = that.data.page;
    let totalPage = that.data.totalPage;
    if (page < totalPage) {
      // console.log('加载下一页')
      page++;
      that.setData({
        page: page
      });
      if (that.data.active == 0) {
        that.getSendCardList()
      } else {
        that.getGiveCardList()
      }
    } else {
      // console.log('已经是最后一页了')
      that.setData({
        isLastPages: true
      })
    }
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {

  }
}))