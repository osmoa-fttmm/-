// Display formatters used across mall pages.
// Defensive against undefined / null / NaN (avoided via skill:vue-number-formatter-nan).

function fmtPrice(value) {
  if (value === null || value === undefined || value === '') return '0.00'
  const n = Number(value)
  if (!isFinite(n) || isNaN(n)) return '0.00'
  return n.toFixed(2)
}

function fmtSales(value) {
  const n = Number(value || 0)
  if (!isFinite(n) || n <= 0) return '0'
  if (n >= 10000) return (n / 10000).toFixed(1) + '万'
  return String(Math.floor(n))
}

// Bitmask: 1=self-pickup, 2=express, 3=both
function deliveryTypeText(mask) {
  const m = Number(mask || 0)
  if (m === 3) return '支持自提 · 支持快递'
  if (m === 2) return '支持快递'
  if (m === 1) return '支持自提'
  return '发货方式待确认'
}

function supportsPickup(mask) { return (Number(mask || 0) & 1) === 1 }
function supportsExpress(mask) { return (Number(mask || 0) & 2) === 2 }

// Order status → user-facing label (VERIFIED + COMPLETED merged)
const STATUS_LABEL = {
  unpaid: '待付款',
  paid_pending_ship: '待发货',
  paid_pending_verify: '待核销',
  shipped: '待收货',
  verified: '已完成',
  completed: '已完成',
  cancelled: '已取消',
  refunding: '退款中',
  refunded: '已退款',
}

function statusLabel(status) {
  return STATUS_LABEL[status] || status || ''
}

// Snapshot line summary: "<first title> 等 N 件"
function titleSummary(items) {
  if (!Array.isArray(items) || items.length === 0) return ''
  if (items.length === 1) return items[0].title || ''
  return (items[0].title || '') + ' 等 ' + items.length + ' 件'
}

module.exports = {
  fmtPrice: fmtPrice,
  fmtSales: fmtSales,
  deliveryTypeText: deliveryTypeText,
  supportsPickup: supportsPickup,
  supportsExpress: supportsExpress,
  statusLabel: statusLabel,
  titleSummary: titleSummary,
  STATUS_LABEL: STATUS_LABEL,
}
