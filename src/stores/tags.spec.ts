import { describe, it, expect, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useTagsStore } from './tags'

describe('Tags Store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('should initialize with empty tags', () => {
    const tagsStore = useTagsStore()
    expect(tagsStore.tags).toEqual([])
  })

  it('should have initial loading state', () => {
    const tagsStore = useTagsStore()
    expect(tagsStore.loading).toBe(false)
  })

  it('should fetch tags', async () => {
    const tagsStore = useTagsStore()
    await tagsStore.fetchTags()

    expect(tagsStore.tags.length).toBeGreaterThan(0)
    expect(tagsStore.loading).toBe(false)
  })
})
