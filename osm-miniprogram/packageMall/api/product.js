// Mall product API wrappers. All endpoints follow FastAdmin TP5 `{code:1, msg, data}` success contract
// (avoided via skill:fastadmin-tp8-response-code-inversion — mrzz is TP5 so NO code inversion).
// Field contract: snake_case; money = decimal string; bigint id = string
// (avoided via skill:frontend-backend-field-contract).

const mrzzapi = require('../../apimrzz/mrzzapi')

const api = {
  // Product list with category / sort / keyword / pagination
  // sort_by ∈ 'default' | 'sales' | 'price_asc' | 'price_desc'
  getList(params) {
    return mrzzapi.post('/api/mall.product/getList', params || {})
  },

  // Product detail by id
  getDetail(id) {
    return mrzzapi.post('/api/mall.product/getDetail', { id: id })
  },

  // Product search by keyword
  search(params) {
    return mrzzapi.post('/api/mall.product/search', params || {})
  },
}

module.exports = api
