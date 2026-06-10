const mrzzApiPub = require('../apiPub')

const fansApi = {
  /**
   * Update fans store (replaces Java login + updateFansStore combo)
   * No more hardcoded credentials needed!
   *
   * @param {string} openid - user openid
   * @param {string} storeId - store UUID
   * @returns {Promise}
   */
  updateStore(openid, storeId) {
    return mrzzApiPub.getAjax('post', 'api/zfs/fans/updateStore', {
      openid: openid,
      storeId: storeId,
    })
  },
}

module.exports = fansApi
