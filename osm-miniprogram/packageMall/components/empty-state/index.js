// Simple empty-state illustration + copy + optional action button.

Component({
  properties: {
    title: { type: String, value: '这里空空如也' },
    subtitle: { type: String, value: '' },
    actionLabel: { type: String, value: '' },
  },
  methods: {
    onAction() {
      this.triggerEvent('action', {})
    },
  },
})
