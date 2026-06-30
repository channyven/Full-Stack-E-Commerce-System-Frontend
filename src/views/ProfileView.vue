<template>
  <section class="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
    <div class="panel p-6">
      <div class="space-y-2">
        <p class="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">Account</p>
        <h1 class="font-display text-3xl font-bold text-slate-950">Profile</h1>
        <p class="text-sm leading-6 text-slate-600">Update your personal information and account security.</p>
      </div>

      <div class="mt-6 rounded-3xl border border-slate-200 bg-slate-50 p-5">
        <p class="text-xs uppercase tracking-[0.24em] text-slate-500">Current status</p>
        <p class="mt-2 font-semibold text-slate-900">{{ auth.user?.email }}</p>
        <p class="text-sm text-slate-600">
          <span v-if="auth.isAdmin" class="text-emerald-700 font-semibold">Admin account</span>
          <span v-else>{{ auth.user?.email_verified_at ? 'Email verified' : 'Email verification pending' }}</span>
        </p>
      </div>

      <div class="mt-6 flex flex-wrap gap-3">
        <button v-if="!auth.isAdmin && !auth.user?.email_verified_at" class="btn-soft" @click="resendVerification">Resend verification</button>
        <router-link v-if="auth.isAdmin" to="/admin" class="btn-primary">Open admin panel</router-link>
        <router-link v-else to="/orders" class="btn-primary">View orders</router-link>
      </div>

      <p v-if="statusMessage" class="mt-4 text-sm font-medium text-emerald-600">{{ statusMessage }}</p>
    </div>

    <div class="space-y-6">
      <form class="panel p-6" @submit.prevent="saveProfile">
        <h2 class="font-display text-2xl font-bold text-slate-950">Personal details</h2>
        <div class="mt-5 space-y-4">
          <div>
            <label class="label">Name</label>
            <input v-model="profileForm.name" class="input-field" />
          </div>
          <div>
            <label class="label">Phone</label>
            <input v-model="profileForm.phone" class="input-field" />
          </div>
          <div>
            <label class="label">Avatar URL</label>
            <input v-model="profileForm.avatar" class="input-field" placeholder="https://..." />
          </div>
        </div>

        <button class="btn-primary mt-5 w-full" :disabled="profileSubmitting" type="submit">
          {{ profileSubmitting ? 'Saving...' : 'Save profile' }}
        </button>
      </form>

      <form class="panel p-6" @submit.prevent="changePassword">
        <h2 class="font-display text-2xl font-bold text-slate-950">Change password</h2>
        <div class="mt-5 space-y-4">
          <div>
            <label class="label">Current password</label>
            <input v-model="passwordForm.current_password" type="password" class="input-field" />
          </div>
          <div>
            <label class="label">New password</label>
            <input v-model="passwordForm.password" type="password" class="input-field" />
          </div>
          <div>
            <label class="label">Confirm new password</label>
            <input v-model="passwordForm.password_confirmation" type="password" class="input-field" />
          </div>
        </div>

        <button class="btn-secondary mt-5 w-full" :disabled="passwordSubmitting" type="submit">
          {{ passwordSubmitting ? 'Updating...' : 'Update password' }}
        </button>
      </form>
    </div>
  </section>
</template>

<script setup>
import { reactive, ref, watch } from 'vue'
import { useAuthStore } from '../stores/AuthStore'

const auth = useAuthStore()
const profileSubmitting = ref(false)
const passwordSubmitting = ref(false)
const statusMessage = ref('')

const profileForm = reactive({
  name: '',
  phone: '',
  avatar: '',
})

const passwordForm = reactive({
  current_password: '',
  password: '',
  password_confirmation: '',
})

watch(
  () => auth.user,
  (user) => {
    if (!user) return

    profileForm.name = user.name ?? ''
    profileForm.phone = user.phone ?? ''
    profileForm.avatar = user.avatar ?? ''
  },
  { immediate: true },
)

const saveProfile = async () => {
  profileSubmitting.value = true
  statusMessage.value = ''

  try {
    await auth.updateProfile(profileForm)
    statusMessage.value = 'Profile updated successfully.'
  } finally {
    profileSubmitting.value = false
  }
}

const changePassword = async () => {
  passwordSubmitting.value = true
  statusMessage.value = ''

  try {
    await auth.changePassword(passwordForm)
    statusMessage.value = 'Password updated successfully.'
    passwordForm.current_password = ''
    passwordForm.password = ''
    passwordForm.password_confirmation = ''
  } finally {
    passwordSubmitting.value = false
  }
}

const resendVerification = async () => {
  await auth.resendVerification()
  statusMessage.value = 'Verification email sent.'
}
</script>
