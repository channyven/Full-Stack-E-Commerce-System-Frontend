import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/AuthStore'
import MainLayout from '../layouts/MainLayout.vue'
import DefaultLayout from '../layouts/DefaultLayout.vue'
import AdminLayout from '../layouts/AdminLayout.vue'

const HomeView = () => import('../views/HomeView.vue')
const ProductsView = () => import('../views/ProductsView.vue')
const ProductDetailsView = () => import('../views/ProductDetailsView.vue')
const CartView = () => import('../views/CartView.vue')
const WishlistView = () => import('../views/WishlistView.vue')
const CheckoutView = () => import('../views/checkout/CheckoutView.vue')
const OrdersView = () => import('../views/OrdersView.vue')
const OrderDetailsView = () => import('../views/OrderDetailsView.vue')
const ProfileView = () => import('../views/ProfileView.vue')
const LoginView = () => import('../views/LoginView.vue')
const RegisterView = () => import('../views/RegisterView.vue')
const ForgotPasswordView = () => import('../views/ForgotPasswordView.vue')
const ResetPasswordView = () => import('../views/ResetPasswordView.vue')
const NotFoundView = () => import('../views/NotFoundView.vue')

const AdminDashboardView = () => import('../views/admin/DashboardView.vue')
const AdminProductsView = () => import('../views/admin/ProductsView.vue')
const AdminOrdersView = () => import('../views/admin/OrdersView.vue')
const AdminUsersView = () => import('../views/admin/UsersView.vue')
const AdminCategoriesView = () => import('../views/admin/CategoriesView.vue')
const AdminCouponsView = () => import('../views/admin/CouponsView.vue')
const AdminReviewsView = () => import('../views/admin/ReviewsView.vue')

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      component: MainLayout,
      children: [
        { path: '', name: 'home', component: HomeView },
        { path: 'home', redirect: { name: 'home' } },
        { path: 'products', name: 'products', component: ProductsView },
        { path: 'products/:slug', name: 'product-details', component: ProductDetailsView, props: true },

        { path: 'wishlist', name: 'wishlist', component: WishlistView },
        { path: 'cart', name: 'cart', component: CartView },
        { path: 'orders', name: 'orders', component: OrdersView },

        { path: 'checkout', name: 'checkout', component: CheckoutView, meta: { requiresAuth: true } },
        { path: 'orders/:id', name: 'order-details', component: OrderDetailsView, props: true, meta: { requiresAuth: true } },
        { path: 'profile', name: 'profile', component: ProfileView, meta: { requiresAuth: true } },
      ],
    },
    {
      path: '/auth',
      component: DefaultLayout,
      children: [
        { path: 'login', name: 'login', component: LoginView, meta: { guestOnly: true } },
        { path: 'register', name: 'register', component: RegisterView, meta: { guestOnly: true } },
        { path: 'forgot-password', name: 'forgot-password', component: ForgotPasswordView, meta: { guestOnly: true } },
        { path: 'reset-password', name: 'reset-password', component: ResetPasswordView, meta: { guestOnly: true } },
      ],
    },
    {
      path: '/admin',
      component: AdminLayout,
      meta: { requiresAdmin: true },
      children: [
        { path: '', name: 'admin.dashboard', component: AdminDashboardView },
        { path: 'dashboard', name: 'admin.dashboard', component: AdminDashboardView },
        { path: 'products', name: 'admin.products', component: AdminProductsView },
        { path: 'orders', name: 'admin.orders', component: AdminOrdersView },
        { path: 'users', name: 'admin.users', component: AdminUsersView },
        { path: 'categories', name: 'admin.categories', component: AdminCategoriesView },
        { path: 'coupons', name: 'admin.coupons', component: AdminCouponsView },
        { path: 'reviews', name: 'admin.reviews', component: AdminReviewsView },
      ],
    },
    {
      path: '/admin/login',
      name: 'admin.login',
      component: () => import('../views/admin/LoginView.vue'),
      meta: { guestOnly: true },
    },
    { path: '/:pathMatch(.*)*', name: 'not-found', component: NotFoundView },
  ],
})

router.beforeEach(async (to) => {
  const auth = useAuthStore()

  if (!auth.initialized) {
    try {
      await auth.bootstrap()
    } catch (error) {
      console.error("Auth bootstrapping failed:", error)
      auth.initialized = true
    }
  }

  if (to.meta.guestOnly && auth.isAuthenticated) {
    return { name: 'home' }
  }

  if (to.meta.requiresAdmin) {
    if (!auth.isAuthenticated) {
      return {
        name: 'login',
        query: { redirect: to.fullPath },
      }
    }
    if (!auth.isAdmin) {
      return { name: 'home' }
    }
    return true
  }

  const publicRoutes = ['home', 'products', 'product-details', 'wishlist', 'cart', 'orders', 'login', 'register', 'forgot-password', 'reset-password']
  if (publicRoutes.includes(to.name)) {
    return true
  }

  if (!auth.isAuthenticated) {
    return {
      name: 'login',
      query: { redirect: to.fullPath },
    }
  }

  return true
})

export default router
