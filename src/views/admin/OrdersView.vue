<template>
  <div class="space-y-6">
    <h1 class="text-2xl font-black tracking-tight text-white">Orders</h1>

    <div v-if="admin.loading" class="text-sm text-slate-400">Loading…</div>
    <div v-else-if="admin.orders.length" class="space-y-3">
      <div
        v-for="order in admin.orders"
        :key="order.id"
        class="rounded-2xl bg-slate-900/60 border border-slate-800 p-4"
      >
        <div class="flex items-start justify-between gap-4">
          <div class="space-y-1">
            <div class="text-sm font-bold text-white">#{{ order.id }} — {{ order.user?.name || 'Customer' }}</div>
            <div class="text-xs text-slate-400">
              Total: {{ formatCurrency(order.total) }}
              · Status:
              <span :class="statusClass(order.status)">{{ order.status }}</span>
            </div>
            <div class="text-[11px] text-slate-500">
              Items: {{ order.items?.length ?? 0 }}
            </div>
          </div>
          <button
            class="text-xs font-bold text-slate-300 border border-slate-700 px-3 py-1.5 rounded-full hover:border-slate-500 transition"
            @click="viewing = order"
          >View</button>
        </div>
      </div>
    </div>
    <div v-else class="text-sm text-slate-500">No orders yet.</div>

    <div
      v-if="viewing"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4"
    >
      <div class="w-full max-w-2xl rounded-2xl bg-slate-900 border border-slate-800 p-6">
        <div class="flex items-center justify-between">
          <h2 class="text-lg font-black text-white">Order #{{ viewing.id }}</h2>
          <button class="text-xs font-bold text-slate-400 hover:text-white" @click="viewing = null">Close</button>
        </div>

        <div class="mt-6 space-y-4 text-sm text-slate-300">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <div class="text-[11px] font-bold text-slate-500 uppercase">Customer</div>
              <div class="text-white font-semibold">{{ viewing.user?.name || 'Customer' }}</div>
            </div>
            <div>
              <div class="text-[11px] font-bold text-slate-500 uppercase">Email</div>
              <div class="text-white">{{ viewing.user?.email || '—' }}</div>
            </div>
            <div>
              <div class="text-[11px] font-bold text-slate-500 uppercase">Total</div>
              <div class="text-white">{{ formatCurrency(viewing.total) }}</div>
            </div>
            <div>
              <div class="text-[11px] font-bold text-slate-500 uppercase">Status</div>
              <div>
                <select
                  class="input-field"
                  :value="viewing.status"
                  @change="updateStatus(viewing.id, $event.target.value)"
                >
                  <option value="pending">Pending</option>
                  <option value="processing">Processing</option>
                  <option value="paid">Paid</option>
                  <option value="shipped">Shipped</option>
                  <option value="delivered">Delivered</option>
                  <option value="cancelled">Cancelled</option>
                  <option value="refunded">Refunded</option>
                </select>
              </div>
            </div>
          </div>

          <div>
            <div class="text-[11px] font-bold text-slate-500 uppercase">Shipping address</div>
            <div class="mt-1 text-white">{{ formatAddress(viewing.shipping_address) }}</div>
          </div>

          <div>
            <div class="text-[11px] font-bold text-slate-500 uppercase">Items</div>
            <div class="mt-2 space-y-2">
              <div
                v-for="item in viewing.items"
                :key="item.id"
                class="flex items-center justify-between rounded-xl bg-slate-800/60 border border-slate-700 px-3 py-2"
              >
                <div>
                  <div class="text-sm font-semibold text-white">{{ item.name || item.product?.name || 'Product' }}</div>
                  <div class="text-[11px] text-slate-400">SKU: {{ item.sku || '—' }}</div>
                </div>
                <div class="text-right">
                  <div class="text-sm font-bold text-white">{{ formatCurrency(item.price) }}</div>
                  <div class="text-[11px] text-slate-400">x{{ item.quantity }}</div>
                </div>
              </div>
            </div>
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
const viewing = ref(null)

const formatCurrency = (value) => {
  const n = Number(value)
  if (Number.isNaN(n)) return '—'
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n)
}

const statusClass = (status) => {
  const map = {
    pending: 'text-yellow-300',
    processing: 'text-blue-300',
    paid: 'text-emerald-300',
    shipped: 'text-indigo-300',
    delivered: 'text-emerald-400',
    cancelled: 'text-rose-400',
    refunded: 'text-orange-300',
  }

  return map[status] || 'text-slate-300'
}

const formatAddress = (address = {}) => {
  const line = [address.full_name, address.address, address.city, address.state, address.country]
    .filter(Boolean)
    .join(', ')

  return line || '—'
}

const updateStatus = async (orderId, status) => {
  try {
    await admin.updateOrderStatus(orderId, status)
    const order = admin.orders.find((item) => item.id === orderId)
    if (order) order.status = status
  } catch (err) {
    console.error(err)
  }
}

onMounted(() => {
  admin.loadOrders()
})
</script>

<style scoped>
.input-field {
  border-radius: 10px;
  border: 1px solid #27303b;
  background: #0b111a;
  color: #f5f7fb;
  padding: 8px 10px;
  font-size: 13px;
}
</style>
