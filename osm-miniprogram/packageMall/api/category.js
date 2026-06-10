// Mall category API wrappers. One-level tree per §17 decision.

const mrzzapi = require('../../apimrzz/mrzzapi')

const api = {
  // Category tree (one level per §17; `children[]` reserved for future two-level expansion)
  getTree() {
    return mrzzapi.post('/api/mall.category/getTree', {})
  },
}

module.exports = api
