import { defineStore } from 'pinia'
import api from '../services/api'
import { extractResource } from '../utils/response'
import { normalizeCart } from '../utils/normalize'

const emptyCart = () => ({
  id: null,
  items: [],
  item_count: 0,
  subtotal: 0,
})

export const useCartStore = defineStore('cart', {
  state: () => ({
    cart: emptyCart(),
    loading: false,
    error: null,
  }),
  getters: {
    items: (state) => state.cart.items ?? [],
    itemCount: (state) => Number(state.cart.item_count ?? 0),
    totalQuantity: (state) => {
      const qty = Number(state.cart.item_count ?? 0)
      if (qty) return qty
      return (state.cart.items ?? []).reduce((sum, item) => sum + (Number(item.quantity) || 0), 0)
    },
    totalPrice: (state) => {
      const subtotal = Number(state.cart.subtotal ?? 0)
      if (subtotal) return subtotal
      return (state.cart.items ?? []).reduce((sum, item) => {
        const price = Number(item.product?.price ?? item.unit_price ?? 0)
        const quantity = Number(item.quantity ?? 0)
        return sum + price * quantity
      }, 0)
    },
    totalItems: (state) => state.items.length,
  },
  actions: {
    hydrate(cart) {
      this.cart = normalizeCart({
        ...emptyCart(),
        ...(cart ?? {}),
        items: cart?.items ?? [],
      })
    },
    reset() {
      this.cart = emptyCart()
      this.error = null
    },
    async loadCart() {
      this.loading = true
      this.error = null
      try {
        const response = await api.get('/v1/cart')
        this.hydrate(extractResource(response))
        return this.cart
      } catch (error) {
        this.error = error
        throw error
      } finally {
        this.loading = false
      }
    },
    async addItem(productId, quantity = 1) {
      const response = await api.post('/v1/cart', {
        product_id: productId,
        quantity,
      })
      this.hydrate(extractResource(response))
      return this.cart
    },
    async updateQuantity(productId, quantity) {
      if (quantity <= 0) {
        return this.removeItem(productId)
      }
      const response = await api.patch(`/v1/cart/items/${productId}`, {
        quantity,
      })
      this.hydrate(extractResource(response))
      return this.cart
    },
    async removeItem(productId) {
      const response = await api.delete(`/v1/cart/items/${productId}`)
      this.hydrate(extractResource(response))
      return this.cart
    },
    async clearCart() {
      try {
        const response = await api.post('/v1/cart/clear')
        this.hydrate(extractResource(response))
        return this.cart
      } catch (error) {
        const fallback = this.cart
        this.cart = emptyCart()
        this.error = error
        return fallback
      }
    },
    async checkout(address = {}) {
      this.loading = true
      this.error = null
      try {
        const response = await api.post('/v1/orders/checkout', {
          shipping_address: {
            full_name: address.full_name || 'Guest Customer',
            phone: address.phone || '',
            address: address.address || 'Customer Address',
            city: address.city || 'City',
            state: address.state || '',
            country: address.country || 'Country',
            postal_code: address.postal_code || '00000',
          },
          payment_method: address.payment_method || 'cash_on_delivery',
          notes: address.notes || '',
        })
        const order = extractResource(response)
        this.cart = emptyCart()
        return order
      } catch (error) {
        this.error = error
        throw error
      } finally {
        this.loading = false
      }
    },
  },
})
