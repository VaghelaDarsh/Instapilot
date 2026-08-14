import axios from '../../lib/axios.js'

export const fetchInstagramAccounts = (params = {}) => axios.get('/instagram-accounts', { params }).then((res) => res.data)

export const createInstagramAccount = (payload) => axios.post('/instagram-accounts', payload).then((res) => res.data)

export const toggleAutoPosting = (id) => axios.patch(`/instagram-accounts/${id}`).then((res) => res.data)

export const disconnectInstagramAccount = (id) => axios.delete(`/instagram-accounts/${id}`).then((res) => res.data)

// A plain navigation target, not an XHR call — the backend responds with a real 302 redirect to Meta.
export const getInstagramConnectUrl = () => {
  const base = (axios.defaults.baseURL || '/api/v1').replace(/\/$/, '')
  return `${base}/instagram-accounts/oauth/authorize`
}

export const completeInstagramOAuth = (code, state) =>
  axios.post('/instagram-accounts/oauth/callback', { code, state }).then((res) => res.data)
