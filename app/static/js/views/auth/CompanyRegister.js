const CompanyRegisterPage = {
  template: `
  <div class="min-vh-100 d-flex align-items-center justify-content-center bg-light p-4">
    <div class="card border-0 shadow-sm" style="width:100%;max-width:520px">
      <div class="card-body p-4 p-md-5">

        <div class="mb-4">
          <router-link to="/login" class="text-secondary text-decoration-none small">
            <i class="bi bi-arrow-left me-1"></i>Back to login
          </router-link>
        </div>

        <h3 class="mb-1">Company Registration</h3>
        <p class="text-secondary small mb-4">Submit your company profile — admin approval required before posting drives</p>

        <div v-if="error" class="alert alert-danger py-2 small">{{ error }}</div>
        <div v-if="success" class="alert alert-success py-2 small">{{ success }}</div>

        <form @submit.prevent="register">
          <div class="row g-3">

            <div class="col-12">
              <label class="form-label fw-medium small">Company Name</label>
              <input v-model="form.name" type="text" class="form-control" placeholder="Acme Corp" required />
            </div>
            <div class="col-md-6">
              <label class="form-label fw-medium small">HR Name</label>
              <input v-model="form.hr_name" type="text" class="form-control" placeholder="Jane Smith" required />
            </div>
            <div class="col-md-6">
              <label class="form-label fw-medium small">HR Email</label>
              <input v-model="form.hr_email" type="email" class="form-control" placeholder="hr@company.com" required />
            </div>
            <div class="col-12">
              <label class="form-label fw-medium small">Website</label>
              <input v-model="form.website" type="url" class="form-control" placeholder="https://company.com" />
            </div>
            <div class="col-12">
              <label class="form-label fw-medium small">Description</label>
              <textarea v-model="form.description" class="form-control" rows="3" placeholder="Brief about your company..."></textarea>
            </div>

            <div class="col-12"><hr class="my-1"></div>
            <div class="col-12">
              <p class="fw-medium small mb-0">Login Credentials</p>
            </div>

            <div class="col-12">
              <label class="form-label fw-medium small">Email</label>
              <input v-model="form.email" type="email" class="form-control" placeholder="login@company.com" required />
            </div>
            <div class="col-12">
              <label class="form-label fw-medium small">Password</label>
              <input v-model="form.password" type="password" class="form-control" placeholder="Min 6 characters" required minlength="6" />
            </div>

            <div class="col-12 mt-2">
              <button type="submit" class="btn btn-dark w-100 py-2 fw-medium" :disabled="loading">
                <span v-if="loading" class="spinner-border spinner-border-sm me-2"></span>
                Submit Registration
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
    const form = Vue.ref({
      name: '', hr_name: '', hr_email: '', website: '',
      description: '', email: '', password: ''
    })
    const error = Vue.ref('')
    const success = Vue.ref('')
    const loading = Vue.ref(false)

    async function register() {
      error.value = ''
      success.value = ''
      loading.value = true
      try {
        await api.auth.registerCompany(form.value)
        success.value = 'Registration submitted! Awaiting admin approval. Redirecting...'
        setTimeout(() => router.push('/login'), 2000)
      } catch (e) {
        error.value = e.message || 'Registration failed'
      } finally {
        loading.value = false
      }
    }

    return { form, error, success, loading, register }
  }
}