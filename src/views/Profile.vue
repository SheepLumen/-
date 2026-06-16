<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { api, type Profile, type Article } from '@/api'
import { useAuthStore } from '@/stores/auth'
import ArticlePreview from '@/components/ArticlePreview.vue'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()

const profile = ref<Profile | null>(null)
const articles = ref<Article[]>([])
const loading = ref(false)
const articlesLoading = ref(false)
const currentPage = ref(1)
const articlesCount = ref(0)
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

function handleJumpPage() {
  const page = parseInt(jumpToPage.value)
  if (page >= 1 && page <= totalPages.value) {
    changePage(page)
  }
  jumpToPage.value = ''
}

const isCurrentUser = computed(() => {
  return authStore.user?.username === profile.value?.username
})

const isFavorites = computed(() => {
  return route.name === 'profile-favorites'
})

const tab = ref<'my' | 'favorites'>(isFavorites.value ? 'favorites' : 'my')

function getUsername() {
  return route.params.username as string
}

async function loadProfile() {
  try {
    // 如果是当前用户，使用 getCurrentUser 获取最新数据
    if (isCurrentUser.value) {
      const { user: currentUser } = await api.getCurrentUser()
      profile.value = {
        username: currentUser.username,
        bio: currentUser.bio,
        image: currentUser.image,
        following: false,
      }
    } else {
      const { profile: data } = await api.getProfile(getUsername())
      profile.value = data
    }
  } catch (error) {
    console.error('Failed to load profile:', error)
  }
}

async function loadArticles() {
  articlesLoading.value = true
  try {
    const username = getUsername()
    const params =
      tab.value === 'my'
        ? { author: username, limit: 10, offset: (currentPage.value - 1) * 10 }
        : { favorited: username, limit: 10, offset: (currentPage.value - 1) * 10 }
    const { articles: data, articlesCount: count } = await api.getArticles(params)
    articles.value = data || []
    articlesCount.value = count ?? data?.length ?? 0
  } catch (error) {
    console.error('Failed to load articles:', error)
  } finally {
    articlesLoading.value = false
  }
}

async function toggleFollow() {
  if (!profile.value || !authStore.isAuthenticated) return

  try {
    if (profile.value.following) {
      const { profile: updated } = await api.unfollowUser(profile.value.username)
      profile.value = updated
    } else {
      const { profile: updated } = await api.followUser(profile.value.username)
      profile.value = updated
    }
  } catch (error) {
    console.error('Failed to toggle follow:', error)
  }
}

function switchTab(newTab: 'my' | 'favorites') {
  tab.value = newTab
  currentPage.value = 1
  if (newTab === 'favorites') {
    router.push({
      path: `/profile/${getUsername()}/favorites`,
      query: { page: '1', tab: 'favorites' },
    })
  } else {
    router.push({ path: `/profile/${getUsername()}`, query: { page: '1', tab: 'my' } })
  }
}

const currentUserImage = computed(() => {
  // 优先使用 authStore 中的最新用户数据
  return authStore.user?.image || profile.value?.image || '/default-avatar.svg'
})

function handleArticleUpdate(updatedArticle: Article) {
  const index = articles.value.findIndex((a) => a.slug === updatedArticle.slug)
  if (index !== -1) {
    articles.value.splice(index, 1, updatedArticle)
  }
}

function changePage(page: number) {
  if (articlesLoading.value || page === currentPage.value) return
  currentPage.value = page
  router.push({ query: { page: page.toString() } })
  loadArticles()
}

onMounted(async () => {
  loading.value = true
  // Check URL for page and tab parameters
  const pageParam = route.query.page
  const tabParam = route.query.tab
  if (pageParam && !isNaN(parseInt(pageParam as string))) {
    currentPage.value = parseInt(pageParam as string)
  }
  if (tabParam === 'favorites' || tabParam === 'my') {
    tab.value = tabParam as 'my' | 'favorites'
  }
  await loadProfile()
  await loadArticles()
  loading.value = false
})

watch(
  () => route.params.username,
  async () => {
    await loadProfile()
    await loadArticles()
  }
)

watch(tab, () => {
  currentPage.value = 1
  loadArticles()
})
</script>

<template>
  <div v-if="!loading" class="profile-page">
    <div class="user-info">
      <div class="container">
        <div class="row">
          <div class="col-xs-12 col-md-10 offset-md-1">
            <img :src="currentUserImage" class="user-img" />
            <h4>{{ profile?.username }}</h4>
            <p>{{ profile?.bio }}</p>
            <button
              v-if="!isCurrentUser && authStore.isAuthenticated"
              class="btn btn-sm btn-outline-secondary action-btn"
              @click="toggleFollow"
            >
              <i :class="profile?.following ? 'ion-minus-round' : 'ion-plus-round'"></i>
              &nbsp; {{ profile?.following ? 'Unfollow' : 'Follow' }} {{ profile?.username }}
            </button>
            <router-link
              v-if="isCurrentUser"
              to="/settings"
              class="btn btn-sm btn-outline-secondary action-btn"
            >
              <i class="ion-gear-a"></i>
              &nbsp; Edit Profile Settings
            </router-link>
          </div>
        </div>
      </div>
    </div>
    <div class="container">
      <div class="row">
        <div class="col-xs-12 col-md-10 offset-md-1">
          <div class="articles-toggle">
            <ul class="nav nav-pills outline-active">
              <li class="nav-item">
                <a
                  class="nav-link"
                  :class="{ active: tab === 'my' }"
                  @click.prevent="switchTab('my')"
                >
                  My Articles
                </a>
              </li>
              <li class="nav-item">
                <a
                  class="nav-link"
                  :class="{ active: tab === 'favorites' }"
                  @click.prevent="switchTab('favorites')"
                >
                  Favorited Articles
                </a>
              </li>
            </ul>
          </div>

          <div v-if="articlesLoading" class="article-preview">
            <p>Loading articles...</p>
          </div>

          <div v-else-if="articles.length === 0" class="article-preview">
            <p>No articles are here... yet.</p>
          </div>

          <div v-else>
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
                  :class="{
                    active: page === currentPage,
                    disabled: page === '...' || articlesLoading,
                  }"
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
        </div>
      </div>
    </div>
  </div>

  <div v-else class="container">
    <div class="row">
      <div class="col-xs-12 col-md-10 offset-md-1">
        <p>Loading...</p>
      </div>
    </div>
  </div>
</template>
