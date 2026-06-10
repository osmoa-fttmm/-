/**
 * Mall - Product API wrappers (PHP backend `mall.admin.product.*`)
 * Endpoint base: mrzzUrl (see settings.js). All fields snake_case.
 * Response shape: { code: 1 success / 0 error, msg, data }
 */
import mrzzapiCM from '@/api/mrzzapiCommon'

const base = 'mall.admin.product'

export default {
  // Paged list with filters: page, limit, keyword, category_id, merchant_code, status
  getList: (params) => mrzzapiCM.getAjax('post', `${base}/list`, params),
  // Full detail by id (includes images, rich text, subscribe config)
  detail: (params) => mrzzapiCM.getAjax('post', `${base}/detail`, params),
  // Create or update: backend decides by presence of id
  save: (params) => {
    const path = params && params.id ? `${base}/update` : `${base}/create`
    return mrzzapiCM.getAjax('post', path, params)
  },
  // Soft delete
  delete: (params) => mrzzapiCM.getAjax('post', `${base}/delete`, params),
  // Toggle single product shelf status (status: 0 off / 1 on)
  toggleStatus: (params) => mrzzapiCM.getAjax('post', `${base}/toggleShelf`, params),
  // Batch shelf ops: { ids: [], status: 0/1 }
  batchToggleShelf: (params) => mrzzapiCM.getAjax('post', `${base}/batchToggleShelf`, params),
  batchOnSale: (ids) => mrzzapiCM.getAjax('post', `${base}/batchToggleShelf`, { ids, status: 1 }),
  batchOffSale: (ids) => mrzzapiCM.getAjax('post', `${base}/batchToggleShelf`, { ids, status: 0 })
}
