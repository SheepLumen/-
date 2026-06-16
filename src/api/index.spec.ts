import { describe, it, expect } from 'vitest'
import { api } from './index'

describe('API Layer', () => {
  describe('Auth endpoints', () => {
    it('should login user', async () => {
      const result = await api.login({
        email: 'test@test.com',
        password: 'password',
      })

      expect(result.user).toBeDefined()
      expect(result.user.email).toBe('test@test.com')
      expect(result.user.username).toBe('testuser')
    })

    it('should register new user', async () => {
      const result = await api.register({
        username: 'newuser',
        email: 'new@test.com',
        password: 'password',
      })

      expect(result.user).toBeDefined()
      expect(result.user.username).toBe('newuser')
    })

    it('should get current user', async () => {
      const result = await api.getCurrentUser()

      expect(result.user).toBeDefined()
      expect(result.user.username).toBe('testuser')
    })

    it('should update user', async () => {
      const result = await api.updateUser({
        bio: 'Updated bio',
      })

      expect(result.user).toBeDefined()
      expect(result.user.bio).toBe('Updated bio')
    })
  })

  describe('Profile endpoints', () => {
    it('should get profile', async () => {
      const result = await api.getProfile('testuser')

      expect(result.profile).toBeDefined()
      expect(result.profile.username).toBe('testuser')
    })

    it('should follow user', async () => {
      const result = await api.followUser('testuser')

      expect(result.profile).toBeDefined()
      expect(result.profile.following).toBe(true)
    })

    it('should unfollow user', async () => {
      const result = await api.unfollowUser('testuser')

      expect(result.profile).toBeDefined()
      expect(result.profile.following).toBe(false)
    })
  })

  describe('Articles endpoints', () => {
    it('should get articles', async () => {
      const result = await api.getArticles()

      expect(result.articles).toBeDefined()
      expect(result.articlesCount).toBeGreaterThanOrEqual(0)
    })

    it('should get articles with params', async () => {
      const result = await api.getArticles({ limit: 10, offset: 0 })

      expect(result.articles).toBeDefined()
      expect(result.articlesCount).toBeGreaterThanOrEqual(0)
    })

    it('should get feed', async () => {
      const result = await api.getFeed()

      expect(result.articles).toBeDefined()
      expect(result.articlesCount).toBeGreaterThanOrEqual(0)
    })

    it('should get single article', async () => {
      const result = await api.getArticle('test-article')

      expect(result.article).toBeDefined()
      expect(result.article.slug).toBe('test-article')
    })

    it('should create article', async () => {
      const result = await api.createArticle({
        title: 'New Article',
        description: 'New Description',
        body: 'New Body',
        tagList: ['new'],
      })

      expect(result.article).toBeDefined()
      expect(result.article.title).toBe('New Article')
    })

    it('should update article', async () => {
      const result = await api.updateArticle('test-article', {
        title: 'Updated Title',
      })

      expect(result.article).toBeDefined()
      expect(result.article.title).toBe('Updated Title')
    })

    it('should delete article', async () => {
      const result = await api.deleteArticle('test-article')

      expect(result).toBeDefined()
    })
  })

  describe('Favorites endpoints', () => {
    it('should favorite article', async () => {
      const result = await api.favorite('test-article')

      expect(result.article).toBeDefined()
      expect(result.article.favorited).toBe(true)
    })

    it('should unfavorite article', async () => {
      const result = await api.unfavorite('test-article')

      expect(result.article).toBeDefined()
      expect(result.article.favorited).toBe(false)
    })
  })

  describe('Comments endpoints', () => {
    it('should get comments', async () => {
      const result = await api.getComments('test-article')

      expect(result.comments).toBeDefined()
      expect(Array.isArray(result.comments)).toBe(true)
    })

    it('should add comment', async () => {
      const result = await api.addComment('test-article', 'Test comment')

      expect(result.comment).toBeDefined()
      expect(result.comment.body).toBe('Test comment')
    })

    it('should delete comment', async () => {
      const result = await api.deleteComment('test-article', 1)

      expect(result).toBeDefined()
    })
  })

  describe('Tags endpoints', () => {
    it('should get tags', async () => {
      const result = await api.getTags()

      expect(result.tags).toBeDefined()
      expect(Array.isArray(result.tags)).toBe(true)
      expect(result.tags.length).toBeGreaterThan(0)
    })
  })
})
