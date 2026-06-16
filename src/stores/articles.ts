import { defineStore } from 'pinia'
import { api, type Article } from '@/api'

interface ArticlesState {
  articles: Article[]
  articlesCount: number
  currentPage: number
  selectedTags: string[]
  activeTag: string | null
  feedType: 'global' | 'feed' | 'tag'
}

export const useArticlesStore = defineStore('articles', {
  state: (): ArticlesState => ({
    articles: [],
    articlesCount: 0,
    currentPage: 1,
    selectedTags: [],
    activeTag: null,
    feedType: 'global',
  }),

  actions: {
    async fetchArticles(tag?: string) {
      const params: Record<string, string | number> = {
        limit: 10,
        offset: (this.currentPage - 1) * 10,
      }

      if (tag) {
        params.tag = tag
        if (!this.selectedTags.includes(tag)) {
          this.selectedTags.push(tag)
        }
      }

      const result = await api.getArticles(params)
      this.articles = result.articles || []
      this.articlesCount = result.articlesCount ?? result.count ?? result.articles?.length ?? 0
    },

    async fetchFeed() {
      this.feedType = 'feed'
      try {
        const result = await api.getFeed({
          limit: 10,
          offset: (this.currentPage - 1) * 10,
        })
        this.articles = result.articles || []
        this.articlesCount = result.articlesCount ?? result.count ?? result.articles?.length ?? 0
      } catch (error) {
        this.articles = []
        this.articlesCount = 0
        throw error
      }
    },

    async favorite(slug: string) {
      const { article } = await api.favorite(slug)
      const index = this.articles.findIndex((a) => a.slug === slug)
      if (index !== -1) {
        this.articles[index] = article
      }
    },

    async unfavorite(slug: string) {
      const { article } = await api.unfavorite(slug)
      const index = this.articles.findIndex((a) => a.slug === slug)
      if (index !== -1) {
        this.articles[index] = article
      }
    },

    setPage(page: number) {
      this.currentPage = page
    },

    setFeedType(type: 'global' | 'feed' | 'tag') {
      this.feedType = type
      this.currentPage = 1
    },

    addTag(tag: string) {
      if (!this.selectedTags.includes(tag)) {
        this.selectedTags.push(tag)
        this.activeTag = tag
        this.feedType = 'tag'
      } else {
        this.activeTag = tag
        this.feedType = 'tag'
      }
    },

    removeTag(tag: string) {
      const index = this.selectedTags.indexOf(tag)
      if (index !== -1) {
        this.selectedTags.splice(index, 1)
      }
      if (this.selectedTags.length === 0) {
        this.feedType = 'global'
      }
    },

    setActiveTag(tag: string) {
      this.activeTag = tag
      this.feedType = 'tag'
    },

    clearTags() {
      this.selectedTags = []
      this.activeTag = null
      this.feedType = 'global'
    },
  },
})
