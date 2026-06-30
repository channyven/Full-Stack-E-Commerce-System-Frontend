<template>
  <div class="min-h-screen bg-[#0b0f19] text-slate-100">
    <div class="sticky top-0 z-30 border-b border-slate-800/70 bg-[#0b0f19]/85 backdrop-blur-md">
      <header class="container mx-auto flex h-16 items-center justify-between px-4">
        <div class="flex items-center gap-3">
          <div class="h-9 w-9 rounded-xl bg-[#fcd34d] font-black text-slate-950 grid place-items-center text-base shadow-lg shadow-amber-500/10">N</div>
          <span class="text-sm font-black tracking-tight">Channy Shop Admin</span>
        </div>
        <nav class="hidden md:flex items-center gap-1">
          <RouterLink to="/admin/dashboard" class="text-xs font-bold text-slate-400 hover:text-white px-3 py-1.5 rounded-full transition">Dashboard</RouterLink>
          <RouterLink to="/admin/products" class="text-xs font-bold text-slate-400 hover:text-white px-3 py-1.5 rounded-full transition">Products</RouterLink>
          <RouterLink to="/admin/orders" class="text-xs font-bold text-slate-400 hover:text-white px-3 py-1.5 rounded-full transition">Orders</RouterLink>
          <RouterLink to="/admin/users" class="text-xs font-bold text-slate-400 hover:text-white px-3 py-1.5 rounded-full transition">Users</RouterLink>
          <RouterLink to="/admin/categories" class="text-xs font-bold text-slate-400 hover:text-white px-3 py-1.5 rounded-full transition">Categories</RouterLink>
          <RouterLink to="/admin/coupons" class="text-xs font-bold text-slate-400 hover:text-white px-3 py-1.5 rounded-full transition">Coupons</RouterLink>
          <RouterLink to="/admin/reviews" class="text-xs font-bold text-slate-400 hover:text-white px-3 py-1.5 rounded-full transition">Reviews</RouterLink>
        </nav>
        <div class="flex items-center gap-2">
          <RouterLink to="/" class="text-xs font-semibold text-slate-400 hover:text-white transition">Store</RouterLink>
          <button @click="logout" class="text-xs font-black text-red-400 hover:text-red-300 transition">Logout</button>
        </div>
      </header>
    </div>
    <main class="container mx-auto px-4 py-8">
      <RouterView />
    </main>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/AuthStore'

const router = useRouter()
const auth = useAuthStore()

const logout = async () => {
  await auth.logout()
  router.push({ name: 'home' })
}
</script>
