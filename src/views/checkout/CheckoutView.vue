<template>
  <section v-if="items.length" class="space-y-6">
    <div class="flex items-end justify-between gap-4">
      <div>
        <p class="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">Secure checkout</p>
        <h1 class="font-display text-3xl font-bold text-white">Finish your order</h1>
      </div>
      <router-link to="/cart" class="btn-soft">Back to cart</router-link>
    </div>

    <div class="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
      <form class="panel p-6 sm:p-8" @submit.prevent="placeOrder">
        <div class="space-y-6">
          <div>
            <h2 class="font-display text-2xl font-bold text-slate-950">Shipping information</h2>
            <p class="mt-2 text-sm text-slate-600">Use the address where you want the order delivered.</p>
          </div>

          <div class="grid gap-4 sm:grid-cols-2">
            <div>
              <label class="label">Full name</label>
              <input v-model="form.shipping_address.full_name" class="input-field" />
            </div>
            <div>
              <label class="label">Phone</label>
              <input v-model="form.shipping_address.phone" class="input-field" />
            </div>
            <div class="sm:col-span-2">
              <label class="label">Address</label>
              <input v-model="form.shipping_address.address" class="input-field" />
            </div>
            <div>
              <label class="label">City</label>
              <input v-model="form.shipping_address.city" class="input-field" />
            </div>
            <div>
              <label class="label">State</label>
              <input v-model="form.shipping_address.state" class="input-field" />
            </div>
            <div>
              <label class="label">Country</label>
              <input v-model="form.shipping_address.country" class="input-field" />
            </div>
            <div>
              <label class="label">Postal code</label>
              <input v-model="form.shipping_address.postal_code" class="input-field" />
            </div>
          </div>

          <div>
            <label class="label">Payment method</label>
            <select v-model="form.payment_method" class="select-field">
              <option value="cod">Cash on delivery</option>
              <option value="bank_transfer">Bank transfer</option>
              <option value="card">Credit / debit card</option>
            </select>
          </div>

          <div>
            <label class="label">Coupon code</label>
            <input v-model="form.coupon_code" class="input-field" placeholder="Optional" />
          </div>

          <div class="rounded-3xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
            <p class="font-semibold text-slate-900">Billing address</p>
            <p class="mt-2">
              The billing address will mirror the shipping address for this checkout.
            </p>
          </div>

          <p v-if="errorMessage" class="text-sm font-medium text-rose-600">{{ errorMessage }}</p>
          <p v-if="successMessage" class="text-sm font-medium text-emerald-600">{{ successMessage }}</p>

          <button class="btn-primary w-full" :disabled="submitting" type="submit">
            {{ submitting ? 'Placing order...' : 'Place order' }}
          </button>
        </div>
      </form>

      <aside class="panel-dark h-fit p-6 sm:p-8">
        <div class="space-y-5">
          <div>
            <p class="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">Order summary</p>
            <h2 class="font-display text-2xl font-bold text-white">Review your items</h2>
          </div>

          <div class="space-y-4">
            <div v-for="item in items" :key="item.id" class="flex items-center justify-between gap-4 border-b border-white/10 pb-3">
              <div>
                <p class="font-medium text-white">{{ item.product?.name }}</p>
                <p class="text-sm text-slate-400">{{ item.quantity }} x {{ formatMoney(item.unit_price) }}</p>
              </div>
              <p class="font-semibold text-white">{{ formatMoney(Number(item.quantity) * Number(item.unit_price)) }}</p>
            </div>
          </div>

          <div class="space-y-3 text-sm text-slate-300">
            <div class="flex items-center justify-between">
              <span>Subtotal</span>
              <span>{{ formatMoney(subtotal) }}</span>
            </div>
            <div class="flex items-center justify-between">
              <span>Estimated tax</span>
              <span>{{ formatMoney(taxAmount) }}</span>
            </div>
            <div class="flex items-center justify-between">
              <span>Shipping</span>
              <span>{{ formatMoney(shippingAmount) }}</span>
            </div>
            <div class="flex items-center justify-between">
              <span>Estimated total</span>
              <span class="font-display text-2xl font-bold text-white">{{ formatMoney(total) }}</span>
            </div>
          </div>
        </div>
      </aside>
    </div>
  </section>

  <section v-else class="panel-dark p-8 text-center text-slate-300">
    Your cart is empty. Add a few products before checkout.
  </section>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../../stores/AuthStore'
import { useCartStore } from '../../stores/CartStore'
import { useOrderStore } from '../../stores/OrderStore'
import { formatMoney } from '../../utils/money'

const router = useRouter()
const auth = useAuthStore()
const cart = useCartStore()
const orders = useOrderStore()

const submitting = ref(false)
const errorMessage = ref('')
const successMessage = ref('')

const form = reactive({
  payment_method: 'cod',
  coupon_code: '',
  shipping_address: {
    full_name: auth.user?.name ?? '',
    phone: auth.user?.phone ?? '',
    address: '',
    city: '',
    state: '',
    country: 'United States',
    postal_code: '',
  },
})

const items = computed(() => cart.items)
const subtotal = computed(() => cart.subtotal)
const taxAmount = computed(() => Number((subtotal.value * 0.07).toFixed(2)))
const shippingAmount = computed(() => (subtotal.value > 100 ? 0 : items.value.length ? 12.99 : 0))
const total = computed(() => Number((subtotal.value + taxAmount.value + shippingAmount.value).toFixed(2)))

const placeOrder = async () => {
  submitting.value = true
  errorMessage.value = ''
  successMessage.value = ''

  try {
    const order = await orders.checkout({
      ...form,
      tax_amount: taxAmount.value,
      shipping_amount: shippingAmount.value,
    })

    await cart.loadCart()
    successMessage.value = 'Order placed successfully.'

    await router.push({ name: 'order-details', params: { id: order.id } })
  } catch (error) {
    errorMessage.value =
      error.response?.data?.message ||
      error.response?.data?.error?.message ||
      'Checkout failed. Please review the form and try again.'
  } finally {
    submitting.value = false
  }
}

onMounted(() => {
  cart.loadCart()
})
</script>
