import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useAuthStore } from './auth'
// import { api } from '@/api' // Already mocked via MSW

// Mock localStorage
const localStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
}
Object.defineProperty(window, 'localStorage', { value: localStorageMock })

describe('Auth Store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
  })

  it('should initialize with no user', () => {
    const authStore = useAuthStore()
    expect(authStore.isAuthenticated).toBe(false)
    expect(authStore.user).toBeNull()
  })

  it('should have empty token initially', () => {
    const authStore = useAuthStore()
    expect(authStore.token).toBe('')
  })

  it('should login successfully', async () => {
    const authStore = useAuthStore()
    await authStore.login('test@test.com', 'password')

    expect(authStore.isAuthenticated).toBe(true)
    expect(authStore.user).not.toBeNull()
    expect(authStore.user?.email).toBe('test@test.com')
  })

  it('should register successfully', async () => {
    const authStore = useAuthStore()
    await authStore.register('newuser', 'new@test.com', 'password')

    expect(authStore.isAuthenticated).toBe(true)
    expect(authStore.user).not.toBeNull()
    expect(authStore.user?.username).toBe('newuser')
  })

  it('should logout successfully', async () => {
    const authStore = useAuthStore()
    await authStore.login('test@test.com', 'password')
    expect(authStore.isAuthenticated).toBe(true)

    authStore.logout()
    expect(authStore.isAuthenticated).toBe(false)
    expect(authStore.user).toBeNull()
  })

  it('should update user', async () => {
    const authStore = useAuthStore()
    await authStore.login('test@test.com', 'password')

    await authStore.updateUser({ bio: 'Updated bio' })
    expect(authStore.user?.bio).toBe('Updated bio')
  })
})
