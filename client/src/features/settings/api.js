import axios from '../../lib/axios.js'

export const fetchAiSettings = () => axios.get('/ai-settings').then((res) => res.data)
export const updateAiSettings = (payload) => axios.patch('/ai-settings', payload).then((res) => res.data)

export const fetchInstagramSettings = () => axios.get('/instagram-settings').then((res) => res.data)
export const updateInstagramSettings = (payload) => axios.patch('/instagram-settings', payload).then((res) => res.data)
