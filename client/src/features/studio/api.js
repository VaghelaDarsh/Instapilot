import axios from '../../lib/axios.js'

export const generateStudioContent = (payload) => axios.post('/studio/generate', payload).then((res) => res.data)

export const updatePost = (id, payload) => axios.patch(`/posts/${id}`, payload).then((res) => res.data)

export const publishPost = (id) => axios.post(`/posts/${id}/publish`).then((res) => res.data)
