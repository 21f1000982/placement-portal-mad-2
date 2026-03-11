const { createApp } = Vue
const { createRouter, createWebHashHistory } = VueRouter

// ─── Routes ───────────────────────────────────────────────────────────────────
const routes = [
  { path: '/', redirect: '/login' },
  { path: '/login', component: LoginPage },
  { path: '/register/student', component: StudentRegisterPage },
  { path: '/register/company', component: CompanyRegisterPage },

  // Admin routes
  {
    path: '/admin',
    component: AdminLayout,
    children: [
      { path: '', redirect: '/admin/dashboard' },
      { path: 'dashboard', component: AdminDashboard },
      { path: 'companies', component: AdminCompanies },
      { path: 'drives', component: AdminDrives },
      { path: 'students', component: AdminStudents },
      { path: 'applications', component: AdminApplications },
    ]
  },

  // Company routes
  {
    path: '/company',
    component: CompanyLayout,
    children: [
      { path: '', redirect: '/company/dashboard' },
      { path: 'dashboard', component: CompanyDashboard },
      { path: 'drives', component: CompanyDrives },
    ]
  },

  // Student routes
  {
    path: '/student',
    component: StudentLayout,
    children: [
      { path: '', redirect: '/student/dashboard' },
      { path: 'dashboard', component: StudentDashboard },
      { path: 'drives', component: StudentDrives },
      { path: 'applications', component: StudentApplications },
      { path: 'profile', component: StudentProfile },
    ]
  },
]

// ─── Router ───────────────────────────────────────────────────────────────────
const router = createRouter({
  history: createWebHashHistory(),
  routes
})

// Navigation guard — protect role-based routes
router.beforeEach(async (to) => {
  const publicRoutes = ['/login', '/register/student', '/register/company']
  if (publicRoutes.includes(to.path)) return true

  if (!currentUser.value) await fetchMe()
  if (!currentUser.value) return '/login'

  if (to.path.startsWith('/admin') && currentUser.value.role !== 'admin') return '/login'
  if (to.path.startsWith('/company') && currentUser.value.role !== 'company') return '/login'
  if (to.path.startsWith('/student') && currentUser.value.role !== 'student') return '/login'

  return true
})

// ─── Mount ────────────────────────────────────────────────────────────────────
createApp({}).use(router).mount('#app')