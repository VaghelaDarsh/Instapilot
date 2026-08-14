import axios from '../../lib/axios.js'

export const fetchAutomations = () => axios.get('/automations').then((res) => res.data)

export const createAutomation = (payload) => axios.post('/automations', payload).then((res) => res.data)

export const toggleAutomation = (id) => axios.patch(`/automations/${id}/toggle`).then((res) => res.data)
