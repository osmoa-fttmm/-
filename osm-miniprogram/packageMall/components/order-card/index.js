// Order card used in /order/list. Renders merchant + title summary + amount +
// status + context-sensitive primary action button.
// (avoided via skill:wechat-custom-tabbar-component-lifetimes-attached — Component in custom tabBar tree)

const { fmtPrice, statusLabel, titleSummary } = require('../../utils/format')

// Primary action mapping by status. Keys mirror §2.1 OrderStatus.
const PRIMARY_ACTION = {
  unpaid: { key: 'pay', label: '去支付', variant: 'primary' },
  paid_pending_ship: { key: 'refund', label: '申请退款', variant: 'ghost' },
  paid_pending_verify: { key: 'verify', label: '查看核销码', variant: 'primary' },
  shipped: { key: 'track', label: '查看物流', variant: 'primary' },
  verified: { key: 'buy_again', label: '再次购买', variant: 'ghost' },
  completed: { key: 'buy_again', label: '再次购买', variant: 'ghost' },
  cancelled: null,
  refunding: { key: 'refund_detail', label: '退款详情', variant: 'ghost' },
  refunded: null,
}

Component({
  properties: {
    order: { type: Object, value: {} },
  },
  data: {
    amountStr: '0.00',
    statusText: '',
    summary: '',
    action: null,
  },
  lifetimes: {
    attached() {
      this._refresh()
    },
  },
  observers: {
    'order': function () {
      this._refresh()
    },
  },
  methods: {
    _refresh() {
      const o = this.data.order || {}
      this.setData({
        amountStr: fmtPrice(o.amount),
        statusText: statusLabel(o.status),
        summary: o.title_summary || titleSummary(o.items),
        action: PRIMARY_ACTION[o.status] || null,
      })
    },
    onTap() {
      const o = this.data.order || {}
      if (!o.order_no) return
      this.triggerEvent('tap', { order_no: o.order_no, order: o })
    },
    onAction(e) {
      if (e && e.stopPropagation) e.stopPropagation()
      const o = this.data.order || {}
      const a = this.data.action
      if (!a || !o.order_no) return
      this.triggerEvent('action', { action: a.key, order_no: o.order_no, order: o })
    },
  },
})
