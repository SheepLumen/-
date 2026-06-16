import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/vue'
import { setActivePinia, createPinia } from 'pinia'
import ArticlePreview from './ArticlePreview.vue'
import type { Article } from '@/api'

const mockArticle: Article = {
  slug: 'test-article',
  title: 'Test Article',
  description: 'Test Description',
  body: 'Test Body',
  tagList: ['test', 'vue'],
  createdAt: '2024-01-01T00:00:00Z',
  updatedAt: '2024-01-01T00:00:00Z',
  favorited: false,
  favoritesCount: 5,
  author: {
    username: 'testuser',
    bio: 'Test bio',
    image: 'https://via.placeholder.com/32',
    following: false,
  },
}

describe('ArticlePreview Component', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('should render article title', () => {
    render(ArticlePreview, { props: { article: mockArticle } })
    expect(screen.getByText('Test Article')).toBeInTheDocument()
  })

  it('should render article description', () => {
    render(ArticlePreview, { props: { article: mockArticle } })
    expect(screen.getByText('Test Description')).toBeInTheDocument()
  })

  it('should render author username', () => {
    render(ArticlePreview, { props: { article: mockArticle } })
    expect(screen.getByText('testuser')).toBeInTheDocument()
  })

  it('should render tags', () => {
    render(ArticlePreview, { props: { article: mockArticle } })
    expect(screen.getByText('test')).toBeInTheDocument()
    expect(screen.getByText('vue')).toBeInTheDocument()
  })

  it('should render favorites count', () => {
    render(ArticlePreview, { props: { article: mockArticle } })
    expect(screen.getByText('5')).toBeInTheDocument()
  })

  it('should render article link', () => {
    render(ArticlePreview, { props: { article: mockArticle } })
    const link = screen.getByRole('link', { name: /test article/i })
    expect(link).toHaveAttribute('href', '/article/test-article')
  })

  it('should render author profile link', () => {
    render(ArticlePreview, { props: { article: mockArticle } })
    const links = screen.getAllByRole('link')
    const profileLink = links.find((link) => link.getAttribute('href')?.includes('/profile/'))
    expect(profileLink).toHaveAttribute('href', '/profile/testuser')
  })
})
