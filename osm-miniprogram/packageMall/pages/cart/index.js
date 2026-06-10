// Mall cart page: merchant-grouped items + per-item qty steppers + global check-all.
// Shows cross-merchant split notice when 2+ merchants are selected.
// (avoided via skill:wechat-miniprogram-onshow-refresh-strategy — reloads only on explicit actions)

const cartApi = require('../../api/cart')
const { fmtPrice } = require('../../utils/format')

Page({
  data: {
    groups: [], // [{ merchant_code, merchant_name, items[], allSelected, subtotalStr }]
    totalAmountStr: '0.00',
    totalCount: 0,
    splitCount: 0,
    allSelected: false,
    editMode: false,
    loading: true,
    showEmpty: false,
  },

  onLoad() {
    this._load()
  },

  onShow() {
    // Re-sync when user returns from detail/confirm (add / order-submitted invalidations).
    // Skip on the very first onShow right after onLoad to avoid duplicate fetch.
    // (avoided via skill:wechat-page-lifecycle-double-call + skill:wechat-miniprogram-onshow-refresh-strategy)
    if (this._hasLoadedOnce) {
      this._load()
    }
    this._hasLoadedOnce = true
  },

  onPullDownRefresh() {
    this._load().then(() => wx.stopPullDownRefresh()).catch(() => wx.stopPullDownRefresh())
  },

  _load() {
    this.setData({ loading: true })
    return cartApi.getList().then((res) => {
      const data = (res && res.data) || {}
      // 后端返回 data.list（不是 data.groups），item key 为 cart_id（不是 id）
      const raw = Array.isArray(data.list) ? data.list : (Array.isArray(data.groups) ? data.groups : [])
      const groups = raw.map((g) => this._normalizeGroup(g))
      this._refreshTotals(groups)
      this.setData({
        groups: groups,
        loading: false,
        showEmpty: groups.length === 0,
      })
    }).catch(() => {
      this.setData({ loading: false, showEmpty: true })
    })
  },

  _normalizeGroup(g) {
    // 后端 item.cart_id 映射为前端统一 id（dataset / findItem / toggleSelected 均按 id 匹配）
    const items = Array.isArray(g.items) ? g.items.map((it) => Object.assign({}, it, {
      id: it.cart_id != null ? it.cart_id : it.id,
      selected: !!it.selected,
      quantity: Number(it.quantity || 1),
      priceStr: fmtPrice(it.price),
    })) : []
    const allSelected = items.length > 0 && items.every((x) => x.selected)
    return {
      merchant_code: g.merchant_code,
      merchant_name: g.merchant_name || g.merchant_code,
      items: items,
      allSelected: allSelected,
      subtotalStr: '0.00',
    }
  },

  // ===== Totals =====
  _refreshTotals(groupsArg) {
    const groups = groupsArg || this.data.groups
    let grandTotal = 0
    let totalCount = 0
    let splitCount = 0
    const patched = groups.map((g) => {
      let subtotal = 0
      let selectedCount = 0
      g.items.forEach((it) => {
        if (it.selected) {
          subtotal += Number(it.price || 0) * Number(it.quantity || 0)
          selectedCount += 1
          totalCount += Number(it.quantity || 0)
        }
      })
      if (selectedCount > 0) splitCount += 1
      grandTotal += subtotal
      return Object.assign({}, g, {
        subtotalStr: fmtPrice(subtotal),
        allSelected: g.items.length > 0 && g.items.every((x) => x.selected),
      })
    })
    const allSelected = patched.length > 0 && patched.every((g) => g.allSelected)
    this.setData({
      groups: patched,
      totalAmountStr: fmtPrice(grandTotal),
      totalCount: totalCount,
      splitCount: splitCount,
      allSelected: allSelected,
    })
  },

  // ===== Selection toggles =====
  onToggleItem(e) {
    const mc = e.currentTarget.dataset.mc
    const id = e.currentTarget.dataset.id
    const groups = this.data.groups.map((g) => {
      if (g.merchant_code !== mc) return g
      return Object.assign({}, g, {
        items: g.items.map((it) => it.id === id ? Object.assign({}, it, { selected: !it.selected }) : it),
      })
    })
    this.setData({ groups: groups })
    this._refreshTotals(groups)
    // Fire-and-forget sync to server; UI already optimistically updated.
    const target = this._findItem(groups, mc, id)
    if (target) {
      cartApi.toggleSelected(id, target.selected).catch(() => {})
    }
  },

  onToggleGroup(e) {
    const mc = e.detail.merchant_code
    const nextSelected = !!e.detail.selected
    const groups = this.data.groups.map((g) => {
      if (g.merchant_code !== mc) return g
      return Object.assign({}, g, {
        items: g.items.map((it) => Object.assign({}, it, { selected: nextSelected })),
      })
    })
    this.setData({ groups: groups })
    this._refreshTotals(groups)
    // Sync all items in group
    const target = groups.find((g) => g.merchant_code === mc)
    if (target) {
      Promise.all(target.items.map((it) => cartApi.toggleSelected(it.id, nextSelected))).catch(() => {})
    }
  },

  onToggleAll() {
    const next = !this.data.allSelected
    const groups = this.data.groups.map((g) => Object.assign({}, g, {
      items: g.items.map((it) => Object.assign({}, it, { selected: next })),
    }))
    this.setData({ groups: groups })
    this._refreshTotals(groups)
    // Sync in background
    const allItems = []
    groups.forEach((g) => g.items.forEach((it) => allItems.push(it.id)))
    Promise.all(allItems.map((id) => cartApi.toggleSelected(id, next))).catch(() => {})
  },

  _findItem(groups, mc, id) {
    const g = groups.find((x) => x.merchant_code === mc)
    if (!g) return null
    return g.items.find((x) => x.id === id) || null
  },

  // ===== Quantity =====
  onQtyMinus(e) {
    const mc = e.currentTarget.dataset.mc
    const id = e.currentTarget.dataset.id
    const item = this._findItem(this.data.groups, mc, id)
    if (!item || item.quantity <= 1) return
    this._updateQty(mc, id, item.quantity - 1)
  },
  onQtyPlus(e) {
    const mc = e.currentTarget.dataset.mc
    const id = e.currentTarget.dataset.id
    const item = this._findItem(this.data.groups, mc, id)
    if (!item) return
    // stock guard — backend is authoritative but surface friendly limit too
    if (item.stock != null && Number(item.quantity) >= Number(item.stock)) {
      wx.showToast({ title: '库存不足', icon: 'none' })
      return
    }
    this._updateQty(mc, id, item.quantity + 1)
  },
  _updateQty(mc, id, qty) {
    const groups = this.data.groups.map((g) => {
      if (g.merchant_code !== mc) return g
      return Object.assign({}, g, {
        items: g.items.map((it) => it.id === id ? Object.assign({}, it, { quantity: qty }) : it),
      })
    })
    this.setData({ groups: groups })
    this._refreshTotals(groups)
    cartApi.updateQuantity(id, qty).catch(() => {})
  },

  // ===== Remove =====
  onRemoveItem(e) {
    const mc = e.currentTarget.dataset.mc
    const id = e.currentTarget.dataset.id
    wx.showModal({
      title: '提示',
      content: '确定删除该商品？',
      confirmText: '删除',
      confirmColor: '#9B6B4A',
      success: (res) => {
        if (!res.confirm) return
        cartApi.remove([id]).then(() => {
          const groups = this.data.groups
            .map((g) => g.merchant_code !== mc ? g : Object.assign({}, g, {
              items: g.items.filter((it) => it.id !== id),
            }))
            .filter((g) => g.items.length > 0)
          this.setData({ groups: groups, showEmpty: groups.length === 0 })
          this._refreshTotals(groups)
        }).catch(() => {
          wx.showToast({ title: '删除失败', icon: 'none' })
        })
      },
    })
  },

  // ===== Checkout =====
  onCheckout() {
    const selectedCartIds = []
    this.data.groups.forEach((g) => {
      g.items.forEach((it) => {
        if (it.selected) selectedCartIds.push(it.id)
      })
    })
    if (selectedCartIds.length === 0) {
      wx.showToast({ title: '请选择至少一件商品', icon: 'none' })
      return
    }
    // Pass cart_ids as CSV (avoided via skill:sql-csv-param-single-where-trap is backend concern;
    // frontend uses CSV only for URL param convenience — backend parses to array before WHERE IN)
    const ids = selectedCartIds.join(',')
    wx.navigateTo({ url: '/packageMall/pages/confirm/index?cart_ids=' + ids })
  },

  onGoList() {
    wx.navigateBack({ delta: 1 })
  },
})
