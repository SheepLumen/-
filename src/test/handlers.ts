import { http, HttpResponse } from 'msw'
import type { User, Article, Comment, Profile } from '@/api'

interface UserPayload {
  user: {
    email?: string
    username?: string
    bio?: string
    image?: string
    password?: string
  }
}

interface ArticlePayload {
  article: {
    title?: string
    description?: string
    body?: string
    tagList?: string[]
  }
}

interface CommentPayload {
  comment: {
    body?: string
  }
}

// Mock data
const mockUser: User = {
  email: 'test@test.com',
  username: 'testuser',
  bio: 'Test bio',
  image: 'https://via.placeholder.com/100',
  token: 'mock-jwt-token',
}

const mockProfile: Profile = {
  username: 'testuser',
  bio: 'Test bio',
  image: 'https://via.placeholder.com/100',
  following: false,
}

const mockArticle: Article = {
  slug: 'test-article',
  title: 'Test Article',
  description: 'Test Description',
  body: 'Test Body',
  tagList: ['test'],
  createdAt: '2024-01-01T00:00:00Z',
  updatedAt: '2024-01-01T00:00:00Z',
  favorited: false,
  favoritesCount: 0,
  author: mockProfile,
}

const mockComment: Comment = {
  id: 1,
  body: 'Test Comment',
  createdAt: '2024-01-01T00:00:00Z',
  updatedAt: '2024-01-01T00:00:00Z',
  author: mockProfile,
}

export const handlers = [
  // Auth endpoints
  http.post('/api/users/login', () => {
    return HttpResponse.json({ user: mockUser })
  }),

  http.post('/api/users', async ({ request }) => {
    const payload = (await request.json()) as UserPayload
    return HttpResponse.json({
      user: { ...mockUser, ...payload.user, username: payload.user.username || mockUser.username },
    })
  }),

  http.get('/api/user', () => {
    return HttpResponse.json({ user: mockUser })
  }),

  http.put('/api/user', async ({ request }) => {
    const payload = (await request.json()) as UserPayload
    return HttpResponse.json({
      user: { ...mockUser, ...payload.user },
    })
  }),

  // Profile endpoints
  http.get('/api/profiles/:username', () => {
    return HttpResponse.json({ profile: mockProfile })
  }),

  http.post('/api/profiles/:username/follow', () => {
    return HttpResponse.json({ profile: { ...mockProfile, following: true } })
  }),

  http.delete('/api/profiles/:username/follow', () => {
    return HttpResponse.json({ profile: { ...mockProfile, following: false } })
  }),

  // Articles endpoints
  http.get('/api/articles', () => {
    return HttpResponse.json({ articles: [mockArticle], articlesCount: 1 })
  }),

  http.get('/api/articles/feed', () => {
    return HttpResponse.json({ articles: [mockArticle], articlesCount: 1 })
  }),

  http.get('/api/articles/:slug', () => {
    return HttpResponse.json({ article: mockArticle })
  }),

  http.post('/api/articles', async ({ request }) => {
    const payload = (await request.json()) as ArticlePayload
    return HttpResponse.json({
      article: { ...mockArticle, ...payload.article },
    })
  }),

  http.put('/api/articles/:slug', async ({ request }) => {
    const payload = (await request.json()) as ArticlePayload
    return HttpResponse.json({
      article: { ...mockArticle, ...payload.article },
    })
  }),

  http.delete('/api/articles/:slug', () => {
    return HttpResponse.json({})
  }),

  // Favorites endpoints
  http.post('/api/articles/:slug/favorite', () => {
    return HttpResponse.json({ article: { ...mockArticle, favorited: true, favoritesCount: 1 } })
  }),

  http.delete('/api/articles/:slug/favorite', () => {
    return HttpResponse.json({ article: { ...mockArticle, favorited: false, favoritesCount: 0 } })
  }),

  // Comments endpoints
  http.get('/api/articles/:slug/comments', () => {
    return HttpResponse.json({ comments: [mockComment] })
  }),

  http.post('/api/articles/:slug/comments', async ({ request }) => {
    const payload = (await request.json()) as CommentPayload
    return HttpResponse.json({
      comment: { ...mockComment, ...payload.comment },
    })
  }),

  http.delete('/api/articles/:slug/comments/:id', () => {
    return HttpResponse.json({})
  }),

  // Tags endpoint
  http.get('/api/tags', () => {
    return HttpResponse.json({ tags: ['test', 'vue', 'typescript'] })
  }),
]
