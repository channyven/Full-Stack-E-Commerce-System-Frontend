<template>
  <section class="panel mx-auto w-full max-w-md p-6 sm:p-8">
    <div class="space-y-2">
      <p class="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">Password help</p>
      <h1 class="font-display text-3xl font-bold text-slate-950">Forgot password</h1>
      <p class="text-sm leading-6 text-slate-600">We’ll send a reset link to your inbox.</p>
    </div>

    <form class="mt-6 space-y-4" @submit.prevent="submit">
      <div>
        <label class="label">Email</label>
        <input v-model="form.email" type="email" class="input-field" autocomplete="email" />
      </div>

      <p v-if="message" class="text-sm font-medium text-emerald-600">{{ message }}</p>
      <p v-if="errorMessage" class="text-sm font-medium text-rose-600">{{ errorMessage }}</p>

      <button class="btn-primary w-full" :disabled="submitting" type="submit">
        {{ submitting ? 'Sending...' : 'Send reset link' }}
      </button>
    </form>
  </section>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { useAuthStore } from '../stores/AuthStore'

const auth = useAuthStore()

const submitting = ref(false)
const message = ref('')
const errorMessage = ref('')
const form = reactive({
  email: '',
})

const submit = async () => {
  submitting.value = true
  message.value = ''
  errorMessage.value = ''

  try {
    await auth.forgotPassword(form)
    message.value = 'If the email exists, a reset link has been sent.'
  } catch (error) {
    errorMessage.value = error.response?.data?.message || 'Unable to send reset link.'
  } finally {
    submitting.value = false
  }
}
</script>
