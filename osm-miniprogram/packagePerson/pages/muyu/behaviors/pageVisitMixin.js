/**
 * 页面访问埋点 Mixin
 *
 * 由于 create.Page (Omix) 最终调用 Page()，而 Page 不支持 behaviors，
 * 所以采用 mixin 模式：将方法注入到页面 option 中。
 *
 * 用法：
 *   var pageVisitMixin = require('./behaviors/pageVisitMixin')
 *   create.Page(store, pageVisitMixin({
 *     data: { _pageName: 'index' },
 *     onShow() { this._startPageVisit(); ... },
 *     onHide() { this._reportPageVisit(); },
 *     onUnload() { this._reportPageVisit(); },
 *     ...
 *   }))
 *
 * 或者直接引入方法对象手动合并：
 *   var pageVisitMethods = require('./behaviors/pageVisitMixin').methods
 */
var mrzzapi = require('../../../../apimrzz/mrzzapi')

var methods = {
  /**
   * 开始记录页面访问时间，在 onShow 中调用
   */
  _startPageVisit: function() {
    this._pageStartTime = Date.now()
  },

  /**
   * 上报页面访问时长，在 onHide/onUnload 中调用
   */
  _reportPageVisit: function() {
    if (this._pageStartTime) {
      var duration = Math.floor((Date.now() - this._pageStartTime) / 1000)
      var activityId = ''
      if (this.data.gameConfig && this.data.gameConfig.id) {
        activityId = this.data.gameConfig.id
      } else if (this._currentActivityId) {
        activityId = this._currentActivityId
      }
      if (duration > 0 && activityId) {
        mrzzapi.muyu.addPageVisit({
          openid: this.store.data.userInfo.openid,
          activity_id: activityId,
          page_name: this.data._pageName || 'unknown',
          duration: duration
        })
      }
      this._pageStartTime = null
    }
  }
}

/**
 * 将埋点方法混入页面配置对象
 * @param {Object} option - 页面配置
 * @returns {Object} 混入后的页面配置
 */
function mixin(option) {
  for (var key in methods) {
    if (!option[key]) {
      option[key] = methods[key]
    }
  }
  return option
}

mixin.methods = methods

module.exports = mixin
