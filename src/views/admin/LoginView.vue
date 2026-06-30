<template>
  <div class="admin-login-wrapper">
    <div class="admin-login-card">
      <div class="admin-login-header">
        <h2 class="admin-login-title">Admin Access</h2>
        <p class="admin-login-subtitle">Use an admin account to manage the store.</p>
      </div>

      <form class="admin-login-form" @submit.prevent="handleSubmit">
        <label class="field-label" for="admin-email">Email</label>
        <input
          id="admin-email"
          v-model="form.email"
          type="email"
          class="field-input"
          autocomplete="email"
          required
        />

        <label class="field-label" for="admin-password">Password</label>
        <input
          id="admin-password"
          v-model="form.password"
          type="password"
          class="field-input"
          autocomplete="current-password"
          required
        />

        <p v-if="error" class="field-error">{{ error }}</p>

        <button class="submit-button" type="submit" :disabled="submitting">
          {{ submitting ? 'Signing in...' : 'Sign in' }}
        </button>
      </form>

      <p class="admin-login-footer">
        Customer access?
        <router-link to="/auth/login" class="admin-login-link">
          Use customer login
        </router-link>
      </p>
      <p class="text-center text-xs text-slate-500">
        <router-link to="/auth/forgot-password" class="hover:text-slate-300">Forgot password?</router-link>
      </p>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import axios from 'axios'
import { useAdminAuth } from '../stores/AdminAuth'

const router = useRouter()
const adminAuth = useAdminAuth()

const submitting = ref(false)
const error = ref('')
const form = reactive({
  email: '',
  password: '',
})

const handleSubmit = async () => {
  submitting.value = true
  error.value = ''

  try {
    const payload = {
      email: form.email,
      password: form.password,
      device_name: 'web',
    }

    const response = await axios.post('/api/v1/auth/login', payload, {
      headers: { Accept: 'application/json' },
    })

    const data = response.data?.data ?? response.data

    adminAuth.applySession({
      token: data.token,
      user: data.user ?? data,
    })

    if (!adminAuth.isAdmin) {
      error.value = 'Access Denied: You do not have admin permissions.'
      adminAuth.clearSession()
      return
    }

    await router.push('/admin')
  } catch (err) {
    error.value = err?.response?.data?.message ?? err?.message ?? 'We could not sign you in.'
  } finally {
    submitting.value = false
  }
}
</script>

<style scoped>
.admin-login-wrapper {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background: #0b1221;
  padding: 24px;
}

.admin-login-card {
  width: 100%;
  max-width: 420px;
  background: #111927;
  border: 1px solid #1f2b3d;
  border-radius: 16px;
  padding: 32px 28px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.35);
}

.admin-login-header {
  text-align: center;
}

.admin-login-title {
  color: #f5f7fb;
  font-size: 20px;
  font-weight: 700;
}

.admin-login-subtitle {
  margin-top: 8px;
  color: #7c8aa0;
  font-size: 13px;
}

.admin-login-form {
  margin-top: 22px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.field-label {
  color: #cfd6e0;
  font-size: 12px;
  font-weight: 600;
}

.field-input {
  height: 42px;
  border-radius: 10px;
  border: 1px solid #253246;
  background: #0c1320;
  color: #f5f7fb;
  padding: 0 12px;
  font-size: 14px;
}

.field-input:focus {
  outline: none;
  border-color: #f5c518;
}

.field-error {
  color: #ff7b7b;
  font-size: 13px;
}

.submit-button {
  margin-top: 6px;
  height: 44px;
  border-radius: 999px;
  border: none;
  background: #f5c518;
  color: #111827;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
}

.submit-button:disabled {
  opacity: 0.78;
  cursor: not-allowed;
}

.admin-login-footer {
  margin-top: 18px;
  text-align: center;
  color: #6e778a;
  font-size: 13px;
}

.admin-login-link {
  color: #f5c518;
  font-weight: 600;
  text-decoration: none;
}

.admin-login-link:hover {
  text-decoration: underline;
}
</style>
