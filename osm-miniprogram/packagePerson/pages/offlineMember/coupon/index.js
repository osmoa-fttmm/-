import create from '../../../../utils/create'
import store from '../../../../store/index'
import subapi from '../../../../api/subapi'
import mrzzapi from '../../../../apimrzz/mrzzapi'
const moment = require('../../../../utils/moment.min.js')
import QrCode from '../../../utils/qrcode'

//获取应用实例
const app = getApp()

// 常量定义
const COUPON_STATUS = {
  NOT_VERIFY: 'NOT_VERIFY',
  VERIFY: 'VERIFY',
  OVERDUE: 'OVERDUE'
}

const TAB_CONFIG = {
  1: { status: COUPON_STATUS.NOT_VERIFY, arrayKey: 'NOT_VERIFY_array', totalKey: 'totalNum' },
  2: { status: COUPON_STATUS.VERIFY, arrayKey: 'VERIFY_array', totalKey: 'totalNum2' },
  3: { status: COUPON_STATUS.OVERDUE, arrayKey: 'OVERDUE_array', totalKey: 'totalNum3' }
}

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
    isHaveCoupons:true,
    loading: false,
    loadError: false,
    errorMsg: ''
  },

  // 更改菜单
  changeTab(e) {
    const tabId = parseInt(e.currentTarget.dataset.id)
    const config = TAB_CONFIG[tabId]
    
    if (!config) return
    
    const arrayData = this.data[config.arrayKey] || []
    const totalCount = this.data[config.totalKey] || 0
    
    this.setData({
      idx: tabId,
      couponStatus: config.status,
      currentArray: arrayData,
      isHaveCoupons: totalCount > 0
    })
  },

  // 关闭弹窗
  onClose() {
    this.setData({ show: false });
  },
  
  clickCoupon(e) {
    const { couponcode, qrcode } = e.currentTarget.dataset
    
    if (!couponcode || !qrcode) {
      console.warn('优惠券数据不完整')
      return
    }
    
    this.setData({
      currentTargetCouponCode: couponcode,
      currentTargetQrCode: qrcode,
      show: true
    })
  },

  // 获取线下会员信息 + 优惠券（走 PHP 统一代理，token 由后端自动管理）
  async getMemberInfo() {
    this.setData({
      loading: true,
      loadError: false,
      errorMsg: ''
    })

    try {
      // 1. 查询会员信息
      const memberRes = await subapi.offlineMember({ mobile: this.store.data.userInfo.phone })

      if (memberRes.err !== 0) {
        this.setData({
          loading: false,
          loadError: true,
          errorMsg: memberRes.msg || '获取会员信息失败'
        })
        app.myShowToast(memberRes.msg)
        return
      }

      const memberCode = memberRes.data.memberCode
      this.setData({ memberCode })

      // 2. 查询优惠券（代理自动管理 token，已按状态分组）
      const couponRes = await mrzzapi.posProxy.couponQuery({ memberCode })

      if (couponRes.err == 0 && couponRes.data) {
        const d = couponRes.data
        this.setData({
          loading: false,
          couponStatus: COUPON_STATUS.NOT_VERIFY,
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
        this.setData({ loading: false })
        app.myShowToast(couponRes.msg || '获取优惠券失败')
      }
    } catch (error) {
      console.error('获取会员信息失败:', error)
      this.setData({
        loading: false,
        loadError: true,
        errorMsg: '网络连接失败，请检查网络后重试'
      })
      app.myShowToast('获取信息失败，请重试')
    }
  },

  // 重试加载
  retryLoad() {
    this.getMemberInfo()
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
    app.checkLogin(() => {
      this.getMemberInfo()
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