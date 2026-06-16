/// <reference types="vitest" />
import { config } from '@vue/test-utils'
import { createPinia } from 'pinia'
import '@testing-library/jest-dom'
import { setupServer } from 'msw/node'
import { handlers } from './handlers'

// Create MSW server
const server = setupServer(...handlers)

// Start server before all tests
beforeAll(() => server.listen({ onUnhandledRequest: 'error' }))

// Reset handlers after each test
afterEach(() => server.resetHandlers())

// Close server after all tests
afterAll(() => server.close())

// Global test configuration
config.global.plugins = [createPinia()]
