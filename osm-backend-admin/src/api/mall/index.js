/**
 * Mall API aggregate entry.
 * Usage:
 *   import mall from '@/api/mall'
 *   mall.product.getList({ page: 1, limit: 10 })
 *
 * Why isolated module: backend endpoints live on PHP (mrzz), so they must go
 * through mrzzapiCommon. See src/api/mall/*.js for each sub-module.
 */
import category from './category'
import product from './product'
import order from './order'
import refund from './refund'
import image from './image'
import merchant from './merchant'

export default {
  category,
  product,
  order,
  refund,
  image,
  merchant
}

// Shared business constants (single source of truth across mall pages).
// Mirror the backend enumerations so there is no hidden drift.

// @deprecated — legacy hard-coded merchant options, retained as fallback only.
// Use fetchMerchantOptions() to pull live options from the backend registry.
// Kept for offline builds / API outages (never spontaneously drift from the
// backend because seed mirrors this exact list at ISSUE-105 DDL time).
export const MERCHANT_OPTIONS = Object.freeze([
  { value: 'chengdu', label: '成都' },
  { value: 'dezhou', label: '德州' },
  { value: 'dezhouqyjcss', label: '德州青年家' },
  { value: 'jinan', label: '济南' },
  { value: 'lianyungang', label: '连云港' },
  { value: 'weifang', label: '潍坊' }
])

// --------------------------------------------------------------------------
// Runtime merchant options — pulled from backend registry once per session
// so ProductForm / product list / order list all stay in sync with DB state.
// Falls back to MERCHANT_OPTIONS only on API failure (network / 500).
// --------------------------------------------------------------------------
let _merchantOptionsCache = null
let _merchantOptionsPromise = null

export function fetchMerchantOptions(force = false) {
  if (!force && _merchantOptionsCache) {
    return Promise.resolve(_merchantOptionsCache)
  }
  if (_merchantOptionsPromise) return _merchantOptionsPromise
  _merchantOptionsPromise = merchant.getOptions()
    .then((res) => {
      _merchantOptionsPromise = null
      if (res && Number(res.code) === 1 && res.data && Array.isArray(res.data.list)) {
        _merchantOptionsCache = res.data.list.map((o) => ({
          value: o.value,
          label: o.label,
          short: o.short,
          default_pay_channel: o.default_pay_channel
        }))
        return _merchantOptionsCache
      }
      // API returned but unexpected shape — fall back without caching (retry later)
      return MERCHANT_OPTIONS.slice()
    })
    .catch(() => {
      _merchantOptionsPromise = null
      return MERCHANT_OPTIONS.slice()
    })
  return _merchantOptionsPromise
}

export function invalidateMerchantOptionsCache() {
  _merchantOptionsCache = null
  _merchantOptionsPromise = null
}

// delivery_type bitmask (product scope; order scope is single-value pickup/express).
// bit0 pickup (1), bit1 express (2), both = 3
export const DELIVERY_BIT_PICKUP = 1
export const DELIVERY_BIT_EXPRESS = 2

export const DELIVERY_OPTIONS = Object.freeze([
  { value: DELIVERY_BIT_PICKUP, label: '自提' },
  { value: DELIVERY_BIT_EXPRESS, label: '快递' }
])

// order.status full enum
export const ORDER_STATUS_OPTIONS = Object.freeze([
  { value: 'unpaid', label: '待支付', color: '#E6A23C' },
  { value: 'paid_pending_ship', label: '待发货', color: '#409EFF' },
  { value: 'paid_pending_verify', label: '待核销', color: '#409EFF' },
  { value: 'shipped', label: '已发货', color: '#67C23A' },
  { value: 'verified', label: '已核销', color: '#67C23A' },
  { value: 'completed', label: '已完成', color: '#909399' },
  { value: 'cancelled', label: '已取消', color: '#909399' },
  { value: 'refunding', label: '退款中', color: '#F56C6C' },
  { value: 'refunded', label: '已退款', color: '#F56C6C' }
])

// refund.status enum
export const REFUND_STATUS_OPTIONS = Object.freeze([
  { value: 'applying', label: '审批中', color: '#E6A23C' },
  { value: 'approved', label: '已通过', color: '#409EFF' },
  { value: 'rejected', label: '已驳回', color: '#909399' },
  { value: 'refunding', label: '退款中', color: '#409EFF' },
  { value: 'refunded', label: '已退款', color: '#67C23A' },
  { value: 'failed', label: '退款失败', color: '#F56C6C' }
])

// Helper lookup: value -> label
export const buildLookup = (options) => {
  const m = {}
  options.forEach((o) => { m[o.value] = o.label })
  return m
}

export const MERCHANT_LABEL = buildLookup(MERCHANT_OPTIONS)
export const ORDER_STATUS_LABEL = buildLookup(ORDER_STATUS_OPTIONS)
export const ORDER_STATUS_COLOR = (() => {
  const m = {}
  ORDER_STATUS_OPTIONS.forEach((o) => { m[o.value] = o.color })
  return m
})()
export const REFUND_STATUS_LABEL = buildLookup(REFUND_STATUS_OPTIONS)
export const REFUND_STATUS_COLOR = (() => {
  const m = {}
  REFUND_STATUS_OPTIONS.forEach((o) => { m[o.value] = o.color })
  return m
})()

// delivery_type bitmask translation for product display (both-support)
export const deliveryTypeText = (bitmask) => {
  const b = Number(bitmask) || 0
  const parts = []
  if (b & DELIVERY_BIT_PICKUP) parts.push('自提')
  if (b & DELIVERY_BIT_EXPRESS) parts.push('快递')
  return parts.length ? parts.join(' / ') : '-'
}
