import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/vue'
import { setActivePinia, createPinia } from 'pinia'
import { createRouter, createWebHistory } from 'vue-router'
import Home from './Home.vue'

// Mock router
const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: Home },
    { path: '/editor', component: { template: '<div>Editor</div>' } },
  ],
})

describe('Home Component', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
  })

  it('should render home page container', () => {
    const { container } = render(Home, {
      global: {
        plugins: [router],
      },
    })
    // Check if component is rendered
    expect(container.querySelector('.home-page')).toBeTruthy()
  })

  it('should render banner section', () => {
    render(Home, {
      global: {
        plugins: [router],
      },
    })
    // Check for banner text
    expect(screen.getByText(/conduit/i)).toBeInTheDocument()
  })

  it('should render tab navigation', () => {
    render(Home, {
      global: {
        plugins: [router],
      },
    })
    // Check for tab text
    expect(screen.getByText(/global feed/i)).toBeInTheDocument()
  })

  it('should render pagination when articles exist', async () => {
    render(Home, {
      global: {
        plugins: [router],
      },
    })
    // Wait for articles to load
    await waitFor(() => {
      expect(screen.getByText(/Test Article/i)).toBeInTheDocument()
    })
    // Check if pagination is rendered
    expect(screen.getByRole('navigation')).toBeInTheDocument()
  })
})
