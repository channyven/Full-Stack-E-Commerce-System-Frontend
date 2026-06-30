<template>
  <div class="space-y-6">
    <h1 class="text-2xl font-black tracking-tight">Users</h1>

    <div v-if="admin.loading" class="text-sm text-slate-400">Loading…</div>
    <div v-else class="space-y-3">
      <div v-for="user in admin.users" :key="user.id" class="rounded-2xl bg-slate-900/60 border border-slate-800 p-4 flex items-center justify-between">
        <div>
          <div class="text-sm font-bold">{{ user.name || user.email }}</div>
          <div class="text-xs text-slate-400">{{ user.email }}</div>
        </div>
        <button @click="save(user)" class="text-xs font-bold text-slate-400 hover:text-white transition">Edit</button>
      </div>
      <div v-if="!admin.users.length" class="text-sm text-slate-500">No users found.</div>
    </div>
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { useAdminStore } from '../../stores/AdminStore'

const admin = useAdminStore()

const save = async (user) => {
  await admin.updateUser(user.id, { role: user.role })
}

onMounted(() => {
  admin.loadUsers()
})
</script>
