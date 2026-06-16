import { defineStore } from 'pinia'
import { api, type Comment } from '@/api'

export const useCommentsStore = defineStore('comments', {
  state: () => ({
    comments: [] as Comment[],
    loading: false,
  }),

  actions: {
    async fetchComments(slug: string) {
      this.loading = true
      try {
        const { comments } = await api.getComments(slug)
        this.comments = comments
      } finally {
        this.loading = false
      }
    },

    async addComment(slug: string, body: string) {
      const { comment } = await api.addComment(slug, body)
      this.comments.unshift(comment)
      return comment
    },

    async deleteComment(slug: string, id: number) {
      await api.deleteComment(slug, id)
      this.comments = this.comments.filter((c) => c.id !== id)
    },

    clearComments() {
      this.comments = []
    },
  },
})
