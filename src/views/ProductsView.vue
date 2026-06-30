<template>
  <section class="space-y-6">
    <div class="panel p-5 sm:p-6">
      <div class="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p class="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">Catalog</p>
          <h1 class="font-display text-3xl font-bold text-slate-950 sm:text-4xl">Explore the product line</h1>
          <p class="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
            Search across the live catalog, narrow the categories, and jump straight into a product detail page.
          </p>
        </div>

        <form class="grid gap-3 sm:grid-cols-[1fr_auto]" @submit.prevent="applyFilters">
          <input v-model="filters.q" type="search" class="input-field min-w-[280px]" placeholder="Search by name, SKU, or description" />
          <button class="btn-primary" type="submit">Search</button>
        </form>
      </div>

      <div class="mt-5 grid gap-3 md:grid-cols-3">
        <select v-model="filters.category_id" class="select-field">
          <option value="">All categories</option>
          <option v-for="category in catalog.categories" :key="category.id" :value="category.id">
            {{ category.name }}
          </option>
        </select>

        <select v-model="filters.sort" class="select-field">
          <option value="latest">Newest first</option>
          <option value="price_asc">Price, low to high</option>
          <option value="price_desc">Price, high to low</option>
          <option value="oldest">Oldest first</option>
        </select>

        <button class="btn-soft" type="button" @click="resetFilters">Reset filters</button>
      </div>
    </div>

    <div v-if="catalog.loading" class="panel-dark p-8 text-center text-slate-300">
      Loading products...
    </div>

    <div v-else-if="catalog.products.length" class="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
      <ProductCard
        v-for="product in catalog.products"
        :key="product.id"
        :product="product"
        @add-to-cart="handleAddToCart"
        @wishlist="handleWishlist"
      />
    </div>

    <div v-else class="panel-dark p-8 text-center text-slate-300">
      No products matched your filters.
    </div>

    <div v-if="pagination.last_page > 1" class="panel-dark flex items-center justify-between gap-4 p-4">
      <button class="btn-secondary" :disabled="pagination.current_page <= 1" @click="changePage(pagination.current_page - 1)">
        Previous
      </button>

      <div class="text-sm text-slate-300">
        Page {{ pagination.current_page }} of {{ pagination.last_page }}
      </div>

      <button class="btn-secondary" :disabled="pagination.current_page >= pagination.last_page" @click="changePage(pagination.current_page + 1)">
        Next
      </button>
    </div>
  </section>
</template>

<script setup>
import { computed, onMounted, reactive, watch } from 'vue'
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

const filters = reactive({
  q: '',
  category_id: '',
  sort: 'latest',
  page: 1,
})

const pagination = computed(() => catalog.pagination.meta ?? {})

const applyFilters = async (page = 1) => {
  filters.page = page
  await catalog.loadProducts({
    q: filters.q || undefined,
    category_id: filters.category_id || undefined,
    sort: filters.sort,
    page,
  })
}

const resetFilters = async () => {
  filters.q = ''
  filters.category_id = ''
  filters.sort = 'latest'
  filters.page = 1
  await applyFilters()
}

const handleAddToCart = async (product) => {
  await cart.addItem(product.id)
}

const handleWishlist = async (product) => {
  await wishlist.addItem(product.id)
}

const changePage = async (page) => {
  await applyFilters(page)
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

watch(
  () => [filters.category_id, filters.sort],
  () => applyFilters(1),
)

onMounted(async () => {
  await Promise.allSettled([catalog.loadCategories(), applyFilters(1)])
})
</script>
