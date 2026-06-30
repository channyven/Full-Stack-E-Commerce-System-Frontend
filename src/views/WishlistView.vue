<template>
  <div class="container mx-auto p-6 max-w-6xl min-h-screen text-white">
    <div class="mb-8 pt-4">
      <span class="text-xs font-bold uppercase tracking-widest text-rose-400">Your Favorites</span>
      <h1 class="text-3xl font-extrabold text-white mt-1">Wishlist</h1>
    </div>

    <div v-if="wishlist.loading && wishlist.items.length === 0" class="text-center py-12 text-slate-400">
      <div class="animate-spin inline-block w-8 h-8 border-4 border-rose-400 border-t-transparent rounded-full mb-4"></div>
      <p>Loading your wishlist...</p>
    </div>

    <div v-else-if="!wishlist.loading && wishlist.items.length === 0" class="text-center py-16 bg-[#161b26] border border-slate-800 rounded-2xl shadow-xl">
      <p class="text-slate-400 text-lg font-medium mb-2">No saved items yet.</p>
      <p class="text-slate-500 text-sm mb-6">Browse products and save your favorites here.</p>
      <router-link to="/products" class="inline-flex items-center justify-center bg-rose-500 hover:bg-rose-400 text-white px-6 py-3 rounded-xl font-black transition shadow-lg shadow-rose-500/10">
        Explore products
      </router-link>
    </div>

    <div v-else class="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
      <div v-for="entry in wishlist.items" :key="entry.id" class="bg-[#161b26] border border-slate-800 rounded-3xl shadow-xl overflow-hidden group">
        <router-link :to="productLink(entry.product)" class="block">
          <div class="aspect-square bg-slate-950">
            <img
              v-if="productImage(entry.product)"
              :src="productImage(entry.product)"
              :alt="entry.product.name"
              class="h-full w-full object-cover transition duration-500 group-hover:scale-105"
            />
            <div v-else class="h-full w-full flex items-center justify-center text-slate-600 text-3xl font-black">
              {{ initials(entry.product.name) }}
            </div>
          </div>

          <div class="p-5 space-y-3">
            <p class="text-xs font-semibold uppercase tracking-widest text-slate-500">{{ entry.product.category?.name || 'Product' }}</p>
            <h3 class="font-bold text-white text-sm leading-snug line-clamp-2">{{ entry.product.name }}</h3>

            <div class="flex items-baseline justify-between">
              <div>
                <p v-if="entry.product.sale_price" class="text-[10px] uppercase font-black tracking-wider text-rose-400 bg-rose-500/10 px-2 py-1 rounded-lg inline-block mr-2">-{{ discountPercent(entry.product) }}%</p>
                <p class="text-xl font-black text-white">{{ formatMoney(entry.product.sale_price || entry.product.price) }}</p>
                <p v-if="entry.product.sale_price" class="text-xs text-slate-500 line-through">{{ formatMoney(entry.product.price) }}</p>
              </div>
            </div>
          </div>
        </router-link>

        <div class="px-5 pb-5 flex items-center gap-3">
          <button
            @click="addToCart(entry.product)"
            class="flex-1 bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black py-2.5 rounded-xl transition"
          >
            Add to cart
          </button>
          <button
            @click="handleRemove(entry.product.id)"
            class="h-[38px] w-[38px] inline-flex items-center justify-center rounded-xl border border-slate-800 bg-slate-950 text-slate-400 hover:text-red-400 hover:border-red-500/60 transition"
            title="Remove from wishlist"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
          </button>
        </div>
      </div>
    </div>

    <div v-if="!wishlist.loading && wishlist.items.length > 4" class="mt-8 text-center">
      <button class="text-xs font-bold text-slate-400 hover:text-white transition underline underline-offset-4">
        See all
      </button>
    </div>
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { useWishlistStore } from '../stores/WishlistStore'
import { useCartStore } from '../stores/CartStore'
import { formatMoney } from '../utils/money'
import { isDisplayableImage } from '../utils/media'

const wishlist = useWishlistStore()
const cart = useCartStore()

onMounted(() => {
  wishlist.loadWishlist()
})

const initials = (name) =>
  name
    ?.split(' ')
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join('')
    .toUpperCase() || 'S'

const discountPercent = (product) => {
  const original = Number(product.price)
  const sale = Number(product.sale_price)
  if (!original || !sale || sale >= original) return 0
  return Math.round(((original - sale) / original) * 100)
}

const productImage = (product) => {
  const path = product?.product_images?.[0]?.path
  if (isDisplayableImage(path)) return path

  const fallback = Array.isArray(product?.images) ? product.images.filter(isDisplayableImage)?.[0] : null
  return fallback || null
}

const productLink = (product) => ({
  name: 'product-details',
  params: { slug: product.slug || product.id },
})

const addToCart = async (product) => {
  try {
    await cart.addItem(product.id, 1)
  } catch (error) {
    alert(error?.response?.data?.message || 'Could not add to cart.')
  }
}

const handleRemove = async (productId) => {
  if (!confirm('Remove this item from your wishlist?')) return
  try {
    await wishlist.removeItem(productId)
  } catch (error) {
    alert(error?.response?.data?.message || 'Could not remove item.')
  }
}
</script>
