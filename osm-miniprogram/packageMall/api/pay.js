// Mall pay API wrappers. Driver-aware: client_params.mockPay === true means bypass wx.requestPayment.

const mrzzapi = require('../../apimrzz/mrzzapi')

const api = {
  // Create prepay params for a specific order
  create(orderNo) {
    return mrzzapi.post('/api/mall.pay/create', { order_no: orderNo })
  },

  // Trigger mock-pay callback (dev-only; server rejects when pay_channel != 'mock')
  mockNotify(orderNo) {
    return mrzzapi.post('/api/mall.pay/mock-notify', { order_no: orderNo })
  },

  // Query aggregated payment session (all orders inside one checkout)
  getSession(sessionNo) {
    return mrzzapi.post('/api/mall.pay/getSession', { session_no: sessionNo })
  },
}

module.exports = api
