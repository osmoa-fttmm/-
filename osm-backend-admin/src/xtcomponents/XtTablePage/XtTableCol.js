export default {
  name: 'XtTableCol',
  props: {
    data: {},
    col: {},
    render: null
  },
  render(h) {
    if (this.col.render != null) {
      return this.col.render(h, this.data, this.col)
    }
    return h('span', '')
  }
}
