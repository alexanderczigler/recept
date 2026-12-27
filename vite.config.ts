import adapter from '@sveltejs/adapter-static'
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte'
import { defineConfig } from 'vitest/config'
import { sveltekit } from '@sveltejs/kit/vite'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [
    sveltekit({
      preprocess: vitePreprocess(),
      adapter: adapter({ fallback: '404.html' }),
      // BASE_PATH must be empty or start with '/', e.g. BASE_PATH=/recept
      paths: { base: (process.env.BASE_PATH ?? '') as '' | `/${string}` }
    }),
    tailwindcss()
  ],
  test: { include: ['src/**/*.{test,spec}.{js,ts}'] }
})
