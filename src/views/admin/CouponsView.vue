<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <h1 class="text-2xl font-black tracking-tight text-white">Coupons</h1>
      <button
        class="text-xs font-black bg-[#fcd34d] text-slate-950 px-4 py-2 rounded-full hover:translate-y-0.5 transition"
        @click="openCreate"
      >New Coupon</button>
    </div>

    <div v-if="admin.couponsLoading" class="text-sm text-slate-400">Loading…</div>
    <div v-else class="space-y-3">
      <div
        v-for="coupon in admin.coupons"
        :key="coupon.id"
        class="rounded-2xl bg-slate-900/60 border border-slate-800 p-4 flex items-center justify-between"
      >
        <div>
          <div class="text-sm font-bold text-white">{{ coupon.code }}</div>
          <div class="text-xs text-slate-400">
            {{ coupon.type === 'percent' ? coupon.value + '%' : formatCurrency(coupon.value) }}
            · Min {{ formatCurrency(coupon.min_amount || 0) }}
            · Uses {{ coupon.used_count ?? 0 }}
          </div>
          <div class="text-[11px]" :class="coupon.is_active ? 'text-emerald-400' : 'text-slate-500'">
            {{ coupon.is_active ? 'Active' : 'Inactive' }}
          </div>
        </div>
        <div class="flex gap-2">
          <button
            class="text-xs font-bold text-slate-300 border border-slate-700 px-3 py-1.5 rounded-full hover:border-slate-500 transition"
            @click="openView(coupon)"
          >View</button>
          <button
            class="text-xs font-bold text-slate-300 border border-slate-700 px-3 py-1.5 rounded-full hover:border-slate-500 transition"
            @click="openEdit(coupon)"
          >Edit</button>
          <button
            class="text-xs font-bold text-red-400 hover:text-red-300 transition"
            @click="remove(coupon.id)"
          >Delete</button>
        </div>
      </div>
      <div v-if="!admin.coupons.length" class="text-sm text-slate-500">No coupons found.</div>
    </div>

    <div
      v-if="formVisible"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4"
    >
      <div class="w-full max-w-xl rounded-2xl bg-slate-900 border border-slate-800 p-6">
        <div class="flex items-center justify-between">
          <h2 class="text-lg font-black text-white">{{ isEdit ? 'Edit coupon' : 'New coupon' }}</h2>
          <button class="text-xs font-bold text-slate-400 hover:text-white" @click="closeForm">Close</button>
        </div>

        <form class="mt-6 space-y-4" @submit.prevent="submit">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div class="space-y-2">
              <label class="label">Code</label>
              <input v-model="form.code" type="text" class="input-field" required />
            </div>
            <div class="space-y-2">
              <label class="label">Type</label>
              <select v-model="form.type" class="input-field">
                <option value="percent">Percent</option>
                <option value="fixed">Fixed</option>
              </select>
            </div>
            <div class="space-y-2">
              <label class="label">Value</label>
              <input v-model.number="form.value" type="number" step="0.01" min="0" class="input-field" required />
            </div>
            <div class="space-y-2">
              <label class="label">Min order amount</label>
              <input v-model.number="form.min_amount" type="number" step="0.01" min="0" class="input-field" />
            </div>
            <div class="space-y-2">
              <label class="label">Starts at</label>
              <input v-model="form.starts_at" type="datetime-local" class="input-field" />
            </div>
            <div class="space-y-2">
              <label class="label">Expires at</label>
              <input v-model="form.expires_at" type="datetime-local" class="input-field" />
            </div>
            <div class="space-y-2">
              <label class="label">Max uses</label>
              <input v-model.number="form.max_uses" type="number" min="1" class="input-field" />
            </div>
            <div class="space-y-2">
              <label class="label">Max uses per user</label>
              <input v-model.number="form.max_uses_per_user" type="number" min="1" class="input-field" />
            </div>
          </div>

          <div class="flex items-center gap-2">
            <input id="is_active" type="checkbox" v-model="form.is_active" />
            <label for="is_active" class="text-sm text-slate-300">Active</label>
          </div>

          <div v-if="error" class="text-sm text-rose-400">{{ error }}</div>

          <div class="flex justify-end gap-3">
            <button type="button" class="text-sm font-bold text-slate-300" @click="closeForm">Cancel</button>
            <button type="submit" class="btn-primary" :disabled="submitting">
              {{ submitting ? 'Saving...' : 'Save coupon' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <div
      v-if="viewing"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4"
    >
      <div class="w-full max-w-xl rounded-2xl bg-slate-900 border border-slate-800 p-6">
        <div class="flex items-center justify-between">
          <h2 class="text-lg font-black text-white">Coupon details</h2>
          <button class="text-xs font-bold text-slate-400 hover:text-white" @click="viewing = null">Close</button>
        </div>
        <div class="mt-6 space-y-4 text-sm text-slate-300">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <div class="text-[11px] font-bold text-slate-500 uppercase">Code</div>
              <div class="text-white font-semibold">{{ viewing.code }}</div>
            </div>
            <div>
              <div class="text-[11px] font-bold text-slate-500 uppercase">Type</div>
              <div class="text-white">{{ viewing.type }}</div>
            </div>
            <div>
              <div class="text-[11px] font-bold text-slate-500 uppercase">Value</div>
              <div class="text-white">{{ viewing.type === 'percent' ? viewing.value + '%' : formatCurrency(viewing.value) }}</div>
            </div>
            <div>
              <div class="text-[11px] font-bold text-slate-500 uppercase">Min amount</div>
              <div class="text-white">{{ formatCurrency(viewing.min_amount || 0) }}</div>
            </div>
            <div>
              <div class="text-[11px] font-bold text-slate-500 uppercase">Starts at</div>
              <div class="text-white">{{ viewing.starts_at || '—' }}</div>
            </div>
            <div>
              <div class="text-[11px] font-bold text-slate-500 uppercase">Expires at</div>
              <div class="text-white">{{ viewing.expires_at || '—' }}</div>
            </div>
            <div>
              <div class="text-[11px] font-bold text-slate-500 uppercase">Max uses</div>
              <div class="text-white">{{ viewing.max_uses ?? '—' }}</div>
            </div>
            <div>
              <div class="text-[11px] font-bold text-slate-500 uppercase">Max uses per user</div>
              <div class="text-white">{{ viewing.max_uses_per_user ?? '—' }}</div>
            </div>
          </div>
          <div>
            <div class="text-[11px] font-bold text-slate-500 uppercase">Status</div>
            <div class="text-white">{{ viewing.is_active ? 'Active' : 'Inactive' }}</div>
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

const form = ref({
  id: null,
  code: '',
  type: 'percent',
  value: 0,
  min_amount: 0,
  starts_at: '',
  expires_at: '',
  max_uses: null,
  max_uses_per_user: null,
  is_active: true,
})

const resetForm = () => {
  form.value = {
    id: null,
    code: '',
    type: 'percent',
    value: 0,
    min_amount: 0,
    starts_at: '',
    expires_at: '',
    max_uses: null,
    max_uses_per_user: null,
    is_active: true,
  }
  error.value = ''
}

const openCreate = () => {
  resetForm()
  isEdit.value = false
  formVisible.value = true
}

const openEdit = (coupon) => {
  error.value = ''
  isEdit.value = true
  formVisible.value = true
  form.value = {
    id: coupon.id,
    code: coupon.code || '',
    type: coupon.type || 'percent',
    value: coupon.value ? Number(coupon.value) : 0,
    min_amount: coupon.min_amount ? Number(coupon.min_amount) : 0,
    starts_at: coupon.starts_at || '',
    expires_at: coupon.expires_at || '',
    max_uses: coupon.max_uses ?? null,
    max_uses_per_user: coupon.max_uses_per_user ?? null,
    is_active: coupon.is_active ?? true,
  }
}

const openView = (coupon) => {
  viewing.value = coupon
}

const closeForm = () => {
  formVisible.value = false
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
      await admin.updateCoupon(form.value.id, form.value)
    } else {
      await admin.createCoupon(form.value)
    }

    await admin.loadCoupons()
    closeForm()
  } catch (err) {
    error.value = err?.response?.data?.message || 'Failed to save coupon.'
  } finally {
    submitting.value = false
  }
}

const remove = async (id) => {
  if (!confirm('Delete this coupon?')) return
  try {
    await admin.deleteCoupon(id)
    await admin.loadCoupons()
    if (viewing.value?.id === id) viewing.value = null
  } catch (err) {
    error.value = err?.response?.data?.message || 'Failed to delete coupon.'
  }
}

onMounted(() => {
  admin.loadCoupons()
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
</style>
