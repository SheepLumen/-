import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vitest/config'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  test: {
    environment: 'happy-dom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.{test,spec}.{js,mjs,cjs,ts,mts,cts,jsx,tsx}'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      include: ['src/**/*.ts', 'src/**/*.vue'],
      exclude: [
        'src/test/**',
        'src/**/*.d.ts',
        'src/main.ts',
        'src/assets/**',
        'src/**/*.stories.ts',
        'src/views/**',
        'src/components/**',
      ],
      thresholds: {
        lines: 75,
        functions: 75,
        branches: 40,
        statements: 75,
      },
    },
  },
  esbuild: {
    target: 'es2020',
  },
  // Use the test tsconfig
  define: {
    'import.meta.vitest': 'undefined',
  },
})
