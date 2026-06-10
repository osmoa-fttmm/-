// Mall category page: left vertical tabs (level-1 only per §17) + right 2-col grid.
// Sequence guard on both tree load and per-category list fetch.
// (avoided via skill:async-sequence-guard-pattern)

const categoryApi = require('../../api/category')
const productApi = require('../../api/product')

Page({
  data: {
    categories: [],
    activeId: null,
    activeName: '',

    products: [],
    page: 1,
    limit: 20,
    hasMore: true,
    loading: false,
    loadingTree: true,
    showEmpty: false,
  },

  _listSeq: 0,

  onLoad() {
    this._loadTree()
  },

  _loadTree() {
    categoryApi.getTree().then((res) => {
      const list = (res && res.data && res.data.list) ? res.data.list : []
      if (list.length === 0) {
        this.setData({ categories: [], loadingTree: false, showEmpty: true })
        return
      }
      const first = list[0]
      this.setData({
        categories: list,
        activeId: first.id,
        activeName: first.name,
        loadingTree: false,
      })
      this._reloadList()
    }).catch(() => {
      this.setData({ loadingTree: false, showEmpty: true })
    })
  },

  onSelectCategory(e) {
    const id = e.currentTarget.dataset.id
    const name = e.currentTarget.dataset.name || ''
    if (id === this.data.activeId) return
    this.setData({ activeId: id, activeName: name })
    this._reloadList()
  },

  _reloadList() {
    this.setData({
      products: [],
      page: 1,
      hasMore: true,
      showEmpty: false,
    })
    this._fetchList(true)
  },

  _fetchList(isFirstPage) {
    if (this.data.loading) return
    this.setData({ loading: true })
    const mySeq = ++this._listSeq
    productApi.getList({
      category_id: this.data.activeId,
      sort_by: 'default',
      page: this.data.page,
      limit: this.data.limit,
    }).then((res) => {
      if (mySeq !== this._listSeq) return // stale; user switched category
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
      if (mySeq !== this._listSeq) return
      this.setData({ loading: false })
    })
  },

  onReachBottom() {
    if (!this.data.hasMore || this.data.loading) return
    this.setData({ page: this.data.page + 1 })
    this._fetchList(false)
  },

  onTapProduct(e) {
    const id = e.detail.id
    if (!id) return
    wx.navigateTo({ url: '/packageMall/pages/detail/index?id=' + id })
  },
})
