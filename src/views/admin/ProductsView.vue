<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <h1 class="text-2xl font-black tracking-tight text-white">Products</h1>
      <button
        class="text-xs font-black bg-[#fcd34d] text-slate-950 px-4 py-2 rounded-full hover:translate-y-0.5 transition"
        @click="openCreate"
      >New Product</button>
    </div>

    <div v-if="admin.productsLoading" class="text-sm text-slate-400">Loading…</div>
    <div v-else-if="admin.products.length" class="space-y-3">
      <div
        v-for="product in admin.products"
        :key="product.id"
        class="rounded-2xl bg-slate-900/60 border border-slate-800 p-4"
      >
        <div class="flex flex-col gap-3">
          <div class="flex items-start justify-between gap-4">
            <div class="space-y-1">
              <div class="text-sm font-bold text-white">{{ product.name || product.title }}</div>
              <div class="text-xs text-slate-400">
                Stock: {{ product.stock_quantity ?? '—' }} · {{ formatCurrency(product.price) }}
              </div>
              <div class="text-[11px] text-slate-500">Status: {{ product.status || 'unknown' }}</div>
            </div>
            <div class="flex gap-2">
              <button
                class="text-xs font-bold text-slate-300 border border-slate-700 px-3 py-1.5 rounded-full hover:border-slate-500 transition"
                @click="openView(product)"
              >View</button>
              <button
                class="text-xs font-bold text-slate-300 border border-slate-700 px-3 py-1.5 rounded-full hover:border-slate-500 transition"
                @click="openEdit(product)"
              >Edit</button>
              <button
                class="text-xs font-bold text-red-400 hover:text-red-300 transition"
                @click="remove(product.id)"
              >Delete</button>
            </div>
          </div>

          <div v-if="productPreview(product).length" class="flex flex-wrap gap-2">
            <img
              v-for="(img, idx) in productPreview(product)"
              :key="idx"
              :src="img"
              class="h-14 w-14 rounded-xl border border-slate-700 object-cover"
            />
          </div>
        </div>
      </div>
    </div>
    <div v-else class="text-sm text-slate-500">No products yet.</div>

    <div
      v-if="formVisible"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4"
    >
      <div class="w-full max-w-2xl rounded-2xl bg-slate-900 border border-slate-800 p-6">
        <div class="flex items-center justify-between">
          <h2 class="text-lg font-black text-white">{{ isEdit ? 'Edit product' : 'New product' }}</h2>
          <button class="text-xs font-bold text-slate-400 hover:text-white" @click="closeForm">Close</button>
        </div>

        <form class="mt-6 space-y-4" @submit.prevent="submit">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div class="space-y-2">
              <label class="label">Product Name</label>
              <input v-model="form.name" type="text" class="input-field" required />
            </div>
            <div class="space-y-2">
              <label class="label">Category</label>
              <select v-model="form.category_id" class="input-field">
                <option :value="null">Uncategorized</option>
                <option
                  v-for="category in categories"
                  :key="category.id"
                  :value="category.id"
                >{{ category.name }}</option>
              </select>
            </div>
            <div class="space-y-2">
              <label class="label">Status</label>
              <select v-model="form.status" class="input-field">
                <option value="published">Published</option>
                <option value="archived">Archived</option>
              </select>
            </div>
            <div class="space-y-2">
              <label class="label">Price</label>
              <input v-model.number="form.price" type="number" step="0.01" min="0" class="input-field" required />
            </div>
            <div class="space-y-2">
              <label class="label">Stock Quantity</label>
              <input v-model.number="form.stock_quantity" type="number" min="0" class="input-field" required />
            </div>
            <div class="space-y-2 md:col-span-2">
              <label class="label">Product Image</label>
              <input type="file" accept="image/*" multiple class="input-field" @change="onImagesSelected" />
              <p class="text-[11px] text-slate-500">You can upload one or more product photos.</p>
            </div>
          </div>

          <div class="space-y-2">
            <label class="label">Description</label>
            <textarea v-model="form.description" class="input-field" rows="4"></textarea>
          </div>

          <div v-if="error" class="text-sm text-rose-400">{{ error }}</div>

          <div class="flex justify-end gap-3">
            <button type="button" class="text-sm font-bold text-slate-300" @click="closeForm">Cancel</button>
            <button type="submit" class="btn-primary" :disabled="submitting">
              {{ submitting ? 'Saving...' : 'Save product' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <div
      v-if="viewing"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4"
    >
      <div class="w-full max-w-2xl rounded-2xl bg-slate-900 border border-slate-800 p-6">
        <div class="flex items-center justify-between">
          <h2 class="text-lg font-black text-white">Product details</h2>
          <button class="text-xs font-bold text-slate-400 hover:text-white" @click="viewing = null">Close</button>
        </div>
        <div class="mt-6 space-y-4 text-sm text-slate-300">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <div class="text-[11px] font-bold text-slate-500 uppercase">Product</div>
              <div class="text-white font-semibold">{{ viewing.name || viewing.title }}</div>
            </div>
            <div>
              <div class="text-[11px] font-bold text-slate-500 uppercase">Price</div>
              <div class="text-white">{{ formatCurrency(viewing.price) }}</div>
            </div>
            <div>
              <div class="text-[11px] font-bold text-slate-500 uppercase">Stock</div>
              <div class="text-white">{{ viewing.stock_quantity ?? '—' }}</div>
            </div>
            <div>
              <div class="text-[11px] font-bold text-slate-500 uppercase">Status</div>
              <div class="text-white">{{ viewing.status || 'unknown' }}</div>
            </div>
          </div>
          <div>
            <div class="text-[11px] font-bold text-slate-500 uppercase">Description</div>
            <div class="mt-1 text-white">{{ viewing.description || 'No description provided.' }}</div>
          </div>
          <div v-if="productPreview(viewing).length" class="flex flex-wrap gap-3">
            <img
              v-for="(img, idx) in productPreview(viewing)"
              :key="idx"
              :src="img"
              class="h-24 w-24 rounded-xl border border-slate-700 object-cover"
            />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { useAdminStore } from '../../stores/AdminStore'

const admin = useAdminStore()

const formVisible = ref(false)
const viewing = ref(null)
const isEdit = ref(false)
const error = ref('')
const submitting = ref(false)

const categories = ref([])
const form = ref({
  id: null,
  name: '',
  category_id: null,
  price: 0,
  stock_quantity: 0,
  description: '',
  status: 'published',
  images: [],
})

const resetForm = () => {
  form.value = {
    id: null,
    name: '',
    category_id: null,
    price: 0,
    stock_quantity: 0,
    description: '',
    status: 'published',
    images: [],
  }
  error.value = ''
}

const loadCategories = async () => {
  if (categories.value.length) return
  try {
    const response = await admin.api.get('/v1/categories')
    const items = response.data.data || response.data || []
    categories.value = Array.isArray(items) ? items : []
  } catch (err) {
    categories.value = []
  }
}

const openCreate = async () => {
  resetForm()
  isEdit.value = false
  formVisible.value = true
  await loadCategories()
}

const openEdit = async (product) => {
  error.value = ''
  isEdit.value = true
  formVisible.value = true
  form.value = {
    id: product.id,
    name: product.name || '',
    category_id: product.category_id || product.category?.id || null,
    price: product.price ? Number(product.price) : 0,
    stock_quantity: product.stock_quantity ?? 0,
    description: product.description || '',
    status: product.status || 'published',
    images: [],
  }
}

const openView = (product) => {
  viewing.value = product
}

const closeForm = () => {
  formVisible.value = false
}

const onImagesSelected = (event) => {
  form.value.images = Array.from(event.target.files || [])
}

const productPreview = (product) => {
  const images = product.product_images || product.images || []
  return images
    .map((item) => {
      const text = typeof item === 'string' ? item : item.path || item.url || ''
      const normalized = text.replace(/^public\//, '').replace(/^\/+/, '')
      if (!normalized) return ''
      const base = admin.api?.defaults?.baseURL || ''
      const rel = normalized.startsWith('storage/') ? normalized : `storage/${normalized}`
      return base ? `${base}/${rel}` : `/${rel}`
    })
    .filter(Boolean)
    .slice(0, 6)
}

const formatCurrency = (value) => {
  const n = Number(value)
  if (Number.isNaN(n)) return '—'
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n)
}

const submit = async () => {
  submitting.value = true
  error.value = ''

  try {
    if (isEdit.value) {
      await admin.updateProduct(form.value.id, form.value)
    } else {
      await admin.createProduct(form.value)
    }

    await admin.loadProducts()

    if (isEdit.value) {
      viewing.value = admin.products.find((item) => item.id === form.value.id) ?? null
      openView(viewing.value)
    } else {
      const saved = admin.products[0]
      if (saved) {
        viewing.value = saved
        openView(saved)
      }
    }

    closeForm()
  } catch (err) {
    error.value = err?.response?.data?.message || 'Failed to save product.'
  } finally {
    submitting.value = false
  }
}

const remove = async (id) => {
  if (!confirm('Delete this product?')) return
  try {
    await admin.deleteProduct(id)
    viewing.value = null
    await admin.loadProducts()
  } catch (err) {
    error.value = err?.response?.data?.message || 'Failed to delete product.'
  }
}

onMounted(async () => {
  await admin.loadProducts()
})
</script>

<style scoped>
.label {
  display: block;
  font-size: 11px;
  font-weight: 700;
  color: #a1a1aa;
}

.input-field {
  width: 100%;
  border-radius: 10px;
  border: 1px solid #27303b;
  background: #0b111a;
  color: #f5f7fb;
  padding: 10px 12px;
  font-size: 14px;
}

.input-field:focus {
  outline: none;
  border-color: #fcd34d;
}

textarea.input-field {
  resize: vertical;
  min-height: 80px;
}
</style>
