import axios from 'axios'
import { useAuthStore } from '../features/auth/store.js'

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api/v1'

/** Raw client used for auth refresh so it does not recursively trigger the JWT retry interceptor. */
const rawApi = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
})

/** Shared Axios instance pointed at the Express API (proxied in dev via vite.config.js). */
const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
})

// Attach the Zustand-stored access token to every outgoing request, if present.
api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

let isRefreshing = false
let failedQueue = []

const processQueue = (error, token = null) => {
  failedQueue.forEach((promise) => {
    if (error) {
      promise.reject(error)
      return
    }

    promise.resolve(token)
  })

  failedQueue = []
}

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config
    if (error.response?.status !== 401 || !originalRequest || originalRequest._retry) {
      return Promise.reject(error)
    }

    originalRequest._retry = true

    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        failedQueue.push({ resolve, reject })
      })
        .then(() => api(originalRequest))
        .catch(() => Promise.reject(error))
    }

    isRefreshing = true

    try {
      const refreshResponse = await rawApi.post('/auth/refresh')
      const nextToken = refreshResponse.data?.data?.accessToken

      if (!nextToken) {
        throw new Error('No access token returned from refresh endpoint')
      }

      const currentUser = useAuthStore.getState().user
      useAuthStore.getState().setAuth({ user: currentUser, accessToken: nextToken })

      processQueue(null, nextToken)
      return api(originalRequest)
    } catch (refreshError) {
      processQueue(refreshError)
      useAuthStore.getState().clearAuth()

      if (typeof window !== 'undefined' && !window.location.pathname.startsWith('/login')) {
        window.location.assign('/login')
      }

      return Promise.reject(refreshError)
    } finally {
      isRefreshing = false
    }
  },
)

export default api
