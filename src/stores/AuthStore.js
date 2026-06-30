import { defineStore } from 'pinia'
import api, { getAuthToken, setAuthToken } from '../services/api'
import { extractResource } from '../utils/response'

const emptySession = () => ({
  token: null,
  user: null,
})

export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: getAuthToken(),
    user: null,
    initialized: false,
    loading: false,
    error: null,
  }),
  getters: {
    isAuthenticated: (state) => Boolean(state.token),
    isAdmin: (state) => Boolean(state.user?.is_admin),
    displayName: (state) => state.user?.name || 'Guest',
  },
  actions: {
    applySession(session = emptySession()) {
      this.token = session.token ?? null
      this.user = session.user ?? null
      setAuthToken(this.token)
    },
    async bootstrap() {
      if (this.initialized) {
        return this.user
      }

      this.loading = true
      this.error = null

      try {
        if (!this.token) {
          this.initialized = true
          return null
        }

        const response = await api.get('/v1/auth/me')
        const user = extractResource(response)
        this.user = user
        this.initialized = true
        return user
      } catch (error) {
        this.clearSession()
        this.error = error
        return null
      } finally {
        this.loading = false
        this.initialized = true
      }
    },
    clearSession() {
      this.applySession(emptySession())
    },
    async register(payload) {
      const response = await api.post('/v1/auth/register', payload)
      const session = extractResource(response)
      this.applySession({
        token: session.token,
        user: session.user ?? session,
      })
      return session
    },
    async login(payload) {
      const response = await api.post('/v1/auth/login', payload)
      const session = extractResource(response)
      this.applySession({
        token: session.token,
        user: session.user ?? session,
      })
      return session
    },
    async logout() {
      try {
        await api.post('/v1/auth/logout')
      } finally {
        this.clearSession()
      }
    },
    async updateProfile(payload) {
      const response = await api.patch('/v1/auth/profile', payload)
      this.user = extractResource(response)
      return this.user
    },
    async changePassword(payload) {
      await api.patch('/v1/auth/password', payload)
    },
    async forgotPassword(payload) {
      await api.post('/v1/auth/forgot-password', payload)
    },
    async resetPassword(payload) {
      await api.post('/v1/auth/reset-password', payload)
    },
    async resendVerification() {
      await api.post('/v1/auth/verification/resend')
    },
  },
})
