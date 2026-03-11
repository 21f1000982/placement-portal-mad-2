const StudentApplications = {
  template: `
  <div class="p-4">

    <div class="d-flex justify-content-between align-items-center mb-4">
      <div>
        <h4 class="mb-0">My Applications</h4>
        <p class="text-secondary small mb-0">Your full placement history</p>
      </div>
      <button class="btn btn-outline-dark btn-sm" @click="exportCSV" :disabled="exporting">
        <span v-if="exporting" class="spinner-border spinner-border-sm me-2"></span>
        <i v-else class="bi bi-download me-1"></i>
        {{ exporting ? exportStatus : 'Export CSV' }}
      </button>
    </div>

    <!-- Alert -->
    <div v-if="message" class="alert py-2 small alert-dismissible mb-4"
      :class="messageType === 'error' ? 'alert-danger' : 'alert-success'">
      {{ message }}
      <button class="btn-close" @click="message = ''"></button>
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
          <span class="badge ms-1" :class="activeTab === tab ? 'bg-light text-dark' : 'bg-secondary'">
            {{ countByStatus(tab) }}
          </span>
        </button>
      </div>
    </div>

    <div v-if="loading" class="text-center text-secondary py-5">
      <span class="spinner-border spinner-border-sm me-2"></span>Loading...
    </div>

    <div v-else-if="filtered.length === 0" class="text-center text-secondary py-5 small">
      No applications found.
    </div>

    <div v-else class="row g-3">
      <div v-for="app in filtered" :key="app.id" class="col-md-6">
        <div class="card border-0 shadow-sm h-100">
          <div class="card-body d-flex flex-column gap-2">
            <div class="d-flex justify-content-between align-items-start">
              <div>
                <div class="text-secondary small"><i class="bi bi-building me-1"></i>{{ app.company_name }}</div>
                <h6 class="mb-0 fw-semibold mt-1">{{ app.job_title }}</h6>
              </div>
              <span class="badge rounded-pill ms-2 flex-shrink-0"
                :class="{
                  'bg-primary': app.status === 'applied',
                  'bg-warning text-dark': app.status === 'shortlisted',
                  'bg-success': app.status === 'selected',
                  'bg-danger': app.status === 'rejected'
                }">
                {{ app.status }}
              </span>
            </div>
            <div class="small text-secondary mt-auto">
              <i class="bi bi-calendar me-1"></i>Applied on {{ formatDate(app.applied_at) }}
            </div>
          </div>
        </div>
      </div>
    </div>

  </div>
  `,
  setup() {
    const applications = Vue.ref([])
    const loading = Vue.ref(false)
    const exporting = Vue.ref(false)
    const exportStatus = Vue.ref('')
    const message = Vue.ref('')
    const messageType  = Vue.ref('success')
    const tabs = ['all', 'applied', 'shortlisted', 'selected', 'rejected']
    const activeTab = Vue.ref('all')
    let pollInterval = null

    async function load() {
      loading.value = true
      const data = await api.student.dashboard()
      applications.value = data.applications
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

    async function exportCSV() {
      exporting.value = true
      exportStatus.value = 'Starting...'
      try {
        const { task_id } = await api.student.exportApplications()
        exportStatus.value = 'Processing...'

        let attempts = 0
        pollInterval = setInterval(async () => {
          attempts++
          const result = await api.student.exportStatus(task_id)
          if (result.state === 'SUCCESS') {
            clearInterval(pollInterval)
            pollInterval = null
            exporting.value = false
            const filename = result.result.split('/').pop()
            window.open(`/student/download-export/${filename}`, '_blank')
            message.value = 'Export ready — download started.'
            messageType.value = 'success'
          } else if (result.state === 'FAILURE' || attempts > 20) {
            clearInterval(pollInterval)
            pollInterval = null
            exporting.value = false
            message.value = 'Export failed. Please try again.'
            messageType.value = 'error'
          }
        }, 1500)
      } catch(e) {
        exporting.value = false
        message.value = e.message
        messageType.value = 'error'
      }
    }

    function formatDate(dt) {
      if (!dt) return '—'
      return new Date(dt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
    }

    Vue.onMounted(load)
    Vue.onUnmounted(() => { if (pollInterval) clearInterval(pollInterval) })

    return { applications, loading, exporting, exportStatus, message, messageType, tabs, activeTab, filtered, countByStatus, exportCSV, formatDate }
  }
}