import create from '../../../utils/create'
import store from '../../../store/index'
import mrzzapi from '../../../apimrzz/mrzzapi'

const app = getApp()

create.Page(store, {

  use: [],

  /**
   * 页面的初始数据
   */
  data: {
    page: 1,                       // 当前页码
    total: 0,                      // 当页条数
    limit: 10,                     // 每页显示数量
    list: [],                      // 列表数据
    totalPage: 1,                  // 总页数
    totalCount: 0,                 // 总条数
    tabsActive: 0,                // 当前选中的tab
    isLastPages: false
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {

  },

  // 获取用户申请记录
  getApplyLog() {
    let that = this
    let odata = {
      phone: that.store.data.userInfo.phone,
      page: that.data.page,
      limit: that.data.limit
    }
    mrzzapi.fans.getOaPageList(odata).then(res => {
      if (res.code == 200) {
        let isLastPages = false
        // 判断是否是最后一页
        if (that.data.page >= that.data.totalPage) {
          isLastPages = true;
        }
        that.setData({
          list: res.data.list,
          totalPage: res.data.totalPage,
          totalCount: res.data.totalCount,
          total: res.data.total,
          isLastPages:isLastPages
        })
      }
    })
  },

  // 回到顶部
  backTop() {
    wx.pageScrollTo({
      scrollTop: 0
    })
  },


  // 查看OA详情
  goOaDetail(e) {
    let oaCode = e.currentTarget.dataset.oacode
    // console.log(oaCode)
    wx.navigateTo({
      url: '/packagePerson/pages/ma/oaDetail?oacode=' + oaCode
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
    let that = this
    app.checkLogin(function () {
      that.getApplyLog();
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
    let that = this;
    // 判断当前页数是否小于等于总页数
    let page = that.data.page;
    let totalPage = that.data.totalPage;
    if (page < totalPage) {
      console.log('加载下一页')
      page++;
      that.setData({
        page: page
      });
      that.getApplyLog();
    } else {
      console.log('已经是最后一页了')
      that.setData({
        isLastPages: true
      });
    }

  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {

  }
})