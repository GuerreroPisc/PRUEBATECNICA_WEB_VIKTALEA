import axios from 'axios'

const client = axios.create({
  baseURL: '/api', // el proxy de Vite lo redirige a https://localhost:7238/api
})

client.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

client.interceptors.response.use(
  (res) => res,
  (err) => {
    const isLoginEndpoint = err.config?.url?.includes('/auth/login')
    if (err.response?.status === 401 && !isLoginEndpoint) {
      localStorage.removeItem('token')
      localStorage.removeItem('rol')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

export default client
