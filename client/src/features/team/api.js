import axios from '../../lib/axios.js'

export const fetchTeamMembers = () => axios.get('/team/members').then((res) => res.data)

export const inviteTeamMember = (payload) => axios.post('/team/invite', payload).then((res) => res.data)

export const removeTeamMember = (userId) => axios.delete(`/team/members/${userId}`).then((res) => res.data)
