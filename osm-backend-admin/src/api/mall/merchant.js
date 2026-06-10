/**
 * Mall - Merchant registry API wrappers (ISSUE-105).
 * Endpoint base (admin): mall.admin.merchant.*     (Mrzz-Token required)
 * Endpoint base (public): mall.merchant.*          (no auth, options only)
 *
 * All fields snake_case. Response shape: { code: 1 success / 0 error, msg, data }
 */
import mrzzapiCM from '@/api/mrzzapiCommon'

const base = 'mall.admin.merchant'
const publicBase = 'mall.merchant'

// Multipart upload for cert / key / platform_cert PEM files.
function uploadCert(formData) {
  const token = document.cookie.replace(/(?:(?:^|.*;\s*)Mrzz-Token\s*=\s*([^;]*).*$)|^.*$/, '$1')
  return mrzzapiCM.ajax({
    method: 'post',
    url: `${base}/uploadCert`,
    data: formData,
    headers: {
      'Token': token,
      'Content-Type': 'multipart/form-data'
    }
  }).then((res) => res.data)
}

export default {
  // Paged list with filters: page, pageSize, keyword, status, default_pay_channel
  getList: (params) => mrzzapiCM.getAjax('post', `${base}/list`, params),
  // Single detail by id
  detail: (params) => mrzzapiCM.getAjax('post', `${base}/detail`, params),
  // Create or update — backend decides by presence of id
  save: (params) => {
    const path = params && params.id ? `${base}/update` : `${base}/create`
    return mrzzapiCM.getAjax('post', path, params)
  },
  // Soft delete (rejected if any enabled product bound)
  delete: (params) => mrzzapiCM.getAjax('post', `${base}/delete`, params),
  // Toggle status (status: 0 disabled / 1 enabled)
  toggleStatus: (params) => mrzzapiCM.getAjax('post', `${base}/toggleStatus`, params),
  // Upload cert PEM file (multipart)
  uploadCert,
  // Public: enabled merchant options for dropdowns (no auth)
  getOptions: () => mrzzapiCM.getAjax('post', `${publicBase}/getOptions`, {})
}
