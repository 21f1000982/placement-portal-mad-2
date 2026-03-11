const StudentDashboard = {
  template: `
  <div class="p-4">

    <div class="mb-4">
      <h4 class="mb-0">Dashboard</h4>
      <p class="text-secondary small mb-0">Your placement activity at a glance</p>
    </div>

    <div v-if="loading" class="text-center text-secondary py-5">
      <span class="spinner-border spinner-border-sm me-2"></span>Loading...
    </div>

    <div v-else-if="data">

      <!-- Stats row -->
      <div class="row g-3 mb-4">
        <div class="col-6 col-md-3">
          <div class="card border-0 shadow-sm h-100">
            <div class="card-body text-center">
              <div class="fs-2 fw-bold">{{ data.stats.total_applications }}</div>
              <div class="text-secondary small">Applied</div>
            </div>
          </div>
        </div>
        <div class="col-6 col-md-3">
          <div class="card border-0 shadow-sm h-100">
            <div class="card-body text-center">
              <div class="fs-2 fw-bold text-warning">{{ data.stats.shortlisted }}</div>
              <div class="text-secondary small">Shortlisted</div>
            </div>
          </div>
        </div>
        <div class="col-6 col-md-3">
          <div class="card border-0 shadow-sm h-100">
            <div class="card-body text-center">
              <div class="fs-2 fw-bold text-success">{{ data.stats.selected }}</div>
              <div class="text-secondary small">Selected</div>
            </div>
          </div>
        </div>
        <div class="col-6 col-md-3">
          <div class="card border-0 shadow-sm h-100">
            <div class="card-body text-center">
              <div class="fs-2 fw-bold text-danger">{{ data.stats.rejected }}</div>
              <div class="text-secondary small">Rejected</div>
            </div>
          </div>
        </div>
      </div>

      <div class="row g-3">

        <!-- Profile summary -->
        <div class="col-md-4">
          <div class="card border-0 shadow-sm h-100">
            <div class="card-header bg-white border-bottom py-3 d-flex justify-content-between align-items-center">
              <h6 class="mb-0 fw-semibold">Profile</h6>
              <router-link to="/student/profile" class="btn btn-sm btn-outline-secondary">
                <i class="bi bi-pencil me-1"></i>Edit
              </router-link>
            </div>
            <div class="card-body d-flex flex-column gap-2">
              <div class="d-flex align-items-center gap-3 mb-2">
                <div class="rounded-circle bg-dark text-white d-flex align-items-center justify-content-center fw-bold"
                  style="width:48px;height:48px;font-size:1.2rem">
                  {{ data.name.charAt(0).toUpperCase() }}
                </div>
                <div>
                  <div class="fw-semibold">{{ data.name }}</div>
                  <div class="text-secondary small">{{ data.email }}</div>
                </div>
              </div>
              <div class="row g-2 small">
                <div class="col-6">
                  <div class="text-secondary">Branch</div>
                  <div class="fw-medium">{{ data.branch }}</div>
                </div>
                <div class="col-6">
                  <div class="text-secondary">Year</div>
                  <div class="fw-medium">{{ data.year }}</div>
                </div>
                <div class="col-6">
                  <div class="text-secondary">CGPA</div>
                  <div class="fw-medium">{{ data.cgpa }}</div>
                </div>
                <div class="col-6">
                  <div class="text-secondary">Resume</div>
                  <div class="fw-medium">{{ data.resume_path ? 'Uploaded' : 'Not uploaded' }}</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Recent applications -->
        <div class="col-md-8">
          <div class="card border-0 shadow-sm h-100">
            <div class="card-header bg-white border-bottom py-3 d-flex justify-content-between align-items-center">
              <h6 class="mb-0 fw-semibold">Recent Applications</h6>
              <router-link to="/student/applications" class="btn btn-sm btn-outline-secondary">View All</router-link>
            </div>
            <div class="card-body p-0">
              <div v-if="data.applications.length === 0" class="p-4 text-secondary small text-center">
                No applications yet.
                <router-link to="/student/drives" class="d-block mt-2 btn btn-sm btn-dark">Browse Drives</router-link>
              </div>
              <table v-else class="table table-hover align-middle mb-0">
                <thead class="table-light">
                  <tr>
                    <th class="ps-3 fw-medium small">Company</th>
                    <th class="fw-medium small">Job Title</th>
                    <th class="fw-medium small">Applied</th>
                    <th class="fw-medium small">Status</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="app in data.applications.slice(0, 5)" :key="app.id">
                    <td class="ps-3 small fw-medium">{{ app.company_name }}</td>
                    <td class="small">{{ app.job_title }}</td>
                    <td class="small text-secondary">{{ formatDate(app.applied_at) }}</td>
                    <td>
                      <span class="badge rounded-pill"
                        :class="{
                          'bg-primary':           app.status === 'applied',
                          'bg-warning text-dark':  app.status === 'shortlisted',
                          'bg-success':            app.status === 'selected',
                          'bg-danger':             app.status === 'rejected'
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
    </div>
  </div>
  `,
  setup() {
    const data = Vue.ref(null)
    const loading = Vue.ref(false)

    async function load() {
      loading.value = true
      data.value = await api.student.dashboard()
      loading.value = false
    }

    function formatDate(dt) {
      if (!dt) return '—'
      return new Date(dt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
    }

    Vue.onMounted(load)
    return { data, loading, formatDate }
  }
}