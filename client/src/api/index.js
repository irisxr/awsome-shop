import axios from 'axios'

const http = axios.create({
  baseURL: '/api',
  timeout: 10000,
})

// 请求拦截器：注入 Authorization header
http.interceptors.request.use(config => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// 响应拦截器：401 时清除 token 并跳转 /login
http.interceptors.response.use(
  res => res,
  err => {
    if (err.response && err.response.status === 401) {
      localStorage.removeItem('token')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

// 认证 API
export const authApi = {
  login: data => http.post('/auth/login', data),
  logout: () => http.post('/auth/logout'),
  adminLogin: data => http.post('/admin/auth/login', data),
}

// 产品 API
export const productsApi = {
  list: params => http.get('/products', { params }),
  get: id => http.get(`/products/${id}`),
}

// 分类 API
export const categoriesApi = {
  list: () => http.get('/categories'),
}

// 积分 API
export const pointsApi = {
  balance: () => http.get('/points/balance'),
  history: () => http.get('/points/history'),
}

// 订单 API
export const ordersApi = {
  create: data => http.post('/orders', data),
  list: () => http.get('/orders'),
}

// 管理员 - 员工 API
export const adminEmployeesApi = {
  list: () => http.get('/admin/employees'),
  create: data => http.post('/admin/employees', data),
  update: (id, data) => http.put(`/admin/employees/${id}`, data),
  setStatus: (id, isActive) => http.patch(`/admin/employees/${id}/status`, { isActive }),
}

// 管理员 - 产品 API
export const adminProductsApi = {
  create: data => http.post('/admin/products', data),
  update: (id, data) => http.put(`/admin/products/${id}`, data),
  setStatus: (id, isActive) => http.patch(`/admin/products/${id}/status`, { isActive }),
}

// 管理员 - 积分 API
export const adminPointsApi = {
  grant: data => http.post('/admin/points/grant', data),
  deduct: data => http.post('/admin/points/deduct', data),
  records: () => http.get('/admin/points/records'),
  employeeRecords: employeeId => http.get(`/admin/points/records/${employeeId}`),
}

// 管理员 - 分类 API
export const adminCategoriesApi = {
  create: data => http.post('/admin/categories', data),
  delete: id => http.delete(`/admin/categories/${id}`),
}

export default http
