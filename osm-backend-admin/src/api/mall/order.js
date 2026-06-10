/**
 * Mall - Order API wrappers (PHP backend `mall.admin.order.*`)
 * Endpoint base: mrzzUrl (see settings.js). All fields snake_case.
 * Response shape: { code: 1 success / 0 error, msg, data }
 */
import mrzzapiCM from '@/api/mrzzapiCommon'

const base = 'mall.admin.order'

export default {
  // Paged list with filters: page, limit, keyword, merchant_code, status, delivery_type, begin_at, end_at
  getList: (params) => mrzzapiCM.getAjax('post', `${base}/list`, params),
  // Full order detail by order_no
  detail: (params) => mrzzapiCM.getAjax('post', `${base}/getDetail`, params),
  // Ship order (express_company + express_no). Only valid for PAID_PENDING_SHIP.
  ship: (params) => mrzzapiCM.getAjax('post', `${base}/ship`, params),
  // Staff-side verify (store employee scanning verify_code). Optional admin action.
  verify: (params) => mrzzapiCM.getAjax('post', `${base}/verify`, params),
  // Dev/QA tool: trigger mock paid notify for pay_channel=mock orders
  triggerMockPaid: (params) => mrzzapiCM.getAjax('post', `${base}/triggerMockPaid`, params)
}
