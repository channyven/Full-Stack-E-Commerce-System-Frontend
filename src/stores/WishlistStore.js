import { defineStore } from 'pinia'
import api from '../services/api'
import { extractResource } from '../utils/response'
import { normalizeWishlist } from '../utils/normalize'

const emptyWishlist = () => ({
  id: null,
  items: [],
})

export const useWishlistStore = defineStore('wishlist', {
  state: () => ({
    wishlist: emptyWishlist(),
    loading: false,
    error: null,
  }),
  getters: {
    items: (state) => state.wishlist.items ?? [],
    itemCount: (state) => (state.wishlist.items ?? []).length,
  },
  actions: {
    hydrate(wishlist) {
      this.wishlist = normalizeWishlist({
        ...emptyWishlist(),
        ...(wishlist ?? {}),
        items: wishlist?.items ?? [],
      })
    },
    reset() {
      this.wishlist = emptyWishlist()
      this.error = null
    },
    async loadWishlist() {
      this.loading = true
      this.error = null
      try {
        const response = await api.get('/v1/wishlist')
        this.hydrate(extractResource(response))
        return this.wishlist
      } catch (error) {
        this.error = error
        throw error
      } finally {
        this.loading = false
      }
    },
    async addItem(productId) {
      const response = await api.post('/v1/wishlist', { product_id: productId })
      this.hydrate(extractResource(response))
      return this.wishlist
    },
    async removeItem(productId) {
      const response = await api.delete(`/v1/wishlist/${productId}`)
      this.hydrate(extractResource(response))
      return this.wishlist
    },
    async moveToCart(productId, quantity = 1) {
      const response = await api.post(`/v1/wishlist/${productId}/move-to-cart`, { quantity })
      const payload = extractResource(response)
      this.hydrate(payload.wishlist ?? payload)
      return payload
    },
  },
})
