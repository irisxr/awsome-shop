import Vue from 'vue'
import VueRouter from 'vue-router'
import store from '../store'

import Login from '../views/Login.vue'
import AdminLogin from '../views/AdminLogin.vue'
import ProductList from '../views/shop/ProductList.vue'
import ProductDetail from '../views/shop/ProductDetail.vue'
import PointsPage from '../views/shop/PointsPage.vue'
import OrderHistory from '../views/shop/OrderHistory.vue'
import Dashboard from '../views/admin/Dashboard.vue'
import EmployeeManage from '../views/admin/EmployeeManage.vue'
import ProductManage from '../views/admin/ProductManage.vue'
import CategoryManage from '../views/admin/CategoryManage.vue'
import PointsManage from '../views/admin/PointsManage.vue'
import PointsRecords from '../views/admin/PointsRecords.vue'

Vue.use(VueRouter)

const routes = [
  { path: '/login', component: Login, meta: { public: true } },
  { path: '/admin/login', component: AdminLogin, meta: { public: true } },
  { path: '/', component: ProductList, meta: { requiresAuth: true } },
  { path: '/products/:id', component: ProductDetail, meta: { requiresAuth: true } },
  { path: '/points', component: PointsPage, meta: { requiresAuth: true } },
  { path: '/orders', component: OrderHistory, meta: { requiresAuth: true } },
  { path: '/admin', component: Dashboard, meta: { requiresAdmin: true } },
  { path: '/admin/employees', component: EmployeeManage, meta: { requiresAdmin: true } },
  { path: '/admin/products', component: ProductManage, meta: { requiresAdmin: true } },
  { path: '/admin/categories', component: CategoryManage, meta: { requiresAdmin: true } },
  { path: '/admin/points', component: PointsManage, meta: { requiresAdmin: true } },
  { path: '/admin/points/records', component: PointsRecords, meta: { requiresAdmin: true } },
]

const router = new VueRouter({
  mode: 'history',
  routes,
})

router.beforeEach((to, from, next) => {
  const token = store.getters['auth/isLoggedIn']
  const isAdmin = store.getters['auth/isAdmin']

  if (to.meta.public) {
    return next()
  }

  if (to.meta.requiresAdmin) {
    if (!token) return next('/login')
    if (!isAdmin) return next('/')
    return next()
  }

  if (to.meta.requiresAuth) {
    if (!token) return next('/login')
    return next()
  }

  next()
})

export default router
