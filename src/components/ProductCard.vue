<template>
  <article class="group overflow-hidden rounded-[28px] border border-white/10 bg-white/95 text-slate-900 shadow-glow transition hover:-translate-y-1">
    <router-link :to="{ name: 'product-details', params: { slug: product.slug } }" class="block">
      <div class="relative aspect-[4/3] overflow-hidden bg-slate-100">
        <img
          v-if="imageUrl"
          :src="imageUrl"
          :alt="product.name"
          class="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        <div v-else class="flex h-full items-center justify-center bg-gradient-to-br from-slate-200 to-slate-300">
          <span class="font-display text-2xl font-bold text-slate-400">{{ initials }}</span>
        </div>
        <div class="absolute left-4 top-4 rounded-full bg-slate-950/80 px-3 py-1 text-xs font-semibold text-white">
          {{ product.category?.name ?? 'Uncategorized' }}
        </div>
      </div>
    </router-link>

    <div class="space-y-4 p-5">
      <div class="space-y-2">
        <router-link :to="{ name: 'product-details', params: { slug: product.slug } }" class="block">
          <h3 class="font-display text-xl font-bold leading-tight text-slate-950 group-hover:text-slate-700">
            {{ product.name }}
          </h3>
        </router-link>
        <p class="line-clamp-2 text-sm leading-6 text-slate-600">
          {{ product.description }}
        </p>
      </div>

      <div class="flex items-end justify-between gap-4">
        <div>
          <p class="text-xs font-medium uppercase tracking-[0.2em] text-slate-500">From</p>
          <p class="font-display text-2xl font-bold text-slate-950">{{ formattedPrice }}</p>
        </div>
        <div class="text-right text-xs text-slate-500">
          <p>{{ product.stock_quantity }} in stock</p>
          <p v-if="product.sale_price" class="text-brand-700">Sale price active</p>
        </div>
      </div>

      <div class="flex flex-wrap gap-2">
        <button class="btn-primary flex-1" @click="emit('add-to-cart', product)">
          Add to cart
        </button>
        <button class="btn-soft flex-1" @click="emit('wishlist', product)">
          Wishlist
        </button>
      </div>
    </div>
  </article>
</template>

<script setup>
import { computed } from 'vue'
import { formatMoney } from '../utils/money'
import { isDisplayableImage } from '../utils/media'

const props = defineProps({
  product: {
    type: Object,
    required: true,
  },
})

const emit = defineEmits(['add-to-cart', 'wishlist'])

const imageUrl = computed(() => {
  const candidate = props.product.primary_image?.path || props.product.images?.[0] || ''
  return isDisplayableImage(candidate) ? candidate : ''
})
const formattedPrice = computed(() => formatMoney(props.product.sale_price ?? props.product.price))
const initials = computed(() =>
  props.product.name
    .split(' ')
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join('')
    .toUpperCase(),
)
</script>
