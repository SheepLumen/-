const BASE_URL = 'http://localhost:8080/api'

async function request(endpoint, options = {}) {
  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  })

  const text = await response.text()
  if (!response.ok) {
    throw new Error(`API Error ${response.status}: ${text}`)
  }

  return text ? JSON.parse(text) : {}
}

async function register(username, email, password) {
  return request('/users', {
    method: 'POST',
    body: JSON.stringify({ user: { username, email, password } }),
  })
}

async function login(email, password) {
  return request('/users/login', {
    method: 'POST',
    body: JSON.stringify({ user: { email, password } }),
  })
}

async function createArticle(token, article) {
  return request('/articles', {
    method: 'POST',
    headers: { Authorization: `Token ${token}` },
    body: JSON.stringify({ article }),
  })
}

const TAGS = ['JavaScript', 'Vue', 'React', 'TypeScript', 'Node.js', 'Python', 'Go', 'Rust']

function generateArticle(index, username) {
  const tag = TAGS[index % TAGS.length]
  return {
    title: `${username}'s Article #${index + 1} - ${tag} Tutorial`,
    description: `This is a comprehensive guide about ${tag} for beginners and advanced developers. Article number ${index + 1} by ${username}.`,
    body: `## Introduction to ${tag}\n\nThis is the body content for article #${index + 1}.\n\n### Section 1\n\nContent about ${tag} fundamentals...\n\n### Section 2\n\nMore advanced ${tag} concepts...\n\n### Conclusion\n\nThis concludes our ${tag} tutorial.`,
    tagList: [tag, 'tutorial', `article${index + 1}`],
  }
}

async function main() {
  const users = [
    { username: 'user1', email: 'user1@test.com', password: 'password123' },
    { username: 'user2', email: 'user2@test.com', password: 'password123' },
  ]

  for (const user of users) {
    console.log(`\n=== Processing user: ${user.username} ===`)

    console.log(`Registering ${user.username}...`)
    try {
      await register(user.username, user.email, user.password)
      console.log(`Registered: ${user.username}`)
    } catch (e) {
      if (e.message.includes('username') || e.message.includes('email')) {
        console.log(`User ${user.username} already exists, logging in...`)
      } else {
        console.error(`Registration failed: ${e.message}`)
        continue
      }
    }

    console.log(`Logging in ${user.username}...`)
    const { user: loggedInUser } = await login(user.email, user.password)
    console.log(
      `Logged in: ${loggedInUser.username}, token: ${loggedInUser.token.substring(0, 20)}...`
    )

    console.log(`Creating 30 articles for ${user.username}...`)
    for (let i = 0; i < 30; i++) {
      const article = generateArticle(i, user.username)
      try {
        await createArticle(loggedInUser.token, article)
        process.stdout.write('.')
      } catch (e) {
        console.error(`\nFailed to create article ${i + 1}: ${e.message}`)
      }
    }
    console.log(`\nCompleted ${user.username}: 30 articles created`)
  }

  console.log('\n=== All done! ===')
}

main().catch(console.error)
