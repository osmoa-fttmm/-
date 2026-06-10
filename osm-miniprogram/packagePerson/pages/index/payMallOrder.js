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
    activeSendType: 0,   // 配送方式
    activeEmsStatus: 0,     // 快递订单状态
    activeStoreStatus: 0,     // 自提订单状态
    currentPages: 1,  //当前页数
    totalPage: 0,  //总页数
    totalNum: 0,  //总条数
    imageURL: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/f2ba97e5-e71e-4536-af34-286ccd05936a.png', // 空数据图片
    orderList: [],
    orderListLength: 0,   // 订单列表长度
    isLastPages: false, // 是否最后一页
    orderNum0: 0,   // 未支付订单数量
    orderNum1: 0,   // 已支付/待发货/待提货订单数量
    orderNum2: 0,   // 已发货订单数量
    orderNum3: 0,   // 已完成/已核销订单数量
    orderNum4: 0,   // 已退款订单数量
  },

  // 切换配送方式
  onChangeSendType(event) {
    let that = this;
    that.setData({
      activeSendType: event.detail.index,
      orderList: [],
      isSkeleton: true
    });
    that.backTop();
    that.getOrderList();
    that.getOrderNum();
  },

  // 快递订单状态
  onChangeEmsStatus(event) {
    let that = this;
    that.setData({
      activeEmsStatus: event.detail.index,
      orderList: [],
      isSkeleton: true
    });
    that.backTop();
    that.getOrderList();
    that.getOrderNum();
  },

  // 自提订单状态
  onChangeStoreStatus(event) {
    let that = this;
    that.setData({
      activeStoreStatus: event.detail.index,
      orderList: [],
      isSkeleton: true
    });
    that.backTop();
    that.getOrderList();
  },


  // 回到顶部
  backTop() {
    wx.pageScrollTo({
      scrollTop: 0
    })
  },
  // 跳转到商品详情页
  toOrderDetail(e) {
    let that = this;
    let ordersn = e.currentTarget.dataset.ordersn;

      wx.navigateTo({
        url: '/packagePerson/pages/index/payMallOrderDetail?ordersn=' + ordersn
      });

  },
  // 获取订单列表
  getOrderList() {
    let that = this;
    let storeId = that.store.data.userInfo.storeId;
    // let storeId = 'ee30460cca404e3284f422ffe08e89b2';
    let odata = {
      "store_id": storeId
    }

    // 配送方式筛选
    let activeSendType = that.data.activeSendType;
    if (activeSendType == 0) {
      // 快递
      odata.order_type = '1'

      // 快递订单状态
      let activeEmsStatus = that.data.activeEmsStatus;
      if (activeEmsStatus == 0) {
        // 待发货
        odata.orderstate = 1
      } else if (activeEmsStatus == 1) {
        // 已发货
        odata.orderstate = 2
      } else {
        // 已退款
        odata.orderstate = 3
      }
    } else {
      // 自提
      odata.order_type = '2'

      // 自提订单状态
      let activeStoreStatus = that.data.activeStoreStatus;
      if (activeStoreStatus == 0) {
        // 待提货
        odata.orderstate = 1
      } else {
        // 已核销
        odata.orderstate = 3
      }

    }
    odata.page = that.data.currentPages;
    let orderList = that.data.orderList;
    mrzzapi.paymall.getStoreOrderListByStoreId(odata).then(res => {
      if (res.code == 200) {
        let currentPages = that.data.currentPages;
        let totalPage = res.data.totalPage;
        let isLastPages = false;
        let totalNum = res.data.total;

        // 判断是否是最后一页
        if (currentPages >= totalPage) {
          isLastPages = true;
        }
        let list = res.data.list;
        // 将新数据添加到原数据后面
        orderList = orderList.concat(list);

        that.setData({
          orderList: orderList,
          totalPage: totalPage,
          totalNum: totalNum,
          isLastPages: isLastPages,
          orderListLength: orderList.length,
          isSkeleton: false
        });
        // console.log(that.data.orderList)
      }
    })
  },

  // 获取不同状态的订单数量
  getOrderNum() {
    let that = this;
    let storeId = that.store.data.userInfo.storeId;
    // let storeId = 'ee30460cca404e3284f422ffe08e89b2';
    let odata = {
      "store_id": storeId
    }
    // getOrderStateCountBySpecificationName
    // 配送方式筛选
    let activeSendType = that.data.activeSendType;
    if (activeSendType == 0) {
      // 快递
      odata.order_type = '1'
    } else {
      // 自提
      odata.order_type = '2'
    }
    mrzzapi.paymall.getOrderStateCountBySpecificationName(odata).then(res => {
      if (res.code == 200) {
        // console.log("获取不同状态的订单数量")
        // console.log(res)

        that.setData({
          orderNum0: res.data.orderstate_0,
          orderNum1: res.data.orderstate_1,
          orderNum2: res.data.orderstate_2,
          orderNum3: res.data.orderstate_3,
          orderNum4: res.data.orderstate_4,
        });
      }
    })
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
      if (app.showDialog('在线商城订单BA端')) { return };
      that.getOrderList();
      that.getOrderNum();
    });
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
    let currentPages = that.data.currentPages;
    let totalPage = that.data.totalPage;
    if (currentPages < totalPage) {
      // console.log('加载下一页')
      currentPages++;
      that.setData({
        currentPages: currentPages,
        isSkeleton: true
      });
      that.getOrderList();
    } else {
      // console.log('已经是最后一页了')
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