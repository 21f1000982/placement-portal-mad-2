const StudentDrives = {
  template: `
  <div class="p-4">

    <div class="mb-4">
      <h4 class="mb-0">Browse Drives</h4>
      <p class="text-secondary small mb-0">Showing drives you are eligible for</p>
    </div>

    <!-- Search -->
    <div class="mb-4" style="max-width:360px">
      <div class="input-group">
        <span class="input-group-text bg-white border-end-0">
          <i class="bi bi-search text-secondary"></i>
        </span>
        <input
          v-model="searchQuery"
          @input="onSearch"
          type="text"
          class="form-control border-start-0"
          placeholder="Search by company or job title..."
        />
        <button v-if="searchQuery" class="btn btn-outline-secondary" @click="clearSearch">
          <i class="bi bi-x"></i>
        </button>
      </div>
    </div>

    <!-- Alert -->
    <div v-if="message" class="alert py-2 small alert-dismissible mb-4"
      :class="messageType === 'error' ? 'alert-danger' : 'alert-success'">
      {{ message }}
      <button class="btn-close" @click="message = ''"></button>
    </div>

    <div v-if="loading" class="text-center text-secondary py-5">
      <span class="spinner-border spinner-border-sm me-2"></span>Loading...
    </div>

    <div v-else-if="filtered.length === 0" class="text-center text-secondary py-5 small">
      No eligible drives available right now.
    </div>

    <div v-else class="row g-3">
      <div v-for="d in filtered" :key="d.id" class="col-md-6 col-xl-4">
        <div class="card border-0 shadow-sm h-100">
          <div class="card-body d-flex flex-column gap-2">

            <!-- Company + title -->
            <div>
              <div class="text-secondary small mb-1">
                <i class="bi bi-building me-1"></i>{{ d.company_name }}
              </div>
              <h6 class="mb-0 fw-semibold">{{ d.job_title }}</h6>
            </div>

            <p class="text-secondary small mb-0">{{ d.job_description }}</p>

            <!-- Eligibility chips -->
            <div class="d-flex flex-wrap gap-2">
              <span class="badge bg-light text-dark border small">
                <i class="bi bi-mortarboard me-1"></i>CGPA ≥ {{ d.el_cgpa }}
              </span>
              <span class="badge bg-light text-dark border small">
                <i class="bi bi-calendar me-1"></i>Year {{ d.el_year }}
              </span>
              <span class="badge bg-light text-dark border small">
                <i class="bi bi-diagram-3 me-1"></i>{{ d.el_branch }}
              </span>
            </div>

            <!-- Deadline -->
            <div class="small text-secondary">
              <i class="bi bi-clock me-1"></i>
              Deadline: {{ formatDate(d.deadline) }}
            </div>

            <!-- Apply button -->
            <div class="mt-auto pt-2 border-top">
              <button
                class="btn btn-sm w-100"
                :class="appliedIds[d.id] ? 'btn-success disabled' : 'btn-dark'"
                :disabled="appliedIds[d.id] || applying === d.id"
                @click="apply(d)">
                <span v-if="applying === d.id" class="spinner-border spinner-border-sm me-2"></span>
                <i v-else-if="appliedIds[d.id]" class="bi bi-check-lg me-1"></i>
                {{ appliedIds[d.id] ? 'Applied' : 'Apply Now' }}
              </button>
            </div>

          </div>
        </div>
      </div>
    </div>

  </div>
  `,
  setup() {
    const drives      = Vue.ref([])
    const loading     = Vue.ref(false)
    const applying    = Vue.ref(null)
    const message     = Vue.ref('')
    const messageType = Vue.ref('success')
    const searchQuery = Vue.ref('')
    const appliedIds  = Vue.ref({})

    async function loadDrives() {
      loading.value = true
      drives.value = await api.student.drives()
      loading.value = false
    }

    let searchTimer = null
    function onSearch() {
      clearTimeout(searchTimer)
      searchTimer = setTimeout(async () => {
        if (!searchQuery.value.trim()) { loadDrives(); return }
        loading.value = true
        drives.value = await api.student.searchDrives(searchQuery.value)
        loading.value = false
      }, 300)
    }

    function clearSearch() { searchQuery.value = ''; loadDrives() }

    const filtered = Vue.computed(() => drives.value)

    async function apply(drive) {
      applying.value = drive.id
      try {
        await api.student.apply(drive.id)
        appliedIds.value = { ...appliedIds.value, [drive.id]: true }
        message.value = `Successfully applied to ${drive.job_title} at ${drive.company_name}!`
        messageType.value = 'success'
      } catch(e) {
        message.value = e.message
        messageType.value = 'error'
      }
      applying.value = null
    }

    function formatDate(dt) {
      if (!dt) return '—'
      return new Date(dt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
    }

    async function loadApplied() {
      const data = await api.student.dashboard()
      const obj = {}
      data.applications.forEach(a => { obj[a.drive_id] = true })
      appliedIds.value = obj
    }

    Vue.onMounted(() => { loadDrives(); loadApplied() })

    return { drives, loading, applying, message, messageType, searchQuery, appliedIds, filtered, apply, formatDate, onSearch, clearSearch }
  }
}