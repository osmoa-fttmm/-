// Subscribe message template IDs — placeholders to be filled after ops applies from WeChat MP console.
// Source: mp.weixin.qq.com → 功能 → 订阅消息
// TODO_* prefixes are filtered by buildTemplateList() so dev environments never hit wx errno 20001.

const SUBSCRIBE_TEMPLATES = {
  ORDER_PAID: 'TODO_FILL_AFTER_APPLY_ORDER_PAID',           // 支付成功通知
  ORDER_SHIPPED: 'TODO_FILL_AFTER_APPLY_ORDER_SHIPPED',     // 发货通知
  ORDER_VERIFY_READY: 'TODO_FILL_AFTER_APPLY_VERIFY_READY', // 自提核销码可用通知
  REFUND_APPROVED: 'TODO_FILL_AFTER_APPLY_REFUND_APPROVED', // 退款到账通知
}

// Resolve scene keys to template IDs, stripping any still-placeholder IDs so that
// `wx.requestSubscribeMessage` never receives TODO_* values (which would error with 20001).
function buildTemplateList(scenes) {
  if (!Array.isArray(scenes) || scenes.length === 0) return []
  return scenes
    .map(function (s) { return SUBSCRIBE_TEMPLATES[s] })
    .filter(function (id) { return id && id.indexOf('TODO_') !== 0 })
}

module.exports = {
  SUBSCRIBE_TEMPLATES: SUBSCRIBE_TEMPLATES,
  buildTemplateList: buildTemplateList,
}
