const BASE_URL = import.meta.env.DEV ? '/api' : 'https://api.realworld.show/api'

interface RequestOptions extends RequestInit {
  skipAuth?: boolean
}

export interface User {
  email: string
  username: string
  bio: string
  image: string
  token?: string
}

export interface Profile {
  username: string
  bio: string
  image: string
  following: boolean
}

export interface Article {
  slug: string
  title: string
  description: string
  body: string
  tagList: string[]
  createdAt: string
  updatedAt: string
  favorited: boolean
  favoritesCount: number
  author: Profile
}

export interface Comment {
  id: number
  body: string
  createdAt: string
  updatedAt: string
  author: Profile
}

async function request<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
  const token = localStorage.getItem('token')

  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(!options.skipAuth && token && { Authorization: `Token ${token}` }),
    ...options.headers,
  }

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers,
  })

  if (response.status === 401) {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    window.location.href = '/login'
    throw new Error('Unauthorized')
  }

  if (response.status === 204) {
    return {} as T
  }

  const text = await response.text()
  if (!text) {
    return {} as T
  }

  if (!response.ok) {
    console.log('API Error response:', response.status, text)
    try {
      throw JSON.parse(text)
    } catch {
      throw { errors: { body: ['Request failed'] } }
    }
  }

  const data = JSON.parse(text) as T
  return data
}

export const api = {
  // 用户认证
  login: (data: { email: string; password: string }) =>
    request<{ user: User }>('/users/login', {
      method: 'POST',
      body: JSON.stringify({ user: data }),
    }),

  register: (data: { username: string; email: string; password: string }) =>
    request<{ user: User }>('/users', {
      method: 'POST',
      body: JSON.stringify({ user: data }),
    }),

  getCurrentUser: () => request<{ user: User }>('/user'),

  updateUser: (data: Partial<User>) =>
    request<{ user: User }>('/user', {
      method: 'PUT',
      body: JSON.stringify({ user: data }),
    }),

  // 用户资料
  getProfile: (username: string) => request<{ profile: Profile }>(`/profiles/${username}`),

  followUser: (username: string) =>
    request<{ profile: Profile }>(`/profiles/${username}/follow`, {
      method: 'POST',
    }),

  unfollowUser: (username: string) =>
    request<{ profile: Profile }>(`/profiles/${username}/follow`, {
      method: 'DELETE',
    }),

  // 文章
  getArticles: (params?: {
    tag?: string
    author?: string
    favorited?: string
    limit?: number
    offset?: number
  }) => {
    const query = params
      ? '?' + new URLSearchParams(params as Record<string, string>).toString()
      : ''
    return request<{ articles: Article[]; articlesCount?: number; count?: number }>(
      `/articles${query}`
    )
  },

  getFeed: (params?: { limit?: number; offset?: number }) => {
    const query = params
      ? '?' + new URLSearchParams(params as Record<string, string>).toString()
      : ''
    return request<{ articles: Article[]; articlesCount?: number; count?: number }>(
      `/articles/feed${query}`
    )
  },

  getArticle: (slug: string) => request<{ article: Article }>(`/articles/${slug}`),

  createArticle: (data: { title: string; description: string; body: string; tagList?: string[] }) =>
    request<{ article: Article }>('/articles', {
      method: 'POST',
      body: JSON.stringify({ article: data }),
    }),

  updateArticle: (slug: string, data: Partial<Article>) =>
    request<{ article: Article }>(`/articles/${slug}`, {
      method: 'PUT',
      body: JSON.stringify({ article: data }),
    }),

  deleteArticle: (slug: string) => request<void>(`/articles/${slug}`, { method: 'DELETE' }),

  // 收藏
  favorite: (slug: string) =>
    request<{ article: Article }>(`/articles/${encodeURIComponent(slug)}/favorite`, {
      method: 'POST',
    }),

  unfavorite: (slug: string) =>
    request<{ article: Article }>(`/articles/${encodeURIComponent(slug)}/favorite`, {
      method: 'DELETE',
    }),

  // 评论
  getComments: (slug: string) => request<{ comments: Comment[] }>(`/articles/${slug}/comments`),

  addComment: (slug: string, body: string) =>
    request<{ comment: Comment }>(`/articles/${slug}/comments`, {
      method: 'POST',
      body: JSON.stringify({ comment: { body } }),
    }),

  deleteComment: (slug: string, id: number) =>
    request<void>(`/articles/${slug}/comments/${id}`, { method: 'DELETE' }),

  // 标签
  getTags: () => request<{ tags: string[] }>('/tags'),
}
