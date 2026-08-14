import axios from '../../lib/axios.js'

export const fetchAutomations = (params = {}) => axios.get('/automations', { params }).then((res) => res.data)

export const createAutomation = (payload) => axios.post('/automations', payload).then((res) => res.data)

export const toggleAutomation = (id) => axios.patch(`/automations/${id}/toggle`).then((res) => res.data)
