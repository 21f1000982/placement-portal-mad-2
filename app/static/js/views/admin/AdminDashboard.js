const AdminDashboard = {
  template: `
  <div class="p-4">

    <div class="mb-4">
      <h4 class="mb-0">Dashboard</h4>
      <p class="text-secondary small mb-0">Overview of placement portal activity</p>
    </div>

    <!-- Stat Cards -->
    <div class="row g-3 mb-4">
      <div class="col-md-4">
        <div class="card border-0 shadow-sm h-100">
          <div class="card-body d-flex align-items-center gap-3">
            <div class="rounded-3 bg-dark d-flex align-items-center justify-content-center text-white" style="width:48px;height:48px">
              <i class="bi bi-mortarboard fs-5"></i>
            </div>
            <div>
              <div class="text-secondary small">Total Students</div>
              <div class="fs-3 fw-bold">{{ stats.total_students ?? '—' }}</div>
            </div>
          </div>
        </div>
      </div>
      <div class="col-md-4">
        <div class="card border-0 shadow-sm h-100">
          <div class="card-body d-flex align-items-center gap-3">
            <div class="rounded-3 bg-dark d-flex align-items-center justify-content-center text-white" style="width:48px;height:48px">
              <i class="bi bi-building fs-5"></i>
            </div>
            <div>
              <div class="text-secondary small">Total Companies</div>
              <div class="fs-3 fw-bold">{{ stats.total_companies ?? '—' }}</div>
            </div>
          </div>
        </div>
      </div>
      <div class="col-md-4">
        <div class="card border-0 shadow-sm h-100">
          <div class="card-body d-flex align-items-center gap-3">
            <div class="rounded-3 bg-dark d-flex align-items-center justify-content-center text-white" style="width:48px;height:48px">
              <i class="bi bi-briefcase fs-5"></i>
            </div>
            <div>
              <div class="text-secondary small">Total Drives</div>
              <div class="fs-3 fw-bold">{{ stats.total_drives ?? '—' }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Charts Row -->
    <div class="row g-3">

      <!-- Application Status Distribution -->
      <div class="col-md-6">
        <div class="card border-0 shadow-sm h-100">
          <div class="card-body">
            <h6 class="fw-semibold mb-3">Application Status Distribution</h6>
            <div v-if="chartData.status_distribution.length === 0" class="text-secondary small">No data yet.</div>
            <div v-for="item in chartData.status_distribution" :key="item.status" class="mb-2">
              <div class="d-flex justify-content-between small mb-1">
                <span class="text-capitalize">{{ item.status }}</span>
                <span class="fw-medium">{{ item.count }}</span>
              </div>
              <div class="progress" style="height:8px">
                <div
                  class="progress-bar"
                  :class="statusBarClass(item.status)"
                  :style="{ width: barWidth(item.count) + '%' }"
                ></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Top Companies by Applications -->
      <div class="col-md-6">
        <div class="card border-0 shadow-sm h-100">
          <div class="card-body">
            <h6 class="fw-semibold mb-3">Top Companies by Applications</h6>
            <div v-if="chartData.top_companies.length === 0" class="text-secondary small">No data yet.</div>
            <div v-for="item in chartData.top_companies" :key="item.name" class="mb-2">
              <div class="d-flex justify-content-between small mb-1">
                <span>{{ item.name }}</span>
                <span class="fw-medium">{{ item.count }}</span>
              </div>
              <div class="progress" style="height:8px">
                <div
                  class="progress-bar bg-dark"
                  :style="{ width: companyBarWidth(item.count) + '%' }"
                ></div>
              </div>
            </div>
          </div>
        </div>
      </div>

    </div>

  </div>
  `,
  setup() {
    const stats = Vue.ref({})
    const chartData = Vue.ref({ status_distribution: [], top_companies: [] })

    async function loadStats() {
      stats.value = await api.admin.dashboard()
    }

    async function loadCharts() {
      chartData.value = await api.admin.chartStats()
    }

    const maxStatus = Vue.computed(() =>
      Math.max(...chartData.value.status_distribution.map(i => i.count), 1)
    )
    const maxCompany = Vue.computed(() =>
      Math.max(...chartData.value.top_companies.map(i => i.count), 1)
    )

    function barWidth(count) { return Math.round((count / maxStatus.value) * 100) }
    function companyBarWidth(count) { return Math.round((count / maxCompany.value) * 100) }

    function statusBarClass(status) {
      return {
        applied: 'bg-primary',
        shortlisted: 'bg-warning',
        selected: 'bg-success',
        rejected: 'bg-danger',
      }[status] || 'bg-secondary'
    }

    Vue.onMounted(() => { loadStats(); loadCharts() })

    return { stats, chartData, barWidth, companyBarWidth, statusBarClass }
  }
}