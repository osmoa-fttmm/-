import create from '../../../utils/create'
import store from '../../../store/index'
import mrzzapi from '../../../apimrzz/mrzzapi'
const app = getApp()

create.Page(store, {

  use: [
    'screenHeight',
    'topLift',
    'bottomLift',     //底部需要提升高度
    'isBan',          //是否封禁
    'isVip',          //是否会员
    'isLogin',        //成功获取个人信息
    'userInfo',       //个人信息
    'userIdentity',   //用户身份
    'isGuide',        //是否导购
    'inviteOpenid',   //邀请人openid
    'openid',
    'deviceModel',     //设备型号
    'isTapShare',
  ],
  data: {
    total: 0,
    pages:1,
    page:1,
    limit:10,
    empty: false,
    moreText: '上滑加载更多',
    lists: [],
    isLastPages: false
  },

  onLoad: function () {

  },
  onShow() {
    let that = this;
    app.checkLogin(function () {
      if (app.showDialog('百货双旦活动24年')) { return };
      that.setData({
        lists: []
      },()=>{
        that.getPageRecord();
      })
    });
  },

  getPageRecord() {
    let that = this;
    let data = {
      openid: that.store.data.openid,
      page: that.data.page,
      limit: that.data.limit
    }
    mrzzapi.dbActivity.getExchangeRecord(data).then(res => {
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

    // 1.返回上一页或者主页
    backPage() {
      wx.navigateBack({
        delta: 1,
        fail: () => {
          wx.switchTab({
            url: '/pages/home/index',
          });
        }
      });
    },

    // 跳转核销页面
    toVerification(e) {
      let id = e.currentTarget.dataset.id;
      wx.navigateTo({
        url: '/pages/integral/changeDetail?id='+e.target.dataset.id,
      })
    },
})
