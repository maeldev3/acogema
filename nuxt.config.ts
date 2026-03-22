export default defineNuxtConfig({
  devtools: { enabled: true },

  modules: [
    '@nuxtjs/supabase',
    '@pinia/nuxt',
    '@nuxtjs/tailwindcss',
  ],

  supabase: {
    redirect: false,
  },

  css: ['~/assets/css/main.css'],

  runtimeConfig: {
    public: {
      appName: 'ACOGEMA',
    }
  },

  // Auto-imports
  imports: {
    dirs: ['stores', 'composables'],
  },

  // TypeScript strict
  typescript: {
    strict: false,
  },
})
