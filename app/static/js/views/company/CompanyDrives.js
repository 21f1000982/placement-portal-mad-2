const CompanyDrives = {
  template: `
  <div class="p-4">

    <div class="d-flex justify-content-between align-items-center mb-4">
      <div>
        <h4 class="mb-0">Placement Drives</h4>
        <p class="text-secondary small mb-0">Create and manage your recruitment drives</p>
      </div>
      <button class="btn btn-dark" @click="openCreateForm">
        <i class="bi bi-plus me-1"></i>New Drive
      </button>
    </div>

    <!-- Alert -->
    <div v-if="message" class="alert py-2 small alert-dismissible mb-4"
      :class="messageType === 'error' ? 'alert-danger' : 'alert-success'">
      {{ message }}
      <button class="btn-close" @click="message=''"></button>
    </div>

    <!-- Create / Edit Drive Form -->
    <div v-if="showForm" class="card border-0 shadow-sm mb-4">
      <div class="card-header bg-white border-bottom py-3 d-flex justify-content-between align-items-center">
        <h6 class="mb-0 fw-semibold">{{ editingDrive ? 'Edit Drive' : 'Create New Drive' }}</h6>
        <button class="btn btn-sm btn-outline-secondary" @click="closeForm">
          <i class="bi bi-x"></i> Cancel
        </button>
      </div>
      <div class="card-body">
        <form @submit.prevent="submitForm">
          <div class="row g-3">
            <div class="col-md-6">
              <label class="form-label fw-medium small">Job Title</label>
              <input v-model="form.job_title" type="text" class="form-control" placeholder="Software Engineer" required />
            </div>
            <div class="col-md-6">
              <label class="form-label fw-medium small">Application Deadline</label>
              <input v-model="form.deadline" type="datetime-local" class="form-control" required />
            </div>
            <div class="col-12">
              <label class="form-label fw-medium small">Job Description</label>
              <textarea v-model="form.job_description" class="form-control" rows="3" placeholder="Describe the role..." required></textarea>
            </div>
            <div class="col-12">
              <p class="fw-medium small mb-2 text-secondary">Eligibility Criteria</p>
            </div>
            <div class="col-md-4">
              <label class="form-label fw-medium small">Minimum CGPA</label>
              <input v-model.number="form.el_cgpa" type="number" class="form-control" placeholder="7.0" step="0.01" min="0" max="10" required />
            </div>
            <div class="col-md-4">
              <label class="form-label fw-medium small">Year</label>
              <select v-model.number="form.el_year" class="form-select" required>
                <option value="" disabled>Select year</option>
                <option>1</option><option>2</option><option>3</option><option>4</option>
              </select>
            </div>
            <div class="col-md-4">
              <label class="form-label fw-medium small">Branch(es)</label>
              <input v-model="form.el_branch" type="text" class="form-control" placeholder="CSE,ECE,IT" required />
              <div class="form-text">Comma-separated e.g. CSE,ECE</div>
            </div>
            <div class="col-12 d-flex justify-content-end gap-2 mt-2">
              <button type="button" class="btn btn-outline-secondary" @click="resetForm">Reset</button>
              <button type="submit" class="btn btn-dark" :disabled="submitting">
                <span v-if="submitting" class="spinner-border spinner-border-sm me-2"></span>
                {{ editingDrive ? 'Save & Resubmit' : 'Create Drive' }}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>

    <!-- Drives list -->
    <div v-if="loading" class="text-center text-secondary py-5">
      <span class="spinner-border spinner-border-sm me-2"></span>Loading...
    </div>
    <div v-else-if="drives.length === 0" class="text-center text-secondary py-5 small">
      No drives yet. Create your first placement drive.
    </div>
    <div v-else class="row g-3">
      <div v-for="d in drives" :key="d.id" class="col-md-6">
        <div class="card border-0 shadow-sm h-100">
          <div class="card-body d-flex flex-column gap-2">

            <!-- Title + status badge -->
            <div class="d-flex justify-content-between align-items-start">
              <h6 class="mb-0 fw-semibold">{{ d.job_title }}</h6>
              <span class="badge rounded-pill ms-2 flex-shrink-0"
                :class="{
                  'bg-warning text-dark': d.status === 'pending',
                  'bg-success': d.status === 'approved',
                  'bg-danger': d.status === 'rejected',
                  'bg-secondary': d.status === 'closed'
                }">
                {{ d.status }}
              </span>
            </div>

            <p class="text-secondary small mb-0">{{ d.job_description }}</p>

            <!-- Eligibility chips -->
            <div class="d-flex flex-wrap gap-2 small text-secondary">
              <span><i class="bi bi-mortarboard me-1"></i>CGPA ≥ {{ d.el_cgpa }}</span>
              <span><i class="bi bi-calendar me-1"></i>Year {{ d.el_year }}</span>
              <span><i class="bi bi-diagram-3 me-1"></i>{{ d.el_branch }}</span>
            </div>

            <div class="small text-secondary">
              <i class="bi bi-clock me-1"></i>Deadline: {{ formatDate(d.deadline) }}
            </div>

            <!-- Footer actions -->
            <div class="d-flex justify-content-between align-items-center mt-auto pt-2 border-top">
              <span class="small text-secondary">
                <i class="bi bi-people me-1"></i>{{ d.num_applications }} applicant(s)
              </span>
              <div class="d-flex gap-2">
                <!-- Edit: only if not approved -->
                <button
                  v-if="d.status !== 'approved'"
                  class="btn btn-sm btn-outline-secondary"
                  @click="openEditForm(d)">
                  <i class="bi bi-pencil me-1"></i>Edit
                </button>
                <!-- View applicants: always visible -->
                <button
                  class="btn btn-sm btn-outline-dark"
                  @click="viewApplications(d)">
                  <i class="bi bi-people me-1"></i>Applicants
                  <span v-if="d.num_applications > 0" class="badge bg-dark ms-1">{{ d.num_applications }}</span>
                </button>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>

    <!-- Applications Modal -->
    <div v-if="selectedDrive" class="modal d-block" tabindex="-1" style="background:rgba(0,0,0,0.4)">
      <div class="modal-dialog modal-lg modal-dialog-scrollable">
        <div class="modal-content border-0 shadow">
          <div class="modal-header">
            <div>
              <h5 class="modal-title mb-0">{{ selectedDrive.title }}</h5>
              <p class="text-secondary small mb-0">{{ applications.length }} application(s)</p>
            </div>
            <button class="btn-close" @click="selectedDrive = null"></button>
          </div>
          <div class="modal-body p-0">
            <div v-if="appLoading" class="p-4 text-center text-secondary">
              <span class="spinner-border spinner-border-sm me-2"></span>Loading...
            </div>
            <div v-else-if="applications.length === 0" class="p-4 text-secondary small text-center">
              No applications yet.
            </div>
            <table v-else class="table table-hover align-middle mb-0">
              <thead class="table-light">
                <tr>
                  <th class="ps-3 fw-medium small">Student</th>
                  <th class="fw-medium small">Branch</th>
                  <th class="fw-medium small">Year</th>
                  <th class="fw-medium small">CGPA</th>
                  <th class="fw-medium small">Status</th>
                  <th class="fw-medium small text-end pe-3">Action</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="app in applications" :key="app.id">
                  <td class="ps-3 fw-medium small">{{ app.student_name }}</td>
                  <td class="small">{{ app.student_branch }}</td>
                  <td class="small">{{ app.student_year }}</td>
                  <td class="small">{{ app.student_cgpa }}</td>
                  <td>
                    <span class="badge rounded-pill"
                      :class="{
                        'bg-primary': app.status === 'applied',
                        'bg-warning text-dark': app.status === 'shortlisted',
                        'bg-success': app.status === 'selected',
                        'bg-danger': app.status === 'rejected'
                      }">
                      {{ app.status }}
                    </span>
                  </td>
                  <td class="text-end pe-3">
                    <div class="dropdown">
                      <button class="btn btn-sm btn-outline-secondary dropdown-toggle" data-bs-toggle="dropdown">
                        Update
                      </button>
                      <ul class="dropdown-menu dropdown-menu-end">
                        <li v-if="app.status !== 'shortlisted'">
                          <button class="dropdown-item" @click="updateStatus(app, 'shortlisted')">
                            <i class="bi bi-bookmark me-2 text-warning"></i>Shortlist
                          </button>
                        </li>
                        <li v-if="app.status !== 'selected'">
                          <button class="dropdown-item" @click="updateStatus(app, 'selected')">
                            <i class="bi bi-check-circle me-2 text-success"></i>Select
                          </button>
                        </li>
                        <li v-if="app.status !== 'rejected'">
                          <button class="dropdown-item" @click="updateStatus(app, 'rejected')">
                            <i class="bi bi-x-circle me-2 text-danger"></i>Reject
                          </button>
                        </li>
                      </ul>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary btn-sm" @click="selectedDrive = null">Close</button>
          </div>
        </div>
      </div>
    </div>

  </div>
  `,
  setup() {
    const drives = Vue.ref([])
    const loading = Vue.ref(false)
    const submitting = Vue.ref(false)
    const appLoading = Vue.ref(false)
    const showForm = Vue.ref(false)
    const editingDrive = Vue.ref(null)   // holds drive object when editing, null when creating
    const message = Vue.ref('')
    const messageType = Vue.ref('success')
    const selectedDrive = Vue.ref(null)
    const applications  = Vue.ref([])

    const emptyForm = { job_title: '', job_description: '', deadline: '', el_cgpa: '', el_year: '', el_branch: '' }
    const form = Vue.ref({ ...emptyForm })

    async function loadDrives() {
      loading.value = true
      try { drives.value = await api.company.drives() }
      catch(e) { showError(e.message) }
      loading.value = false
    }

    function openCreateForm() {
      editingDrive.value = null
      resetForm()
      showForm.value = true
    }

    function openEditForm(drive) {
      editingDrive.value = drive
      // Populate form with existing drive values
      // Format deadline to datetime-local format (YYYY-MM-DDTHH:MM)
      const deadline = drive.deadline
        ? new Date(drive.deadline).toISOString().slice(0, 16)
        : ''
      form.value = {
        job_title: drive.job_title,
        job_description: drive.job_description,
        deadline: deadline,
        el_cgpa: drive.el_cgpa,
        el_year: drive.el_year,
        el_branch: drive.el_branch,
      }
      showForm.value = true
      // Scroll to top
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }

    function closeForm() {
      showForm.value = false
      editingDrive.value = null
      resetForm()
    }

    function resetForm() { form.value = { ...emptyForm } }

    async function submitForm() {
      submitting.value = true
      try {
        if (editingDrive.value) {
          // Edit existing drive
          await api.company.editDrive(editingDrive.value.id, form.value)
          showSuccess('Drive updated and resubmitted for admin approval.')
        } else {
          // Create new drive
          await api.company.createDrive(form.value)
          showSuccess('Drive created and submitted for admin approval.')
        }
        closeForm()
        await loadDrives()
      } catch(e) {
        showError(e.message)
      }
      submitting.value = false
    }

    async function viewApplications(drive) {
      selectedDrive.value = { id: drive.id, title: drive.job_title }
      appLoading.value = true
      applications.value = []
      applications.value = await api.company.driveApplications(drive.id)
      appLoading.value = false
    }

    async function updateStatus(app, status) {
      try {
        const data = await api.company.applicationStatus(app.id, status)
        showSuccess(data.message)
        app.status = status
      } catch(e) { showError(e.message) }
    }

    function showSuccess(msg) { message.value = msg; messageType.value = 'success' }
    function showError(msg)   { message.value = msg; messageType.value = 'error' }

    function formatDate(dt) {
      if (!dt) return '—'
      return new Date(dt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
    }

    Vue.onMounted(loadDrives)

    return {
      drives, loading, submitting, appLoading, showForm, editingDrive,
      message, messageType, form, selectedDrive, applications,
      openCreateForm, openEditForm, closeForm, resetForm,
      submitForm, viewApplications, updateStatus, formatDate
    }
  }
}