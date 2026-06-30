<template>
  <section class="panel mx-auto w-full max-w-md p-6 sm:p-8">
    <div class="space-y-2">
      <p class="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">Welcome back</p>
      <h1 class="font-display text-3xl font-bold text-slate-950">Login</h1>
      <p class="text-sm leading-6 text-slate-600">Use your account to access cart, wishlist, checkout, and order history.</p>
    </div>

    <form class="mt-6 space-y-4" @submit.prevent="submit">
      <div>
        <label class="label">Email</label>
        <input v-model="form.email" type="email" class="input-field" autocomplete="email" />
      </div>
      <div>
        <label class="label">Password</label>
        <input v-model="form.password" type="password" class="input-field" autocomplete="current-password" />
      </div>

      <div class="flex items-center justify-between text-sm">
        <label class="flex items-center gap-2 text-slate-600">
          <input v-model="form.remember" type="checkbox" class="rounded border-slate-300 text-brand-500 focus:ring-brand-300" />
          Remember me
        </label>
        <router-link to="/forgot-password" class="font-medium text-slate-700 hover:text-slate-950">Forgot password?</router-link>
      </div>

      <p v-if="errorMessage" class="text-sm font-medium text-rose-600">{{ errorMessage }}</p>

      <button class="btn-primary w-full" :disabled="submitting" type="submit">
        {{ submitting ? 'Signing in...' : 'Sign in' }}
      </button>
    </form>

    <p class="mt-6 text-center text-sm text-slate-600">
      New here?
      <router-link to="/register" class="font-semibold text-slate-950 hover:text-slate-700">Create an account</router-link>
    </p>
  </section>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '../stores/AuthStore'

const router = useRouter()
const route = useRoute()
const auth = useAuthStore()

const submitting = ref(false)
const errorMessage = ref('')
const form = reactive({
  email: '',
  password: '',
  remember: true,
})

const submit = async () => {
  submitting.value = true
  errorMessage.value = ''

  try {
    await auth.login({
      email: form.email,
      password: form.password,
      device_name: 'web',
    })

    const redirect = route.query.redirect || (auth.isAdmin ? '/admin' : { name: 'home' })
    await router.push(redirect)
  } catch (error) {
    errorMessage.value = error.response?.data?.message || 'We could not sign you in.'
  } finally {
    submitting.value = false
  }
}
</script>
