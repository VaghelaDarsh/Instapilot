import axios from '../../lib/axios.js'

export const fetchNotifications = (params = {}) => axios.get('/notifications', { params }).then((res) => res.data)

export const markNotificationRead = (id) => axios.patch(`/notifications/${id}/read`).then((res) => res.data)

export const markAllNotificationsRead = () => axios.patch('/notifications/read-all').then((res) => res.data)
