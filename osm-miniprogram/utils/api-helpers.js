/**
 * API 统一错误处理 & 响应归一化工具
 *
 * 解决两套 API 系统响应格式不一致的问题：
 * - 主 API:  res.err == 0 → 成功, res.msg → 错误提示
 * - MRZZ API: res.code == 200 → 成功, res.message → 错误提示
 *
 * 用法 1 — handleRes 快速判断:
 *   var r = handleRes(res)
 *   if (r.ok) { // r.data ... } else { app.myShowToast(r.msg) }
 *
 * 用法 2 — safeCall 自动兜底:
 *   safeCall(subapi.home.getList(params)).then(r => {
 *     if (!r.ok) return  // 已自动 toast
 *     // 使用 r.data
 *   })
 */

/**
 * 归一化 API 响应
 * @param {Object} res — 原始 API 响应
 * @returns {{ ok: boolean, data: any, msg: string, raw: Object }}
 */
function handleRes(res) {
  if (!res) return { ok: false, data: null, msg: '空响应', raw: res }

  // 主 API 格式: { err: 0, data: ..., msg: '...' }
  if (res.err !== undefined) {
    return {
      ok: res.err == 0,
      data: res.data,
      msg: res.msg || res.errMsg || '',
      raw: res
    }
  }

  // MRZZ API 格式: { code: 200, data: ..., message: '...' }
  if (res.code !== undefined) {
    return {
      ok: res.code == 200 || res.code == 1,
      data: res.data,
      msg: res.message || res.msg || '',
      raw: res
    }
  }

  // 未知格式 — 视为成功（兼容直接返回数据的接口）
  return { ok: true, data: res, msg: '', raw: res }
}

/**
 * 安全调用 API — 自动处理网络错误和业务错误提示
 * @param {Promise} promise — API 调用返回的 Promise
 * @param {Object} [options]
 * @param {boolean} [options.silent=false] — 静默模式，不弹错误提示
 * @param {string} [options.errorMsg] — 自定义网络错误提示文案
 * @returns {Promise<{ ok: boolean, data: any, msg: string, raw: Object }>}
 */
function safeCall(promise, options) {
  var opts = options || {}
  return promise.then(function (res) {
    var r = handleRes(res)
    if (!r.ok && !opts.silent) {
      wx.showToast({ title: r.msg || '操作失败', icon: 'none', duration: 2000 })
    }
    return r
  }).catch(function (err) {
    if (!opts.silent) {
      wx.showToast({
        title: opts.errorMsg || '网络异常，请重试',
        icon: 'none',
        duration: 2000
      })
    }
    return { ok: false, data: null, msg: '网络异常', err: err, raw: null }
  })
}

module.exports = {
  handleRes: handleRes,
  safeCall: safeCall
}
