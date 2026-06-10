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
    ordersn: '',     // 珍白因巡游订单查询-订单号
    mobile: '',      // 珍白因巡游订单查询-收件人手机号
    phone: '',       // 珍白因巡游订单查询-小程序绑定手机号
    emscode: '',     // 珍白因巡游订单查询-物流单号
    currentQueryType: '',// 珍白因巡游订单查询-查询类型 1 收件人手机号 2 小程序绑定手机号 3 物流单号
    currentQueryTypeText: '',// 珍白因巡游订单查询-查询类型文案
    currentQuertParam: '',// 珍白因巡游订单查询-查询参数
    currentQueryOrderInfo: {}, // 珍白因巡游订单查询-订单列表
    showCurrentOrderInfo: false, // 珍白因巡游订单展示-订单列表
    taobaophone: '', // 淘宝电话
    youzanphone: '', // 有赞电话
  },

  // 珍白因巡游订单查询-订单号
  goOrderDetail(event) {
    let that = this;
    let ordersn = event.currentTarget.dataset.ordersn;
    wx.navigateTo({
      url: '/packagePerson/pages/inside/orderDetail?ordersn=' + ordersn
    });
  },

  // 珍白因巡游订单查询-收件人手机号
  goOrderListByMobile() {
    let that = this;
    // 构建查询参数
    let mobile = that.data.mobile;
    let odata = {
      mobile: mobile,
    }
    // 更新当前查询类型及参数
    that.updateCurrentQuertType(1,'收件手机号', mobile);
    // 查询
    that.goOrderList(odata);
  },

  // 珍白因巡游订单查询-物流单号
  goOrderListByEmscode() {
    let that = this;
    // 构建查询参数
    let emscode = that.data.emscode;
    let odata = {
      ems_code: emscode,
    }
    // 更新当前查询类型及参数
    that.updateCurrentQuertType(3,'物流单号', emscode);
    // 查询
    that.goOrderList(odata);
  },

  // 珍白因巡游订单查询-小程序绑定手机号
  goOrderListByPhone() {
    let that = this;
    // 构建查询参数
    let phone = that.data.phone;
    let odata = {
      phone: phone,
    }
    // 查询小程序绑定手机号是否存在
    mrzzapi.fans.getFansInfoByPhone(odata).then(res => {
      // console.log(res);
      if( res == null){
        wx.showToast({
          title: '该手机号未绑定小程序',
          icon: 'none',
          duration: 2000
        });
        return;
      }else{
        let user_id = res.openid;
        let odata = {
          user_id: user_id,
        }
        // 更新当前查询类型及参数
        that.updateCurrentQuertType(2,'小程序绑定手机号', phone);
        // 查询
        that.goOrderList(odata);
      }
    }).catch(err => {
      // console.log(err)
    })
  },

  // 更新当前查询类型及参数
  updateCurrentQuertType(currentQueryType, currentQueryTypeText, currentQuertParam) {
    let that = this;
    that.setData({
      currentQueryType: currentQueryType,
      currentQueryTypeText: currentQueryTypeText,
      currentQuertParam: currentQuertParam
    })
  },

  // 珍白因巡游订单查询
  goOrderList(odata) {
    let that = this;
    mrzzapi.paymall.getOrderListByWhereWithNothingRule(odata).then(res => {
      // console.log(res);
      if (res.code == 200) {
        that.setData({
          currentQueryOrderInfo: res.data,
          showCurrentOrderInfo: true
        })
      } else {
        wx.showToast({
          title: res.msg,
          icon: 'none',
          duration: 2000
        });
      }
    }).catch(err => {
      // console.log(err)
    })
  },

  // 关闭弹窗
  onClickHideCurrentOrderInfo() {
    let that = this;
    that.setData({
      showCurrentOrderInfo: false
    })
  },

  // 珍白因巡游订单显示-一屏显示
  goOrderListDetail(){
    let that = this;
    let currentquerytype = that.data.currentQueryType;
    let currentquertparam = that.data.currentQuertParam;
    wx.navigateTo({
      url: '/packagePerson/pages/inside/orderListDetail?currentquerytype=' + currentquerytype + '&currentquertparam=' + currentquertparam
    });
  },

  goOrderListByTaobaophone(){
    let that = this;
    let taobaophone = that.data.taobaophone;
    if(taobaophone == ''){
      wx.showToast({
        title: '请输入手机号',
        icon: 'none',
        duration: 2000
      });
      return;
    }else{
      wx.navigateTo({
        url: '/packagePerson/pages/inside/taobaoOrder?phone=' + taobaophone+ '&type=taobao'
      });
    }
  },

  goOrderListByYouzanphone(){
    let that = this;
    let youzanphone = that.data.youzanphone;
    if(youzanphone == ''){
      wx.showToast({
        title: '请输入手机号',
        icon: 'none',
        duration: 2000
      });
      return;
    }else{
      wx.navigateTo({
        url: '/packagePerson/pages/inside/taobaoOrder?phone=' + youzanphone+ '&type=youzan'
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