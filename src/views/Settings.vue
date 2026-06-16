<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { api } from '@/api'
import type { User } from '@/api'

const router = useRouter()
const authStore = useAuthStore()

const image = ref('')
const username = ref('')
const bio = ref('')
const email = ref('')
const password = ref('')
const errors = ref<string[]>([])
const loading = ref(false)

async function loadUser() {
  try {
    const { user } = await api.getCurrentUser()
    image.value = user.image || ''
    username.value = user.username
    bio.value = user.bio || ''
    email.value = user.email
  } catch (error) {
    console.error('Failed to load user:', error)
  }
}

async function handleSubmit() {
  errors.value = []
  loading.value = true

  try {
    const data: Partial<User> = {
      image: image.value,
      username: username.value,
      bio: bio.value,
      email: email.value,
    }

    if (password.value) {
      data.password = password.value
    }

    await authStore.updateUser(data)
    password.value = ''
    alert('Settings updated successfully!')
  } catch (error: any) {
    if (error.errors) {
      errors.value = error.errors.body || ['Update failed']
    } else {
      errors.value = ['Update failed']
    }
  } finally {
    loading.value = false
  }
}

function logout() {
  authStore.logout()
  router.push('/')
}

onMounted(() => {
  loadUser()
})
</script>

<template>
  <div class="settings-page">
    <div class="container page">
      <div class="row">
        <div class="col-md-6 offset-md-3 col-xs-12">
          <h1 class="text-xs-center">Your Settings</h1>
          <ul v-if="errors.length" class="error-messages">
            <li v-for="err in errors" :key="err">{{ err }}</li>
          </ul>
          <form @submit.prevent="handleSubmit">
            <fieldset>
              <fieldset class="form-group">
                <input
                  v-model="image"
                  class="form-control"
                  type="text"
                  placeholder="URL of profile picture"
                />
              </fieldset>
              <fieldset class="form-group">
                <input
                  v-model="username"
                  class="form-control form-control-lg"
                  type="text"
                  placeholder="Your Name"
                  required
                />
              </fieldset>
              <fieldset class="form-group">
                <textarea
                  v-model="bio"
                  class="form-control form-control-lg"
                  rows="8"
                  placeholder="Short bio about you"
                ></textarea>
              </fieldset>
              <fieldset class="form-group">
                <input
                  v-model="email"
                  class="form-control form-control-lg"
                  type="email"
                  placeholder="Email"
                  required
                />
              </fieldset>
              <fieldset class="form-group">
                <input
                  v-model="password"
                  class="form-control form-control-lg"
                  type="password"
                  placeholder="New Password"
                />
              </fieldset>
              <button
                class="btn btn-lg btn-primary pull-xs-right"
                type="submit"
                :disabled="loading"
              >
                {{ loading ? 'Updating...' : 'Update Settings' }}
              </button>
            </fieldset>
          </form>
          <hr />
          <button class="btn btn-outline-danger" @click="logout">Or click here to logout.</button>
        </div>
      </div>
    </div>
  </div>
</template>
