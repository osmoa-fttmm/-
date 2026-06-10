// Self-pickup verify code display. Big QR image + numeric code + store info.
// Uses the existing QrCode helper from packagePerson for consistency.

const orderApi = require('../../api/order')
// Reuse the proven qrcode helper from packagePerson (avoided via skill:debug-by-copying-working-sibling-intra-file)
const QrCode = require('../../../packagePerson/utils/qrcode')

Page({
  data: {
    orderNo: '',
    loading: true,
    order: null,
    verifyCode: '',
    canvasReady: false,
  },

  _rendered: false,

  onLoad(options) {
    const on = options && options.order_no
    if (!on) {
      wx.showToast({ title: '参数错误', icon: 'none' })
      return
    }
    this.setData({ orderNo: on })
    this._load()
  },

  onReady() {
    // Canvas node is available only after onReady; the render step waits on both
    // order data AND canvas readiness (avoided via skill:wechat-skeleton-canvas-onready-hoist).
    this.setData({ canvasReady: true })
    this._tryRender()
  },

  _load() {
    this.setData({ loading: true })
    orderApi.getDetail(this.data.orderNo).then((res) => {
      const data = (res && res.data) || {}
      const o = data.order || data || {}
      const code = o.verify_code || ''
      this.setData({
        order: o,
        verifyCode: code,
        loading: false,
      })
      this._tryRender()
    }).catch(() => {
      this.setData({ loading: false })
      wx.showToast({ title: '加载失败', icon: 'none' })
    })
  },

  _tryRender() {
    if (this._rendered) return
    if (!this.data.canvasReady) return
    if (!this.data.verifyCode) return
    const self = this
    wx.createSelectorQuery().in(this).select('#verifyCanvas').fields({ node: true, size: true }).exec(function (res) {
      const canvasNode = res[0] && res[0].node
      if (!canvasNode) return
      // eslint-disable-next-line no-new
      new QrCode('verifyCanvas', {
        canvas: canvasNode,
        text: self.data.verifyCode,
        width: 480,
        height: 480,
        padding: 20,
        correctLevel: QrCode.CorrectLevel.L,
      })
      self._rendered = true
    })
  },

  onCopyCode() {
    if (!this.data.verifyCode) return
    wx.setClipboardData({ data: this.data.verifyCode })
  },
})
