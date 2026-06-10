// Dual-mode product card: waterfall (2-col grid tile) or list (horizontal row).
// Uses lifetimes.attached because the host page mounts within a custom-tabBar
// app context (avoided via skill:wechat-custom-tabbar-component-lifetimes-attached).

const { fmtPrice, fmtSales } = require('../../utils/format')

Component({
  options: {
    multipleSlots: true,
    // Default isolated mode (host page cannot leak styles in) is fine here — we
    // never need to override container styles from the list page.
    // (avoided via skill:wechat-component-style-isolation-override by not attempting cross-boundary override)
  },
  properties: {
    mode: { type: String, value: 'waterfall' }, // 'waterfall' | 'list'
    product: { type: Object, value: {} },
  },
  data: {
    priceStr: '0.00',
    marketPriceStr: '',
    salesStr: '0',
  },
  lifetimes: {
    attached() {
      this._refresh()
    },
  },
  observers: {
    'product': function () {
      this._refresh()
    },
  },
  methods: {
    _refresh() {
      const p = this.data.product || {}
      this.setData({
        priceStr: fmtPrice(p.price),
        marketPriceStr: p.market_price ? fmtPrice(p.market_price) : '',
        salesStr: fmtSales(p.sales),
      })
    },
    onTap() {
      const p = this.data.product || {}
      if (!p.id) return
      this.triggerEvent('tap', { id: p.id, product: p })
    },
  },
})
