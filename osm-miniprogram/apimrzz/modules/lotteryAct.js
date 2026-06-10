// refs ISSUE-167 转盘抽奖活动小程序端 API 模块
const mrzzApiPub = require('../apiPub')

const lotteryActApi = {
  /**
   * 拉活动配置 + 奖品池 + 9 格位映射
   * @param {string} activityId
   */
  getActivityDetail(activityId) {
    return mrzzApiPub.getAjax('post', 'api/zfs/lottery_activity_mp/getActivityDetail', {
      activity_id: activityId
    })
  },

  /**
   * 是否已领过本活动
   */
  isExistRecord(activityId, openid) {
    return mrzzApiPub.getAjax('post', 'api/zfs/lottery_activity_mp/isExistRecord', {
      activity_id: activityId,
      openid: openid
    })
  },

  /**
   * 抽奖出奖
   */
  getLotteryResult(activityId, openid) {
    return mrzzApiPub.getAjax('post', 'api/zfs/lottery_activity_mp/getLotteryResult', {
      activity_id: activityId,
      openid: openid
    })
  }
}

module.exports = lotteryActApi
