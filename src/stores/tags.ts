import { defineStore } from 'pinia'
import { api } from '@/api'

export const useTagsStore = defineStore('tags', {
  state: () => ({
    tags: [] as string[],
    loading: false,
  }),

  actions: {
    async fetchTags() {
      this.loading = true
      try {
        const { tags } = await api.getTags()
        this.tags = tags
      } finally {
        this.loading = false
      }
    },
  },
})
