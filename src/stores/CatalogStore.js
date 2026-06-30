import { defineStore } from 'pinia'
import api from '../services/api'
import { extractCollection, extractPagination, extractResource } from '../utils/response'
import { normalizeList, normalizeProduct } from '../utils/normalize'

export const useCatalogStore = defineStore('catalog', {
  state: () => ({
    categories: [],
    products: [],
    featuredProducts: [],
    currentProduct: null,
    reviews: [],
    pagination: {
      items: [],
      meta: {},
      links: {},
    },
    loading: false,
    error: null,
  }),
  getters: {
    topCategories: (state) => state.categories.slice(0, 6),
  },
  actions: {
    async loadCategories() {
      this.loading = true
      this.error = null

      try {
        const response = await api.get('/v1/categories')
        this.categories = extractCollection(response)
        return this.categories
      } catch (error) {
        this.error = error
        throw error
      } finally {
        this.loading = false
      }
    },
    async loadProducts(params = {}) {
      this.loading = true
      this.error = null

      try {
        const response = await api.get('/v1/products', { params })
        const { items, meta, links } = extractPagination(response)
        this.products = items.map((item) => normalizeProduct(item))
        this.pagination = { items, meta, links }
        return this.products
      } catch (error) {
        this.error = error
        throw error
      } finally {
        this.loading = false
      }
    },
    async loadFeaturedProducts(limit = 8) {
      const response = await api.get('/v1/products/featured', { params: { limit } })
      this.featuredProducts = extractCollection(response).map((item) => normalizeProduct(item))
      return this.featuredProducts
    },
    async loadProduct(identifier) {
      const response = await api.get(`/v1/products/${identifier}`)
      this.currentProduct = normalizeProduct(extractResource(response))
      return this.currentProduct
    },
    async loadProductReviews(productId) {
      const response = await api.get(`/v1/products/${productId}/reviews`)
      this.reviews = extractCollection(response)
      return this.reviews
    },
    clearProduct() {
      this.currentProduct = null
      this.reviews = []
    },
  },
})
