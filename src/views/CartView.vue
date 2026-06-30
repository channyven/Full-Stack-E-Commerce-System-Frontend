<template>
  <div class="container mx-auto p-6 max-w-6xl min-h-screen text-white">
    <div class="mb-8 pt-4">
      <span class="text-xs font-bold uppercase tracking-widest text-amber-400">Your Selection</span>
      <h1 class="text-3xl font-extrabold text-white mt-1">Shopping Cart</h1>
    </div>

    <div v-if="cartStore.loading && cartStore.totalItems === 0" class="text-center py-12 text-slate-400">
      <div class="animate-spin inline-block w-8 h-8 border-4 border-amber-400 border-t-transparent rounded-full mb-4"></div>
      <p>Updating your cart...</p>
    </div>

    <div
      v-else-if="cartStore.totalItems === 0"
      class="text-center py-16 bg-[#161b26] border border-slate-800 rounded-2xl shadow-xl max-w-2xl mx-auto my-8 px-6"
    >
      <div class="w-16 h-16 bg-amber-400/10 text-amber-400 rounded-full flex items-center justify-center mx-auto mb-4">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" /></svg>
      </div>
      <p class="text-slate-200 text-lg font-medium mb-2">Your cart is currently empty.</p>
      <p class="text-slate-400 text-sm mb-6 max-w-sm mx-auto">Browse curated products and complete your checkout through the live API.</p>
      <router-link to="/" class="inline-flex items-center justify-center bg-amber-400 hover:bg-amber-300 text-slate-950 px-6 py-3 rounded-xl font-black transition shadow-lg shadow-amber-400/10">
        Continue Shopping
      </router-link>
    </div>

    <div v-else class="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
      <div class="lg:col-span-2 space-y-5">
        <div
          v-for="item in cartStore.items"
          :key="item.product.id"
          class="bg-[#161b26] border border-slate-800 rounded-3xl p-5 shadow-xl"
        >
          <div class="flex flex-col sm:flex-row gap-5">
            <router-link :to="productLink(item.product)" class="shrink-0">
              <img
                v-if="productImage(item.product)"
                :src="productImage(item.product)"
                :alt="item.product.name"
                class="h-28 w-28 sm:h-24 sm:w-24 object-cover rounded-2xl bg-slate-950 border border-slate-800"
              />
              <div v-else class="h-28 w-28 sm:h-24 sm:w-24 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-center text-slate-600 font-black">
                {{ initials(item.product.name) }}
              </div>
            </router-link>

            <div class="flex-1 space-y-2">
              <div class="flex items-start justify-between gap-3">
                <div>
                  <router-link :to="productLink(item.product)" class="font-bold text-white text-base sm:text-lg hover:text-amber-300">
                    {{ item.product.name }}
                  </router-link>
                  <p class="text-slate-400 text-sm mt-0.5">Unit price: <span class="text-amber-400 font-bold">{{ formatMoney(item.product.price) }}</span></p>
                </div>
                <button
                  @click="handleRemove(item.product.id)"
                  class="text-slate-400 hover:text-red-400 transition p-2 bg-slate-950 border border-slate-800 rounded-xl"
                  title="Remove"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                </button>
              </div>

              <div class="flex items-center justify-between gap-4 pt-1">
                <div class="inline-flex items-center border border-slate-700 rounded-xl bg-slate-950">
                  <button
                    @click="cartStore.updateQuantity(item.product.id, Math.max(1, item.quantity - 1))"
                    class="px-3 py-2 bg-slate-800/30 hover:bg-slate-800 text-slate-200 font-black transition rounded-l-xl"
                  >
                    -
                  </button>
                  <span class="px-5 py-2 font-mono text-sm font-bold">{{ item.quantity }}</span>
                  <button
                    @click="cartStore.updateQuantity(item.product.id, item.quantity + 1)"
                    class="px-3 py-2 bg-slate-800/30 hover:bg-slate-800 text-slate-200 font-black transition rounded-r-xl"
                  >
                    +
                  </button>
                </div>

                <div class="text-right">
                  <p class="text-[10px] text-slate-500 uppercase tracking-widest font-semibold">Line total</p>
                  <p class="text-xl font-black text-white">{{ formatMoney(Number(item.product.price) * item.quantity) }}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="bg-[#161b26] border border-slate-800 rounded-3xl p-6 shadow-xl h-fit">
        <h2 class="text-xl font-black text-white mb-4">Order Summary</h2>
        <div class="space-y-3 pb-4 border-b border-slate-800 text-sm text-slate-300">
          <div class="flex justify-between">
            <span>Items</span>
            <span class="font-black text-amber-400">{{ cartStore.totalItems }}</span>
          </div>
          <div class="flex justify-between">
            <span>Subtotal</span>
            <span class="font-mono font-bold">{{ formatMoney(cartStore.totalPrice) }}</span>
          </div>
        </div>
        <div class="flex justify-between items-center pt-4 mb-6">
          <span class="font-semibold text-slate-400">Total</span>
          <span class="text-3xl font-black text-amber-400">{{ formatMoney(cartStore.totalPrice) }}</span>
        </div>

        <button
          @click="handleCheckout"
          :disabled="cartStore.loading"
          class="w-full bg-amber-400 hover:bg-amber-300 disabled:bg-slate-800 disabled:text-slate-600 text-slate-950 py-3.5 rounded-2xl font-black transition tracking-wide text-center block shadow-lg shadow-amber-400/10"
        >
          {{ cartStore.loading ? 'Processing...' : 'Checkout' }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useCartStore } from '../stores/CartStore'
import { formatMoney } from '../utils/money'
import { isDisplayableImage } from '../utils/media'

const cartStore = useCartStore()
const router = useRouter()

onMounted(() => cartStore.loadCart())

const initials = (name) =>
  name
    ?.split(' ')
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join('')
    .toUpperCase() || 'P'

const productImage = (product) => {
  const path = product?.product_images?.[0]?.path
  if (isDisplayableImage(path)) return path
  const next = Array.isArray(product?.images) ? product.images.filter(isDisplayableImage)?.[0] : null
  return next || null
}

const productLink = (product) => ({
  name: 'product-details',
  params: { slug: product.slug || product.id },
})

const handleCheckout = async () => {
  try {
    await cartStore.checkout()
    router.push('/orders')
  } catch (error) {
    alert(error?.response?.data?.message || 'Checkout failed. Please try again.')
  }
}

const handleRemove = async (productId) => {
  if (!confirm('Remove this item from cart?')) return
  try {
    await cartStore.removeItem(productId)
  } catch (error) {
    alert(error?.response?.data?.message || 'Could not remove item.')
  }
}
</script>
