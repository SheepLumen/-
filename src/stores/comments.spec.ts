import { describe, it, expect, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useCommentsStore } from './comments'

describe('Comments Store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('should initialize with empty comments', () => {
    const commentsStore = useCommentsStore()
    expect(commentsStore.comments).toEqual([])
  })

  it('should have initial loading state', () => {
    const commentsStore = useCommentsStore()
    expect(commentsStore.loading).toBe(false)
  })

  it('should fetch comments', async () => {
    const commentsStore = useCommentsStore()
    await commentsStore.fetchComments('test-article')

    expect(commentsStore.comments.length).toBeGreaterThan(0)
    expect(commentsStore.loading).toBe(false)
  })

  it('should add comment', async () => {
    const commentsStore = useCommentsStore()
    const initialLength = commentsStore.comments.length

    await commentsStore.addComment('test-article', 'New comment')

    expect(commentsStore.comments.length).toBe(initialLength + 1)
    expect(commentsStore.comments[0].body).toBe('New comment')
  })

  it('should delete comment', async () => {
    const commentsStore = useCommentsStore()
    await commentsStore.fetchComments('test-article')

    if (commentsStore.comments.length > 0) {
      const commentId = commentsStore.comments[0].id
      const initialLength = commentsStore.comments.length

      await commentsStore.deleteComment('test-article', commentId)

      expect(commentsStore.comments.length).toBe(initialLength - 1)
    }
  })

  it('should clear comments', () => {
    const commentsStore = useCommentsStore()
    commentsStore.comments = [
      {
        id: 1,
        body: 'Test',
        createdAt: '',
        updatedAt: '',
        author: { username: 'test', bio: '', image: '', following: false },
      },
    ]

    commentsStore.clearComments()

    expect(commentsStore.comments).toEqual([])
  })
})
