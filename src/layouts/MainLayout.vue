<template>
  <div class="min-h-screen">
    <Navbar />
    <main class="shell py-6 sm:py-10">
      <RouterView />
    </main>
    <footer class="shell pb-8 pt-4 text-xs text-slate-500">
      <div class="border-t border-white/10 pt-4">
        <p>Channy Shop, a full stack e-commerce system powered by Laravel and Vue.</p>
      </div>
    </footer>
  </div>
</template>

<script setup>
import Navbar from '../components/Navbar.vue'
</script>
