/**
 * Mall - Refund API wrappers (PHP backend `mall.admin.refund.*`)
 * Endpoint base: mrzzUrl (see settings.js). All fields snake_case.
 * Response shape: { code: 1 success / 0 error, msg, data }
 *
 * HARD CONSTRAINT (2026-04-20 user decision §14):
 * Full-amount refund only. NEVER send `refund_amount` in approve payload.
 */
import mrzzapiCM from '@/api/mrzzapiCommon'

const base = 'mall.admin.refund'

export default {
  // Paged list. Filters: page, limit, status, merchant_code, order_no, begin_at, end_at
  getList: (params) => mrzzapiCM.getAjax('post', `${base}/list`, params),
  // Full detail by refund_no
  detail: (params) => mrzzapiCM.getAjax('post', `${base}/getDetail`, params),
  // Approve (triggers PayDriver::refund in backend; amount is read from order.amount server-side)
  approve: (params) => mrzzapiCM.getAjax('post', `${base}/approve`, params),
  // Reject with admin_remark required
  reject: (params) => mrzzapiCM.getAjax('post', `${base}/reject`, params)
}
