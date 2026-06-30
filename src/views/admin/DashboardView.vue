<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <h1 class="text-2xl font-black tracking-tight">Dashboard</h1>
      <button @click="refresh" class="text-xs font-bold text-slate-400 hover:text-white transition">Refresh</button>
    </div>

    <div v-if="admin.dashboardLoading" class="text-sm text-slate-400">Loading…</div>

    <template v-else-if="admin.dashboard">
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div class="rounded-2xl bg-slate-900/60 border border-slate-800 p-4">
          <div class="text-xs font-bold text-slate-400">Total Sales</div>
          <div class="mt-2 text-xl font-black">{{ formatCurrency(admin.dashboard.total_revenue) }}</div>
        </div>
        <div class="rounded-2xl bg-slate-900/60 border border-slate-800 p-4">
          <div class="text-xs font-bold text-slate-400">Orders</div>
          <div class="mt-2 text-xl font-black">{{ admin.dashboard.total_orders ?? 0 }}</div>
        </div>
        <div class="rounded-2xl bg-slate-900/60 border border-slate-800 p-4">
          <div class="text-xs font-bold text-slate-400">Products</div>
          <div class="mt-2 text-xl font-black">{{ admin.dashboard.total_products ?? 0 }}</div>
        </div>
        <div class="rounded-2xl bg-slate-900/60 border border-slate-800 p-4">
          <div class="text-xs font-bold text-slate-400">Users</div>
          <div class="mt-2 text-xl font-black">{{ admin.dashboard.total_users ?? 0 }}</div>
        </div>
      </div>

      <div class="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <div class="xl:col-span-2 rounded-2xl bg-slate-900/60 border border-slate-800 p-4">
          <div class="flex items-center justify-between">
            <div>
              <div class="text-xs font-bold text-slate-400">Revenue</div>
              <div class="text-xs text-slate-500">Last {{ normalizedSales.length }} periods</div>
            </div>
            <div class="flex gap-2 text-xs">
              <button
                class="px-3 py-1 rounded-full border transition"
                :class="range === 'daily' ? 'border-amber-400 text-amber-300' : 'border-slate-700 text-slate-400 hover:text-white'"
                @click="loadSales('daily')"
              >Daily</button>
              <button
                class="px-3 py-1 rounded-full border transition"
                :class="range === 'monthly' ? 'border-amber-400 text-amber-300' : 'border-slate-700 text-slate-400 hover:text-white'"
                @click="loadSales('monthly')"
              >Monthly</button>
            </div>
          </div>
          <div class="mt-4 h-64">
            <LineChart :data="salesChartData" :options="chartOptions" />
          </div>
        </div>

        <div class="rounded-2xl bg-slate-900/60 border border-slate-800 p-4">
          <div class="text-xs font-bold text-slate-400">Orders by Status</div>
          <div class="mt-4 h-64">
            <PieChart :data="statusChartData" :options="chartOptions" />
          </div>
        </div>
      </div>
    </template>

    <div v-else class="text-sm text-slate-400">No dashboard data loaded.</div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js'
import { Line, Pie } from 'vue-chartjs'
import { useAdminStore } from '../../stores/AdminStore'

const admin = useAdminStore()
const range = ref('daily')

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
)

const formatCurrency = (value) => {
  const n = Number(value)
  if (Number.isNaN(n)) return '—'
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n)
}

const refresh = async () => {
  await loadDashboard()
  await loadSales(range.value)
}

const loadDashboard = async () => {
  await admin.loadDashboard()
}

const loadSales = async (selectedRange) => {
  range.value = selectedRange
  await admin.loadSales(selectedRange)
}

const normalizedSales = computed(() => (admin.sales || []).slice().reverse())

const salesChartData = computed(() => {
  const sales = normalizedSales.value || []
  return {
    labels: sales.map((item) => item.period || ''),
    datasets: [
      {
        label: 'Revenue',
        data: sales.map((item) => Number(item.revenue || 0)),
        borderColor: '#fcd34d',
        backgroundColor: 'rgba(252, 211, 77, 0.1)',
        fill: true,
        tension: 0.35,
        pointRadius: 3,
      },
    ],
  }
})

const statusChartData = computed(() => {
  const counts = {}
  const list = Array.isArray(admin.dashboard?.recent_orders)
    ? admin.dashboard.recent_orders
    : []

  list.forEach((order) => {
    const key = order.status || 'unknown'
    counts[key] = Number(counts[key] || 0) + 1
  })

  const palette = ['#fcd34d', '#38bdf8', '#a78bfa', '#34d399', '#f87171']
  const keys = Object.keys(counts)

  return {
    labels: keys,
    datasets: [
      {
        data: keys.map((key) => counts[key] || 0),
        backgroundColor: keys.map((_, index) => palette[index % palette.length]),
        borderColor: '#0f172a',
        borderWidth: 2,
      },
    ],
  }
})

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { labels: { color: '#cbd5e1' } },
    tooltip: { mode: 'index', intersect: false },
  },
  scales: {
    x: {
      ticks: { color: '#94a3b8' },
      grid: { color: 'rgba(148, 163, 184, 0.08)' },
    },
    y: {
      ticks: { color: '#94a3b8' },
      grid: { color: 'rgba(148, 163, 184, 0.08)' },
      beginAtZero: true,
    },
  },
}

onMounted(async () => {
  await loadDashboard()
  await loadSales(range.value)
})
</script>

<style scoped>
h1 {
  color: #f5f7fb;
}
</style>
