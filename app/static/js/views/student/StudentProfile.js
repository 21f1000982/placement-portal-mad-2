const StudentProfile = {
  template: `
  <div class="p-4">

    <div class="mb-4">
      <h4 class="mb-0">My Profile</h4>
      <p class="text-secondary small mb-0">Update your personal details</p>
    </div>

    <div v-if="loading" class="text-center text-secondary py-5">
      <span class="spinner-border spinner-border-sm me-2"></span>Loading...
    </div>

    <div v-else class="row g-3">

      <!-- Profile form -->
      <div class="col-md-7">
        <div class="card border-0 shadow-sm">
          <div class="card-header bg-white border-bottom py-3">
            <h6 class="mb-0 fw-semibold">Personal Details</h6>
          </div>
          <div class="card-body">

            <div v-if="message" class="alert py-2 small alert-dismissible mb-3"
              :class="messageType === 'error' ? 'alert-danger' : 'alert-success'">
              {{ message }}
              <button class="btn-close" @click="message = ''"></button>
            </div>

            <form @submit.prevent="save">
              <div class="row g-3">
                <div class="col-12">
                  <label class="form-label fw-medium small">Full Name</label>
                  <input v-model="form.name" type="text" class="form-control" required />
                </div>
                <div class="col-12">
                  <label class="form-label fw-medium small">Email</label>
                  <input :value="email" type="email" class="form-control" disabled />
                  <div class="form-text">Email cannot be changed</div>
                </div>
                <div class="col-md-6">
                  <label class="form-label fw-medium small">Branch</label>
                  <select v-model="form.branch" class="form-select" required>
                    <option>CSE</option><option>ECE</option><option>EEE</option>
                    <option>ME</option><option>CE</option><option>IT</option>
                  </select>
                </div>
                <div class="col-md-3">
                  <label class="form-label fw-medium small">Year</label>
                  <select v-model.number="form.year" class="form-select" required>
                    <option>1</option><option>2</option><option>3</option><option>4</option>
                  </select>
                </div>
                <div class="col-md-3">
                  <label class="form-label fw-medium small">CGPA</label>
                  <input v-model.number="form.cgpa" type="number" class="form-control" step="0.01" min="0" max="10" required />
                </div>
                <div class="col-12">
                  <label class="form-label fw-medium small">Resume Link</label>
                  <input v-model="form.resume_path" type="url" class="form-control" placeholder="https://drive.google.com/..." />
                  <div class="form-text">Paste a link to your resume (Google Drive, Dropbox, etc.)</div>
                </div>
                <div class="col-12 d-flex justify-content-end mt-2">
                  <button type="submit" class="btn btn-dark" :disabled="saving">
                    <span v-if="saving" class="spinner-border spinner-border-sm me-2"></span>
                    Save Changes
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>

      <!-- Profile summary card -->
      <div class="col-md-5">
        <div class="card border-0 shadow-sm">
          <div class="card-body text-center p-4">
            <div class="rounded-circle bg-dark text-white d-flex align-items-center justify-content-center fw-bold mx-auto mb-3"
              style="width:64px;height:64px;font-size:1.5rem">
              {{ form.name ? form.name.charAt(0).toUpperCase() : '?' }}
            </div>
            <h5 class="mb-1">{{ form.name }}</h5>
            <p class="text-secondary small mb-3">{{ email }}</p>
            <div class="d-flex justify-content-center gap-3 small">
              <div class="text-center">
                <div class="fw-semibold">{{ form.branch }}</div>
                <div class="text-secondary">Branch</div>
              </div>
              <div class="text-center">
                <div class="fw-semibold">{{ form.year }}</div>
                <div class="text-secondary">Year</div>
              </div>
              <div class="text-center">
                <div class="fw-semibold">{{ form.cgpa }}</div>
                <div class="text-secondary">CGPA</div>
              </div>
            </div>
            <div class="mt-3" v-if="form.resume_path">
              <a :href="form.resume_path" target="_blank" class="btn btn-sm btn-outline-dark w-100">
                <i class="bi bi-file-earmark-person me-1"></i>View Resume
              </a>
            </div>
            <div class="mt-3" v-else>
              <span class="text-secondary small"><i class="bi bi-file-earmark-x me-1"></i>No resume added</span>
            </div>
          </div>
        </div>
      </div>

    </div>
  </div>
  `,
  setup() {
    const loading = Vue.ref(false)
    const saving = Vue.ref(false)
    const message = Vue.ref('')
    const messageType = Vue.ref('success')
    const email = Vue.ref('')
    const form = Vue.ref({ name: '', branch: '', year: '', cgpa: '', resume_path: '' })

    async function load() {
      loading.value = true
      const data = await api.student.dashboard()
      email.value = data.email
      form.value = { name: data.name, branch: data.branch, year: data.year, cgpa: data.cgpa, resume_path: data.resume_path || '' }
      loading.value = false
    }

    async function save() {
      saving.value = true
      try {
        const data = await api.student.editProfile(form.value)
        message.value = data.message
        messageType.value = 'success'
      } catch(e) {
        message.value = e.message
        messageType.value = 'error'
      }
      saving.value = false
    }

    Vue.onMounted(load)
    return { loading, saving, message, messageType, email, form, save }
  }
}