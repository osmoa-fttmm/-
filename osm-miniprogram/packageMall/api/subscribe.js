// Mall subscribe message acceptance report.
// Server persists granted template_ids per user per scene; reports are fire-and-forget (never blocks main flow).

const mrzzapi = require('../../apimrzz/mrzzapi')

const api = {
  // scene ∈ 'order_paid' | 'order_shipped' | 'order_verify_ready' | 'refund_approved'
  reportAcceptance(scene, acceptedTemplates) {
    return mrzzapi.post('/api/mall.subscribe/reportAcceptance', {
      scene: scene,
      accepted_templates: acceptedTemplates || [],
    })
  },
}

module.exports = api
