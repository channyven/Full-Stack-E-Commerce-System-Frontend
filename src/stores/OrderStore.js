import { defineStore } from 'pinia'
import api from '../services/api'
import { extractResource } from '../utils/response'

export const useOrderStore = defineStore('order', {
  state: () => ({
    orders: [],
    currentOrder: null,
    loading: false,
    error: null,
  }),
  actions: {
    async loadOrders() {
      this.loading = true
      try {
        const response = await api.get('/v1/orders')
        this.orders = extractResource(response) ?? []
      } catch (error) {
        this.error = error
      } finally {
        this.loading = false
      }
    },
    async loadOrderDetails(orderId) {
      this.loading = true
      try {
        const response = await api.get(`/v1/orders/${orderId}`)
        this.currentOrder = extractResource(response)
        return this.currentOrder
      } catch (error) {
        this.error = error
        throw error
      } finally {
        this.loading = false
      }
    }
  }
})