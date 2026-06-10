// Mall product detail page: carousel + title/price/sales + delivery-type readout
// + rich detail (wxParse) + bottom add-to-cart / buy-now action bar.

const productApi = require('../../api/product')
const cartApi = require('../../api/cart')
const { fmtPrice, fmtSales, deliveryTypeText } = require('../../utils/format')
// wxParse lives in the main package; relative import works from subpackage at compile time.
const WxParse = require('../../../wxParse/wxParse.js')

Page({
  data: {
    id: null,
    loading: true,
    product: null,
    priceStr: '0.00',
    marketPriceStr: '',
    salesStr: '0',
    deliveryText: '',
    images: [],
    swiperIndex: 0,
  },

  onLoad(options) {
    const id = options && options.id
    if (!id) {
      wx.showToast({ title: '参数错误', icon: 'none' })
      return
    }
    this.setData({ id: id })
    this._load()
  },

  _load() {
    this.setData({ loading: true })
    productApi.getDetail(this.data.id).then((res) => {
      const data = (res && res.data) || {}
      const p = data || {}
      const imgs = Array.isArray(p.images) && p.images.length
        ? p.images
        : (p.cover_image ? [p.cover_image] : [])
      this.setData({
        product: p,
        images: imgs,
        priceStr: fmtPrice(p.price),
        marketPriceStr: p.market_price ? fmtPrice(p.market_price) : '',
        salesStr: fmtSales(p.sales),
        deliveryText: deliveryTypeText(p.delivery_type),
        loading: false,
      })
      // Parse rich HTML after data arrives (wxParse writes into data.richContent).
      if (p.detail_rich_text) {
        WxParse.wxParse('richContent', 'html', p.detail_rich_text, this, 5)
      }
    }).catch(() => {
      this.setData({ loading: false })
      wx.showToast({ title: '加载失败，请重试', icon: 'none' })
    })
  },

  onSwiperChange(e) {
    this.setData({ swiperIndex: e.detail.current })
  },

  onPreviewImage() {
    if (!this.data.images.length) return
    wx.previewImage({
      current: this.data.images[this.data.swiperIndex] || this.data.images[0],
      urls: this.data.images,
    })
  },

  onAddToCart() {
    if (!this.data.product) return
    cartApi.add({
      product_id: this.data.product.id,
      quantity: 1,
    }).then((res) => {
      const ok = res && (res.code === 1)
      wx.showToast({
        title: ok ? '已加入购物车' : ((res && res.msg) || '加入失败'),
        icon: ok ? 'success' : 'none',
      })
    }).catch((err) => {
      wx.showToast({ title: (err && err.msg) || '加入失败', icon: 'none' })
    })
  },

  onBuyNow() {
    if (!this.data.product) return
    const productId = this.data.product.id
    // Pass quick_buy params via page param. Confirm page handles quick_buy vs cart flow.
    wx.navigateTo({
      url: '/packageMall/pages/confirm/index?quick_buy_product_id=' + productId + '&quick_buy_quantity=1'
    })
  },

  onGoCart() {
    wx.navigateTo({ url: '/packageMall/pages/cart/index' })
  },

  onShareAppMessage() {
    const p = this.data.product || {}
    return {
      title: p.title || '珍选商城',
      path: '/packageMall/pages/detail/index?id=' + (p.id || ''),
      imageUrl: p.cover_image || '',
    }
  },

  onShareTimeline() {
    const p = this.data.product || {}
    return {
      title: p.title || '珍选商城',
      query: 'id=' + (p.id || ''),
      imageUrl: p.cover_image || '',
    }
  },
})
