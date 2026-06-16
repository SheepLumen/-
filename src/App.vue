<script setup lang="ts">
import { RouterView, useRouter } from 'vue-router'
import { storeToRefs } from 'pinia'
import { useAuthStore } from './stores/auth'

const router = useRouter()
const authStore = useAuthStore()
const { user, isAuthenticated } = storeToRefs(authStore)

function logout() {
  authStore.logout()
  router.push('/')
}
</script>

<template>
  <div>
    <nav class="navbar navbar-light">
      <div class="container">
        <a class="navbar-brand" href="/">conduit</a>
        <ul class="nav navbar-nav pull-xs-right">
          <li class="nav-item">
            <a class="nav-link" href="/">Home</a>
          </li>
          <template v-if="isAuthenticated">
            <li class="nav-item">
              <a class="nav-link" href="/editor"> <i class="ion-compose"></i>&nbsp;New Article </a>
            </li>
            <li class="nav-item">
              <a class="nav-link" href="/settings"> <i class="ion-gear-a"></i>&nbsp;Settings </a>
            </li>
            <li class="nav-item">
              <a class="nav-link" :href="`/profile/${user?.username}`">
                <img v-if="user?.image" :src="user.image" class="user-pic" />
                <img v-else src="/default-avatar.svg" class="user-pic" />
                {{ user?.username }}
              </a>
            </li>
          </template>
          <template v-else>
            <li class="nav-item">
              <a class="nav-link" href="/login">Sign in</a>
            </li>
            <li class="nav-item">
              <a class="nav-link" href="/register">Sign up</a>
            </li>
          </template>
        </ul>
      </div>
    </nav>

    <RouterView />

    <footer>
      <div class="container">
        <a href="/" class="logo-font">conduit</a>
        <span class="attribution">
          An interactive learning project. Code &amp; design licensed under MIT.
        </span>
      </div>
    </footer>
  </div>
</template>

<style>
/* Custom styles - most styles are in src/assets/styles.css */
</style>
