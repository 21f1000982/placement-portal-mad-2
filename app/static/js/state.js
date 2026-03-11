const { ref } = Vue

const currentUser = ref(null)

async function fetchMe() {
  try {
    const res = await fetch('/auth/me')
    if (res.ok) currentUser.value = await res.json()
    else currentUser.value = null
  } catch {
    currentUser.value = null
  }
}