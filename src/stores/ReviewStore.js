import { defineStore } from 'pinia'
import api from '../services/api'
import { extractCollection, extractResource } from '../utils/response'

export const useReviewStore = defineStore('reviews', {
  state: () => ({
    reviews: [],
    loading: false,
    error: null,
  }),
  actions: {
    async loadReviews(params = {}) {
      this.loading = true
      this.error = null

      try {
        const response = await api.get('/v1/reviews', { params })
        this.reviews = extractCollection(response)
        return this.reviews
      } catch (error) {
        this.error = error
        throw error
      } finally {
        this.loading = false
      }
    },
    async createReview(payload) {
      const response = await api.post('/v1/reviews', payload)
      return extractResource(response)
    },
    async updateReview(reviewId, payload) {
      const response = await api.patch(`/v1/reviews/${reviewId}`, payload)
      return extractResource(response)
    },
    async deleteReview(reviewId) {
      await api.delete(`/v1/reviews/${reviewId}`)
    },
  },
})
