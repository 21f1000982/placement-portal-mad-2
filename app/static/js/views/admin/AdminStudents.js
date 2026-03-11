const AdminStudents = {
  template: `
  <div class="p-4">

    <div class="mb-4">
      <h4 class="mb-0">Students</h4>
      <p class="text-secondary small mb-0">Manage student accounts and view their applications</p>
    </div>

    <!-- Search -->
    <div class="mb-3" style="max-width:360px">
      <div class="input-group">
        <span class="input-group-text bg-white border-end-0"><i class="bi bi-search text-secondary"></i></span>
        <input
          v-model="searchQuery"
          @input="onSearch"
          type="text"
          class="form-control border-start-0"
          placeholder="Search by name or branch..."
        />
        <button v-if="searchQuery" class="btn btn-outline-secondary" @click="clearSearch">
          <i class="bi bi-x"></i>
        </button>
      </div>
    </div>

    <!-- Alert -->
    <div v-if="message" class="alert alert-success py-2 small alert-dismissible mb-3">
      {{ message }}
      <button class="btn-close" @click="message=''"></button>
    </div>

    <!-- Table -->
    <div class="card border-0 shadow-sm">
      <div class="card-body p-0">
        <div v-if="loading" class="p-4 text-center text-secondary">
          <span class="spinner-border spinner-border-sm me-2"></span>Loading...
        </div>
        <div v-else-if="students.length === 0" class="p-4 text-center text-secondary small">
          No students found.
        </div>
        <div v-else class="table-responsive">
          <table class="table table-hover align-middle mb-0">
            <thead class="table-light">
              <tr>
                <th class="ps-4 fw-medium small">Name</th>
                <th class="fw-medium small">Branch</th>
                <th class="fw-medium small">Year</th>
                <th class="fw-medium small">CGPA</th>
                <th class="fw-medium small">Status</th>
                <th class="fw-medium small text-end pe-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="s in students" :key="s.id">
                <td class="ps-4 fw-medium">{{ s.name }}</td>
                <td class="small">{{ s.branch }}</td>
                <td class="small">{{ s.year }}</td>
                <td class="small">{{ s.cgpa }}</td>
                <td>
                  <div class="d-flex gap-1 flex-wrap">
                    <span v-if="s.is_blacklisted" class="badge bg-danger rounded-pill">Blacklisted</span>
                    <span v-if="!s.is_active" class="badge bg-secondary rounded-pill">Inactive</span>
                    <span v-if="s.is_active && !s.is_blacklisted" class="badge bg-success rounded-pill">Active</span>
                  </div>
                </td>
                <td class="text-end pe-4">
                  <div class="d-flex gap-2 justify-content-end">
                    <button class="btn btn-sm btn-outline-secondary" @click="viewApplications(s)">
                      <i class="bi bi-eye me-1"></i>Applications
                    </button>
                    <button class="btn btn-sm btn-outline-danger" @click="blacklist(s)" :disabled="s.is_blacklisted">
                      Blacklist
                    </button>
                    <button class="btn btn-sm btn-outline-warning" @click="deactivate(s)" :disabled="!s.is_active">
                      Deactivate
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Applications Modal -->
    <div v-if="selectedStudent" class="modal d-block" tabindex="-1" style="background:rgba(0,0,0,0.4)">
      <div class="modal-dialog modal-lg modal-dialog-scrollable">
        <div class="modal-content border-0 shadow">
          <div class="modal-header">
            <h5 class="modal-title">{{ selectedStudent.student.name }}'s Applications</h5>
            <button class="btn-close" @click="selectedStudent = null"></button>
          </div>
          <div class="modal-body p-0">
            <div v-if="selectedStudent.applications.length === 0" class="p-4 text-secondary small">
              No applications yet.
            </div>
            <table v-else class="table table-hover align-middle mb-0">
              <thead class="table-light">
                <tr>
                  <th class="ps-3 fw-medium small">Company</th>
                  <th class="fw-medium small">Job Title</th>
                  <th class="fw-medium small">Applied On</th>
                  <th class="fw-medium small">Status</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="app in selectedStudent.applications" :key="app.id">
                  <td class="ps-3 small">{{ app.company_name }}</td>
                  <td class="small">{{ app.job_title }}</td>
                  <td class="small">{{ formatDate(app.applied_at) }}</td>
                  <td>
                    <span class="badge rounded-pill"
                      :class="{
                        'bg-primary':          app.status === 'applied',
                        'bg-warning text-dark': app.status === 'shortlisted',
                        'bg-success':           app.status === 'selected',
                        'bg-danger':            app.status === 'rejected'
                      }">
                      {{ app.status }}
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary btn-sm" @click="selectedStudent = null">Close</button>
          </div>
        </div>
      </div>
    </div>

  </div>
  `,
  setup() {
    const students = Vue.ref([])
    const loading  = Vue.ref(false)
    const message  = Vue.ref('')
    const searchQuery = Vue.ref('')
    const selectedStudent = Vue.ref(null)
    let searchTimer = null

    async function loadStudents() {
      loading.value = true
      students.value = await api.admin.students()
      loading.value = false
    }

    function onSearch() {
      clearTimeout(searchTimer)
      searchTimer = setTimeout(async () => {
        if (!searchQuery.value.trim()) { loadStudents(); return }
        students.value = await api.admin.searchStudents(searchQuery.value)
      }, 300)
    }

    function clearSearch() { searchQuery.value = ''; loadStudents() }

    async function viewApplications(student) {
      selectedStudent.value = await api.admin.studentApplications(student.id)
    }

    async function blacklist(student) {
      const data = await api.admin.studentBlacklist(student.id)
      message.value = data.message
      student.is_blacklisted = true
    }

    async function deactivate(student) {
      const data = await api.admin.studentDeactivate(student.id)
      message.value = data.message
      student.is_active = false
    }

    function formatDate(dt) {
      if (!dt) return '—'
      return new Date(dt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
    }

    Vue.onMounted(loadStudents)

    return { students, loading, message, searchQuery, selectedStudent, onSearch, clearSearch, viewApplications, blacklist, deactivate, formatDate }
  }
}