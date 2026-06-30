import { defineStore } from 'pinia'
import api from '../services/api'

function buildFormData(input) {
  if (input instanceof FormData) return input
  const form = new FormData()
  Object.entries(input).forEach(([key, value]) => {
    if (key === 'images') return
    if (value === null || value === undefined) return
    if (typeof value === 'boolean') {
      form.append(key, value ? '1' : '0')
    } else {
      form.append(key, value)
    }
  })
  return form
}

export const useAdminStore = defineStore('admin', {
  state: () => ({
    dashboardLoading: false,
    dashboard: null,
    productsLoading: false,
    products: [],
    ordersLoading: false,
    orders: [],
    usersLoading: false,
    users: [],
    couponsLoading: false,
    coupons: [],
    salesLoading: false,
    sales: [],
    categoriesLoading: false,
    categories: [],
    orderStatusCounts: {},
  }),
  actions: {
    async loadDashboard() {
      this.dashboardLoading = true
      try {
        const response = await api.get('/v1/admin/dashboard')
        this.dashboard = response.data.data
      } finally {
        this.dashboardLoading = false
      }
    },
    async loadSales(range = 'daily') {
      this.salesLoading = true
      try {
        const response = await api.get('/v1/admin/dashboard/sales', {
          params: { range },
        })
        this.sales = response.data.data
      } finally {
        this.salesLoading = false
      }
    },
    async loadProducts() {
      this.productsLoading = true
      try {
        const response = await api.get('/v1/admin/products')
        const items = Array.isArray(response.data.data)
          ? response.data.data
          : Array.isArray(response.data)
            ? response.data
            : []
        this.products = items
      } finally {
        this.productsLoading = false
      }
    },
    async createProduct(payload) {
      const form = buildFormData(payload)

      if (Array.isArray(payload.images)) {
        payload.images.forEach((file) => {
          if (file instanceof File) form.append('images[]', file)
        })
      }

      const response = await api.post('/v1/admin/products', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      const data = response.data.data || response.data
      if (data && data.id) this.products.unshift(data)
    },
    async updateProduct(id, payload) {
      const form = buildFormData(payload)

      if (Array.isArray(payload.images)) {
        payload.images.forEach((file) => {
          if (file instanceof File) form.append('images[]', file)
        })
      }

      const response = await api.post(`/v1/admin/products/${id}`, form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      const data = response.data.data || response.data
      const index = this.products.findIndex((item) => item.id === id)
      if (index !== -1 && data && data.id) this.products[index] = data
    },
    async deleteProduct(id) {
      await api.delete(`/v1/admin/products/${id}`)
      this.products = this.products.filter((item) => item.id !== id)
    },
    async loadOrders() {
      this.ordersLoading = true
      try {
        const response = await api.get('/v1/admin/orders')
        this.orders = Array.isArray(response.data.data) ? response.data.data : []
      } finally {
        this.ordersLoading = false
      }
    },
    async updateOrderStatus(id, status) {
      const response = await api.patch(`/v1/admin/orders/${id}`, { status })
      const index = this.orders.findIndex((item) => item.id === id)
      if (index !== -1) this.orders[index] = response.data.data
    },
    async loadUsers(params = {}) {
      this.usersLoading = true
      try {
        const response = await api.get('/v1/admin/users', { params })
        this.users = Array.isArray(response.data.data) ? response.data.data : []
      } finally {
        this.usersLoading = false
      }
    },
    async updateUser(id, payload) {
      const response = await api.patch(`/v1/admin/users/${id}`, payload)
      const index = this.users.findIndex((item) => item.id === id)
      if (index !== -1) this.users[index] = response.data.data
    },
    async loadCoupons() {
      this.couponsLoading = true
      try {
        const response = await api.get('/v1/admin/coupons')
        this.coupons = Array.isArray(response.data.data) ? response.data.data : []
      } finally {
        this.couponsLoading = false
      }
    },
    async createCoupon(payload) {
      const response = await api.post('/v1/admin/coupons', payload)
      this.coupons.unshift(response.data.data)
    },
    async updateCoupon(id, payload) {
      const response = await api.put(`/v1/admin/coupons/${id}`, payload)
      const data = response.data.data || response.data
      const index = this.coupons.findIndex((item) => item.id === id)
      if (index !== -1 && data) this.coupons[index] = data
      return data
    },
    async deleteCoupon(id) {
      await api.delete(`/v1/admin/coupons/${id}`)
      this.coupons = this.coupons.filter((item) => item.id !== id)
    },
    async loadCategories() {
      this.categoriesLoading = true
      try {
        const response = await api.get('/v1/admin/categories')
        const items = Array.isArray(response.data.data)
          ? response.data.data
          : Array.isArray(response.data)
            ? response.data
            : []
        this.categories = items
      } finally {
        this.categoriesLoading = false
      }
    },
    async loadOrderStatusCounts() {
      const response = await api.get('/v1/admin/dashboard/orders/status-counts')
      this.orderStatusCounts = response.data.data || {}
      return this.orderStatusCounts
    },
    async createCategory(payload) {
      const response = await api.post('/v1/admin/categories', payload)
      const data = response.data.data || response.data
      if (data && data.id) this.categories.unshift(data)
      return data
    },
    async updateCategory(id, payload) {
      const response = await api.put(`/v1/admin/categories/${id}`, payload)
      const data = response.data.data || response.data
      const index = this.categories.findIndex((item) => item.id === id)
      if (index !== -1 && data) this.categories[index] = data
      return data
    },
    async deleteCategory(id) {
      await api.delete(`/v1/admin/categories/${id}`)
      this.categories = this.categories.filter((item) => item.id !== id)
    },
  },
})
