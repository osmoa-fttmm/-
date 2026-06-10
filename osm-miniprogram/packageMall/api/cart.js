// Mall cart API wrappers. All endpoints require login.

const mrzzapi = require('../../apimrzz/mrzzapi')

const api = {
  // Add to cart
  add(params) {
    return mrzzapi.post('/api/mall.cart/add', params || {})
  },

  // Full cart list grouped by merchant_code
  getList() {
    return mrzzapi.post('/api/mall.cart/getList', {})
  },

  // Update quantity of a cart line
  updateQuantity(cartId, quantity) {
    return mrzzapi.post('/api/mall.cart/updateQuantity', {
      cart_id: cartId,
      quantity: quantity,
    })
  },

  // Toggle selection flag on a cart line
  toggleSelected(cartId, selected) {
    return mrzzapi.post('/api/mall.cart/toggleSelected', {
      cart_id: cartId,
      selected: selected ? 1 : 0,
    })
  },

  // Remove one or more cart lines
  remove(cartIds) {
    return mrzzapi.post('/api/mall.cart/remove', {
      cart_ids: cartIds || [],
    })
  },
}

module.exports = api
