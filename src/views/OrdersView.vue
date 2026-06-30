<template>
  <section class="space-y-6">
    <div class="flex flex-col gap-1">
      <span class="text-xs font-bold uppercase tracking-widest text-amber-400">Receipts</span>
      <h1 class="text-3xl font-extrabold text-white">Your Orders</h1>
    </div>

    <div v-if="orderStore.loading && orderStore.orders.length === 0" class="text-center py-12 text-slate-400">
      <div class="animate-spin inline-block w-8 h-8 border-4 border-amber-400 border-t-transparent rounded-full mb-4"></div>
      <p>Loading order history...</p>
    </div>

    <div v-else-if="!orderStore.loading && orderStore.orders.length === 0" class="text-center py-20 bg-[#161b26] border border-slate-800 rounded-3xl shadow-xl">
      <p class="text-slate-200 text-lg font-medium mb-2">No completed orders.</p>
      <p class="text-slate-400 text-sm mb-6">Items from your successful purchases will appear here.</p>
      <router-link to="/products" class="inline-flex items-center justify-center bg-amber-400 hover:bg-amber-300 text-slate-950 px-6 py-3 rounded-xl font-black transition shadow-lg shadow-amber-400/10">
        Browse products
      </router-link>
    </div>

    <div v-else class="space-y-5">
      <div v-for="order in orderStore.orders" :key="order.id" class="bg-[#161b26] border border-slate-800 rounded-3xl shadow-xl overflow-hidden">
        <div class="p-5 border-b border-slate-800 grid gap-3 sm:grid-cols-3">
          <div>
            <p class="text-[10px] text-slate-500 uppercase tracking-widest font-semibold">Receipt</p>
            <p class="font-mono text-white font-black tracking-wide text-sm">{{ order.order_number || `REC-${order.id}` }}</p>
          </div>
          <div>
            <p class="text-[10px] text-slate-500 uppercase tracking-widest font-semibold">Purchased on</p>
            <p class="text-slate-200 font-semibold">{{ formatDate(order.created_at) }}</p>
          </div>
          <div class="flex items-end justify-between gap-4">
            <div>
              <p class="text-[10px] text-slate-500 uppercase tracking-widest font-semibold">Total</p>
              <p class="text-amber-400 font-black text-lg">{{ formatMoney(order.total_amount ?? order.total) }}</p>
            </div>
            <button
              @click="openModal(order.id)"
              class="text-amber-400 hover:text-amber-300 font-bold transition underline underline-offset-4"
            >
              Details
            </button>
          </div>
        </div>

        <div class="p-5">
          <div class="rounded-2xl border border-slate-800 bg-slate-950/40 divide-y divide-slate-800">
            <div v-for="item in order.items" :key="item.id" class="flex items-center gap-4 py-3 first:pt-0 last:pb-0">
              <img :src="productImage(item.product) || 'https://via.placeholder.com/80'" :alt="item.product.name" class="w-14 h-14 object-cover rounded-xl bg-slate-950 border border-slate-800" />
              <div class="flex-1">
                <h4 class="font-bold text-white text-sm">{{ item.product.name }}</h4>
                <p class="text-xs text-slate-400 mt-0.5 font-mono">{{ item.quantity }} x {{ formatMoney(item.price) }}</p>
              </div>
              <p class="font-black text-white">{{ formatMoney(Number(item.price) * item.quantity) }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div v-if="isModalOpen" class="fixed inset-0 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 z-50">
      <div class="bg-[#161b26] border border-slate-800 rounded-3xl w-full max-w-lg p-6 shadow-2xl relative max-h-[90vh] overflow-y-auto text-slate-200">
        <button
          @click="closeModal"
          class="absolute top-4 right-4 text-slate-400 hover:text-white font-bold text-sm p-1.5 bg-slate-900 rounded-xl border border-slate-800"
        >
          ✕
        </button>

        <h3 class="text-xl font-black text-white mb-2">Order Receipt</h3>
        <div v-if="orderStore.currentOrder" class="space-y-4">
          <div class="rounded-2xl bg-slate-950 border border-slate-900 p-4">
            <p class="text-[10px] text-slate-500 uppercase tracking-widest font-semibold">Order Number</p>
            <p class="font-mono text-amber-400 font-black">{{ orderStore.currentOrder.order_number }}</p>
            <p class="text-xs text-slate-500 mt-1">{{ formatDate(orderStore.currentOrder.created_at) }}</p>
          </div>

          <div class="rounded-2xl border border-slate-800 divide-y divide-slate-800/60">
            <div v-for="item in orderStore.currentOrder.items" :key="item.id" class="py-3 flex items-center justify-between gap-4">
              <div class="min-w-0">
                <p class="font-bold text-white text-sm truncate">{{ item.product.name }}</p>
                <p class="text-xs text-slate-400 mt-0.5 font-mono">{{ item.quantity }} x {{ formatMoney(item.price) }}</p>
              </div>
              <span class="font-black text-white">{{ formatMoney(Number(item.price) * item.quantity) }}</span>
            </div>
          </div>

          <div class="flex justify-between items-center pt-3 border-t border-slate-800">
            <span class="font-semibold text-slate-400">Grand Total</span>
            <span class="text-2xl font-black text-amber-400">{{ formatMoney(orderStore.currentOrder.total_amount ?? orderStore.currentOrder.total) }}</span>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useOrderStore } from '../stores/OrderStore'
import { formatMoney } from '../utils/money'
import { isDisplayableImage } from '../utils/media'

const orderStore = useOrderStore()
const isModalOpen = ref(false)

onMounted(() => orderStore.loadOrders())

const closeModal = () => {
  isModalOpen.value = false
}

const openModal = async (orderId) => {
  try {
    await orderStore.loadOrderDetails(orderId)
    isModalOpen.value = true
  } catch (error) {
    alert(error?.response?.data?.message || 'Could not load order details.')
  }
}

const formatDate = (dateStr) => {
  if (!dateStr) return 'N/A'
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

const productImage = (product) => {
  if (!product) return null
  const path = product?.product_images?.[0]?.path
  if (isDisplayableImage(path)) return path
  const next = Array.isArray(product?.images) ? product.images.filter(isDisplayableImage)?.[0] : null
  return next || null
}
</script>
