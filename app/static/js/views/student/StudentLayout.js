const StudentLayout = {
  template: `
  <div class="d-flex min-vh-100">

    <!-- Sidebar -->
    <div class="d-flex flex-column bg-dark text-white p-3" style="width:240px;min-width:240px">
      <div class="mb-4 px-2 pt-2">
        <span class="brand fs-5 text-white">PlacementPortal</span>
        <div class="text-secondary small mt-1">Student Panel</div>
      </div>

      <nav class="nav flex-column gap-1 flex-grow-1">
        <router-link to="/student/dashboard"    class="nav-link text-white-50 rounded px-3 py-2" active-class="bg-secondary text-white">
          <i class="bi bi-speedometer2 me-2"></i>Dashboard
        </router-link>
        <router-link to="/student/drives"       class="nav-link text-white-50 rounded px-3 py-2" active-class="bg-secondary text-white">
          <i class="bi bi-briefcase me-2"></i>Browse Drives
        </router-link>
        <router-link to="/student/applications" class="nav-link text-white-50 rounded px-3 py-2" active-class="bg-secondary text-white">
          <i class="bi bi-file-earmark-text me-2"></i>My Applications
        </router-link>
        <router-link to="/student/profile"      class="nav-link text-white-50 rounded px-3 py-2" active-class="bg-secondary text-white">
          <i class="bi bi-person me-2"></i>Profile
        </router-link>
      </nav>

      <div class="mt-auto pt-3 border-top border-secondary">
        <div class="px-2 mb-2 small text-white-50 text-truncate">
          <i class="bi bi-mortarboard me-1"></i>{{ studentName }}
        </div>
        <button class="btn btn-outline-secondary btn-sm w-100" @click="logout">
          <i class="bi bi-box-arrow-left me-1"></i>Logout
        </button>
      </div>
    </div>

    <!-- Main content -->
    <div class="flex-grow-1 bg-light overflow-auto">
      <router-view></router-view>
    </div>

  </div>
  `,
  setup() {
    const router = VueRouter.useRouter()
    const studentName = Vue.computed(() => currentUser.value?.email ?? 'Student')

    async function logout() {
      await api.auth.logout()
      currentUser.value = null
      router.push('/login')
    }

    return { logout, studentName }
  }
}