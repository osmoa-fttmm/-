// Mall refund API wrappers.
// HARD CONSTRAINT per §4.1 / §2.2 "refund full amount only":
//   The apply() payload MUST NOT include a `refund_amount` field.
//   Backend forces amount = order.amount; any refund_amount triggers code=0 reject.

const mrzzapi = require('../../apimrzz/mrzzapi')

const REASON_ENUM = ['not_needed', 'quality_issue', 'wrong_item', 'other']

const api = {
  // Submit refund application (full amount always; no amount field passed)
  apply(params) {
    const payload = params || {}
    // defensive: strip any stray refund_amount client-side to match backend whitelist
    if ('refund_amount' in payload) {
      delete payload.refund_amount
    }
    return mrzzapi.post('/api/mall.refund/apply', payload)
  },

  // Refund detail with status timeline
  getDetail(refundNo) {
    return mrzzapi.post('/api/mall.refund/getDetail', { refund_no: refundNo })
  },
}

api.REASON_ENUM = REASON_ENUM

module.exports = api
