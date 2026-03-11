const AdminCompanies = {
  template: `
  <div class="p-4">

    <div class="mb-4">
      <h4 class="mb-0">Companies</h4>
      <p class="text-secondary small mb-0">Manage company registrations and status</p>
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
          placeholder="Search by name, HR name or email..."
        />
        <button v-if="searchQuery" class="btn btn-outline-secondary" @click="clearSearch">
          <i class="bi bi-x"></i>
        </button>
      </div>
    </div>

    <!-- Alert -->
    <div v-if="message" class="alert alert-success py-2 small alert-dismissible mb-4">
      {{ message }}
      <button class="btn-close" @click="message=''"></button>
    </div>

    <!-- Loading -->
    <div v-if="loading" class="text-center text-secondary py-5">
      <span class="spinner-border spinner-border-sm me-2"></span>Loading...
    </div>

    <!-- Empty -->
    <div v-else-if="companies.length === 0" class="text-center text-secondary py-5 small">
      No companies found.
    </div>

    <!-- Cards Grid -->
    <div v-else class="row g-3">
      <div v-for="c in companies" :key="c.id" class="col-md-6 col-xl-4">

        <div
          class="card h-100 border shadow-sm"
          :class="{
            'border-danger bg-danger-subtle': c.is_blacklisted,
            'border-secondary bg-light': !c.is_active && !c.is_blacklisted,
            'border-0': c.is_active && !c.is_blacklisted
          }"
        >
          <div class="card-body d-flex flex-column gap-3">

            <!-- Header: name + approval badge -->
            <div class="d-flex justify-content-between align-items-start">
              <div>
                <h6 class="mb-0 fw-semibold">{{ c.name }}</h6>
                <div class="text-secondary small mt-1">
                  <i class="bi bi-person me-1"></i>{{ c.hr_name }}
                </div>
              </div>
              <span
                class="badge rounded-pill ms-2 flex-shrink-0"
                :class="{
                  'bg-warning text-dark': c.approval_status === 'pending',
                  'bg-success': c.approval_status === 'approved',
                  'bg-danger': c.approval_status === 'rejected'
                }">
                {{ c.approval_status }}
              </span>
            </div>

            <!-- HR email -->
            <div class="small text-secondary">
              <i class="bi bi-envelope me-1"></i>{{ c.hr_email }}
            </div>

            <!-- Active / Blacklisted badges -->
            <div class="d-flex gap-2 flex-wrap">
              <span class="badge"
                :class="c.is_active
                  ? 'bg-success-subtle text-success border border-success-subtle'
                  : 'bg-secondary-subtle text-secondary border'">
                <i class="bi me-1" :class="c.is_active ? 'bi-check-circle' : 'bi-slash-circle'"></i>
                {{ c.is_active ? 'Active' : 'Inactive' }}
              </span>
              <span v-if="c.is_blacklisted" class="badge bg-danger-subtle text-danger border border-danger-subtle">
                <i class="bi bi-slash-circle me-1"></i>Blacklisted
              </span>
            </div>

            <!-- Actions -->
            <div class="d-flex gap-2 flex-wrap mt-auto pt-1">

              <!-- Approval dropdown -->
              <div class="dropdown">
                <button class="btn btn-sm btn-outline-secondary dropdown-toggle" type="button" data-bs-toggle="dropdown">
                  <i class="bi bi-check2-circle me-1"></i>Approval
                </button>
                <ul class="dropdown-menu">
                  <template v-if="c.approval_status === 'pending'">
                    <li>
                      <button class="dropdown-item text-success" @click="setStatus(c, 'approved')">
                        <i class="bi bi-check-lg me-2"></i>Approve
                      </button>
                    </li>
                    <li>
                      <button class="dropdown-item text-danger" @click="setStatus(c, 'rejected')">
                        <i class="bi bi-x-lg me-2"></i>Reject
                      </button>
                    </li>
                  </template>
                  <template v-else-if="c.approval_status === 'approved'">
                    <li>
                      <button class="dropdown-item text-danger" @click="setStatus(c, 'rejected')">
                        <i class="bi bi-x-lg me-2"></i>Reject
                      </button>
                    </li>
                  </template>
                  <template v-else-if="c.approval_status === 'rejected'">
                    <li>
                      <button class="dropdown-item text-success" @click="setStatus(c, 'approved')">
                        <i class="bi bi-check-lg me-2"></i>Approve
                      </button>
                    </li>
                  </template>
                </ul>
              </div>

              <!-- Blacklist toggle -->
              <button
                class="btn btn-sm"
                :class="c.is_blacklisted ? 'btn-outline-secondary' : 'btn-outline-danger'"
                @click="toggleBlacklist(c)">
                <i class="bi me-1" :class="c.is_blacklisted ? 'bi-arrow-counterclockwise' : 'bi-slash-circle'"></i>
                {{ c.is_blacklisted ? 'Unblacklist' : 'Blacklist' }}
              </button>

              <!-- Activate / Deactivate toggle -->
              <button
                class="btn btn-sm"
                :class="c.is_active ? 'btn-outline-warning' : 'btn-outline-success'"
                @click="toggleDeactivate(c)">
                <i class="bi me-1" :class="c.is_active ? 'bi-pause-circle' : 'bi-play-circle'"></i>
                {{ c.is_active ? 'Deactivate' : 'Activate' }}
              </button>

            </div>
          </div>
        </div>

      </div>
    </div>

  </div>
  `,
  setup() {
    const companies = Vue.ref([])
    const loading = Vue.ref(false)
    const message = Vue.ref('')
    const searchQuery = Vue.ref('')
    let searchTimer = null

    async function loadCompanies() {
      loading.value = true
      companies.value = await api.admin.companies()
      loading.value = false
    }

    function onSearch() {
      clearTimeout(searchTimer)
      searchTimer = setTimeout(async () => {
        if (!searchQuery.value.trim()) { loadCompanies(); return }
        companies.value = await api.admin.searchCompanies(searchQuery.value)
      }, 300)
    }

    function clearSearch() {
      searchQuery.value = ''
      loadCompanies()
    }

    async function setStatus(company, status) {
      const data = await api.admin.companyStatus(company.id, status)
      message.value = data.message
      company.approval_status = status
    }

    async function toggleBlacklist(company) {
      const data = await api.admin.companyBlacklist(company.id)
      message.value = data.message
      company.is_blacklisted = data.is_blacklisted
    }

    async function toggleDeactivate(company) {
      const data = await api.admin.companyDeactivate(company.id)
      message.value = data.message
      company.is_active = data.is_active
    }

    Vue.onMounted(loadCompanies)

    return { companies, loading, message, searchQuery, onSearch, clearSearch, setStatus, toggleBlacklist, toggleDeactivate }
  }
}