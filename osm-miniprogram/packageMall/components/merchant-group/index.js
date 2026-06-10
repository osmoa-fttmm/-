// Merchant group header + slot for the group body (cart lines or order items).
// Keeps per-merchant select-all + subtotal UI logic.

const { fmtPrice } = require('../../utils/format')

Component({
  properties: {
    merchantName: { type: String, value: '' },
    merchantCode: { type: String, value: '' },
    itemCount: { type: Number, value: 0 },
    subtotal: { type: null, value: 0 },
    selected: { type: Boolean, value: false },
    // 'cart' shows select-all checkbox; 'readonly' hides it.
    mode: { type: String, value: 'cart' },
  },
  data: {
    subtotalStr: '0.00',
  },
  lifetimes: {
    attached() {
      this._refresh()
    },
  },
  observers: {
    'subtotal': function () {
      this._refresh()
    },
  },
  methods: {
    _refresh() {
      this.setData({ subtotalStr: fmtPrice(this.data.subtotal) })
    },
    onToggleAll() {
      this.triggerEvent('toggleall', {
        merchant_code: this.data.merchantCode,
        selected: !this.data.selected,
      })
    },
  },
})
