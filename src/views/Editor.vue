<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { api } from '@/api'

const route = useRoute()
const router = useRouter()

const slug = computed(() => route.params.slug as string)
const isEditMode = computed(() => !!slug.value)

const title = ref('')
const description = ref('')
const body = ref('')
const tagInput = ref('')
const tags = ref<string[]>([])
const errors = ref<string[]>([])
const loading = ref(false)

async function loadArticle() {
  if (!slug.value) return

  try {
    const { article } = await api.getArticle(slug.value)
    title.value = article.title
    description.value = article.description
    body.value = article.body
    tags.value = [...article.tagList]
  } catch (error) {
    console.error('Failed to load article:', error)
    router.push('/editor')
  }
}

function addTag(event: KeyboardEvent) {
  if (event.key === 'Enter' && tagInput.value.trim()) {
    event.preventDefault()
    const newTag = tagInput.value.trim()
    if (!tags.value.includes(newTag)) {
      tags.value.push(newTag)
    }
    tagInput.value = ''
  }
}

function removeTag(tag: string) {
  tags.value = tags.value.filter((t) => t !== tag)
}

async function handleSubmit() {
  errors.value = []

  if (!title.value.trim()) {
    errors.value.push('Title is required')
  }
  if (!body.value.trim()) {
    errors.value.push('Body is required')
  }

  if (errors.value.length > 0) return

  loading.value = true

  try {
    const data = {
      title: title.value,
      description: description.value,
      body: body.value,
      tagList: tags.value,
    }

    let articleSlug: string

    if (isEditMode.value) {
      const result = await api.updateArticle(slug.value, data)
      articleSlug = result.article.slug
    } else {
      const result = await api.createArticle(data)
      articleSlug = result.article.slug
    }

    router.push(`/article/${articleSlug}`)
  } catch (error: any) {
    console.error('Save article error:', error)
    if (error.errors) {
      errors.value = error.errors.body || ['Failed to save article']
    } else {
      errors.value = ['Failed to save article']
    }
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadArticle()
})
</script>

<template>
  <div class="editor-page">
    <div class="container page">
      <div class="row">
        <div class="col-md-10 offset-md-1 col-xs-12">
          <ul v-if="errors.length" class="error-messages">
            <li v-for="err in errors" :key="err">{{ err }}</li>
          </ul>
          <form @submit.prevent="handleSubmit">
            <fieldset>
              <fieldset class="form-group">
                <input
                  v-model="title"
                  type="text"
                  class="form-control form-control-lg"
                  placeholder="Article Title"
                  required
                />
              </fieldset>
              <fieldset class="form-group">
                <input
                  v-model="description"
                  type="text"
                  class="form-control"
                  placeholder="What's this article about?"
                />
              </fieldset>
              <fieldset class="form-group">
                <textarea
                  v-model="body"
                  class="form-control"
                  rows="8"
                  placeholder="Write your article (in markdown)"
                  required
                ></textarea>
              </fieldset>
              <fieldset class="form-group">
                <input
                  v-model="tagInput"
                  type="text"
                  class="form-control"
                  placeholder="Enter tags (press Enter)"
                  @keydown="addTag"
                />
                <div class="tag-list">
                  <span v-for="tag in tags" :key="tag" class="tag-default tag-pill">
                    <i class="ion-close-round" @click="removeTag(tag)"></i>
                    {{ tag }}
                  </span>
                </div>
              </fieldset>
              <button
                class="btn btn-lg pull-xs-right btn-primary"
                type="submit"
                :disabled="loading"
              >
                {{ loading ? 'Publishing...' : 'Publish Article' }}
              </button>
            </fieldset>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>
