import create from '../../../utils/create'
import store from '../../../store/index'
import subapi from '../../../api/subapi'
import mrzzapi from '../../../apimrzz/mrzzapi'

//获取应用实例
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
  ],

  /**
   * 页面的初始数据
   */
  data: {
    loading: true,              //骨架屏
    pageReady: false,           //入场动画
    pageTitle: '话题广场',
    bannerList: [],
    currpage: 1,
    pagesize: 10,
    allpages: 1,
    list: [],
    isLoaded: false,        //加载完毕
    showMore: false,        //显示底部加载提示
    noMore: false,          //没有更多
  },

  //获取banner
  getBanner() {
    let that = this;
    subapi.games.getGameBanner({ type: 2 }).then(function (res) {
      if (res.err == 0) {
        let arr = [];
        if (res.data.list.length > 0) {
          for (let i = 0; i < res.data.list.length; i++) {
            arr.push({
              img: res.data.list[i].picture,
              url: res.data.list[i].link
            })
          }
        }
        that.setData({
          bannerList: arr
        })
      } else {
        app.myShowToast(res.msg);
      }
    })
  },

  //获取话题
  getTopicList() {
    let that = this;
    let _templateid = '';
    // 已上报的模板id
    let _templateid_arr = [];
    subapi.home.getTopicList({
      currpage: that.data.currpage,
      pagesize: that.data.pagesize
    }).then(function (res) {
      if (res.err == 0) {
        that.data.allpages = res.data.pages;
        let datas = res.data.list;
        datas.forEach(item => {
          if (item.recordList && item.recordList.length > 1) {
            item.recordList.forEach(citem => {
              citem.picture = citem.picture.split(',')[0];
            })
            _templateid = item.templateId;
            // 判断是否已上报，已上报则不再上报
            if (_templateid_arr.indexOf(_templateid) == -1) {
              // 将已上报的模板id存入数组
              _templateid_arr.push(_templateid);
              // 埋点
              mrzzapi.template.getTemplateName({ templateId: _templateid }).catch(function() {})
            }
          }
        });
        that.setData({
          ['list[' + (that.data.currpage - 1) + ']']: datas.length > 0 ? datas : [],
          isLoaded: true,
          loading: false,
        })
        setTimeout(() => { that.setData({ pageReady: true }) }, 80)
      } else {
        app.myShowToast(res.msg);
      }
    })
  },

  //加载更多
  getMore: function () {
    if (!this.data.isLoaded) { return };
    if (this.data.currpage >= this.data.allpages) {
      this.setData({
        showMore: true,
        noMore: true
      })
    } else {
      this.setData({
        isLoaded: false,
        showMore: true,
        noMore: false,
      })
      this.data.currpage++;
      this.getTopicList();
    }
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    let that = this;
    app.checkLogin(function () {
      that.getTopicList()
    })
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow: function () {
    let that = this;
    app.checkLogin(function () {
      that.getBanner();

    })
  },

  onImgLoad(e) {
    const { pidx, tidx, ridx } = e.currentTarget.dataset;
    this.setData({ [`list[${pidx}][${tidx}].recordList[${ridx}]._loaded`]: true });
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function () {

  }
})