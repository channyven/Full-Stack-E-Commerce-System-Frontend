<template>
  <div class="space-y-6">
    <div class="flex flex-col gap-1">
      <span class="text-xs font-bold uppercase tracking-widest text-amber-400">Catalog Admin</span>
      <h1 class="text-3xl font-extrabold tracking-tight text-white">Products</h1>
    </div>

    <div class="grid gap-6 lg:grid-cols-3">
      <form class="lg:col-span-1 space-y-4 rounded-3xl border border-slate-800 bg-[#161b26] p-5 shadow-xl" @submit.prevent="submitForm">
        <p class="text-xs font-black uppercase tracking-widest text-slate-500">{{ isEditing ? 'Edit product' : 'Create product' }}</p>
        <label class="block text-xs font-semibold text-slate-300">Name
          <input v-model="form.name" class="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white" required>
        </label>
        <label class="block text-xs font-semibold text-slate-300">Price
          <input v-model="form.price" type="number" step="0.01" class="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white" required>
        </label>
        <label class="block text-xs font-semibold text-slate-300">Sale price
          <input v-model="form.sale_price" type="number" step="0.01" class="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white">
        </label>
        <label class="block text-xs font-semibold text-slate-300">Stock
          <input v-model="form.stock_quantity" type="number" class="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white" required>
        </label>
        <label class="block text-xs font-semibold text-slate-300">Category
          <select v-model="form.category_id" class="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white">
            <option value="">None</option>
            <option v-for="category in categories" :key="category.id" :value="category.id">{{ category.name }}</option>
          </select>
        </label>

        <label class="flex items-center gap-2 text-xs text-slate-300">
          <input v-model="form.is_featured" type="checkbox" true-value="1" false-value="0" class="h-4 w-4 rounded border-slate-700 bg-slate-950">
          Featured
        </label>

        <label class="block text-xs font-semibold text-slate-300">Image
          <input type="file" class="mt-1 text-xs text-slate-300" @change="onImage">
        </label>
        <textarea v-model="form.description" rows="3" class="mt-1 w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white"></textarea>
        <button type="submit" class="w-full rounded-xl bg-amber-400 py-2.5 font-black text-slate-950">{{ isEditing ? 'Save changes' : 'Create product' }}</button>
        <button v-if="isEditing" type="button" class="w-full rounded-xl border border-slate-800 py-2.5 font-bold text-slate-300" @click="resetForm">Cancel</button>
      </form>

      <div class="lg:col-span-2 rounded-3xl border border-slate-800 bg-[#161b26] shadow-xl">
        <div class="overflow-x-auto">
          <table class="w-full border-collapse text-xs">
            <thead>
              <tr class="bg-slate-950 text-slate-400 font-mono uppercase tracking-wider border-b border-slate-800/80">
                <th class="p-4 text-left font-bold">ID</th>
                <th class="p-4 text-left font-bold">Image</th>
                <th class="p-4 text-left font-bold">Name</th>
                <th class="p-4 text-left font-bold">Price</th>
                <th class="p-4 text-left font-bold">Stock</th>
                <th class="p-4 text-right font-bold">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-800/50 text-slate-300 font-medium">
              <tr v-for="product in admin.products" :key="product.id" class="hover:bg-slate-900/40 transition">
                <td class="p-4 font-mono">{{ product.id }}</td>
                <td class="p-4">
<img v-if="productImage(product)" :src="productImage(product)" class="h-9 w-9 rounded-lg border border-slate-800 object-cover bg-slate-950" />
                </td>
                <td class="p-4">
                  <p class="font-bold text-white text-sm">{{ product.name }}</p>
                  <p class="text-[10px] text-slate-500 font-mono">{{ product.sku }}</p>
                </td>
                <td class="p-4 font-mono font-black text-white">${{ currentPrice(product) }}</td>
                <td class="p-4">{{ product.stock_quantity }}</td>
                <td class="p-4 text-right space-x-1">
                  <button @click="editProduct(product)" class="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 font-bold text-slate-200 rounded-md transition">Edit</button>
                  <button @click="deleteProduct(product)" class="px-2.5 py-1.5 bg-red-500/10 hover:bg-red-500/20 font-bold text-red-400 rounded-md transition">Delete</button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { useAdminStore } from '../stores/AdminStore'
import { isDisplayableImage } from '../utils/media'
import { resolveImage } from '../utils/images'


const admin = useAdminStore()

const emptyForm = () => ({
  name: '',
  description: '',
  price: 0,
  sale_price: null,
  stock_quantity: 0,
  low_stock_threshold: 5,
  category_id: '',
  is_featured: '0',
  product_images: [],
})

const form = reactive(emptyForm())
const isEditing = ref(false)

onMounted(() => {
  admin.loadOrders().then(() => fetchProducts())
})

const imageFile = ref(null)

const categories = computed(() => admin.productCategories || [])

const fetchProducts = async () => {
  const { data } = await api.get('/v1/products')
  admin.products = data.data ?? []
}

const onImage = (event) => {
  imageFile.value = event.target.files[0]
}

const productImage = (product) => {
  const candidates = Array.isArray(product.product_images) ? product.product_images : []
  const imgObj = candidates[0]
  const path = typeof imgObj === 'string' ? imgObj : imgObj?.path

  // product.primary_image can be an object (resource) or a string (legacy)
  const primary = product.primary_image
  const primaryPath = typeof primary === 'string' ? primary : primary?.path

  if (isDisplayableImage(path)) return resolveImage(path)
  if (isDisplayableImage(primaryPath)) return resolveImage(primaryPath)

  return ''
}


const currentPrice = (product) => (product.sale_price ?? product.price)

const resetForm = () => {
  Object.assign(form, emptyForm())
  imageFile.value = null
  isEditing.value = false
}

const submitForm = async () => {
  const payload = { ...form }

  if (imageFile.value) {
    payload.product_images = [imageFile.value]
  }

  if (!isEditing.value) {
    await admin.createProduct(payload)
  } else {
    await admin.updateProduct(form.id, payload)
  }

  resetForm()
}

const editProduct = (product) => {
  Object.assign(form, product)
  form.category_id = product.category_id
  isEditing.value = true
}

const deleteProduct = async (product) => {
  if (!confirm(`Delete product "${product.name}"?`)) return
  await admin.deleteProduct(product.id)
}
</script>
