import create from '../../../utils/create'
import store from '../../../store/index'
import mrzzapi from '../../../apimrzz/mrzzapi'
import { mapContributionList } from '../../../utils/dataTransform'

const app = getApp()

create.Page(store, {
  use: [
    'userInfo',
    'siteResources'
  ],
  data: {
    // 非渲染字段
    currpage: 1,
    pagesize: 15,
    allpages: 1,
    subKey: true,

    // 渲染字段
    dataList: [],
    isLoaded: false,
    loadNoteDone: false,
    showMore: false,
    noMore: false,
    typeChange: false,
    partUpdate: false,
    isEmpty: false
  },

  /**
   * BA 官方推荐列表
   */
  getBaList() {
    let that = this
    if (!that.data.subKey) { return }
    that.data.subKey = false

    let odata = {
      pagesize: that.data.pagesize,
      currpage: that.data.currpage,
      curropenid: that.store.data.userInfo.openid
    }

    mrzzapi.contribution.baOfficialRecommendation(odata).then(function (res) {
      if (res.err == 0) {
        let arr = mapContributionList(res.data.list || [], that.store.data.siteResources.defaultAvatar)
        that.data.allpages = res.data.pages || 1

        that.setData({
          isLoaded: true,
          dataList: arr,
          typeChange: false,
          loadNoteDone: true,
          isEmpty: that.data.currpage === 1 && arr.length === 0
        })
      } else {
        that.setData({
          isLoaded: true,
          loadNoteDone: true,
          isEmpty: that.data.currpage === 1
        })
        app.myShowToast(res.msg)
      }
      that.data.subKey = true
      wx.stopPullDownRefresh()
    }).catch(function () {
      that.data.subKey = true
      that.setData({
        isLoaded: true,
        loadNoteDone: true
      })
      wx.stopPullDownRefresh()
      app.myShowToast('网络异常，请下拉刷新重试')
    })
  },

  /**
   * 加载更多
   */
  getMore() {
    let that = this
    if (!that.data.isLoaded) { return }

    if (that.data.currpage >= that.data.allpages) {
      that.setData({
        showMore: true,
        noMore: true
      })
    } else {
      that.setData({
        isLoaded: false,
        showMore: true,
        noMore: false,
        typeChange: false
      })
      that.data.currpage++
      that.getBaList()
    }
  },

  /**
   * 重置并刷新列表
   */
  refreshList() {
    this.data.currpage = 1
    this.data.allpages = 1
    this.data.subKey = true
    this.setData({
      dataList: [],
      typeChange: true,
      isLoaded: false,
      loadNoteDone: false,
      showMore: false,
      noMore: false,
      isEmpty: false
    })
    this.getBaList()
  },

  // 生命周期
  onLoad() {
    let that = this
    app.checkLogin(function () {
      that.getBaList()
    })
  },

  onShow() {
    this.setData({
      partUpdate: !this.data.partUpdate
    })
  },

  onPullDownRefresh() {
    this.refreshList()
  },

  onReachBottom() {
    this.getMore()
  },

  onShareAppMessage() {
    return {
      title: '员工龙虎榜',
      path: '/packagePerson/pages/staffLeaderboard/index'
    }
  }
})
