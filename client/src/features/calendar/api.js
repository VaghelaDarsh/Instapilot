import axios from '../../lib/axios.js'

export const fetchPostsInRange = ({ from, to }) => axios.get('/posts', { params: { from, to } }).then((res) => res.data)

export const createScheduledPost = (payload) => axios.post('/posts', payload).then((res) => res.data)
