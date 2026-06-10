/**
 * Mall - Category API wrappers (PHP backend `mall.admin.category.*`)
 * Endpoint base: mrzzUrl (see settings.js). All fields snake_case.
 * Response shape: { code: 1 success / 0 error, msg, data }
 */
import mrzzapiCM from '@/api/mrzzapiCommon'

const base = 'mall.admin.category'

export default {
  // List all categories (flat, sorted). Optional filter: status, parent_id, keyword
  list: (params) => mrzzapiCM.getAjax('post', `${base}/list`, params),
  // Tree view for cascader (level 1 -> level 2 children)
  tree: (params) => mrzzapiCM.getAjax('post', `${base}/tree`, params),
  // Create or update category. If id is present -> update, else -> create
  save: (params) => {
    const path = params && params.id ? `${base}/update` : `${base}/create`
    return mrzzapiCM.getAjax('post', path, params)
  },
  // Soft delete category
  delete: (params) => mrzzapiCM.getAjax('post', `${base}/delete`, params),
  // Batch sort update (optional; if backend not yet implemented, resort via save per row)
  sort: (params) => mrzzapiCM.getAjax('post', `${base}/sort`, params)
}
