// Order detail page. Surfaces status + merchant + items + delivery/pickup info + payment info
// + context-sensitive bottom action bar. Express tracking reuses /packagePerson/pages/poll/index.

const orderApi = require('../../../api/order')
const payApi = require('../../../api/pay')
const { fmtPrice, statusLabel, supportsPickup } = require('../../../utils/format')

const REFUNDABLE_STATUSES = ['paid_pending_ship', 'paid_pending_verify']

Page({
  data: {
    orderNo: '',
    loading: true,
    order: null,
    items: [],
    statusText: '',
    amountStr: '0.00',
    itemsAmountStr: '0.00',
    canCancel: false,
    canRefund: false,
    canVerify: false,
    canTrack: false,
    canConfirm: false,
    canRepay: false,
    canBuyAgain: false,
    isPickup: false,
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

  onPullDownRefresh() {
    this._load().then(() => wx.stopPullDownRefresh()).catch(() => wx.stopPullDownRefresh())
  },

  _load() {
    this.setData({ loading: true })
    return orderApi.getDetail(this.data.orderNo).then((res) => {
      const data = (res && res.data) || {}
      const o = data.order || data || {}
      const items = Array.isArray(data.items) ? data.items.map((it) => Object.assign({}, it, {
        priceStr: fmtPrice(it.price),
        quantity: Number(it.quantity || 1),
      })) : []
      const isPickup = supportsPickup(o.delivery_type) && o.delivery_type === 1
      const status = o.status || ''
      this.setData({
        order: o,
        items: items,
        statusText: statusLabel(status),
        amountStr: fmtPrice(o.amount),
        itemsAmountStr: fmtPrice(o.items_amount != null ? o.items_amount : o.amount),
        canCancel: status === 'unpaid',
        canRefund: REFUNDABLE_STATUSES.indexOf(status) !== -1,
        canVerify: status === 'paid_pending_verify',
        canTrack: status === 'shipped' || status === 'completed',
        canConfirm: status === 'shipped',
        canRepay: status === 'unpaid',
        canBuyAgain: status === 'completed' || status === 'verified',
        isPickup: isPickup,
        loading: false,
      })
    }).catch((err) => {
      this.setData({ loading: false })
      wx.showToast({ title: (err && err.msg) || '加载失败', icon: 'none' })
    })
  },

  onCopyOrderNo() {
    wx.setClipboardData({ data: this.data.orderNo })
  },

  onTrackExpress() {
    const o = this.data.order || {}
    if (!o.express_no) {
      wx.showToast({ title: '暂无物流单号', icon: 'none' })
      return
    }
    const phoneTail = (o.mobile || '').slice(-4)
    wx.navigateTo({
      url: '/packagePerson/pages/poll/index?nu=' + o.express_no + '&phone=' + phoneTail,
    })
  },

  onViewVerify() {
    wx.navigateTo({ url: '/packageMall/pages/verify-code/index?order_no=' + this.data.orderNo })
  },

  onCancel() {
    wx.showModal({
      title: '取消订单',
      content: '确定要取消这笔订单吗？',
      confirmText: '取消订单',
      confirmColor: '#9B6B4A',
      success: (res) => {
        if (!res.confirm) return
        orderApi.cancel(this.data.orderNo).then(() => {
          wx.showToast({ title: '已取消', icon: 'success' })
          this._load()
        }).catch((err) => {
          wx.showToast({ title: (err && err.msg) || '取消失败', icon: 'none' })
        })
      },
    })
  },

  onApplyRefund() {
    wx.navigateTo({ url: '/packageMall/pages/refund/apply/index?order_no=' + this.data.orderNo })
  },

  onConfirmReceive() {
    wx.showModal({
      title: '确认收货',
      content: '确认收到商品了吗？确认后不可退款',
      confirmText: '确认收货',
      confirmColor: '#9B6B4A',
      success: (res) => {
        if (!res.confirm) return
        orderApi.confirmReceive(this.data.orderNo).then(() => {
          wx.showToast({ title: '已确认', icon: 'success' })
          this._load()
        }).catch((err) => {
          wx.showToast({ title: (err && err.msg) || '操作失败', icon: 'none' })
        })
      },
    })
  },

  onRepay() {
    payApi.create(this.data.orderNo).then((res) => {
      const params = (res && res.data && res.data.client_params) || {}
      if (params.mockPay === true) {
        return payApi.mockNotify(this.data.orderNo).then(() => {
          wx.showToast({ title: '支付成功', icon: 'success' })
          this._load()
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
          this._load()
        },
        fail: () => {},
      })
    }).catch((err) => {
      wx.showToast({ title: (err && err.msg) || '发起支付失败', icon: 'none' })
    })
  },

  onBuyAgain() {
    const items = this.data.items || []
    if (items.length === 0) return
    // Navigate to first item's detail page; user can re-add easily.
    const first = items[0]
    if (first && first.product_id) {
      wx.navigateTo({ url: '/packageMall/pages/detail/index?id=' + first.product_id })
    }
  },
})
