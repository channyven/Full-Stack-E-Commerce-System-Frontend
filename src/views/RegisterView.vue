<template>
  <section class="panel-dark mx-auto w-full max-w-md p-8">
    <div class="space-y-2">
      <p class="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">Create account</p>
      <h1 class="font-display text-3xl font-bold text-white">Register</h1>
      <p class="text-sm leading-6 text-slate-300">Join the store to save items, checkout, and track your orders.</p>
    </div>

    <form class="mt-8 space-y-5" @submit.prevent="submit">
      <div>
        <label class="label text-slate-200">Name</label>
        <input v-model="form.name" type="text" class="input-field" autocomplete="name" />
      </div>
      <div>
        <label class="label text-slate-200">Email</label>
        <input v-model="form.email" type="email" class="input-field" autocomplete="email" />
      </div>
      <div>
        <label class="label text-slate-200">Phone</label>
        <input v-model="form.phone" type="text" class="input-field" autocomplete="tel" />
      </div>
      <div>
        <label class="label text-slate-200">Password</label>
        <input v-model="form.password" type="password" class="input-field" autocomplete="new-password" />
      </div>
      <div>
        <label class="label text-slate-200">Confirm password</label>
        <input v-model="form.password_confirmation" type="password" class="input-field" autocomplete="new-password" />
      </div>

      <p v-if="errorMessage" class="text-sm font-medium text-rose-400">{{ errorMessage }}</p>

      <button class="btn-primary w-full" :disabled="submitting" type="submit">
        {{ submitting ? 'Creating account...' : 'Create account' }}
      </button>
    </form>

    <p class="mt-8 text-center text-sm text-slate-300">
      Already have an account?
      <router-link to="/login" class="font-semibold text-white hover:text-brand-300">Sign in</router-link>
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
  name: '',
  email: '',
  phone: '',
  password: '',
  password_confirmation: '',
})

const submit = async () => {
  submitting.value = true
  errorMessage.value = ''

  try {
    await auth.register(form)
    await router.push(route.query.redirect || { name: 'home' })
  } catch (error) {
    errorMessage.value = error.response?.data?.message || 'We could not create your account.'
  } finally {
    submitting.value = false
  }
}
</script>
