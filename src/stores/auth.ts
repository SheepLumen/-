import { defineStore } from 'pinia'
import { api, type User } from '@/api'

interface AuthState {
  user: User | null
  token: string
}

export const useAuthStore = defineStore('auth', {
  state: (): AuthState => ({
    user: null,
    token: localStorage.getItem('token') || '',
  }),

  getters: {
    isAuthenticated: (state) => !!state.token,
  },

  actions: {
    async login(email: string, password: string) {
      const { user } = await api.login({ email, password })
      this.user = user
      this.token = user.token || ''
      localStorage.setItem('token', user.token || '')
      localStorage.setItem('user', JSON.stringify(user))
    },

    async register(username: string, email: string, password: string) {
      const { user } = await api.register({ username, email, password })
      this.user = user
      this.token = user.token || ''
      localStorage.setItem('token', user.token || '')
      localStorage.setItem('user', JSON.stringify(user))
    },

    logout() {
      this.user = null
      this.token = ''
      localStorage.removeItem('token')
      localStorage.removeItem('user')
    },

    async updateUser(data: Partial<User>) {
      const { user } = await api.updateUser(data)
      this.user = user
      localStorage.setItem('user', JSON.stringify(user))
    },

    initAuth() {
      const userStr = localStorage.getItem('user')
      if (userStr && this.token) {
        try {
          this.user = JSON.parse(userStr)
        } catch {
          this.logout()
        }
      }
    },
  },
})
