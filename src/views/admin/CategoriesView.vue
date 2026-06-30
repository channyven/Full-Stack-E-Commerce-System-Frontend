<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <h1 class="text-2xl font-black tracking-tight text-white">Categories</h1>
      <button
        class="text-xs font-black bg-[#fcd34d] text-slate-950 px-4 py-2 rounded-full hover:translate-y-0.5 transition"
        @click="openCreate"
      >New Category</button>
    </div>

    <div v-if="admin.categoriesLoading" class="text-sm text-slate-400">Loading…</div>
    <div v-else-if="admin.categories.length" class="space-y-3">
      <div
        v-for="category in admin.categories"
        :key="category.id"
        class="rounded-2xl bg-slate-900/60 border border-slate-800 p-4 flex items-center justify-between gap-4"
      >
        <div>
          <div class="text-sm font-bold text-white">{{ category.name }}</div>
          <div class="text-xs text-slate-400">{{ category.slug }}</div>
        </div>
        <div class="flex gap-2">
          <button
            class="text-xs font-bold text-sky-300 hover:text-sky-200 transition"
            @click="openEdit(category)"
          >Edit</button>
          <button
            class="text-xs font-bold text-red-400 hover:text-red-300 transition"
            @click="remove(category.id)"
          >Delete</button>
        </div>
      </div>
    </div>
    <div v-else class="text-sm text-slate-500">No categories yet.</div>

    <div
      v-if="formVisible"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4"
      @click.self="closeForm"
    >
      <div class="w-full max-w-xl rounded-2xl bg-slate-900 border border-slate-800 p-6">
        <div class="flex items-center justify-between">
          <h2 class="text-lg font-black text-white">{{ isEdit ? 'Edit category' : 'New category' }}</h2>
          <button class="text-xs font-bold text-slate-400 hover:text-white" @click="closeForm">Close</button>
        </div>

        <form class="mt-6 space-y-4" @submit.prevent="submit">
          <div class="space-y-2">
            <label class="label">Name</label>
            <input v-model="form.name" type="text" class="input-field" required />
          </div>

          <div class="space-y-2">
            <label class="label">Slug</label>
            <input v-model="form.slug" type="text" class="input-field" placeholder="leave blank to auto-generate" />
          </div>

          <div class="space-y-2">
            <label class="label">Description</label>
            <textarea v-model="form.description" class="input-field" rows="3"></textarea>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div class="space-y-2">
              <label class="label">Status</label>
              <select v-model="form.is_active" class="input-field">
                <option :value="true">Active</option>
                <option :value="false">Inactive</option>
              </select>
            </div>
            <div class="space-y-2">
              <label class="label">Position</label>
              <input v-model.number="form.position" type="number" class="input-field" min="0" />
            </div>
          </div>

          <div v-if="error" class="text-sm text-rose-400">{{ error }}</div>

          <div class="flex justify-end gap-3">
            <button type="button" class="text-sm font-bold text-slate-300" @click="closeForm">Cancel</button>
            <button type="submit" class="btn-primary" :disabled="submitting">{{ submitting ? 'Saving...' : 'Save category' }}</button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useAdminStore } from '../../stores/AdminStore'

const admin = useAdminStore()

const formVisible = ref(false)
const isEdit = ref(false)
const error = ref('')
const submitting = ref(false)

const form = ref({
  id: null,
  name: '',
  slug: '',
  description: '',
  is_active: true,
  position: 0,
})

const resetForm = () => {
  form.value = {
    id: null,
    name: '',
    slug: '',
    description: '',
    is_active: true,
    position: 0,
  }
  error.value = ''
}

const openCreate = () => {
  resetForm()
  isEdit.value = false
  formVisible.value = true
}

const openEdit = (category) => {
  isEdit.value = true
  formVisible.value = true
  error.value = ''
  form.value = {
    id: category.id,
    name: category.name || '',
    slug: category.slug || '',
    description: category.description || '',
    is_active: category.is_active !== undefined ? !!category.is_active : true,
    position: category.position ?? 0,
  }
}

const closeForm = () => {
  formVisible.value = false
}

const submit = async () => {
  submitting.value = true
  error.value = ''
  try {
    const payload = {
      name: form.value.name,
      slug: form.value.slug || null,
      description: form.value.description || null,
      is_active: form.value.is_active,
      position: form.value.position,
    }

    if (isEdit.value) {
      await admin.updateCategory(form.value.id, payload)
    } else {
      await admin.createCategory(payload)
    }

    await admin.loadCategories()
    closeForm()
  } catch (err) {
    error.value = err?.response?.data?.message || 'Failed to save category.'
  } finally {
    submitting.value = false
  }
}

const remove = async (id) => {
  if (!confirm('Delete this category?')) return
  try {
    await admin.deleteCategory(id)
    await admin.loadCategories()
  } catch (err) {
    error.value = err?.response?.data?.message || 'Failed to delete category.'
  }
}

onMounted(() => {
  admin.loadCategories()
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

.btn-primary {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 8px 14px;
  border-radius: 9999px;
  font-size: 13px;
  font-weight: 800;
  color: #0f172a;
  background: #fcd34d;
  transition: transform 120ms ease;
}

.btn-primary:hover:not(:disabled) {
  transform: translateY(1px);
}

.btn-primary:disabled {
  opacity: 0.7;
}
</style>
