<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { marked } from 'marked'
import { api } from '@/api'
import { useAuthStore } from '@/stores/auth'
import { useCommentsStore } from '@/stores/comments'
import type { Article } from '@/api'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()
const commentsStore = useCommentsStore()

const slug = computed(() => route.params.slug as string)

const article = ref<Article | null>(null)
const commentBody = ref('')
const loading = ref(false)

const isLoggedIn = computed(() => authStore.isAuthenticated)
const currentUser = computed(() => authStore.user)
const isAuthor = computed(
  () =>
    article.value &&
    currentUser.value &&
    article.value.author.username === currentUser.value.username
)
const comments = computed(() => commentsStore.comments)
const commentsLoading = computed(() => commentsStore.loading)

function formatDate(dateString: string) {
  const date = new Date(dateString)
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

function getAuthorImage(image: string | undefined): string {
  return image || '/default-avatar.svg'
}

const renderedBody = computed(() => {
  if (!article.value?.body) return ''
  return marked(article.value.body)
})

async function loadArticle() {
  loading.value = true
  try {
    const { article: data } = await api.getArticle(slug.value)
    article.value = data
  } catch (error) {
    console.error('Failed to load article:', error)
    router.push('/')
  } finally {
    loading.value = false
  }
}

async function loadComments() {
  try {
    await commentsStore.fetchComments(slug.value)
  } catch (error) {
    console.error('Failed to load comments:', error)
  }
}

async function toggleFollow() {
  if (!article.value || !isLoggedIn.value) return

  try {
    if (article.value.author.following) {
      const { profile } = await api.unfollowUser(article.value.author.username)
      article.value.author.following = profile.following
    } else {
      const { profile } = await api.followUser(article.value.author.username)
      article.value.author.following = profile.following
    }
  } catch (error) {
    console.error('Failed to toggle follow:', error)
  }
}

async function toggleFavorite() {
  if (!article.value || !isLoggedIn.value) return

  const willFavorite = !article.value.favorited
  console.log(
    'toggleFavorite:',
    article.value.slug,
    'current:',
    article.value.favorited,
    'will:',
    willFavorite
  )

  article.value.favorited = willFavorite
  article.value.favoritesCount = willFavorite
    ? article.value.favoritesCount + 1
    : article.value.favoritesCount - 1

  try {
    const { article: data } = willFavorite
      ? await api.favorite(article.value.slug)
      : await api.unfavorite(article.value.slug)
    console.log('toggleFavorite result:', data.favorited)
    article.value.favorited = data.favorited
    article.value.favoritesCount = data.favoritesCount
  } catch (error: any) {
    console.error('Failed to toggle favorite:', error)
    // 如果错误响应中包含文章数据，使用它更新状态
    if (error?.response?.data?.article) {
      const data = error.response.data.article
      article.value.favorited = data.favorited
      article.value.favoritesCount = data.favoritesCount
    } else {
      // 否则回滚乐观更新
      article.value.favorited = !willFavorite
      article.value.favoritesCount = willFavorite
        ? article.value.favoritesCount - 1
        : article.value.favoritesCount + 1
    }
  }
}

async function deleteArticle() {
  if (!article.value) return

  if (!confirm('Are you sure you want to delete this article?')) return

  try {
    await api.deleteArticle(article.value.slug)
    router.push('/')
  } catch (error) {
    console.error('Failed to delete article:', error)
  }
}

async function addComment() {
  if (!commentBody.value.trim() || !isLoggedIn.value) return

  try {
    await commentsStore.addComment(slug.value, commentBody.value)
    commentBody.value = ''
  } catch (error) {
    console.error('Failed to add comment:', error)
  }
}

async function deleteComment(commentId: number) {
  if (!confirm('Are you sure you want to delete this comment?')) return

  try {
    console.log('Deleting comment:', commentId, 'slug:', slug.value)
    await commentsStore.deleteComment(slug.value, commentId)
    console.log('Comment deleted')
  } catch (error: any) {
    console.error('Failed to delete comment:', error)
    if (error.errors) {
      alert(error.errors.body?.[0] || 'Failed to delete comment')
    }
  }
}

function isCommentAuthor(comment: Comment): boolean {
  return currentUser.value?.username === comment.author.username
}

watch(slug, () => {
  loadArticle()
  loadComments()
})

onMounted(() => {
  loadArticle()
  loadComments()
})

onUnmounted(() => {
  commentsStore.clearComments()
})
</script>

<template>
  <div class="article-page">
    <div v-if="loading" class="container page">
      <p>Loading...</p>
    </div>

    <template v-else-if="article">
      <div class="banner">
        <div class="container">
          <h1>{{ article.title }}</h1>
          <div class="article-meta">
            <a :href="`/profile/${article.author.username}`">
              <img :src="getAuthorImage(article.author.image)" :alt="article.author.username" />
            </a>
            <div class="info">
              <a :href="`/profile/${article.author.username}`" class="author">
                {{ article.author.username }}
              </a>
              <span class="date">{{ formatDate(article.createdAt) }}</span>
            </div>

            <button
              v-if="isLoggedIn && !isAuthor"
              class="btn btn-sm btn-outline-secondary"
              @click="toggleFollow"
            >
              <i class="ion-plus-round"></i>
              {{ article.author.following ? 'Unfollow' : 'Follow' }} {{ article.author.username }}
            </button>
            &nbsp;&nbsp;

            <button
              v-if="isLoggedIn"
              class="btn btn-sm btn-outline-primary"
              :class="{ active: article.favorited }"
              @click="toggleFavorite"
            >
              <i class="ion-heart"></i>
              {{ article.favorited ? 'Unfavorite' : 'Favorite' }} Post
              <span class="counter">({{ article.favoritesCount }})</span>
            </button>

            <template v-if="isAuthor">
              &nbsp;&nbsp;
              <a :href="`/editor/${article.slug}`" class="btn btn-sm btn-outline-secondary">
                <i class="ion-edit"></i> Edit Article
              </a>
              <button class="btn btn-sm btn-outline-danger" @click="deleteArticle">
                <i class="ion-trash-a"></i> Delete Article
              </button>
            </template>
          </div>
        </div>
      </div>

      <div class="container page">
        <div class="row article-content">
          <div class="col-md-12" v-html="renderedBody"></div>
        </div>

        <ul class="tag-list">
          <li v-for="tag in article.tagList" :key="tag" class="tag-default tag-pill tag-outline">
            {{ tag }}
          </li>
        </ul>

        <hr />

        <div class="article-actions">
          <div class="article-meta">
            <a :href="`/profile/${article.author.username}`">
              <img :src="getAuthorImage(article.author.image)" :alt="article.author.username" />
            </a>
            <div class="info">
              <a :href="`/profile/${article.author.username}`" class="author">
                {{ article.author.username }}
              </a>
              <span class="date">{{ formatDate(article.createdAt) }}</span>
            </div>

            <button
              v-if="isLoggedIn && !isAuthor"
              class="btn btn-sm btn-outline-secondary"
              @click="toggleFollow"
            >
              <i class="ion-plus-round"></i>
              {{ article.author.following ? 'Unfollow' : 'Follow' }} {{ article.author.username }}
            </button>
            &nbsp;&nbsp;

            <button
              v-if="isLoggedIn"
              class="btn btn-sm btn-outline-primary"
              :class="{ active: article.favorited }"
              @click="toggleFavorite"
            >
              <i class="ion-heart"></i>
              {{ article.favorited ? 'Unfavorite' : 'Favorite' }} Article
              <span class="counter">({{ article.favoritesCount }})</span>
            </button>
          </div>
        </div>

        <div class="row">
          <div class="col-xs-12 col-md-8 offset-md-2">
            <form v-if="isLoggedIn" class="card comment-form" @submit.prevent="addComment">
              <div class="card-block">
                <textarea
                  v-model="commentBody"
                  class="form-control"
                  placeholder="Write a comment..."
                  rows="3"
                ></textarea>
              </div>
              <div class="card-footer">
                <img
                  v-if="currentUser?.image"
                  :src="getAuthorImage(currentUser.image)"
                  class="comment-author-img"
                />
                <button class="btn btn-sm btn-primary" type="submit">Post Comment</button>
              </div>
            </form>

            <div v-if="commentsLoading" class="article-preview">
              <p>Loading comments...</p>
            </div>

            <div v-else-if="comments.length === 0" class="article-preview">
              <p>No comments yet.</p>
            </div>

            <div v-else>
              <div v-for="comment in comments" :key="comment.id" class="card">
                <div class="card-block">
                  <p class="card-text">{{ comment.body }}</p>
                </div>
                <div class="card-footer">
                  <a :href="`/profile/${comment.author.username}`" class="comment-author">
                    <img :src="getAuthorImage(comment.author.image)" class="comment-author-img" />
                  </a>
                  &nbsp;
                  <a :href="`/profile/${comment.author.username}`" class="comment-author">
                    {{ comment.author.username }}
                  </a>
                  <span class="date-posted">{{ formatDate(comment.createdAt) }}</span>

                  <span v-if="isCommentAuthor(comment)" class="mod-options">
                    <i class="ion-trash-a" @click="deleteComment(comment.id)"></i>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>
