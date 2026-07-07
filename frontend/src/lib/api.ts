import axios, { AxiosError, AxiosRequestConfig } from 'axios'
import { auth } from './firebase'

const BASE_URL = import.meta.env.VITE_API_URL || '/api/v1'

const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000,
})

// ── Request Interceptor — inject Firebase token ─────────────────
api.interceptors.request.use(
  async (config) => {
    const { useAuthStore } = await import('@/store/authStore')
    const user = useAuthStore.getState().user
    if (user) {
      try {
        const token = await user.getIdToken()
        config.headers.Authorization = `Bearer ${token}`
      } catch (e) {
        console.error('Failed to get Firebase token:', e)
      }
    }
    return config
  },
  (error) => Promise.reject(error)
)

// ── Response Interceptor — handle errors globally ───────────────
api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    if (error.response?.status === 401) {
      // Token expired — try to refresh
      const user = auth.currentUser
      if (user) {
        try {
          await user.getIdToken(true) // Force refresh
          // Retry the original request
          return api(error.config as AxiosRequestConfig)
        } catch {
          auth.signOut()
        }
      }
    }
    return Promise.reject(error)
  }
)

export default api

// ── Typed API helpers ───────────────────────────────────────────
export const apiGet = <T>(url: string, params?: Record<string, unknown>) =>
  api.get<T>(url, { params }).then((r) => r.data)

export const apiPost = <T>(url: string, data?: unknown) =>
  api.post<T>(url, data).then((r) => r.data)

export const apiPostForm = <T>(url: string, formData: FormData) =>
  api
    .post<T>(url, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    .then((r) => r.data)

export const apiPatch = <T>(url: string, data?: unknown) =>
  api.patch<T>(url, data).then((r) => r.data)

export const apiDelete = <T>(url: string) =>
  api.delete<T>(url).then((r) => r.data)
