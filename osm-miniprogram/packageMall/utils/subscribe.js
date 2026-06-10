// requestSubscribeMessage helper. Never blocks main flow; users who refuse
// or ops who haven't configured templates still proceed normally.
//
// Per §5.7 — once templates are applied, only `subscribe-template.js` needs updating.

const { SUBSCRIBE_TEMPLATES, buildTemplateList } = require('../config/subscribe-template')
const subscribeApi = require('../api/subscribe')

function requestSubscribe(scenes) {
  const tmplIds = buildTemplateList(scenes)
  // Guard: when all templates are still TODO_* placeholders the array is empty;
  // skip the wx call entirely (passing [] would raise errno 20001).
  if (tmplIds.length === 0) {
    return Promise.resolve({ accepted: [], skipped: true })
  }
  return new Promise(function (resolve) {
    wx.requestSubscribeMessage({
      tmplIds: tmplIds,
      success: function (res) {
        const accepted = scenes.filter(function (s) {
          return res[SUBSCRIBE_TEMPLATES[s]] === 'accept'
        })
        // Fire-and-forget acceptance report. Errors get warned, never rethrown.
        if (accepted.length > 0) {
          subscribeApi
            .reportAcceptance(scenes[0] || 'order_paid', accepted)
            .catch(function (err) {
              // eslint-disable-next-line no-console
              console.warn('[mall] subscribe report failed', err)
            })
        }
        resolve({ accepted: accepted, skipped: false })
      },
      fail: function () {
        // User refused or wx popup closed; never block the main flow.
        resolve({ accepted: [], skipped: false })
      },
    })
  })
}

module.exports = {
  requestSubscribe: requestSubscribe,
}
