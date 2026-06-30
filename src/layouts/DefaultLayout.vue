<template>
  <div class="min-h-screen">
    <div class="shell flex items-center justify-between py-6">
      <router-link to="/" class="flex items-center gap-3">
        <div class="grid h-11 w-11 place-items-center rounded-2xl bg-brand-300 font-display text-lg font-bold text-slate-950">
          N
        </div>
        <div>
          <p class="font-display text-lg font-bold leading-none tracking-tight text-white">Channy Shop</p>
          <p class="text-xs text-slate-400">Customer access</p>
        </div>
      </router-link>
      <router-link to="/" class="btn-soft">Back to store</router-link>
    </div>

    <main class="shell flex min-h-[calc(100vh-96px)] items-center justify-center py-8">
      <RouterView />
    </main>
  </div>
</template>

<script setup>
</script>
