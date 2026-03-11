const AdminDrives = {
  template: `
  <div class="p-4">

    <div class="mb-4">
      <h4 class="mb-0">Placement Drives</h4>
      <p class="text-secondary small mb-0">Review and manage all placement drives</p>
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
          placeholder="Search by job title or company..."
        />
        <button v-if="searchQuery" class="btn btn-outline-secondary" @click="clearSearch">
          <i class="bi bi-x"></i>
        </button>
      </div>
    </div>

    <!-- Filter tabs -->
    <div class="mb-3">
      <div class="btn-group btn-group-sm">
        <button
          v-for="tab in tabs" :key="tab"
          class="btn"
          :class="activeTab === tab ? 'btn-dark' : 'btn-outline-secondary'"
          @click="activeTab = tab">
          {{ tab.charAt(0).toUpperCase() + tab.slice(1) }}
          <span class="badge ms-1"
            :class="activeTab === tab ? 'bg-light text-dark' : 'bg-secondary'">
            {{ countByStatus(tab) }}
          </span>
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
        <div v-else-if="filteredDrives.length === 0" class="p-4 text-center text-secondary small">
          No drives found.
        </div>
        <div v-else class="table-responsive">
          <table class="table table-hover align-middle mb-0">
            <thead class="table-light">
              <tr>
                <th class="ps-4 fw-medium small">Job Title</th>
                <th class="fw-medium small">Company</th>
                <th class="fw-medium small">Eligibility</th>
                <th class="fw-medium small">Deadline</th>
                <th class="fw-medium small">Status</th>
                <th class="fw-medium small text-end pe-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="d in filteredDrives" :key="d.id">
                <td class="ps-4">
                  <div class="fw-medium">{{ d.job_title }}</div>
                  <div class="text-secondary small text-truncate" style="max-width:200px">{{ d.job_description }}</div>
                </td>
                <td class="small">{{ d.company_name }}</td>
                <td>
                  <div class="small">CGPA ≥ {{ d.el_cgpa }}</div>
                  <div class="text-secondary" style="font-size:0.75rem">Year {{ d.el_year }} · {{ d.el_branch }}</div>
                </td>
                <td class="small">{{ formatDate(d.deadline) }}</td>
                <td>
                  <span class="badge rounded-pill"
                    :class="{
                      'bg-warning text-dark': d.status === 'pending',
                      'bg-success':           d.status === 'approved',
                      'bg-danger':            d.status === 'rejected',
                      'bg-secondary':         d.status === 'closed'
                    }">
                    {{ d.status }}
                  </span>
                </td>
                <td class="text-end pe-4">
                  <div class="d-flex gap-2 justify-content-end" v-if="d.status === 'pending'">
                    <button class="btn btn-sm btn-success" @click="setStatus(d, 'approved')">Approve</button>
                    <button class="btn btn-sm btn-danger"  @click="setStatus(d, 'rejected')">Reject</button>
                  </div>
                  <span v-else class="text-secondary small">—</span>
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
    const drives = Vue.ref([])
    const loading = Vue.ref(false)
    const message = Vue.ref('')
    const tabs = ['all', 'pending', 'approved', 'rejected', 'closed']
    const activeTab = Vue.ref('all')

    async function loadDrives() {
      loading.value = true
      drives.value = await api.admin.drives()
      loading.value = false
    }

    const filteredDrives = Vue.computed(() =>
      activeTab.value === 'all'
        ? drives.value
        : drives.value.filter(d => d.status === activeTab.value)
    )

    function countByStatus(tab) {
      return tab === 'all'
        ? drives.value.length
        : drives.value.filter(d => d.status === tab).length
    }

    async function setStatus(drive, status) {
      const data = await api.admin.driveStatus(drive.id, status)
      message.value = data.message
      drive.status = status
    }

    function formatDate(dt) {
      if (!dt) return '—'
      return new Date(dt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
    }

    Vue.onMounted(loadDrives)

    return { drives, loading, message, tabs, activeTab, filteredDrives, countByStatus, setStatus, formatDate }
  }
}