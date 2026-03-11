const StudentRegisterPage = {
  template: `
  <div class="min-vh-100 d-flex align-items-center justify-content-center bg-light p-4">
    <div class="card border-0 shadow-sm" style="width:100%;max-width:500px">
      <div class="card-body p-4 p-md-5">

        <div class="mb-4">
          <router-link to="/login" class="text-secondary text-decoration-none small">
            <i class="bi bi-arrow-left me-1"></i>Back to login
          </router-link>
        </div>

        <h3 class="mb-1">Student Registration</h3>
        <p class="text-secondary small mb-4">Create your account to start applying for drives</p>

        <div v-if="error" class="alert alert-danger py-2 small">{{ error }}</div>
        <div v-if="success" class="alert alert-success py-2 small">{{ success }}</div>

        <form @submit.prevent="register">
          <div class="row g-3">
            <div class="col-12">
              <label class="form-label fw-medium small">Full Name</label>
              <input v-model="form.name" type="text" class="form-control" placeholder="John Doe" required />
            </div>
            <div class="col-12">
              <label class="form-label fw-medium small">Email</label>
              <input v-model="form.email" type="email" class="form-control" placeholder="you@college.edu" required />
            </div>
            <div class="col-12">
              <label class="form-label fw-medium small">Password</label>
              <input v-model="form.password" type="password" class="form-control" placeholder="Min 6 characters" required minlength="6" />
            </div>
            <div class="col-md-6">
              <label class="form-label fw-medium small">Branch</label>
              <select v-model="form.branch" class="form-select" required>
                <option value="" disabled>Select branch</option>
                <option>CSE</option>
                <option>ECE</option>
                <option>EEE</option>
                <option>ME</option>
                <option>CE</option>
                <option>IT</option>
              </select>
            </div>
            <div class="col-md-3">
              <label class="form-label fw-medium small">Year</label>
              <select v-model.number="form.year" class="form-select" required>
                <option value="" disabled>Yr</option>
                <option>1</option><option>2</option><option>3</option><option>4</option>
              </select>
            </div>
            <div class="col-md-3">
              <label class="form-label fw-medium small">CGPA</label>
              <input v-model.number="form.cgpa" type="number" class="form-control" placeholder="8.5" step="0.01" min="0" max="10" required />
            </div>
            <div class="col-12 mt-2">
              <button type="submit" class="btn btn-dark w-100 py-2 fw-medium" :disabled="loading">
                <span v-if="loading" class="spinner-border spinner-border-sm me-2"></span>
                Create Account
              </button>
            </div>
          </div>
        </form>

      </div>
    </div>
  </div>
  `,
  setup() {
    const router = VueRouter.useRouter()
    const form = Vue.ref({ name: '', email: '', password: '', branch: '', year: '', cgpa: '' })
    const error = Vue.ref('')
    const success = Vue.ref('')
    const loading = Vue.ref(false)

    async function register() {
      error.value = ''
      success.value = ''
      loading.value = true
      try {
        await api.auth.registerStudent(form.value)
        success.value = 'Account created! Redirecting to login...'
        setTimeout(() => router.push('/login'), 1500)
      } catch (e) {
        error.value = e.message || 'Registration failed'
      } finally {
        loading.value = false
      }
    }

    return { form, error, success, loading, register }
  }
}