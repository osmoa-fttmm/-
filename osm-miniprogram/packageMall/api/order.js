// Mall order API wrappers. Status group is aligned with §2.1 OrderStatus constants.

const mrzzapi = require('../../apimrzz/mrzzapi')

const api = {
  // Preview checkout (generate per-merchant drafts) without committing
  previewCheckout(params) {
    return mrzzapi.post('/api/mall.checkout/preview', params || {})
  },

  // Submit checkout → create payment_session + N orders
  submitCheckout(params) {
    return mrzzapi.post('/api/mall.checkout/submit', params || {})
  },

  // My order list. status_group ∈ 'all' | 'pending_pay' | 'pending_ship_or_verify' | 'completed' | 'refund'
  getMyList(params) {
    return mrzzapi.post('/api/mall.order/getMyList', params || {})
  },

  // Single order detail by order_no
  getDetail(orderNo) {
    return mrzzapi.post('/api/mall.order/getDetail', { order_no: orderNo })
  },

  // Cancel UNPAID order (state machine guard enforced on server)
  cancel(orderNo) {
    return mrzzapi.post('/api/mall.order/cancel', { order_no: orderNo })
  },

  // Confirm receive: SHIPPED → COMPLETED
  confirmReceive(orderNo) {
    return mrzzapi.post('/api/mall.order/confirmReceive', { order_no: orderNo })
  },
}

module.exports = api
