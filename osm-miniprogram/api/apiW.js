/**
 * API 接口聚合文件
 * 各域接口已拆分到 api/modules/ 目录下的独立文件
 */

const homeApi = require('./modules/home.js')
const activityApi = require('./modules/activity.js')
const brandApi = require('./modules/brand.js')
const personalApi = require('./modules/personal.js')
const integralApi = require('./modules/integral.js')
const analysisApi = require('./modules/analysis.js')
const saleActApi = require('./modules/saleAct.js')
const gameApi = require('./modules/game.js')
const commonApi = require('./modules/common.js')
const subscribeApi = require('./modules/subscribe.js')
const trainApi = require('./modules/train.js')

var subapi = {
  ...homeApi,
  ...activityApi,
  ...brandApi,
  ...personalApi,
  ...integralApi,
  ...analysisApi,
  ...saleActApi,
  ...gameApi,
  ...commonApi,
  ...subscribeApi,
  ...trainApi
}

module.exports = subapi