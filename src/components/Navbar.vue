<template>
  <nav class="bg-[#0b0f19]/80 backdrop-blur-md border-b border-slate-800/60 sticky top-0 z-50 px-4 py-3">
    <div class="container mx-auto max-w-7xl flex items-center justify-between">

      <RouterLink :to="{ name: 'home' }" class="flex items-center gap-3 group">
        <div
          class="w-10 h-10 bg-[#fcd34d] text-slate-950 font-black rounded-xl flex items-center justify-center text-lg shadow-lg shadow-amber-500/10 group-hover:scale-105 transition">
          N
        </div>
        <div>
          <span class="block font-black text-white tracking-tight text-sm md:text-base">Channy Shop</span>
          <span class="block text-[10px] text-slate-400 font-medium -mt-0.5">Welcome to Channy Shop 🦊</span>
        </div>
      </RouterLink>

      <div
        class="hidden md:flex items-center bg-slate-950/60 border border-slate-800/80 rounded-full px-2 py-1.5 gap-1">
        <RouterLink :to="{ name: 'home' }" active-class="bg-[#242b3d] text-white font-bold"
          class="text-xs text-slate-400 px-4 py-1.5 rounded-full transition hover:text-white">
          Home
        </RouterLink>

        <RouterLink :to="{ name: 'products' }" active-class="bg-[#242b3d] text-white font-bold"
          class="text-xs text-slate-400 px-4 py-1.5 rounded-full transition hover:text-white">
          Products
        </RouterLink>

        <RouterLink :to="{ name: 'wishlist' }" active-class="bg-[#242b3d] text-white font-bold"
          class="text-xs text-slate-400 px-4 py-1.5 rounded-full transition hover:text-white">
          Wishlist
        </RouterLink>

        <RouterLink :to="{ name: 'cart' }" active-class="bg-[#242b3d] text-white font-bold"
          class="text-xs text-slate-400 px-4 py-1.5 rounded-full transition hover:text-white">
          Cart
        </RouterLink>

        <RouterLink :to="{ name: 'orders' }" active-class="bg-[#242b3d] text-white font-bold"
          class="text-xs text-slate-400 px-4 py-1.5 rounded-full transition hover:text-white">
          Orders
        </RouterLink>
      </div>

      <div class="flex items-center gap-3">
        <template v-if="!authStore.isAuthenticated">
          <RouterLink to="/auth/login"
            class="text-xs font-bold text-white bg-slate-900 border border-slate-800 hover:bg-slate-800/50 px-4 py-2.5 rounded-full transition">
            Login
          </RouterLink>

          <RouterLink to="/auth/register"
            class="text-xs font-black text-slate-950 bg-[#fcd34d] hover:bg-amber-400 px-4 py-2.5 rounded-full shadow transition">
            Create account
          </RouterLink>
        </template>

        <template v-else>
          <RouterLink :to="{ name: 'profile' }"
            class="text-xs font-bold text-slate-300 hover:text-white bg-[#161b26] border border-slate-800 px-4 py-2.5 rounded-full transition">
            My Profile
          </RouterLink>

          <button @click="handleLogout" class="text-xs font-bold text-red-400 hover:text-red-300 transition px-3 py-2">
            Logout
          </button>
        </template>
      </div>

    </div>
  </nav>
</template>

<script setup>
import { RouterLink, useRouter } from 'vue-router'
import { useAuthStore } from '../stores/AuthStore'

const authStore = useAuthStore()
const router = useRouter()

const handleLogout = async () => {
  try {
    await authStore.logout()
    router.push({ name: 'home' })
  } catch (error) {
    console.error("Logout failed:", error)
  }
}
</script>