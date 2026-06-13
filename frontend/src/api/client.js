import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
})

export const uploadFiles = (resumeFile, jdFile) => {
  const formData = new FormData()
  formData.append('resume', resumeFile)
  formData.append('jd', jdFile)
  return api.post('/upload', formData)
}

export default api