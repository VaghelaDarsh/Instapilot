import axios from '../../lib/axios.js'

export const fetchBillingOverview = () => axios.get('/billing').then((res) => res.data)
