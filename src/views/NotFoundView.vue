<template>
  <section class="mx-auto flex max-w-2xl flex-col items-center gap-6 rounded-[32px] border border-white/10 bg-white/5 p-10 text-center shadow-glow backdrop-blur-xl">
    <p class="text-xs font-semibold uppercase tracking-[0.26em] text-slate-400">404</p>
    <h1 class="font-display text-4xl font-bold text-white">We couldn’t find that page.</h1>
    <p class="max-w-lg text-sm leading-7 text-slate-300">
      The page may have moved, or the link you followed might be broken. Head back to the storefront and keep browsing.
    </p>

    <div class="flex flex-wrap items-center justify-center gap-3">
      <router-link to="/" class="btn-primary">Go home</router-link>
      <router-link to="/products" class="btn-secondary">Browse products</router-link>
    </div>
  </section>
</template>

<script setup>
</script>
