<script setup lang="ts">
import { onMounted, computed, watch, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useArticlesStore } from '@/stores/articles'
import { useTagsStore } from '@/stores/tags'
import { useAuthStore } from '@/stores/auth'
import ArticlePreview from '@/components/ArticlePreview.vue'
import type { Article } from '@/api'

const articlesStore = useArticlesStore()
const tagsStore = useTagsStore()
const authStore = useAuthStore()
const route = useRoute()
const router = useRouter()

const isLoggedIn = computed(() => authStore.isAuthenticated)
const articles = computed(() => articlesStore.articles)
const articlesCount = computed(() => articlesStore.articlesCount)
const currentPage = computed(() => articlesStore.currentPage)
const feedType = computed(() => articlesStore.feedType)
const tags = computed(() => tagsStore.tags)
const selectedTags = computed(() => articlesStore.selectedTags)
const activeTag = computed(() => articlesStore.activeTag)

const totalPages = computed(() => Math.ceil(articlesCount.value / 10))

const visiblePages = computed(() => {
  const pages: (number | string)[] = []
  const total = totalPages.value
  const current = currentPage.value

  if (total <= 7) {
    for (let i = 1; i <= total; i++) pages.push(i)
  } else {
    pages.push(1)
    if (current > 3) pages.push('...')

    const start = Math.max(2, current - 1)
    const end = Math.min(total - 1, current + 1)

    for (let i = start; i <= end; i++) pages.push(i)

    if (current < total - 2) pages.push('...')
    pages.push(total)
  }

  return pages
})

const jumpToPage = ref('')
const isLoading = ref(false)

function handleJumpPage() {
  const page = parseInt(jumpToPage.value)
  if (page >= 1 && page <= totalPages.value) {
    changePage(page)
  }
  jumpToPage.value = ''
}

function handleArticleUpdate(updatedArticle: Article) {
  const index = articlesStore.articles.findIndex((a) => a.slug === updatedArticle.slug)
  if (index !== -1) {
    articlesStore.articles.splice(index, 1, updatedArticle)
  }
}

function selectFeed(type: 'global' | 'feed') {
  articlesStore.setFeedType(type)
  loadArticles()
}

function selectTag(tag: string) {
  articlesStore.addTag(tag)
}

function switchTag(tag: string) {
  articlesStore.setActiveTag(tag)
}

function removeTag(tag: string) {
  articlesStore.removeTag(tag)
}

function clearAllTags() {
  articlesStore.clearTags()
}

async function changePage(page: number) {
  if (isLoading.value || page === currentPage.value) return
  isLoading.value = true
  try {
    articlesStore.setPage(page)
    router.push({ query: { page: page.toString() } })
    await loadArticles()
  } finally {
    isLoading.value = false
  }
}

async function loadArticles() {
  isLoading.value = true
  try {
    if (feedType.value === 'feed') {
      await articlesStore.fetchFeed()
    } else if (activeTag.value) {
      await articlesStore.fetchArticles(activeTag.value)
    } else {
      await articlesStore.fetchArticles()
    }
  } finally {
    isLoading.value = false
  }
}

onMounted(async () => {
  // Check URL for page parameter
  const pageParam = route.query.page
  if (pageParam && !isNaN(parseInt(pageParam as string))) {
    articlesStore.setPage(parseInt(pageParam as string))
  }
  await Promise.all([tagsStore.fetchTags(), loadArticles()])
})

watch(
  [feedType, activeTag, currentPage],
  () => {
    if (currentPage.value === articlesStore.currentPage) return
    router.push({ query: { page: currentPage.value.toString() } })
    loadArticles()
  },
  { immediate: false }
)
</script>

<template>
  <div class="home-page">
    <div class="banner">
      <div class="container">
        <h1 class="logo-font">conduit</h1>
        <p>A place to share your knowledge.</p>
      </div>
    </div>
    <div class="container page">
      <div class="row">
        <div class="col-md-9">
          <div class="feed-toggle">
            <ul class="nav nav-pills outline-active">
              <li v-if="isLoggedIn" class="nav-item">
                <a
                  class="nav-link"
                  :class="{ active: feedType === 'feed' }"
                  href="#"
                  @click.prevent="selectFeed('feed')"
                >
                  Your Feed
                </a>
              </li>
              <li class="nav-item">
                <a
                  class="nav-link"
                  :class="{ active: feedType === 'global' }"
                  href="#"
                  @click.prevent="clearAllTags"
                >
                  Global Feed
                </a>
              </li>
              <li v-for="tag in selectedTags" :key="tag" class="nav-item">
                <a
                  class="nav-link"
                  :class="{ active: tag === activeTag }"
                  href="#"
                  @click.prevent="switchTag(tag)"
                >
                  # {{ tag }}
                </a>
              </li>
            </ul>
          </div>

          <div v-if="articles.length === 0" class="article-preview">
            <p>No articles are here... yet.</p>
          </div>

          <ArticlePreview
            v-for="article in articles"
            :key="article.slug"
            :article="article"
            @update:article="handleArticleUpdate"
          />

          <nav v-if="articlesCount > 0" class="pagination-container">
            <ul class="pagination">
              <li
                v-for="page in visiblePages"
                :key="page"
                class="page-item"
                :class="{ active: page === currentPage, disabled: page === '...' || isLoading }"
              >
                <a v-if="page === '...'" class="page-link">...</a>
                <a v-else class="page-link" href="#" @click.prevent="changePage(page as number)">
                  {{ page }}
                </a>
              </li>
            </ul>
            <div class="pagination-jump">
              <input
                v-model="jumpToPage"
                type="number"
                min="1"
                :max="totalPages"
                class="page-input"
                placeholder="跳转"
                @keyup.enter="handleJumpPage"
              />
              <button class="page-btn" @click="handleJumpPage">GO</button>
            </div>
          </nav>
        </div>
        <div class="col-md-3">
          <div class="sidebar">
            <p>Popular Tags</p>
            <div class="tag-list">
              <a
                v-for="tag in tags"
                :key="tag"
                href="#"
                class="tag-default tag-pill"
                :class="{ active: selectedTags.includes(tag) }"
                @click.prevent="selectTag(tag)"
              >
                {{ tag }}
              </a>
              <p v-if="tags.length === 0">No tags available.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
