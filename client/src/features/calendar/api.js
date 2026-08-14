import axios from '../../lib/axios.js'

// Calendar needs the whole month in one shot, so it asks for the max page size instead of paging.
export const fetchPostsInRange = ({ from, to }) =>
  axios.get('/posts', { params: { from, to, limit: 200, sort: 'scheduledAt' } }).then((res) => res.data)

export const createScheduledPost = (payload) => axios.post('/posts', payload).then((res) => res.data)
