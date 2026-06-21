import axios from 'axios'

const api = axios.create({ baseURL: '/api', headers: { 'Content-Type': 'application/json' } })

api.interceptors.request.use(config => {
  const token = localStorage.getItem('accessToken')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(r => r, async err => {
  const orig = err.config
  if (err.response?.status === 401 && !orig._retry) {
    orig._retry = true
    const rt = localStorage.getItem('refreshToken')
    if (rt) {
      try {
        const { data } = await axios.post(`/api/auth/refresh?refreshToken=${rt}`)
        localStorage.setItem('accessToken', data.data.accessToken)
        orig.headers.Authorization = `Bearer ${data.data.accessToken}`
        return api(orig)
      } catch { localStorage.clear(); window.location.href = '/login' }
    }
  }
  return Promise.reject(err)
})

export const authApi = {
  login:    (d) => api.post('/auth/login', d),
  register: (d) => api.post('/auth/register', d),
  refresh:  (t) => api.post(`/auth/refresh?refreshToken=${t}`),
}

export const productApi = {
  getAll:  (params) => api.get('/products', { params }),
  getById: (id)     => api.get(`/products/${id}`),
  create:  (d)      => api.post('/products', d),
  update:  (id, d)  => api.put(`/products/${id}`, d),
}

export const orderApi = {
  placeOrder:  (d)      => api.post('/orders', d),
  getMyOrders: (params) => api.get('/orders', { params }),
  getById:     (id)     => api.get(`/orders/${id}`),
}

export default api
