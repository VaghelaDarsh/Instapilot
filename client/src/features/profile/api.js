import axios from '../../lib/axios.js'

export const fetchProfile = () => axios.get('/users/me').then((res) => res.data)

export const updateProfile = (payload) => axios.patch('/users/me', payload).then((res) => res.data)
