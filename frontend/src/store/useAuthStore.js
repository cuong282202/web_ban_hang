import { create } from 'zustand'

// Khôi phục session từ localStorage
let stored = null
try {
  stored = JSON.parse(localStorage.getItem('auth'))
} catch {
  localStorage.removeItem('auth')
}

const useAuthStore = create((set) => ({
  isLoggedIn: !!stored,
  user: stored?.user || null,
  token: stored?.token || null,
  isAuthModalOpen: false,

  toggleAuthModal: () => set((state) => ({ isAuthModalOpen: !state.isAuthModalOpen })),
  openAuthModal:   () => set({ isAuthModalOpen: true }),
  closeAuthModal:  () => set({ isAuthModalOpen: false }),

  login: (userData, token) => {
    localStorage.setItem('auth', JSON.stringify({ user: userData, token }))
    set({ isLoggedIn: true, user: userData, token, isAuthModalOpen: false })
  },
  logout: () => {
    localStorage.removeItem('auth')
    set({ isLoggedIn: false, user: null, token: null })
  },
}))

export default useAuthStore
