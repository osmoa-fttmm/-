// My orders list. Tabs map to §2.1 status groups.
// Uses onShow to refresh after returning from detail (e.g. user confirmed receive or paid).

const orderApi = require('../../../api/order')
const payApi = require('../../../api/pay')
const { fmtPrice, titleSummary } = require('../../../utils/format')

const TABS = [
  { key: 'all', label: '全部' },
  { key: 'pending_pay', label: '待付款' },
  { key: 'pending_ship_or_verify', label: '待发货/核销' },
  { key: 'completed', label: '已完成' },
  { key: 'refund', label: '售后' },
]

Page({
  data: {
    tabs: TABS,
    activeTab: 'all',
    orders: [],        // [{ order_no, status, statusText, amount, amountStr, cover_image, summary, merchant_name, verify_code, express_no }]
    page: 1,
    limit: 10,
    hasMore: true,
    loading: false,
    showEmpty: false,
  },

  _seq: 0,
  _hasLoaded: false,
  _dataVersion: 0,

  onLoad(options) {
    const initial = options && options.tab
    if (initial && TABS.some((t) => t.key === initial)) {
      this.setData({ activeTab: initial })
    }
    this._hasLoaded = true
    this._reload()
  },

  onShow() {
    // avoided via skill:wechat-page-lifecycle-double-call
    // avoided via skill:wechat-miniprogram-onshow-refresh-strategy
    if (!this._hasLoaded) return
    if (this._refreshPending) {
      this._refreshPending = false
      this._reload()
    }
  },

  onPullDownRefresh() {
    this._reload().then(() => wx.stopPullDownRefresh()).catch(() => wx.stopPullDownRefresh())
  },

  onReachBottom() {
    if (!this.data.hasMore || this.data.loading) return
    this.setData({ page: this.data.page + 1 })
    this._fetch(false)
  },

  onTapTab(e) {
    const key = e.currentTarget.dataset.key
    if (!key || key === this.data.activeTab) return
    this.setData({ activeTab: key })
    this._reload()
  },

  _reload() {
    this.setData({ orders: [], page: 1, hasMore: true, showEmpty: false })
    return this._fetch(true)
  },

  _fetch(isFirstPage) {
    if (this.data.loading) return Promise.resolve()
    this.setData({ loading: true })
    const mySeq = ++this._seq
    return orderApi.getMyList({
      status_group: this.data.activeTab,
      page: this.data.page,
      limit: this.data.limit,
    }).then((res) => {
      if (mySeq !== this._seq) return
      const data = (res && res.data) || {}
      const raw = Array.isArray(data.list) ? data.list : []
      const mapped = raw.map((o) => ({
        order_no: o.order_no,
        merchant_code: o.merchant_code,
        merchant_name: o.merchant_name || o.merchant_code,
        status: o.status,
        amount: o.amount,
        amountStr: fmtPrice(o.amount),
        cover_image: o.cover_image || '',
        summary: o.title_summary || titleSummary(o.items),
        verify_code: o.verify_code || '',
        express_no: o.express_no || '',
        mobile: o.mobile || '',
        items: o.items || [],
      }))
      this.setData({
        orders: isFirstPage ? mapped : this.data.orders.concat(mapped),
        hasMore: !!data.has_more,
        loading: false,
        showEmpty: isFirstPage && mapped.length === 0,
      })
    }).catch(() => {
      if (mySeq !== this._seq) return
      this.setData({ loading: false })
    })
  },

  onTapOrder(e) {
    const orderNo = e.detail.order_no
    if (!orderNo) return
    this._refreshPending = true
    wx.navigateTo({ url: '/packageMall/pages/order/detail/index?order_no=' + orderNo })
  },

  onOrderAction(e) {
    const action = e.detail.action
    const orderNo = e.detail.order_no
    const order = e.detail.order
    if (!orderNo || !action) return
    switch (action) {
      case 'pay':
        this._repay(orderNo)
        break
      case 'refund':
        this._refreshPending = true
        wx.navigateTo({ url: '/packageMall/pages/refund/apply/index?order_no=' + orderNo })
        break
      case 'verify':
        wx.navigateTo({ url: '/packageMall/pages/verify-code/index?order_no=' + orderNo })
        break
      case 'track':
        this._trackExpress(order)
        break
      case 'buy_again':
        this._refreshPending = true
        wx.navigateTo({ url: '/packageMall/pages/order/detail/index?order_no=' + orderNo })
        break
      case 'refund_detail':
        this._refreshPending = true
        wx.navigateTo({ url: '/packageMall/pages/order/detail/index?order_no=' + orderNo })
        break
      default:
        break
    }
  },

  _repay(orderNo) {
    payApi.create(orderNo).then((res) => {
      const params = (res && res.data && res.data.client_params) || {}
      if (params.mockPay === true) {
        return payApi.mockNotify(orderNo).then(() => {
          wx.showToast({ title: '支付成功', icon: 'success' })
          this._reload()
        })
      }
      wx.requestPayment({
        timeStamp: params.timeStamp,
        nonceStr: params.nonceStr,
        package: params.package,
        signType: params.signType || 'RSA',
        paySign: params.paySign,
        success: () => {
          wx.showToast({ title: '支付成功', icon: 'success' })
          this._reload()
        },
        fail: () => {},
      })
    }).catch((err) => {
      wx.showToast({ title: (err && err.msg) || '发起支付失败', icon: 'none' })
    })
  },

  _trackExpress(order) {
    if (!order || !order.express_no) {
      wx.showToast({ title: '暂无物流单号', icon: 'none' })
      return
    }
    // Reuse the existing poll page — do NOT build a new one.
    const phoneTail = (order.mobile || '').slice(-4)
    wx.navigateTo({
      url: '/packagePerson/pages/poll/index?nu=' + order.express_no + '&phone=' + phoneTail,
    })
  },
})
