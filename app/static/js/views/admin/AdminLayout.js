const AdminLayout = {
  template: `
  <div class="d-flex min-vh-100">

    <!-- Sidebar -->
    <div class="d-flex flex-column bg-dark text-white p-3" style="width:240px;min-width:240px">
      <div class="mb-4 px-2 pt-2">
        <span class="brand fs-5 text-white">PlacementPortal</span>
        <div class="text-secondary small mt-1">Admin Panel</div>
      </div>

      <nav class="nav flex-column gap-1 flex-grow-1">
        <router-link to="/admin/dashboard"    class="nav-link text-white-50 rounded px-3 py-2" active-class="bg-secondary text-white">
          <i class="bi bi-speedometer2 me-2"></i>Dashboard
        </router-link>
        <router-link to="/admin/companies"    class="nav-link text-white-50 rounded px-3 py-2" active-class="bg-secondary text-white">
          <i class="bi bi-building me-2"></i>Companies
        </router-link>
        <router-link to="/admin/drives"       class="nav-link text-white-50 rounded px-3 py-2" active-class="bg-secondary text-white">
          <i class="bi bi-briefcase me-2"></i>Drives
        </router-link>
        <router-link to="/admin/students"     class="nav-link text-white-50 rounded px-3 py-2" active-class="bg-secondary text-white">
          <i class="bi bi-mortarboard me-2"></i>Students
        </router-link>
        <router-link to="/admin/applications" class="nav-link text-white-50 rounded px-3 py-2" active-class="bg-secondary text-white">
          <i class="bi bi-file-earmark-text me-2"></i>Applications
        </router-link>
      </nav>

      <div class="mt-auto pt-3 border-top border-secondary">
        <div class="px-2 mb-2 small text-white-50">
          <i class="bi bi-person-circle me-1"></i>Admin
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

    async function logout() {
      await api.auth.logout()
      currentUser.value = null
      router.push('/login')
    }

    return { logout }
  }
}