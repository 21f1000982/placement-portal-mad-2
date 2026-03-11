const CompanyDashboard = {
  template: `
  <div class="p-4">

    <div class="mb-4">
      <h4 class="mb-0">Dashboard</h4>
      <p class="text-secondary small mb-0">Your company overview</p>
    </div>

    <div v-if="loading" class="text-center text-secondary py-5">
      <span class="spinner-border spinner-border-sm me-2"></span>Loading...
    </div>

    <div v-else-if="data">

      <!-- Pending approval notice -->
      <div v-if="data.approval_status === 'pending'" class="alert alert-warning d-flex align-items-center gap-2 mb-4">
        <i class="bi bi-hourglass-split fs-5"></i>
        <div>Your company registration is <strong>pending admin approval</strong>. You cannot create drives yet.</div>
      </div>
      <div v-else-if="data.approval_status === 'rejected'" class="alert alert-danger d-flex align-items-center gap-2 mb-4">
        <i class="bi bi-x-circle fs-5"></i>
        <div>Your company registration was <strong>rejected</strong>. Please contact the admin.</div>
      </div>

      <!-- Company profile card -->
      <div class="card border-0 shadow-sm mb-4">
        <div class="card-header bg-white border-bottom d-flex justify-content-between align-items-center py-3">
          <h6 class="mb-0 fw-semibold">Company Profile</h6>
          <button class="btn btn-sm" :class="editingProfile ? 'btn-outline-secondary' : 'btn-outline-dark'" @click="toggleEdit">
            <i class="bi" :class="editingProfile ? 'bi-x' : 'bi-pencil'"></i>
            {{ editingProfile ? 'Cancel' : 'Edit Profile' }}
          </button>
        </div>
        <div class="card-body">

          <!-- Alert -->
          <div v-if="profileMessage" class="alert py-2 small alert-dismissible mb-3"
            :class="profileMessageType === 'error' ? 'alert-danger' : 'alert-success'">
            {{ profileMessage }}
            <button class="btn-close" @click="profileMessage = ''"></button>
          </div>

          <!-- View mode -->
          <div v-if="!editingProfile">
            <div class="d-flex justify-content-between align-items-start mb-3">
              <div>
                <h5 class="mb-1">{{ data.name }}</h5>
                <p class="text-secondary small mb-0">{{ data.description }}</p>
              </div>
              <span class="badge rounded-pill"
                :class="{
                  'bg-warning text-dark': data.approval_status === 'pending',
                  'bg-success': data.approval_status === 'approved',
                  'bg-danger': data.approval_status === 'rejected'
                }">
                {{ data.approval_status }}
              </span>
            </div>
            <div class="row g-2 small text-secondary">
              <div class="col-auto"><i class="bi bi-person me-1"></i>{{ data.hr_name }}</div>
              <div class="col-auto"><i class="bi bi-envelope me-1"></i>{{ data.hr_email }}</div>
              <div class="col-auto" v-if="data.website">
                <i class="bi bi-globe me-1"></i>
                <a :href="data.website" target="_blank" class="text-secondary">{{ data.website }}</a>
              </div>
            </div>
          </div>

          <!-- Edit mode -->
          <form v-else @submit.prevent="saveProfile">
            <div class="row g-3">
              <div class="col-md-6">
                <label class="form-label fw-medium small">Company Name</label>
                <input v-model="profileForm.name" type="text" class="form-control" required />
              </div>
              <div class="col-md-6">
                <label class="form-label fw-medium small">Website</label>
                <input v-model="profileForm.website" type="url" class="form-control" placeholder="https://..." />
              </div>
              <div class="col-md-6">
                <label class="form-label fw-medium small">HR Name</label>
                <input v-model="profileForm.hr_name" type="text" class="form-control" required />
              </div>
              <div class="col-md-6">
                <label class="form-label fw-medium small">HR Email</label>
                <input v-model="profileForm.hr_email" type="email" class="form-control" required />
              </div>
              <div class="col-12">
                <label class="form-label fw-medium small">Description</label>
                <textarea v-model="profileForm.description" class="form-control" rows="2"></textarea>
              </div>
              <div class="col-12 d-flex justify-content-end">
                <button type="submit" class="btn btn-dark btn-sm" :disabled="savingProfile">
                  <span v-if="savingProfile" class="spinner-border spinner-border-sm me-2"></span>
                  Save Changes
                </button>
              </div>
            </div>
          </form>

        </div>
      </div>

      <!-- Stats row -->
      <div class="row g-3 mb-4">
        <div class="col-md-4">
          <div class="card border-0 shadow-sm">
            <div class="card-body d-flex align-items-center gap-3">
              <div class="rounded-3 bg-dark text-white d-flex align-items-center justify-content-center" style="width:48px;height:48px">
                <i class="bi bi-briefcase fs-5"></i>
              </div>
              <div>
                <div class="text-secondary small">Total Drives</div>
                <div class="fs-3 fw-bold">{{ data.total_drives }}</div>
              </div>
            </div>
          </div>
        </div>
        <div class="col-md-4">
          <div class="card border-0 shadow-sm">
            <div class="card-body d-flex align-items-center gap-3">
              <div class="rounded-3 bg-dark text-white d-flex align-items-center justify-content-center" style="width:48px;height:48px">
                <i class="bi bi-people fs-5"></i>
              </div>
              <div>
                <div class="text-secondary small">Total Applicants</div>
                <div class="fs-3 fw-bold">{{ totalApplicants }}</div>
              </div>
            </div>
          </div>
        </div>
        <div class="col-md-4">
          <div class="card border-0 shadow-sm">
            <div class="card-body d-flex align-items-center gap-3">
              <div class="rounded-3 bg-dark text-white d-flex align-items-center justify-content-center" style="width:48px;height:48px">
                <i class="bi bi-check-circle fs-5"></i>
              </div>
              <div>
                <div class="text-secondary small">Active Drives</div>
                <div class="fs-3 fw-bold">{{ activeDrives }}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Drives summary table -->
      <div class="card border-0 shadow-sm" v-if="data.approval_status === 'approved'">
        <div class="card-header bg-white border-bottom d-flex justify-content-between align-items-center py-3">
          <h6 class="mb-0 fw-semibold">Your Drives</h6>
          <router-link to="/company/drives" class="btn btn-sm btn-dark">
            <i class="bi bi-plus me-1"></i>Manage Drives
          </router-link>
        </div>
        <div class="card-body p-0">
          <div v-if="data.drives.length === 0" class="p-4 text-secondary small text-center">
            No drives yet. Create your first placement drive.
          </div>
          <table v-else class="table table-hover align-middle mb-0">
            <thead class="table-light">
              <tr>
                <th class="ps-4 fw-medium small">Job Title</th>
                <th class="fw-medium small">Applicants</th>
                <th class="fw-medium small">Status</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="drive in data.drives" :key="drive.id">
                <td class="ps-4 fw-medium small">{{ drive.job_title }}</td>
                <td class="small">{{ drive.applications }}</td>
                <td>
                  <span class="badge rounded-pill"
                    :class="{
                      'bg-warning text-dark': drive.status === 'pending',
                      'bg-success': drive.status === 'approved',
                      'bg-danger': drive.status === 'rejected',
                      'bg-secondary': drive.status === 'closed'
                    }">
                    {{ drive.status }}
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

    </div>
  </div>
  `,
  setup() {
    const data = Vue.ref(null)
    const loading = Vue.ref(false)
    const editingProfile = Vue.ref(false)
    const savingProfile  = Vue.ref(false)
    const profileMessage = Vue.ref('')
    const profileMessageType = Vue.ref('success')
    const profileForm = Vue.ref({ name: '', hr_name: '', hr_email: '', website: '', description: '' })

    const totalApplicants = Vue.computed(() =>
      data.value?.drives.reduce((sum, d) => sum + d.applications, 0) ?? 0
    )
    const activeDrives = Vue.computed(() =>
      data.value?.drives.filter(d => d.status === 'approved').length ?? 0
    )

    async function load() {
      loading.value = true
      data.value = await api.company.dashboard()
      loading.value = false
    }

    function toggleEdit() {
      editingProfile.value = !editingProfile.value
      profileMessage.value = ''
      if (editingProfile.value) {
        profileForm.value = {
          name: data.value.name,
          hr_name: data.value.hr_name,
          hr_email: data.value.hr_email,
          website: data.value.website || '',
          description: data.value.description || ''
        }
      }
    }

    async function saveProfile() {
      savingProfile.value = true
      try {
        const res = await api.company.editProfile(profileForm.value)
        profileMessage.value     = res.message
        profileMessageType.value = 'success'
        // patch local data so view mode reflects changes immediately
        Object.assign(data.value, profileForm.value)
        editingProfile.value = false
      } catch(e) {
        profileMessage.value     = e.message
        profileMessageType.value = 'error'
      }
      savingProfile.value = false
    }

    Vue.onMounted(load)
    return { data, loading, totalApplicants, activeDrives, editingProfile, savingProfile, profileForm, profileMessage, profileMessageType, toggleEdit, saveProfile }
  }
}