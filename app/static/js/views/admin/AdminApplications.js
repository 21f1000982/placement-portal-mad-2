const AdminApplications = {
  template: `
  <div class="p-4">

    <div class="mb-4">
      <h4 class="mb-0">All Applications</h4>
      <p class="text-secondary small mb-0">Portal-wide view of every student application</p>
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

    <!-- Table -->
    <div class="card border-0 shadow-sm">
      <div class="card-body p-0">
        <div v-if="loading" class="p-4 text-center text-secondary">
          <span class="spinner-border spinner-border-sm me-2"></span>Loading...
        </div>
        <div v-else-if="filtered.length === 0" class="p-4 text-center text-secondary small">
          No applications found.
        </div>
        <div v-else class="table-responsive">
          <table class="table table-hover align-middle mb-0">
            <thead class="table-light">
              <tr>
                <th class="ps-4 fw-medium small">Student</th>
                <th class="fw-medium small">Company</th>
                <th class="fw-medium small">Job Title</th>
                <th class="fw-medium small">Applied On</th>
                <th class="fw-medium small">Status</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="app in filtered" :key="app.id">
                <td class="ps-4 small fw-medium">{{ app.student_name }}</td>
                <td class="small">{{ app.company_name }}</td>
                <td class="small">{{ app.job_title }}</td>
                <td class="small">{{ formatDate(app.applied_at) }}</td>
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
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

  </div>
  `,
  setup() {
    const applications = Vue.ref([])
    const loading = Vue.ref(false)
    const tabs = ['all', 'applied', 'shortlisted', 'selected', 'rejected']
    const activeTab = Vue.ref('all')

    async function loadApplications() {
      loading.value = true
      applications.value = await api.admin.applications()
      loading.value = false
    }

    const filtered = Vue.computed(() =>
      activeTab.value === 'all'
        ? applications.value
        : applications.value.filter(a => a.status === activeTab.value)
    )

    function countByStatus(tab) {
      return tab === 'all'
        ? applications.value.length
        : applications.value.filter(a => a.status === tab).length
    }

    function formatDate(dt) {
      if (!dt) return '—'
      return new Date(dt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
    }

    Vue.onMounted(loadApplications)

    return { applications, loading, tabs, activeTab, filtered, countByStatus, formatDate }
  }
}