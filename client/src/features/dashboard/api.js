import axios from '../../lib/axios.js'

export const fetchAnalyticsOverview = () => axios.get('/analytics/overview').then((res) => res.data)

export const fetchRecentPosts = (limit = 8) => axios.get('/posts', { params: { limit } }).then((res) => res.data)

export const fetchRecentNotifications = (limit = 5) =>
  axios.get('/notifications', { params: { limit } }).then((res) => res.data)
