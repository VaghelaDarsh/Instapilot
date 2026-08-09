import axios from 'axios'

/** Shared Axios instance pointed at the Express API (proxied in dev via vite.config.js). */
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api/v1',
  withCredentials: true,
})

export default api
