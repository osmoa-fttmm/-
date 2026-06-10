const mrzzApiPub = require('../apiPub')

const awardedRecordApi = {
  // 抽奖中奖列表分页查询（PHP 重做 Java awardedRecord/getPageList，refs ISSUE-173）
  // 返回 { err: 0, data: { list, total, pages, currpage, pagesize } } 与 Java 同形
  getPageList(params) {
    return mrzzApiPub.getAjax('post', 'api/miniprogram.awarded_record/get_page_list', params)
  },

  /**
   * Write-off (核销) an awarded record (replaces Java setAwardedRecordStatus)
   * @param {string} awardedId - awarded record id
   * @param {string} baOpenid  - 核销人 openid (writeOffOpenid)
   * @returns {Promise}
   *
   * Response format (PHP FastAdmin):
   *   Success: { code: 1, msg: "核销成功", data: {...} }
   *   Error:   { code: 0, msg: "error message" }
   *
   * Callers should check res.code === 1 (not res.err === 0 like Java)
   */
  writeoff(awardedId, baOpenid) {
    return mrzzApiPub.getAjax('post', 'api/zfs/awarded_record_api/writeoff', {
      awardedId: awardedId,
      baOpenid: baOpenid,
    })
  },
}

module.exports = awardedRecordApi
