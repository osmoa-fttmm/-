import create from '../../../utils/create'
import store from '../../../store/index'
import mrzzapi from '../../../apimrzz/mrzzapi'
import subapi from '../../../api/subapi'
const app = getApp()

create.Page(store, {
  use: [
    'isVip',          //是否会员
    'isLogin',        //成功获取个人信息
    'userInfo',       //个人信息
    'openid',
    'isTapShare',
  ],

  /**
   * 页面的初始数据
   */
  data: {
    // image
    bgUrl: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhfto/infoput/bg.png',

    // data
    checkResult: false,  // 是否有操作权限
    sort_id: "",  // 门店id
    phone: "",  // 当前登录用户手机号
    city_info: [],  // 当前登录用户所在门店在本次活动中的城市信息
    province_info: [], // 当前登录用户所在门店在本次活动中的省份信息
    store_info: [], // 当前登录用户所在门店信息

    // page
    total: 0,
    page: 1,
    limit:10,
    pages:1,
    loadText: '点击加载更多~',
    recordList: [],
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {
    let that = this;
    app.checkLogin(function () {
      if (app.showDialog('百货2025年3月周边抽奖活动')) { return };
      // 检查操作权限
      that.checkPhone();
    });
  },

  // init

  // 第一步：检查手机号是否有权限
  checkPhone() {
    let that = this;
    let odata = {}
    if (that.store.data.userInfo.phone) {
      // 已注册
      odata.phone = that.store.data.userInfo.phone
    } else {
      // 未注册
      wx.showToast({
        title: '请先注册',
        icon: 'none',
        duration: 2000
      })
      that.setData({
        checkResult: false,
      })
      return;
    }

    // 查询手机号是否有权限
    mrzzapi.bhfto.checkPhone(odata).then(res => {
      if (res.code == 200) {
        if (res.data) {
          // 有权限
          // 库存限制采用的是城市库存总和
          that.setData({
            checkResult: true,  // 有操作权限
            sort_id: res.data.sort_id,  // 门店id
            phone: res.data.phone,  // 手机号
            city_info: res.data.city_info,  // 城市信息
            province_info: res.data.province_info,  // 省份信息
            store_info: res.data.store_info, // 门店信息
          })

          that.getRecordList();
        } else {
          // 无权限
          wx.showToast({
            title: '无权限',
            icon: 'none',
            duration: 2000
          })
          that.setData({
            checkResult: false,
          })
        }
      } else {
        // 接口错误
        wx.showToast({
          title: '数据获取失败',
          icon: 'none',
          duration: 2000
        })
        that.setData({
          checkResult: false,
        })
      }
    })
  },

  // 查询分页记录
  getRecordList() {
    let that = this;
    let odata = {
      page: that.data.page,
      limit: that.data.limit,
      phone: that.store.data.userInfo.phone,
    }
    mrzzapi.bhfto.getSendPageList(odata).then(res => {
      if (res.code == 200) {
        let recordList = that.data.recordList.concat(res.data.list);
        that.setData({
          recordList: recordList,
          total: res.data.total,
          pages: res.data.pages,
          loadText: res.data.pages > that.data.page ? '点击加载更多~' : '没有更多了~',
        })
      } else {
        wx.showToast({
          title: '数据获取失败',
          icon: 'none',
          duration: 2000
        })
      }
    })
  },

  getMoreRecordList() {
    let that = this;
    if (that.data.page < that.data.pages) {
      that.setData({
        page: that.data.page + 1,
      })
      that.getRecordList();
    }else{
      that.setData({
        loadText: '没有更多了~',
      })

      wx.showToast({
        title: '没有更多了~',
        icon: 'none',
        duration: 2000
      })
    }
  }
})