// Refund application page.
// HARD UI CONSTRAINT per §4.1: this page MUST NOT contain any amount input field.
// Refund amount equals order.amount, enforced on the server; we display it as read-only.

const orderApi = require('../../../api/order')
const refundApi = require('../../../api/refund')
const { requestSubscribe } = require('../../../utils/subscribe')
const { fmtPrice } = require('../../../utils/format')

const REASON_OPTIONS = [
  { key: 'not_needed', label: '不想要了' },
  { key: 'quality_issue', label: '商品质量问题' },
  { key: 'wrong_item', label: '商品不符' },
  { key: 'other', label: '其他原因' },
]

Page({
  data: {
    orderNo: '',
    loading: true,
    order: null,
    amountStr: '0.00',
    reasonOptions: REASON_OPTIONS,
    reason: '',
    description: '',
    submitting: false,
  },

  onLoad(options) {
    const on = options && options.order_no
    if (!on) {
      wx.showToast({ title: '参数错误', icon: 'none' })
      return
    }
    this.setData({ orderNo: on })
    this._load()
  },

  _load() {
    this.setData({ loading: true })
    orderApi.getDetail(this.data.orderNo).then((res) => {
      const data = (res && res.data) || {}
      const o = data.order || data || {}
      this.setData({
        order: o,
        amountStr: fmtPrice(o.amount),
        loading: false,
      })
    }).catch(() => {
      this.setData({ loading: false })
      wx.showToast({ title: '加载失败', icon: 'none' })
    })
  },

  onPickReason(e) {
    const key = e.currentTarget.dataset.key
    if (!key) return
    this.setData({ reason: key })
  },

  onDescInput(e) {
    this.setData({ description: (e.detail.value || '').slice(0, 500) })
  },

  onSubmit() {
    if (this.data.submitting) return
    if (!this.data.reason) {
      wx.showToast({ title: '请选择退款原因', icon: 'none' })
      return
    }
    this.setData({ submitting: true })

    // Fire-and-forget subscribe (approval notify). Never blocks submission.
    requestSubscribe(['REFUND_APPROVED']).catch(() => ({}))

    // NOTE: we deliberately DO NOT send refund_amount — the api layer also strips
    // it defensively. Server pulls amount from order.amount (single source of truth).
    refundApi.apply({
      order_no: this.data.orderNo,
      reason: this.data.reason,
      description: this.data.description || '',
    }).then(() => {
      wx.showToast({ title: '退款申请已提交', icon: 'success' })
      setTimeout(() => {
        wx.redirectTo({ url: '/packageMall/pages/order/detail/index?order_no=' + this.data.orderNo })
      }, 1200)
    }).catch((err) => {
      this.setData({ submitting: false })
      wx.showToast({ title: (err && err.msg) || '提交失败', icon: 'none' })
    })
  },
})
