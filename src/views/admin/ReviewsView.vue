<template>
  <div class="space-y-6">
    <h1 class="text-2xl font-black tracking-tight">Reviews</h1>

    <div class="space-y-3">
      <div v-for="review in reviews" :key="review.id" class="rounded-2xl bg-slate-900/60 border border-slate-800 p-4">
        <div class="text-sm font-bold">{{ review.user?.name || 'Customer' }} — {{ review.product?.name || 'Product' }}</div>
        <div class="text-xs text-slate-400">Rating: {{ review.rating }} · {{ review.comment }}</div>
      </div>
      <div v-if="!reviews.length" class="text-sm text-slate-500">No reviews yet.</div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const reviews = ref([
  { id: 1, user: { name: 'Alice' }, product: { name: 'Wireless Headphones' }, rating: 5, comment: 'Amazing sound!' },
  { id: 2, user: { name: 'Bob' }, product: { name: 'Running Shoes' }, rating: 4, comment: 'Very comfortable.' },
])
</script>
