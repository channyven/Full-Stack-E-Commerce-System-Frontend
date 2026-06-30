<template>
  <section v-if="order" class="space-y-6">
    <div class="flex items-end justify-between gap-4">
      <div>
        <p class="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">Order detail</p>
        <h1 class="font-display text-3xl font-bold text-white">Order #{{ order.order_number }}</h1>
      </div>
      <router-link to="/orders" class="btn-soft">Back to orders</router-link>
    </div>

    <div class="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
      <div class="panel p-6">
        <h2 class="font-display text-2xl font-bold text-slate-950">Items</h2>
        <div class="mt-5 space-y-4">
          <article v-for="item in order.items" :key="item.id" class="flex items-start justify-between gap-4 rounded-3xl border border-slate-200 bg-slate-50 p-4">
            <div>
              <p class="font-semibold text-slate-950">{{ item.name }}</p>
              <p class="text-sm text-slate-500">{{ item.quantity }} x {{ formatMoney(item.price) }}</p>
            </div>
            <p class="font-display text-xl font-bold text-slate-950">{{ formatMoney(item.total) }}</p>
          </article>
        </div>
      </div>

      <div class="space-y-6">
        <div class="panel-dark p-6">
          <p class="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">Summary</p>
          <div class="mt-4 space-y-3 text-sm text-slate-300">
            <div class="flex items-center justify-between">
              <span>Status</span>
              <span>{{ order.status }}</span>
            </div>
            <div class="flex items-center justify-between">
              <span>Payment</span>
              <span>{{ order.payment_method }}</span>
            </div>
            <div class="flex items-center justify-between">
              <span>Subtotal</span>
              <span>{{ formatMoney(order.subtotal) }}</span>
            </div>
            <div class="flex items-center justify-between">
              <span>Shipping</span>
              <span>{{ formatMoney(order.shipping_amount) }}</span>
            </div>
            <div class="flex items-center justify-between">
              <span>Tax</span>
              <span>{{ formatMoney(order.tax_amount) }}</span>
            </div>
            <div class="flex items-center justify-between pt-3 text-base font-semibold text-white">
              <span>Total</span>
              <span>{{ formatMoney(order.total) }}</span>
            </div>
          </div>
        </div>

        <div class="panel p-6">
          <h2 class="font-display text-2xl font-bold text-slate-950">Shipping address</h2>
          <div class="mt-4 space-y-2 text-sm text-slate-600">
            <p class="font-medium text-slate-900">{{ order.shipping_address.full_name }}</p>
            <p>{{ order.shipping_address.address }}</p>
            <p>{{ order.shipping_address.city }}, {{ order.shipping_address.state }} {{ order.shipping_address.postal_code }}</p>
            <p>{{ order.shipping_address.country }}</p>
          </div>
        </div>
      </div>
    </div>
  </section>

  <section v-else class="panel-dark p-8 text-center text-slate-300">
    Loading order...
  </section>
</template>

<script setup>
import { computed, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useOrderStore } from '../stores/OrderStore'
import { formatMoney } from '../utils/money'

const route = useRoute()
const orders = useOrderStore()

const order = computed(() => orders.currentOrder)

const load = async () => {
  await orders.loadOrder(route.params.id)
}

watch(
  () => route.params.id,
  () => {
    load()
  },
)

onMounted(load)
</script>
