<template>
  <section class="space-y-8">
    <div class="grid gap-6 lg:grid-cols-[1.3fr_0.9fr]">
      <div class="panel-dark overflow-hidden p-8 sm:p-10">
        <div class="max-w-2xl space-y-6">
          <div class="inline-flex items-center gap-2 rounded-full border border-brand-300/30 bg-brand-300/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.28em] text-brand-200">
            Full stack e-commerce
          </div>
          <div class="space-y-4">
            <h1 class="font-display text-4xl font-bold leading-tight sm:text-5xl lg:text-6xl">
              Welcom to my shop for faster service!!
            </h1>
            <p class="max-w-xl text-base leading-7 text-slate-300 sm:text-lg">
              Lorem ipsum dolor sit amet consectetur adipisicing elit. Magnam, molestiae!
            </p>
          </div>

          <div class="flex flex-wrap gap-3">
            <router-link to="/products" class="btn-primary">Shop products</router-link>
            <router-link to="/register" class="btn-secondary">Create account</router-link>
          </div>

          <div class="grid gap-3 sm:grid-cols-3">
            <div class="rounded-3xl border border-white/10 bg-white/5 p-4">
              <p class="text-xs uppercase tracking-[0.24em] text-slate-400">Featured</p>
              <p class="mt-2 font-display text-2xl font-bold">{{ catalog.featuredProducts.length }}</p>
            </div>
            <div class="rounded-3xl border border-white/10 bg-white/5 p-4">
              <p class="text-xs uppercase tracking-[0.24em] text-slate-400">Categories</p>
              <p class="mt-2 font-display text-2xl font-bold">{{ catalog.categories.length }}</p>
            </div>
            <div class="rounded-3xl border border-white/10 bg-white/5 p-4">
              <p class="text-xs uppercase tracking-[0.24em] text-slate-400">Live API</p>
              <p class="mt-2 font-display text-2xl font-bold">Sanctum</p>
            </div>
          </div>
        </div>
      </div>

      <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
        <div class="panel p-5">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">Top categories</p>
              <h2 class="font-display text-2xl font-bold text-slate-950">Browse by collection</h2>
            </div>
            <router-link to="/products" class="text-sm font-semibold text-slate-600 hover:text-slate-950">View all</router-link>
          </div>
          <div class="mt-5 flex flex-wrap gap-2">
            <button
              v-for="category in catalog.topCategories"
              :key="category.id"
              class="rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-medium text-slate-700 transition hover:border-brand-300 hover:bg-brand-50 hover:text-slate-950"
            >
              {{ category.name }}
            </button>
          </div>
        </div>

        <div class="panel p-5">
          <p class="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">Workflow</p>
          <div class="mt-4 space-y-3 text-sm text-slate-600">
            <p>1. Login or register.</p>
            <p>2. Add products to cart or wishlist.</p>
            <p>3. Checkout and track the order history.</p>
            <p>4. Leave reviews after a purchase.</p>
          </div>
        </div>
      </div>
    </div>

    <section class="space-y-4">
      <div class="flex items-end justify-between gap-4">
        <div>
          <p class="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">Featured picks</p>
          <h2 class="font-display text-3xl font-bold text-white">Products worth a second look</h2>
        </div>
        <router-link to="/products" class="btn-soft">All products</router-link>
      </div>

      <div v-if="catalog.featuredProducts.length" class="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        <ProductCard
          v-for="product in catalog.featuredProducts"
          :key="product.id"
          :product="product"
          @add-to-cart="handleAddToCart"
          @wishlist="handleWishlist"
        />
      </div>
      <div v-else class="panel-dark p-8 text-slate-300">
        Featured products will appear here once the backend is seeded.
      </div>
    </section>
  </section>
</template>

<script setup>
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import ProductCard from '../components/ProductCard.vue'
import { useAuthStore } from '../stores/AuthStore'
import { useCartStore } from '../stores/CartStore'
import { useCatalogStore } from '../stores/CatalogStore'
import { useWishlistStore } from '../stores/WishlistStore'

const router = useRouter()
const auth = useAuthStore()
const cart = useCartStore()
const wishlist = useWishlistStore()
const catalog = useCatalogStore()

const ensureAuth = async () => {
  if (!auth.isAuthenticated) {
    await router.push({ name: 'login', query: { redirect: router.currentRoute.value.fullPath } })
    return false
  }

  return true
}

const handleAddToCart = async (product) => {
  if (!(await ensureAuth())) return
  await cart.addItem(product.id)
}

const handleWishlist = async (product) => {
  if (!(await ensureAuth())) return
  await wishlist.addItem(product.id)
}

onMounted(async () => {
  await Promise.allSettled([catalog.loadFeaturedProducts(), catalog.loadCategories()])
})
</script>
