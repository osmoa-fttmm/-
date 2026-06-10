import create from '../../../utils/create'
import store from '../../../store/index'
import subapi from '../../../api/subapi'
import mrzzapi from '../../../apimrzz/mrzzapi'
const moment = require('../../../utils/moment.min.js')

//获取应用实例
const app = getApp()

create.Page(store, {
  use: [
    'topLift',
    'bottomLift',     //底部需要提升高度
    'isBan',          //是否封禁
    'isVip',          //是否会员
    'isLogin',        //成功获取个人信息
    'userInfo',       //个人信息
    'inviteOpenid',   //邀请人openid
    'openid',
    'siteResources'
  ],
  /**
   * 页面的初始数据
   */
  data: {
    qrCode:'',
    NOT_VERIFY_array: [],
    VERIFY_array: [],
    OVERDUE_array: [],
    currentArray:[],
    memberCode: '',    //会员号
    totalNum:0,   //未核销
    totalNum2:0, //已核销
    totalNum3:0, //已过期
    show:false,
    currentTargetCouponCode:'',
    currentTargetQrCode:'',
    idx:1,
    couponStatus:"NOT_VERIFY",
    isHaveCoupons:true
  },

  // 更改菜单
  changeTab(e){
    let that = this;
    that.setData({
      idx: e.currentTarget.dataset.id
    })
    if(e.currentTarget.dataset.id == 1){
      let isHaveCoupons = true;
      if(that.data.totalNum == 0){
        isHaveCoupons = false;
      }
      that.setData({
        couponStatus: "NOT_VERIFY",
        currentArray: that.data.NOT_VERIFY_array,
        isHaveCoupons: isHaveCoupons
      })
    }else if(e.currentTarget.dataset.id == 2){
      let isHaveCoupons = true;
      if(that.data.totalNum2 == 0){
        isHaveCoupons = false;
      }
      that.setData({
        couponStatus: "VERIFY",
        currentArray: that.data.VERIFY_array,
        isHaveCoupons: isHaveCoupons
      })
    }else{
      let isHaveCoupons = true;
      if(that.data.totalNum3 == 0){
        isHaveCoupons = false;
      }
      that.setData({
        couponStatus: "OVERDUE",
        currentArray: that.data.OVERDUE_array,
        isHaveCoupons: isHaveCoupons
      })
    }
    // that.getCouponList();
  },

  // 关闭弹窗
  onClose() {
    this.setData({ show: false });
  },
  
  clickCoupon(e){
    let that = this;
    that.setData({
      currentTargetCouponCode: e.currentTarget.dataset.couponcode,
      currentTargetQrCode: e.currentTarget.dataset.qrcode,
      show:true
    })
  },

    // 获取线下会员信息（走 PHP 统一代理）
    async getMemberInfo() {
      let that = this;
      try {
        // 1. 查询会员信息
        const memberRes = await subapi.offlineMember({ mobile: that.store.data.userInfo.phone })
        if (memberRes.err != 0) {
          app.myShowToast(memberRes.msg)
          return
        }
        const memberCode = memberRes.data.memberCode
        that.setData({ memberCode })

        // 2. 查询优惠券（代理自动管理 token，已按状态分组）
        const couponRes = await mrzzapi.posProxy.couponQuery({ memberCode })
        if (couponRes.err == 0 && couponRes.data) {
          const d = couponRes.data
          that.setData({
            couponStatus: 'NOT_VERIFY',
            NOT_VERIFY_array: d.NOT_VERIFY_list || [],
            VERIFY_array: d.VERIFY_list || [],
            OVERDUE_array: d.OVERDUE_list || [],
            totalNum: d.NOT_VERIFY_num || 0,
            totalNum2: d.VERIFY_num || 0,
            totalNum3: d.OVERDUE_num || 0,
            currentArray: d.NOT_VERIFY_list || [],
            isHaveCoupons: (d.NOT_VERIFY_num || 0) > 0
          })
        } else {
          app.myShowToast(couponRes.msg || '获取优惠券失败')
        }
      } catch (err) {
        console.error('获取会员优惠券失败:', err)
        app.myShowToast('获取信息失败，请重试')
      }
    },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    let that = this;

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
    app.checkLogin(function(){
      that.getMemberInfo();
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

  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {

  }
})