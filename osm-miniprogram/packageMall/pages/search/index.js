// Mall search page: keyword input + history chips + result list.
// (avoided via skill:async-sequence-guard-pattern on quick re-queries,
//  avoided via skill:wechat-miniprogram-search-clear-negative-event by explicit reset when input becomes empty)

const productApi = require('../../api/product')

const STORAGE_KEY = 'mall_search_history'
const MAX_HISTORY = 10
const DEBOUNCE_MS = 300

Page({
  data: {
    keyword: '',
    history: [],
    inResultMode: false,
    products: [],
    page: 1,
    limit: 20,
    hasMore: true,
    loading: false,
    showEmpty: false,
  },

  _seq: 0,
  _debounceTimer: null,

  onLoad() {
    this._loadHistory()
  },

  onUnload() {
    if (this._debounceTimer) clearTimeout(this._debounceTimer)
  },

  _loadHistory() {
    try {
      const arr = wx.getStorageSync(STORAGE_KEY) || []
      this.setData({ history: Array.isArray(arr) ? arr : [] })
    } catch (_) {
      this.setData({ history: [] })
    }
  },

  _persistHistory(kw) {
    const trimmed = (kw || '').trim()
    if (!trimmed) return
    let list = (this.data.history || []).filter(function (x) { return x !== trimmed })
    list.unshift(trimmed)
    if (list.length > MAX_HISTORY) list = list.slice(0, MAX_HISTORY)
    this.setData({ history: list })
    wx.setStorageSync(STORAGE_KEY, list)
  },

  onClearHistory() {
    this.setData({ history: [] })
    wx.removeStorageSync(STORAGE_KEY)
  },

  onInputChange(e) {
    const val = (e.detail.value || '')
    this.setData({ keyword: val })
    // If keyword cleared, reset result mode so history shows again.
    if (!val) {
      // avoided via skill:wechat-miniprogram-search-clear-negative-event
      this.setData({ inResultMode: false, products: [], showEmpty: false })
      if (this._debounceTimer) clearTimeout(this._debounceTimer)
      return
    }
    if (this._debounceTimer) clearTimeout(this._debounceTimer)
    this._debounceTimer = setTimeout(() => {
      this._search(val, true)
    }, DEBOUNCE_MS)
  },

  onInputConfirm(e) {
    const val = (e.detail.value || '').trim()
    if (!val) return
    this._search(val, true)
  },

  onTapHistory(e) {
    const kw = e.currentTarget.dataset.kw
    if (!kw) return
    this.setData({ keyword: kw })
    this._search(kw, true)
  },

  onTapClear() {
    this.setData({ keyword: '', inResultMode: false, products: [], showEmpty: false })
  },

  onTapCancel() {
    wx.navigateBack({ delta: 1 })
  },

  _search(kw, isFirstPage) {
    const trimmed = (kw || '').trim()
    if (!trimmed) return
    if (isFirstPage) {
      this._persistHistory(trimmed)
      this.setData({
        inResultMode: true,
        products: [],
        page: 1,
        hasMore: true,
        showEmpty: false,
      })
    }
    const mySeq = ++this._seq
    this.setData({ loading: true })
    productApi.search({
      keyword: trimmed,
      page: this.data.page,
      limit: this.data.limit,
    }).then((res) => {
      if (mySeq !== this._seq) return // stale
      const data = (res && res.data) || {}
      const list = Array.isArray(data.list) ? data.list : []
      const hasMore = !!data.has_more
      this.setData({
        products: isFirstPage ? list : this.data.products.concat(list),
        hasMore: hasMore,
        loading: false,
        showEmpty: isFirstPage && list.length === 0,
      })
    }).catch(() => {
      if (mySeq !== this._seq) return
      this.setData({ loading: false })
    })
  },

  onReachBottom() {
    if (!this.data.inResultMode || !this.data.hasMore || this.data.loading) return
    this.setData({ page: this.data.page + 1 })
    this._search(this.data.keyword, false)
  },

  onTapProduct(e) {
    const id = e.detail.id
    if (!id) return
    wx.navigateTo({ url: '/packageMall/pages/detail/index?id=' + id })
  },
})
