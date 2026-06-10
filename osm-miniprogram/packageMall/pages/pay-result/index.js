// Aggregated payment result page. Polls getSession until all orders reach terminal state.
// Shows per-order list with individual status icons.

const payApi = require('../../api/pay')
const { fmtPrice, statusLabel } = require('../../utils/format')

const POLL_INTERVAL_MS = 1500
const MAX_POLL = 20 // 30s total

Page({
  data: {
    sessionNo: '',
    loading: true,
    session: null,
    orders: [],        // [{ order_no, status, statusText, amountStr, paid }]
    allPaid: false,
    anyFailed: false,
    isMock: false,
  },

  _timer: null,
  _pollCount: 0,
  _stopped: false,

  onLoad(options) {
    const sn = options && options.session_no
    if (!sn) {
      wx.showToast({ title: '会话丢失', icon: 'none' })
      return
    }
    this.setData({ sessionNo: sn })
    this._poll()
  },

  onUnload() {
    this._stopped = true
    if (this._timer) clearTimeout(this._timer)
  },

  _poll() {
    if (this._stopped) return
    payApi.getSession(this.data.sessionNo).then((res) => {
      const data = (res && res.data && res.data.session) ? res.data.session : null
      if (!data) {
        this.setData({ loading: false })
        return
      }
      const orders = (data.orders || []).map((o) => ({
        order_no: o.order_no,
        status: o.status,
        statusText: statusLabel(o.status),
        amountStr: fmtPrice(o.amount),
        paid: o.status && o.status !== 'unpaid' && o.status !== 'cancelled',
      }))
      const allPaid = orders.length > 0 && orders.every((x) => x.paid && x.status !== 'cancelled')
      const anyFailed = orders.some((x) => x.status === 'cancelled')
      this.setData({
        session: data,
        orders: orders,
        allPaid: allPaid,
        anyFailed: anyFailed,
        isMock: !!data.is_mock,
        loading: false,
      })

      this._pollCount += 1
      if (!allPaid && !anyFailed && this._pollCount < MAX_POLL) {
        this._timer = setTimeout(() => this._poll(), POLL_INTERVAL_MS)
      }
    }).catch(() => {
      this.setData({ loading: false })
      this._pollCount += 1
      if (this._pollCount < MAX_POLL) {
        this._timer = setTimeout(() => this._poll(), POLL_INTERVAL_MS)
      }
    })
  },

  onViewOrders() {
    wx.redirectTo({ url: '/packageMall/pages/order/list/index' })
  },

  onBackToList() {
    wx.reLaunch({ url: '/packageMall/pages/list/index' })
  },

  onViewOrder(e) {
    const orderNo = e.currentTarget.dataset.no
    if (!orderNo) return
    wx.navigateTo({ url: '/packageMall/pages/order/detail/index?order_no=' + orderNo })
  },
})
