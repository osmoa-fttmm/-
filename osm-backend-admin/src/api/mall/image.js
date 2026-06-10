/**
 * Mall - Image asset library API wrappers (PHP backend `mall.admin.image.*`)
 * Endpoint base: mrzzUrl (see settings.js). All fields snake_case.
 * Response shape: { code: 1 success / 0 error, msg, data }
 *
 * Note: Upload uses multipart/form-data via a dedicated helper to avoid polluting
 * the axios common instance. See mallImageUpload() below.
 */
import mrzzapiCM from '@/api/mrzzapiCommon'

const base = 'mall.admin.image'

// Multipart upload: backend stores file in OSS under `mall/` prefix and writes
// osm_mall_image_asset row. Caller passes a FormData with { file, usage?, source? }.
function uploadMallImage(formData) {
  const token = document.cookie.replace(/(?:(?:^|.*;\s*)Mrzz-Token\s*=\s*([^;]*).*$)|^.*$/, '$1')
  return mrzzapiCM.ajax({
    method: 'post',
    url: `${base}/upload`,
    data: formData,
    headers: {
      'Token': token,
      'Content-Type': 'multipart/form-data'
    }
  }).then((res) => res.data)
}

export default {
  getList: (params) => mrzzapiCM.getAjax('post', `${base}/list`, params),
  upload: uploadMallImage,
  delete: (params) => mrzzapiCM.getAjax('post', `${base}/delete`, params)
}
