const mrzzApiPub = require('../apiPub')

/**
 * Fans Store Align (登录时门店校正)
 * 替代 Java fans/updateFans 的"自动门店派发"分支：
 *   - POS belong_counter_code 对应实体店 → URL storeId 实体店 → fallback 800fd...
 *   - 仅在 fans.store_id 空 / 当前门店 is_offline=2 时介入
 *   - target == current → noop
 *
 * 后端：mrzz.osmyxy.com TP5
 * Endpoint: POST /api/zfs/fans_store_align/run
 *
 * Response:
 *   Success: { code:1, msg:'ok', data:{ changed, source, fromStoreId, fromIsOffline,
 *                                       toStoreId, toStoreName, toIsOffline, fans } }
 *   Error:   { code:0, msg:'...' }
 */
const fansStoreAlignApi = {
  run({ openid, urlStoreId = '' } = {}) {
    return mrzzApiPub.getAjax('post', 'api/zfs/fans_store_align/run', {
      openid: openid,
      urlStoreId: urlStoreId,
    })
  },
}

module.exports = fansStoreAlignApi
