import axios from '../../lib/axios.js'

export const loginRequest = (payload) => axios.post('/auth/login', payload).then((res) => res.data)

export const registerRequest = (payload) => axios.post('/auth/register', payload).then((res) => res.data)
