import axios from '../../lib/axios.js'

export const fetchMedia = (folder) => axios.get('/media', { params: folder ? { folder } : {} }).then((res) => res.data)

export const uploadMediaFile = (file, folder) => {
  const formData = new FormData()
  formData.append('file', file)
  if (folder) formData.append('folder', folder)
  // Let the browser/axios set the multipart boundary automatically — do not set Content-Type manually.
  return axios.post('/media', formData).then((res) => res.data)
}

export const deleteMediaAsset = (id) => axios.delete(`/media/${id}`).then((res) => res.data)
