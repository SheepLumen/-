<script setup lang="ts">
import { computed, ref } from 'vue'
import { api, type Article } from '@/api'
import { useAuthStore } from '@/stores/auth'

const props = defineProps<{
  article: Article
}>()

const emit = defineEmits<{
  (e: 'update:article', article: Article): void
}>()
const authStore = useAuthStore()

const isLoggedIn = computed(() => authStore.isAuthenticated)
const isFavoriting = ref(false)

function formatDate(dateString: string) {
  const date = new Date(dateString)
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

function getAuthorImage(image: string | undefined, username: string) {
  if (image) return image
  return '/default-avatar.svg'
}

async function toggleFavorite() {
  if (!isLoggedIn.value || isFavoriting.value) return

  const willFavorite = !props.article.favorited
  const newCount = willFavorite
    ? props.article.favoritesCount + 1
    : props.article.favoritesCount - 1

  const optimisticArticle: Article = {
    ...props.article,
    favorited: willFavorite,
    favoritesCount: newCount,
  }
  emit('update:article', optimisticArticle)

  isFavoriting.value = true
  try {
    const { article } = willFavorite
      ? await api.favorite(props.article.slug)
      : await api.unfavorite(props.article.slug)
    emit('update:article', article)
  } catch (error: any) {
    console.error('Failed to toggle favorite:', error)
    emit('update:article', props.article)
  } finally {
    isFavoriting.value = false
  }
}
</script>

<template>
  <div class="article-preview">
    <div class="article-meta">
      <a :href="`/profile/${article.author.username}`">
        <img
          :src="getAuthorImage(article.author.image, article.author.username)"
          :alt="article.author.username"
        />
      </a>
      <div class="info">
        <a :href="`/profile/${article.author.username}`" class="author">
          {{ article.author.username }}
        </a>
        <span class="date">{{ formatDate(article.createdAt) }}</span>
      </div>
      <button
        class="btn btn-outline-primary btn-sm pull-xs-right"
        :class="{ active: article.favorited }"
        :disabled="!isLoggedIn"
        @click="toggleFavorite"
      >
        <i class="ion-heart"></i>
        <span class="counter">{{ article.favoritesCount }}</span>
      </button>
    </div>
    <a :href="`/article/${article.slug}`" class="preview-link">
      <h1>{{ article.title }}</h1>
      <p>{{ article.description }}</p>
      <span>Read more...</span>
      <ul class="tag-list">
        <li v-for="tag in article.tagList" :key="tag" class="tag-default tag-pill tag-outline">
          {{ tag }}
        </li>
      </ul>
    </a>
  </div>
</template>
