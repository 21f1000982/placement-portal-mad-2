const LoginPage = {
  template: `
  <div class="min-vh-100 d-flex">

    <!-- Left branding panel -->
    <div class="d-none d-lg-flex flex-column justify-content-between bg-dark text-white p-5" style="width:42%">
      <span class="brand fs-3">PlacementPortal</span>
      <div>
        <p class="fs-1 lh-sm mb-4" style="font-family:'DM Serif Display',serif">
          Your next opportunity<br>starts here.
        </p>
        <p class="text-secondary">Connecting students with companies through a streamlined campus recruitment experience.</p>
      </div>
      <div class="d-flex gap-4 text-secondary small">
        <span><i class="bi bi-mortarboard me-1"></i>Students</span>
        <span><i class="bi bi-building me-1"></i>Companies</span>
        <span><i class="bi bi-shield-check me-1"></i>Admin</span>
      </div>
    </div>

    <!-- Right form panel -->
    <div class="flex-grow-1 d-flex align-items-center justify-content-center p-4">
      <div style="width:100%;max-width:400px">

        <div class="mb-5">
          <h2 class="mb-1">Welcome back</h2>
          <p class="text-secondary small">Sign in to your account to continue</p>
        </div>

        <div v-if="error" class="alert alert-danger py-2 small">{{ error }}</div>

        <form @submit.prevent="login">
          <div class="mb-3">
            <label class="form-label fw-medium small">Email address</label>
            <input v-model="email" type="email" class="form-control form-control-lg" placeholder="you@example.com" required />
          </div>
          <div class="mb-4">
            <label class="form-label fw-medium small">Password</label>
            <input v-model="password" type="password" class="form-control form-control-lg" placeholder="••••••••" required />
          </div>
          <button type="submit" class="btn btn-dark w-100 py-3 fw-medium" :disabled="loading">
            <span v-if="loading" class="spinner-border spinner-border-sm me-2"></span>
            Sign in
          </button>
        </form>

        <hr class="my-4">

        <p class="text-center text-secondary small mb-3">Don't have an account?</p>
        <div class="d-flex gap-2">
          <router-link to="/register/student" class="btn btn-outline-secondary w-50 py-2 small fw-medium">
            <i class="bi bi-mortarboard me-1"></i>Student
          </router-link>
          <router-link to="/register/company" class="btn btn-outline-secondary w-50 py-2 small fw-medium">
            <i class="bi bi-building me-1"></i>Company
          </router-link>
        </div>

      </div>
    </div>

  </div>
  `,
  setup() {
    const router = VueRouter.useRouter()
    const email = Vue.ref('')
    const password = Vue.ref('')
    const error = Vue.ref('')
    const loading = Vue.ref(false)

    async function login() {
      error.value = ''
      loading.value = true
      try {
        const data = await api.auth.login({ email: email.value, password: password.value })
        currentUser.value = data
        if (data.role === 'admin') router.push('/admin/dashboard')
        else if (data.role === 'company') router.push('/company/dashboard')
        else router.push('/student/dashboard')
      } catch (e) {
        error.value = e.message || 'Login failed'
      } finally {
        loading.value = false
      }
    }

    return { email, password, error, loading, login }
  }
}