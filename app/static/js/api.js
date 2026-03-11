const api = {

  async request(method, url, body = null) {
    const options = {
      method,
      headers: { 'Content-Type': 'application/json' },
    }
    if (body) options.body = JSON.stringify(body)
    const res = await fetch(url, options)
    const data = await res.json()
    if (!res.ok) throw new Error(data.error || `Request failed: ${res.status}`)
    return data
  },

  get: (url) => api.request('GET',  url),
  post: (url, body) => api.request('POST', url, body),
  put: (url, body) => api.request('PUT',  url, body),

  // ── Auth (/auth) ────────────────────────────────────────────
  auth: {
    login: (body) => api.post('/auth/login', body),
    logout: () => api.post('/auth/logout'),
    me: () => api.get('/auth/me'),
    registerStudent: (body) => api.post('/auth/register/student', body),
    registerCompany: (body) => api.post('/auth/register/company', body),
  },

  // ── Admin (/admin) ──────────────────────────────────────────
  admin: {
    dashboard: () => api.get('/admin/dashboard'),
    chartStats: () => api.get('/admin/stats/charts'),

    companies: () => api.get('/admin/companies'),
    companyStatus: (id, status) => api.put(`/admin/company/${id}/${status}`),
    companyBlacklist: (id) => api.put(`/admin/company/${id}/blacklist`),
    companyDeactivate:(id) => api.put(`/admin/company/${id}/deactivate`),
    searchCompanies: (q) => api.get(`/admin/search/companies?q=${encodeURIComponent(q)}`),

    drives: () => api.get('/admin/drives'),
    driveStatus: (id, status) => api.put(`/admin/drive/${id}/${status}`),
    searchDrives: (q) => api.get(`/admin/search/drives?q=${encodeURIComponent(q)}`),

    students: () => api.get('/admin/students'),
    studentBlacklist: (id) => api.put(`/admin/student/${id}/blacklist`),
    studentDeactivate:(id) => api.put(`/admin/student/${id}/deactivate`),
    studentApplications: (id) => api.get(`/admin/student/${id}/applications`),
    searchStudents: (q) => api.get(`/admin/search/students?q=${encodeURIComponent(q)}`),

    applications: () => api.get('/admin/applications'),
  },

  // ── Company (/company) ──────────────────────────────────────
  company: {
    dashboard: () => api.get('/company/dashboard'),
    editProfile: (body) => api.put('/company/profile', body),

    drives: () => api.get('/company/drives'),
    createDrive: (body) => api.post('/company/drive', body),
    editDrive: (id, body) => api.put(`/company/drive/${id}`, body),
    driveApplications:(id) => api.get(`/company/drive/${id}/applications`),
    applicationStatus:(id, status) => api.put(`/company/application/${id}/${status}`),
  },

  // ── Student (/student) ──────────────────────────────────────
  student: {
    dashboard: () => api.get('/student/dashboard'),
    editProfile: (body) => api.put('/student/profile', body),

    drives: () => api.get('/student/drives'),
    searchDrives: (q) => api.get(`/student/search/drives?q=${encodeURIComponent(q)}`),
    apply: (driveId) => api.post(`/student/apply/${driveId}`),

    exportApplications: () => api.post('/student/export-applications'),
    exportStatus: (taskId) => api.get(`/student/export-status/${taskId}`),
  },
}