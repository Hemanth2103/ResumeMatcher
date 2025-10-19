import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Add token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Handle response errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// Auth API
export const authAPI = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  register: (name, email, password) => api.post('/auth/register', { name, email, password }),
  getMe: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data),
}

// Resume API
export const resumeAPI = {
  upload: (formData) => {
    return api.post('/resume/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
  },
  getResume: (id) => api.get(`/resume/${id}`),
  getUserResumes: () => api.get('/resume/user/all'),
  deleteResume: (id) => api.delete(`/resume/${id}`),
}

// Analysis API
export const analysisAPI = {
  analyzeResume: (resumeId, jobDescription) => 
    api.post('/analyze/match', { resumeId, jobDescription }),
  getAnalysis: (id) => api.get(`/analyze/${id}`),
  getUserAnalyses: () => api.get('/analyze/user/all'),
  deleteAnalysis: (id) => api.delete(`/analyze/${id}`),
}

// Generate API
export const generateAPI = {
  generateOptimizedResume: (analysisId) => 
    api.post('/generate/resume', { analysisId }),
  downloadOptimizedResume: (analysisId) => 
    api.get(`/generate/download/${analysisId}`, { responseType: 'blob' }),
}

export default api
