import axios from '../../lib/axios.js'

export const fetchNotifications = () => axios.get('/notifications').then((res) => res.data)

export const markNotificationRead = (id) => axios.patch(`/notifications/${id}/read`).then((res) => res.data)

export const markAllNotificationsRead = () => axios.patch('/notifications/read-all').then((res) => res.data)
