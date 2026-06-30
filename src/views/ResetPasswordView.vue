<template>
  <section class="panel mx-auto w-full max-w-md p-6 sm:p-8">
    <div class="space-y-2">
      <p class="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">Reset access</p>
      <h1 class="font-display text-3xl font-bold text-slate-950">Reset password</h1>
      <p class="text-sm leading-6 text-slate-600">Choose a new password for your account.</p>
    </div>

    <form class="mt-6 space-y-4" @submit.prevent="submit">
      <div>
        <label class="label">Email</label>
        <input v-model="form.email" type="email" class="input-field" autocomplete="email" />
      </div>
      <div>
        <label class="label">Reset token</label>
        <input v-model="form.token" type="text" class="input-field" />
      </div>
      <div>
        <label class="label">New password</label>
        <input v-model="form.password" type="password" class="input-field" autocomplete="new-password" />
      </div>
      <div>
        <label class="label">Confirm password</label>
        <input v-model="form.password_confirmation" type="password" class="input-field" autocomplete="new-password" />
      </div>

      <p v-if="message" class="text-sm font-medium text-emerald-600">{{ message }}</p>
      <p v-if="errorMessage" class="text-sm font-medium text-rose-600">{{ errorMessage }}</p>

      <button class="btn-primary w-full" :disabled="submitting" type="submit">
        {{ submitting ? 'Resetting...' : 'Reset password' }}
      </button>
    </form>
  </section>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '../stores/AuthStore'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()

const submitting = ref(false)
const message = ref('')
const errorMessage = ref('')
const form = reactive({
  token: route.query.token ?? '',
  email: route.query.email ?? '',
  password: '',
  password_confirmation: '',
})

const submit = async () => {
  submitting.value = true
  message.value = ''
  errorMessage.value = ''

  try {
    await auth.resetPassword(form)
    message.value = 'Password updated successfully.'
    await router.push({ name: 'login' })
  } catch (error) {
    errorMessage.value = error.response?.data?.message || 'Unable to reset password.'
  } finally {
    submitting.value = false
  }
}
</script>
