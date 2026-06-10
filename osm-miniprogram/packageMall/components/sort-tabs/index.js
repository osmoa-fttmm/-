// Sort tabs with price-direction toggle.
//   default  → first click = asc, next click = desc (price only)
//   sales    → descending only
//   price    → tap again toggles asc/desc
// Emits `change` with { sort_by: 'default' | 'sales' | 'price_asc' | 'price_desc' }.

Component({
  properties: {
    value: { type: String, value: 'default' },
  },
  data: {
    // internal mirror for visual state
    active: 'default',
    priceDir: 'asc', // last used price direction
  },
  lifetimes: {
    attached() {
      this.setData({ active: this.data.value || 'default' })
      // Infer priceDir from initial value so the chevron renders correctly on reload.
      if (this.data.value === 'price_desc') {
        this.setData({ priceDir: 'desc' })
      }
    },
  },
  methods: {
    onTapDefault() {
      if (this.data.active === 'default') return
      this.setData({ active: 'default' })
      this.triggerEvent('change', { sort_by: 'default' })
    },
    onTapSales() {
      if (this.data.active === 'sales') return
      this.setData({ active: 'sales' })
      this.triggerEvent('change', { sort_by: 'sales' })
    },
    onTapPrice() {
      let nextDir
      if (this.data.active === 'price_asc' || this.data.active === 'price_desc') {
        nextDir = this.data.active === 'price_asc' ? 'desc' : 'asc'
      } else {
        nextDir = 'asc'
      }
      const sortBy = nextDir === 'asc' ? 'price_asc' : 'price_desc'
      this.setData({ active: sortBy, priceDir: nextDir })
      this.triggerEvent('change', { sort_by: sortBy })
    },
  },
})
