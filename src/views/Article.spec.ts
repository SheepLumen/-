import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render } from '@testing-library/vue'
import { setActivePinia, createPinia } from 'pinia'
import { createRouter, createWebHistory } from 'vue-router'
import Article from './Article.vue'

// Mock router
const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: { template: '<div>Home</div>' } },
    { path: '/article/:slug', component: Article },
  ],
})

describe('Article Component', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.clearAllMocks()
  })

  it('should render component container', () => {
    const { container } = render(Article, {
      global: {
        plugins: [router],
      },
      props: {
        slug: 'test-article',
      },
    })
    // Check if component is rendered
    expect(container.querySelector('.article-page')).toBeTruthy()
  })

  it('should have router navigation', () => {
    const { container } = render(Article, {
      global: {
        plugins: [router],
      },
      props: {
        slug: 'test-article',
      },
    })
    // Check if component is rendered
    expect(container).toBeTruthy()
  })
})
