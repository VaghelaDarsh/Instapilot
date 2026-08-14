import axios from '../../lib/axios.js'

export const fetchAnalyticsOverview = () => axios.get('/analytics/overview').then((res) => res.data)
