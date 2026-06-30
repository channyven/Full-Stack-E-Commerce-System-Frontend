import { defineStore } from 'pinia'

const AUTH_TOKEN_KEY='ecomme...oken'

const state = () => ({
  token: localStorage.getItem(AUTH_TOKEN_KEY),
  user: null,
})

export const useAdminAuth = defineStore('adminAuth', {
  state,
  getters: {
    isAdmin: (state) => Boolean(state.user?.is_admin),
    isAuthenticated: (state) => Boolean(state.token),
  },
  actions: {
    applySession(session = { token: null, user: null }) {
      this.token = session.token ?? null
      this.user = session.user ?? null

      if (this.token) {
        localStorage.setItem(AUTH_TOKEN_KEY, this.token)
      } else {
        localStorage.removeItem(AUTH_TOKEN_KEY)
      }
    },
    clearSession() {
      this.applySession({ token: null, user: null })
    },
  },
})
