const mrzzApiPub = require('../apiPub')

const exchangeGiftsApi = {
  // 礼品券列表分页查询（PHP 重做 Java exchangeGifts/getPageList，refs ISSUE-173）
  // 返回 { err: 0, data: { list, total, pages, currpage, pagesize } } 与 Java 同形
  // TP5 子目录路由用 dot 分隔，不是 slash
  getPageList(params) {
    return mrzzApiPub.getAjax('post', 'api/miniprogram.exchange_gifts/get_page_list', params)
  },

  /**
   * Add exchange gift record (replaces Java addExchangeGifts)
   * @param {string} fansId - user openid
   * @param {string} giftId - gift UUID
   * @returns {Promise}
   *
   * Response format (PHP FastAdmin):
   *   Success: { code: 1, msg: "兑换成功", data: { id, qr_code, ... } }
   *   Error:   { code: 0, msg: "error message" }
   *
   * Callers should check res.code === 1 (not res.err === 0 like Java)
   */
  addExchangeGifts(fansId, giftId) {
    return mrzzApiPub.getAjax('post', 'api/zfs/exchange_gifts_api/add', {
      fansId: fansId,
      giftId: giftId,
    })
  },

  /**
   * Write-off (核销) an exchange gift record (replaces Java setExchangeGifts)
   * @param {string} exchangeId - exchange record id
   * @param {string} baOpenid  - 核销人 openid (writeOffOpenid)
   * @returns {Promise}
   *
   * Response format (PHP FastAdmin):
   *   Success: { code: 1, msg: "核销成功", data: {...} }
   *   Error:   { code: 0, msg: "error message" }
   *
   * Callers should check res.code === 1 (not res.err === 0 like Java)
   */
  writeoff(exchangeId, baOpenid) {
    return mrzzApiPub.getAjax('post', 'api/zfs/exchange_gifts_api/writeoff', {
      exchangeId: exchangeId,
      baOpenid: baOpenid,
    })
  },
}

module.exports = exchangeGiftsApi
