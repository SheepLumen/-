# 认证功能分析报告

> 分析日期: 2026-03-19
> 分析者: Claude

## 1. 功能概述

认证功能包括：

- **登录**: 用户使用邮箱和密码登录
- **注册**: 新用户注册账号
- **登出**: 清除登录状态
- **设置**: 更新用户信息
- **状态持久化**: 刷新页面后保持登录状态

## 2. 核心实现

### 2.1 状态层 (`src/stores/auth.ts`)

```typescript
interface AuthState {
  user: User | null
  token: string
}

// Token持久化到localStorage
state: (): AuthState => ({
  user: null,
  token: localStorage.getItem('token') || '',
})

// 登录
async login(email: string, password: string) {
  const { user } = await api.login({ email, password })
  this.user = user
  this.token = user.token || ''
  localStorage.setItem('token', user.token || '')
  localStorage.setItem('user', JSON.stringify(user))
}

// 注册
async register(username: string, email: string, password: string) {
  const { user } = await api.register({ username, email, password })
  this.user = user
  this.token = user.token || ''
  localStorage.setItem('token', user.token || '')
  localStorage.setItem('user', JSON.stringify(user))
}

// 登出
logout() {
  this.user = null
  this.token = ''
  localStorage.removeItem('token')
  localStorage.removeItem('user')
}

// 初始化认证状态
initAuth() {
  const userStr = localStorage.getItem('user')
  if (userStr && this.token) {
    this.user = JSON.parse(userStr)
  }
}
```

### 2.2 视图层

#### 登录页 (`src/views/Login.vue`)

```typescript
async function handleSubmit() {
  errors.value = []
  loading.value = true
  try {
    await authStore.login(email.value, password.value)
    router.push('/') // 登录成功后跳转到首页
  } catch (error: any) {
    errors.value = error.errors?.body || ['Login failed']
  } finally {
    loading.value = false
  }
}
```

#### 注册页 (`src/views/Register.vue`)

```typescript
async function handleSubmit() {
  errors.value = []
  loading.value = true
  try {
    await authStore.register(username.value, email.value, password.value)
    router.push('/') // 注册成功后跳转到首页
  } catch (error: any) {
    errors.value = error.errors?.body || ['Registration failed']
  } finally {
    loading.value = false
  }
}
```

#### 设置页 (`src/views/Settings.vue`)

```typescript
async function handleSubmit() {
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
}

function logout() {
  authStore.logout()
  router.push('/')
}
```

### 2.3 API层 (`src/api/index.ts`)

```typescript
// 登录
login: (data: { email: string; password: string }) =>
  request<{ user: User }>('/users/login', {
    method: 'POST',
    body: JSON.stringify({ user: data }),
  }),

// 注册
register: (data: { username: string; email: string; password: string }) =>
  request<{ user: User }>('/users', {
    method: 'POST',
    body: JSON.stringify({ user: data }),
  }),

// 获取当前用户
getCurrentUser: () => request<{ user: User }>('/user'),

// 更新用户
updateUser: (data: Partial<User>) =>
  request<{ user: User }>('/user', {
    method: 'PUT',
    body: JSON.stringify({ user: data }),
  }),
```

### 2.4 Token自动注入

```typescript
async function request<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
  const token = localStorage.getItem('token')

  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(!options.skipAuth && token && { Authorization: `Token ${token}` }),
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
  // ...
}
```

## 3. 数据流图

### 3.1 登录时序图

```plantuml
@startuml
actor User
participant "Login.vue" as View
participant "authStore" as Store
participant "API Layer" as API
participant "Backend" as Backend

User -> View : 输入邮箱、密码
User -> View : 点击登录按钮
View -> Store : login(email, password)
Store -> API : api.login({ email, password })
API -> Backend : POST /api/users/login
Backend -> Backend : 验证用户
Backend -> API : { user: { token, username, ... } }
API -> Store : 更新 user 和 token
Store -> Store : localStorage.setItem('token', ...)
Store -> Store : localStorage.setItem('user', ...)
Store --> View : 登录成功
View -> View : router.push('/')
@enduml
```

### 3.2 页面刷新时状态恢复

```plantuml
@startuml
participant "Browser"
participant "authStore" as Store

Browser -> Browser : 页面加载
Browser -> Store : initAuth()
Store -> Store : token = localStorage.getItem('token')
alt Token存在
    Store -> Store : user = JSON.parse(localStorage.getItem('user'))
    Store -> Browser : 保持登录状态
else Token不存在
    Store -> Browser : 未登录状态
end
@enduml
```

### 3.3 认证状态流转

```plantuml
@startuml
state "未登录" as LoggedOut
state "登录中" as LoggingIn
state "已登录" as LoggedIn
state "登出中" as LoggingOut

[*] --> LoggedOut
LoggedOut --> LoggingIn : 点击登录
LoggingIn --> LoggedIn : 登录成功
LoggingIn --> LoggedOut : 登录失败
LoggedIn --> LoggingOut : 点击登出
LoggingOut --> LoggedOut : 清除token

LoggedIn --> LoggedOut : Token过期(401)
@enduml
```

### 3.4 全局导航栏状态

```mermaid
flowchart TD
    A[App.vue 导航栏] --> B{isAuthenticated?}
    B -->|true| C[已登录状态]
    C --> D[New Article]
    C --> E[Settings]
    C --> F[用户头像+用户名]
    B -->|false| G[未登录状态]
    G --> H[Sign in]
    G --> I[Sign up]
```

### 3.5 Token自动注入流程

```mermaid
flowchart TD
    A[API请求] --> B{需要认证?}
    B -->|是| C{Token存在?}
    C -->|是| D[添加Authorization头]
    C -->|否| E[不带Token发送]
    B -->|否| F[跳过认证]
    D --> G[发送请求]
    E --> G
    F --> G
    G --> H{响应401?}
    H -->|是| I[清除localStorage]
    I --> J[跳转登录页]
    H -->|否| K[返回响应数据]
```

## 4. 关键代码

### 4.1 Token持久化策略

```typescript
// 1. 登录时保存
localStorage.setItem('token', user.token || '')
localStorage.setItem('user', JSON.stringify(user))

// 2. 页面加载时恢复
const token = localStorage.getItem('token')
const userStr = localStorage.getItem('user')
if (token && userStr) {
  this.user = JSON.parse(userStr)
  this.token = token
}

// 3. 登出时清除
localStorage.removeItem('token')
localStorage.removeItem('user')
```

### 4.2 401自动重定向

```typescript
if (response.status === 401) {
  localStorage.removeItem('token')
  localStorage.removeItem('user')
  window.location.href = '/login'
  throw new Error('Unauthorized')
}
```

## 5. 路由权限控制

```typescript
// 路由配置中标记需要认证的页面
{
  path: '/settings',
  name: 'settings',
  component: Settings,
  meta: { requiresAuth: true }
}
```

注：当前代码中路由守卫未完整实现，建议添加：

```typescript
router.beforeEach((to, from, next) => {
  if (to.meta.requiresAuth && !localStorage.getItem('token')) {
    next('/login')
  } else {
    next()
  }
})
```

## 6. 总结

### 实现亮点

| 特性            | 实现方式                              |
| --------------- | ------------------------------------- |
| **Token持久化** | localStorage 存储 token 和 user       |
| **自动注入**    | API层统一在请求头添加 Authorization   |
| **状态恢复**    | Store初始化时从localStorage读取       |
| **401处理**     | API层自动清除状态并重定向登录页       |
| **错误处理**    | 统一捕获error.errors.body显示错误信息 |

### 可优化点

1. **路由守卫**: 当前未实现 `requiresAuth` 守卫，建议添加
2. **Token刷新**: JWT过期时需要刷新机制
3. **加密存储**: Token可考虑加密存储在localStorage
4. **记住密码**: 可增加"记住我"功能延长token有效期

### 相关文件

| 文件                     | 作用         |
| ------------------------ | ------------ |
| `src/stores/auth.ts`     | 认证状态管理 |
| `src/views/Login.vue`    | 登录页面     |
| `src/views/Register.vue` | 注册页面     |
| `src/views/Settings.vue` | 用户设置页面 |
| `src/App.vue`            | 全局导航栏   |
| `src/api/index.ts`       | API请求封装  |
| `src/router/index.ts`    | 路由配置     |
