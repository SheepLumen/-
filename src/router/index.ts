import { createRouter, createWebHistory } from 'vue-router'
import Home from '@/views/Home.vue'
import Login from '@/views/Login.vue'
import Register from '@/views/Register.vue'
import Settings from '@/views/Settings.vue'
import Editor from '@/views/Editor.vue'
import Article from '@/views/Article.vue'
import Profile from '@/views/Profile.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'home', component: Home },
    { path: '/login', name: 'login', component: Login },
    { path: '/register', name: 'register', component: Register },
    { path: '/settings', name: 'settings', component: Settings, meta: { requiresAuth: true } },
    { path: '/editor', name: 'editor', component: Editor, meta: { requiresAuth: true } },
    { path: '/editor/:slug', name: 'editor-edit', component: Editor, meta: { requiresAuth: true } },
    { path: '/article/:slug', name: 'article', component: Article },
    { path: '/profile/:username', name: 'profile', component: Profile },
    { path: '/profile/:username/favorites', name: 'profile-favorites', component: Profile },
  ],
})

router.beforeEach(async (to) => {
  const { useAuthStore } = await import('@/stores/auth')
  const authStore = useAuthStore()

  if (to.name === 'login' || to.name === 'register') {
    return true
  }

  if (!authStore.isAuthenticated) {
    return { name: 'login', query: { redirect: to.fullPath } }
  }

  return true
})

export default router
