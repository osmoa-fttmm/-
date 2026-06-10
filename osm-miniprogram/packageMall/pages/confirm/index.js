// Mall checkout confirm page. Supports two entry modes:
//   1) cart_ids=CSV   → preview from existing cart lines
//   2) quick_buy_product_id=id + quick_buy_quantity=n → preview one-off purchase
//
// Displays per-merchant draft cards (one order per merchant per §3.1), allows
// picking delivery_type per merchant, collects optional address / pickup store,
// then: requestSubscribeMessage → submitCheckout → for each order call pay.create
// and chain wx.requestPayment (or mock). On completion navigates to pay-result.

const orderApi = require('../../api/order')
const payApi = require('../../api/pay')
const { requestSubscribe } = require('../../utils/subscribe')
const { fmtPrice, deliveryTypeText, supportsPickup, supportsExpress } = require('../../utils/format')

Page({
  data: {
    loading: true,
    // Preview state
    drafts: [],          // [{ merchant_code, merchant_name, items[], subtotalStr, deliveryOptions[], deliveryType, needsAddress, needsStore }]
    totalAmountStr: '0.00',
    orderCount: 0,
    // User entries
    address: null,       // { receiver, mobile, province, city, area, address }
    storeByMerchant: {}, // { merchant_code: store_id }
    remark: '',

    // Source params
    cartIds: [],
    quickBuyProductId: null,
    quickBuyQuantity: 0,

    // Submitting
    submitting: false,
  },

  onLoad(options) {
    const opts = options || {}
    if (opts.cart_ids) {
      const arr = String(opts.cart_ids).split(',').map(function (x) { return x.trim() }).filter(Boolean)
      this.setData({ cartIds: arr })
    } else if (opts.quick_buy_product_id) {
      this.setData({
        quickBuyProductId: opts.quick_buy_product_id,
        quickBuyQuantity: Number(opts.quick_buy_quantity || 1),
      })
    } else {
      wx.showToast({ title: '参数错误', icon: 'none' })
      return
    }
    this._loadPreview()
  },

  _loadPreview() {
    const params = {}
    if (this.data.cartIds.length) {
      params.cart_ids = this.data.cartIds
    } else if (this.data.quickBuyProductId) {
      params.quick_buy = {
        product_id: this.data.quickBuyProductId,
        quantity: this.data.quickBuyQuantity,
      }
    }
    this.setData({ loading: true })
    orderApi.previewCheckout(params).then((res) => {
      const data = (res && res.data) || {}
      const draftsRaw = Array.isArray(data.orders_draft) ? data.orders_draft : []
      const drafts = draftsRaw.map((d) => this._normalizeDraft(d))
      let total = 0
      drafts.forEach((d) => { total += Number(d._rawSubtotal || 0) })
      this.setData({
        drafts: drafts,
        orderCount: drafts.length,
        totalAmountStr: fmtPrice(total),
        loading: false,
      })
    }).catch((err) => {
      this.setData({ loading: false })
      wx.showToast({ title: (err && err.msg) || '加载失败', icon: 'none' })
    })
  },

  _normalizeDraft(d) {
    const options = Array.isArray(d.delivery_type_options) && d.delivery_type_options.length
      ? d.delivery_type_options
      : this._deriveOptions(d.delivery_type_mask || d.delivery_type || 3)
    const initial = options[0] || 2
    const subtotal = Number(d.subtotal || 0)
    const items = Array.isArray(d.items) ? d.items.map((it) => Object.assign({}, it, {
      priceStr: fmtPrice(it.price),
      quantity: Number(it.quantity || 1),
    })) : []
    return {
      merchant_code: d.merchant_code,
      merchant_name: d.merchant_name || d.merchant_code,
      items: items,
      subtotalStr: fmtPrice(subtotal),
      _rawSubtotal: subtotal,
      deliveryOptions: options,      // e.g. [1, 2] or [2]
      deliveryType: initial,         // currently selected
      needsAddress: initial === 2,
      needsStore: initial === 1,
      deliveryText: deliveryTypeText(initial),
    }
  },

  _deriveOptions(mask) {
    const opts = []
    if (supportsPickup(mask)) opts.push(1)
    if (supportsExpress(mask)) opts.push(2)
    return opts.length ? opts : [2]
  },

  onChangeDelivery(e) {
    const mc = e.currentTarget.dataset.mc
    const dt = Number(e.currentTarget.dataset.dt)
    const drafts = this.data.drafts.map((d) => {
      if (d.merchant_code !== mc) return d
      return Object.assign({}, d, {
        deliveryType: dt,
        needsAddress: dt === 2,
        needsStore: dt === 1,
        deliveryText: deliveryTypeText(dt),
      })
    })
    this.setData({ drafts: drafts })
  },

  onPickAddress() {
    const self = this
    wx.chooseAddress({
      success(res) {
        self.setData({
          address: {
            receiver: res.userName,
            mobile: res.telNumber,
            province: res.provinceName,
            city: res.cityName,
            area: res.countyName,
            address: res.detailInfo,
            postal: res.postalCode,
          },
        })
      },
      fail() {
        // User cancelled or refused — never block.
      },
    })
  },

  onPickStore(e) {
    const mc = e.currentTarget.dataset.mc
    // In MVP, a placeholder prompt; real selector page is out of S3 scope.
    // Backend will be given the selected store_id from the pickup-store page (future).
    wx.showModal({
      title: '选择自提门店',
      content: '自提门店选择页将在后续版本中接入。当前演示可直接确认以使用默认门店。',
      confirmText: '使用默认',
      cancelText: '取消',
      success: (res) => {
        if (!res.confirm) return
        const next = Object.assign({}, this.data.storeByMerchant)
        next[mc] = 0 // sentinel; backend treats 0 as "default nearest store"
        this.setData({ storeByMerchant: next })
      },
    })
  },

  onRemarkInput(e) {
    this.setData({ remark: e.detail.value || '' })
  },

  // ===== Submit =====
  onSubmit() {
    if (this.data.submitting) return
    // Validate delivery prerequisites per merchant
    const drafts = this.data.drafts
    for (const d of drafts) {
      if (d.needsAddress && !this.data.address) {
        wx.showToast({ title: '请选择收货地址', icon: 'none' })
        return
      }
      if (d.needsStore && !(d.merchant_code in this.data.storeByMerchant)) {
        wx.showToast({ title: '请选择自提门店', icon: 'none' })
        return
      }
    }

    this.setData({ submitting: true })

    // Request subscribe first; fire-and-forget — never block main flow.
    // Scene list picks the narrower set depending on whether at least one pickup order exists.
    const scenes = ['ORDER_PAID']
    const hasPickup = drafts.some((d) => d.deliveryType === 1)
    const hasExpress = drafts.some((d) => d.deliveryType === 2)
    if (hasPickup) scenes.push('ORDER_VERIFY_READY')
    if (hasExpress) scenes.push('ORDER_SHIPPED')

    const subscribePromise = requestSubscribe(scenes).catch(() => ({ accepted: [], skipped: true }))

    subscribePromise.then(() => {
      // Build submit payload
      const deliveryMap = {}
      drafts.forEach((d) => { deliveryMap[d.merchant_code] = d.deliveryType })
      const payload = {
        delivery_type_by_merchant: deliveryMap,
        store_id_by_merchant: this.data.storeByMerchant,
        remark: this.data.remark || '',
      }
      if (this.data.cartIds.length) {
        payload.cart_ids = this.data.cartIds
      } else if (this.data.quickBuyProductId) {
        payload.quick_buy = {
          product_id: this.data.quickBuyProductId,
          quantity: this.data.quickBuyQuantity,
        }
      }
      if (this.data.address) {
        payload.address = this.data.address
      }
      return orderApi.submitCheckout(payload)
    }).then((res) => {
      const data = (res && res.data) || {}
      const sessionNo = data.session_no || ''
      const orders = Array.isArray(data.orders) ? data.orders : []
      if (!sessionNo || orders.length === 0) {
        throw new Error('无效订单响应')
      }
      // Sequentially trigger payment for each order. Users may cancel at any point;
      // pay-result polls session to show aggregated status regardless.
      return this._payAll(orders, sessionNo)
    }).then((sessionNo) => {
      wx.redirectTo({ url: '/packageMall/pages/pay-result/index?session_no=' + sessionNo })
    }).catch((err) => {
      this.setData({ submitting: false })
      wx.showToast({ title: (err && (err.msg || err.message)) || '提交失败', icon: 'none' })
    })
  },

  _payAll(orders, sessionNo) {
    // Sequential chain; mock orders bypass wx.requestPayment and call mock-notify instead.
    const self = this
    let p = Promise.resolve()
    orders.forEach((o) => {
      p = p.then(() => self._payOne(o)).catch((err) => {
        // Individual order pay failure (cancel / fail) should not halt; record and move on.
        console.warn('[mall] pay error for order', o.order_no, err)
      })
    })
    return p.then(() => sessionNo)
  },

  _payOne(order) {
    return payApi.create(order.order_no).then((res) => {
      const data = (res && res.data) || {}
      const params = data.client_params || {}
      if (params.mockPay === true) {
        // Mock channel: immediately trigger server-side paid callback.
        return payApi.mockNotify(order.order_no)
      }
      return new Promise((resolve, reject) => {
        wx.requestPayment({
          timeStamp: params.timeStamp,
          nonceStr: params.nonceStr,
          package: params.package,
          signType: params.signType || 'RSA',
          paySign: params.paySign,
          success: () => resolve(),
          fail: (err) => reject(err),
        })
      })
    })
  },
})
