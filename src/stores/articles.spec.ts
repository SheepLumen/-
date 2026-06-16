import { describe, it, expect, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useArticlesStore } from './articles'

describe('Articles Store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('should initialize with empty articles', () => {
    const articlesStore = useArticlesStore()
    expect(articlesStore.articles).toEqual([])
    expect(articlesStore.articlesCount).toBe(0)
  })

  it('should have initial state', () => {
    const articlesStore = useArticlesStore()
    expect(articlesStore.currentPage).toBe(1)
    expect(articlesStore.tag).toBeNull()
    expect(articlesStore.feedType).toBe('global')
  })

  it('should fetch articles', async () => {
    const articlesStore = useArticlesStore()
    await articlesStore.fetchArticles()

    expect(articlesStore.articles.length).toBeGreaterThan(0)
    expect(articlesStore.articlesCount).toBeGreaterThanOrEqual(0)
  })

  it('should fetch articles by tag', async () => {
    const articlesStore = useArticlesStore()
    await articlesStore.fetchArticles('test')

    expect(articlesStore.articles.length).toBeGreaterThanOrEqual(0)
    expect(articlesStore.tag).toBe('test')
  })

  it('should fetch feed', async () => {
    const articlesStore = useArticlesStore()
    await articlesStore.fetchFeed()

    expect(articlesStore.articles.length).toBeGreaterThanOrEqual(0)
    expect(articlesStore.feedType).toBe('feed')
  })

  it('should favorite article', async () => {
    const articlesStore = useArticlesStore()
    await articlesStore.fetchArticles()

    if (articlesStore.articles.length > 0) {
      const slug = articlesStore.articles[0].slug
      await articlesStore.favorite(slug)

      const article = articlesStore.articles.find((a) => a.slug === slug)
      expect(article?.favorited).toBe(true)
    }
  })

  it('should unfavorite article', async () => {
    const articlesStore = useArticlesStore()
    await articlesStore.fetchArticles()

    if (articlesStore.articles.length > 0) {
      const slug = articlesStore.articles[0].slug
      await articlesStore.unfavorite(slug)

      const article = articlesStore.articles.find((a) => a.slug === slug)
      expect(article?.favorited).toBe(false)
    }
  })

  it('should set page', () => {
    const articlesStore = useArticlesStore()
    articlesStore.setPage(3)

    expect(articlesStore.currentPage).toBe(3)
  })

  it('should set feed type', () => {
    const articlesStore = useArticlesStore()
    articlesStore.setFeedType('feed')

    expect(articlesStore.feedType).toBe('feed')
    expect(articlesStore.currentPage).toBe(1)
  })
})
