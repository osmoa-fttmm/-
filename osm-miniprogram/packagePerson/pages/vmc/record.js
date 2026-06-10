import create from '../../../utils/create'
import store from '../../../store/index'
import mrzzapi from '../../../apimrzz/mrzzapi'
const app = getApp()

create.Page(store, {

  /**
   * 页面的初始数据
   */
  data: {
    total: 0,
    pages:1,
    page:1,
    limit:10,
    empty: true,
    moreText: '上滑加载更多',
    lists: [],
    isLastPages: false,

    unUsedAndNotExpired: 0,
    unUsedAndExpired: 0,
    isUsed: 0,

    tab:'1' ,

    selfImage:"https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/vmc/self.png",
    manualImage:"https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/vmc/manual.png",
  },

  changeTab(e){
    let id = e.currentTarget.dataset.id;
    // 如果和当前tab相同则不切换
    if (this.data.tab == id) {
      return
    };
    this.setData({
      tab:id,
      total: 0,
      pages:1,
      page:1,
      limit:10,
      empty: false,
      moreText: '上滑加载更多',
      lists: [],
      isLastPages: false,
    },()=>{
      this.getPageRecord()
    })
  },

  getPageRecord() {
    let that = this;
    let data = {
      page: that.data.page,
      limit: that.data.limit,
      tab: that.data.tab
    }
    mrzzapi.vmc.getPageRecord(data).then(res => {
      if (res.code == 200) {
        let lists = that.data.lists
        let newList = lists.concat(res.data.list)
        that.setData({
          total: res.data.total,
          pages: res.data.pages,
          lists: newList,
          empty: res.data.total == 0 ? true : false,
          moreText: res.data.pages > that.data.page ? '上滑加载更多' : '没有更多了',
          isLastPages: res.data.pages > that.data.page ? false : true
        })
      }
    })
  },

  getStatusOverview() {
    let that = this;
    mrzzapi.vmc.getStatusOverview().then(res => {
      if (res.code == 200) {
        that.setData({
          unUsedAndNotExpired: res.data.unUsedAndNotExpired,
          unUsedAndExpired: res.data.unUsedAndExpired,
          isUsed: res.data.isUsed
        })
      }
    })
  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady() {
    let that = this;
    app.checkLogin(function () {
      that.getPageRecord();
    });
  },

  onShow() {
    let that = this;
    app.checkLogin(function () {
      that.getStatusOverview();
    });
  },


  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom() {
    let that = this;
    // 判断当前页数是否小于等于总页数
    let page = that.data.page;
    let pages = that.data.pages;
    if (page < pages) {
      // console.log('加载下一页')
      page++;
      that.setData({
        page: page
      });

        that.getPageRecord()
    } else {
      // console.log('已经是最后一页了')
      that.setData({
        isLastPages: true
      })
    }
  },
})