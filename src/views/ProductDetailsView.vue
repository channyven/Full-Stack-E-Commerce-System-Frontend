<template>
  <section v-if="product" class="space-y-8">
    <div class="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
      <div class="panel overflow-hidden">
        <div class="aspect-[4/3] bg-slate-100">
          <img
            v-if="activeImage"
            :src="activeImage"
            :alt="product.name"
            class="h-full w-full object-cover"
          />
          <div v-else class="flex h-full items-center justify-center bg-gradient-to-br from-slate-200 to-slate-300">
            <span class="font-display text-3xl font-bold text-slate-400">{{ initials }}</span>
          </div>
        </div>

        <div v-if="gallery.length > 1" class="flex gap-3 overflow-x-auto p-4">
          <button
            v-for="(image, index) in gallery"
            :key="`${image}-${index}`"
            class="h-20 w-20 flex-shrink-0 overflow-hidden rounded-2xl border border-slate-200 bg-slate-100"
            @click="activeImageIndex = index"
          >
            <img :src="image" :alt="`${product.name} ${index + 1}`" class="h-full w-full object-cover" />
          </button>
        </div>
      </div>

      <div class="panel p-6 sm:p-8">
        <div class="space-y-4">
          <div class="flex flex-wrap items-center gap-2">
            <span class="rounded-full bg-slate-900 px-3 py-1 text-xs font-semibold text-white">
              {{ product.category?.name ?? 'Products' }}
            </span>
            <span v-if="product.is_featured" class="rounded-full bg-brand-100 px-3 py-1 text-xs font-semibold text-brand-800">
              Featured
            </span>
          </div>

          <div class="space-y-3">
            <h1 class="font-display text-4xl font-bold text-slate-950">{{ product.name }}</h1>
            <p class="text-base leading-7 text-slate-600">{{ product.description }}</p>
          </div>

          <div class="flex flex-wrap items-end justify-between gap-4 rounded-3xl border border-slate-200 bg-slate-50 p-4">
            <div>
              <p class="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">Price</p>
              <div class="mt-1 flex items-baseline gap-3">
                <p class="font-display text-3xl font-bold text-slate-950">{{ formattedPrice }}</p>
                <p v-if="product.sale_price" class="text-sm text-slate-400 line-through">{{ formatMoney(product.price) }}</p>
              </div>
            </div>
            <div class="text-right text-sm text-slate-600">
              <p>{{ product.stock_quantity }} available</p>
              <p v-if="product.low_stock_threshold && product.stock_quantity <= product.low_stock_threshold" class="font-semibold text-amber-700">
                Low stock
              </p>
            </div>
          </div>

          <div class="flex flex-wrap gap-3">
            <button class="btn-primary" @click="handleAddToCart">Add to cart</button>
            <button class="btn-soft" @click="handleWishlist">Save to wishlist</button>
          </div>

          <div class="rounded-3xl border border-slate-200 bg-white p-4">
            <p class="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">Product details</p>
            <dl class="mt-4 grid gap-3 text-sm text-slate-600 sm:grid-cols-2">
              <div>
                <dt class="font-medium text-slate-900">SKU</dt>
                <dd>{{ product.sku }}</dd>
              </div>
              <div>
                <dt class="font-medium text-slate-900">Status</dt>
                <dd>{{ product.status }}</dd>
              </div>
              <div>
                <dt class="font-medium text-slate-900">Inventory</dt>
                <dd>{{ product.stock_quantity }} items</dd>
              </div>
              <div>
                <dt class="font-medium text-slate-900">Category</dt>
                <dd>{{ product.category?.name }}</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </div>

    <div class="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
      <div class="panel p-6">
        <h2 class="font-display text-2xl font-bold text-slate-950">Write a review</h2>
        <p class="mt-2 text-sm text-slate-600">Logged-in customers can share an honest rating and comment.</p>

        <form class="mt-5 space-y-4" @submit.prevent="submitReview">
          <div>
            <label class="label">Rating</label>
            <select v-model="reviewForm.rating" class="select-field">
              <option v-for="rating in [5, 4, 3, 2, 1]" :key="rating" :value="rating">{{ rating }} stars</option>
            </select>
          </div>

          <div>
            <label class="label">Title</label>
            <input v-model="reviewForm.title" type="text" class="input-field" placeholder="What did you like most?" />
          </div>

          <div>
            <label class="label">Comment</label>
            <textarea v-model="reviewForm.content" rows="4" class="input-field resize-none" placeholder="Tell us about your experience"></textarea>
          </div>

          <p v-if="reviewMessage" class="text-sm font-medium text-amber-700">{{ reviewMessage }}</p>

          <button class="btn-primary w-full" type="submit">Submit review</button>
        </form>
      </div>

      <div class="space-y-4">
        <div class="panel p-6">
          <div class="flex items-center justify-between gap-3">
            <div>
              <p class="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">Customer feedback</p>
              <h2 class="font-display text-2xl font-bold text-slate-950">Reviews</h2>
            </div>
            <span class="rounded-full bg-slate-100 px-3 py-1 text-sm font-semibold text-slate-700">{{ reviews.length }}</span>
          </div>

          <div v-if="reviews.length" class="mt-5 space-y-4">
            <article v-for="review in reviews" :key="review.id" class="rounded-3xl border border-slate-200 bg-slate-50 p-4">
              <div class="flex items-center justify-between gap-4">
                <div>
                  <p class="font-semibold text-slate-950">{{ review.user?.name ?? 'Customer' }}</p>
                  <p class="text-xs text-slate-500">{{ review.created_at }}</p>
                </div>
                <div class="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700">
                  {{ review.rating }} / 5
                </div>
              </div>
              <p v-if="review.title" class="mt-3 font-medium text-slate-900">{{ review.title }}</p>
              <p class="mt-2 text-sm leading-6 text-slate-600">{{ review.content || 'No comment provided.' }}</p>
            </article>
          </div>

          <div v-else class="mt-5 rounded-3xl border border-dashed border-slate-200 p-6 text-sm text-slate-500">
            No reviews yet.
          </div>
        </div>

        <div class="panel-dark p-6">
          <p class="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">Need an account?</p>
          <p class="mt-3 text-sm leading-6 text-slate-300">
            Cart, wishlist, checkout, and reviews all use the authenticated API. Log in to unlock the full flow.
          </p>
          <div class="mt-4 flex flex-wrap gap-3">
            <router-link to="/login" class="btn-primary">Login</router-link>
            <router-link to="/register" class="btn-secondary">Register</router-link>
          </div>
        </div>
      </div>
    </div>
  </section>

  <section v-else class="panel-dark p-8 text-center text-slate-300">
    Loading product...
  </section>
</template>

<script setup>
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { formatMoney } from '../utils/money'
import { isDisplayableImage } from '../utils/media'
import { useAuthStore } from '../stores/AuthStore'
import { useCartStore } from '../stores/CartStore'
import { useCatalogStore } from '../stores/CatalogStore'
import { useReviewStore } from '../stores/ReviewStore'
import { useWishlistStore } from '../stores/WishlistStore'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const cart = useCartStore()
const wishlist = useWishlistStore()
const catalog = useCatalogStore()
const reviewStore = useReviewStore()

const activeImageIndex = ref(0)
const reviewMessage = ref('')
const reviewForm = reactive({
  rating: 5,
  title: '',
  content: '',
})

const product = computed(() => catalog.currentProduct)
const gallery = computed(() => {
  const images = product.value?.product_images?.map((image) => image.path) ?? []
  const displayableImages = images.filter((image) => isDisplayableImage(image))
  if (displayableImages.length > 0) return displayableImages

  return (product.value?.images ?? []).filter((image) => isDisplayableImage(image))
})
const activeImage = computed(() => gallery.value[activeImageIndex.value] ?? gallery.value[0] ?? '')
const initials = computed(() =>
  product.value?.name
    ?.split(' ')
    .slice(0, 2)
    .map((part) => part.charAt(0))
    .join('')
    .toUpperCase() || 'P',
)
const formattedPrice = computed(() => formatMoney(product.value?.sale_price ?? product.value?.price))
const reviews = computed(() => catalog.reviews)

const loadProduct = async () => {
  if (!route.params.slug) return

  await catalog.loadProduct(route.params.slug)
  activeImageIndex.value = 0

  if (catalog.currentProduct?.id) {
    await catalog.loadProductReviews(catalog.currentProduct.id)
  }
}

const ensureAuth = async () => {
  if (!auth.isAuthenticated) {
    await router.push({ name: 'login', query: { redirect: route.fullPath } })
    return false
  }

  return true
}

const handleAddToCart = async () => {
  if (!(await ensureAuth())) return
  await cart.addItem(product.value.id)
}

const handleWishlist = async () => {
  if (!(await ensureAuth())) return
  await wishlist.addItem(product.value.id)
}

const submitReview = async () => {
  if (!(await ensureAuth())) return

  await reviewStore.createReview({
    product_id: product.value.id,
    rating: reviewForm.rating,
    title: reviewForm.title,
    content: reviewForm.content,
  })

  reviewMessage.value = 'Your review was submitted and is awaiting approval.'
  reviewForm.rating = 5
  reviewForm.title = ''
  reviewForm.content = ''
  if (catalog.currentProduct?.id) {
    await catalog.loadProductReviews(catalog.currentProduct.id)
  }
}

watch(
  () => route.params.slug,
  () => {
    loadProduct()
  },
)

onMounted(loadProduct)
</script>
