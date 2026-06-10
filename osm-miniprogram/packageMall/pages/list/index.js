// Mall product list: dual-mode (waterfall 2-col vs list) + sort tabs + search/category entries.
// Uses skill:async-sequence-guard-pattern to prevent stale responses when users
// rapidly switch sort order. Uses skill:wechat-page-lifecycle-double-call to avoid
// duplicate loads between onLoad and onShow.

const productApi = require('../../api/product')

Page({
  data: {
    // UI state
    viewMode: 'waterfall', // 'waterfall' | 'list'
    sortBy: 'default',
    keyword: '',

    // Data
    leftCol: [],
    rightCol: [],
    listItems: [],

    // Pagination
    page: 1,
    limit: 20,
    hasMore: true,
    total: 0,

    // Loading
    loading: false,
    refreshing: false,
    showEmpty: false,
  },

  // Sequence guard — only the latest request's response is accepted
  _reqSeq: 0,
  // Waterfall column height tracking (rpx scale)
  _leftH: 0,
  _rightH: 0,
  // Guard: do not re-trigger load in onShow right after onLoad
  _hasLoaded: false,

  onLoad(options) {
    if (options && options.keyword) {
      this.setData({ keyword: options.keyword })
    }
    this._hasLoaded = true
    this._reload()
  },

  onShow() {
    // avoided via skill:wechat-page-lifecycle-double-call
    // onShow runs AFTER onLoad on first mount; onLoad already kicked off _reload.
    // Subsequent navigations back to this page intentionally reuse existing data
    // (avoided via skill:wechat-miniprogram-onshow-refresh-strategy — no blind refetch).
  },

  onPullDownRefresh() {
    this.setData({ refreshing: true })
    this._reload().then(() => {
      wx.stopPullDownRefresh()
      this.setData({ refreshing: false })
    }).catch(() => {
      wx.stopPullDownRefresh()
      this.setData({ refreshing: false })
    })
  },

  onReachBottom() {
    if (!this.data.hasMore || this.data.loading) return
    this._loadMore()
  },

  // ===== View mode =====
  onSwitchView() {
    const next = this.data.viewMode === 'waterfall' ? 'list' : 'waterfall'
    this.setData({ viewMode: next })
    // reflow: redistribute items into columns when switching to waterfall
    if (next === 'waterfall') {
      this._redistribute(this.data.listItems)
    }
  },

  // ===== Sort =====
  onSortChange(e) {
    const sortBy = e.detail.sort_by || 'default'
    if (sortBy === this.data.sortBy) return
    this.setData({ sortBy: sortBy })
    this._reload()
  },

  // ===== Navigation =====
  onGoSearch() {
    wx.navigateTo({ url: '/packageMall/pages/search/index' })
  },
  onGoCategory() {
    wx.navigateTo({ url: '/packageMall/pages/category/index' })
  },
  onGoCart() {
    wx.navigateTo({ url: '/packageMall/pages/cart/index' })
  },
  onTapProduct(e) {
    const id = e.detail.id
    if (!id) return
    wx.navigateTo({ url: '/packageMall/pages/detail/index?id=' + id })
  },

  // ===== Data loading =====
  _reload() {
    this.setData({
      page: 1,
      hasMore: true,
      leftCol: [],
      rightCol: [],
      listItems: [],
      showEmpty: false,
    })
    this._leftH = 0
    this._rightH = 0
    return this._fetch(true)
  },

  _loadMore() {
    this.setData({ page: this.data.page + 1 })
    return this._fetch(false)
  },

  _fetch(isFirstPage) {
    if (this.data.loading) return Promise.resolve()
    this.setData({ loading: true })
    // Sequence guard — any in-flight request older than this one is discarded.
    const mySeq = ++this._reqSeq
    const params = {
      sort_by: this.data.sortBy,
      keyword: this.data.keyword || '',
      page: this.data.page,
      limit: this.data.limit,
    }
    return productApi.getList(params).then((res) => {
      if (mySeq !== this._reqSeq) return // stale response → drop
      // TP5 FastAdmin success code is 1 (avoided via skill:fastadmin-tp8-response-code-inversion)
      const ok = res && (res.code === 1 || res.code === 0 && res.data) // defensive
      if (!ok) {
        this.setData({ loading: false })
        return
      }
      const data = res.data || {}
      const list = Array.isArray(data.list) ? data.list : []
      const total = Number(data.total || 0)
      const hasMore = !!data.has_more

      if (this.data.viewMode === 'waterfall') {
        this._distribute(list, isFirstPage)
      }
      const allListItems = isFirstPage ? list : this.data.listItems.concat(list)
      this.setData({
        listItems: allListItems,
        total: total,
        hasMore: hasMore,
        loading: false,
        showEmpty: isFirstPage && list.length === 0,
      })
    }).catch(() => {
      if (mySeq !== this._reqSeq) return
      this.setData({ loading: false })
    })
  },

  // ===== Waterfall column distribution =====
  // Approximate height per item = image (square, card width) + body (~180rpx).
  // Measured in rpx; ratio-only — absolute unit cancels out when comparing cols.
  _distribute(newList, isFirstPage) {
    let left = isFirstPage ? [] : this.data.leftCol.slice()
    let right = isFirstPage ? [] : this.data.rightCol.slice()
    let lh = isFirstPage ? 0 : this._leftH
    let rh = isFirstPage ? 0 : this._rightH
    // card width = (screen - 2*padding - gap) / 2 ≈ (750 - 48 - 16) / 2 = 343rpx
    const cardW = 343
    for (const p of newList) {
      // Waterfall uses square image per design; height ≈ cardW + 180 body
      const h = cardW + 180
      if (lh <= rh) {
        left.push(p)
        lh += h
      } else {
        right.push(p)
        rh += h
      }
    }
    this._leftH = lh
    this._rightH = rh
    this.setData({ leftCol: left, rightCol: right })
  },

  _redistribute(items) {
    this._leftH = 0
    this._rightH = 0
    this.setData({ leftCol: [], rightCol: [] })
    this._distribute(items || [], true)
  },
})
