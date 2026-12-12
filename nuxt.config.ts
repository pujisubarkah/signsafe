import tailwindcss from '@tailwindcss/vite'

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: false },

  modules: ['@nuxt/fonts'],

  fonts: {
    families: [
      { name: 'Plus Jakarta Sans', provider: 'google', weights: [400, 500, 600, 700, 800] },
      { name: 'Source Serif 4', provider: 'google', weights: [400, 500, 600, 700] },
      { name: 'IBM Plex Mono', provider: 'google', weights: [400, 500, 600, 700] },
      { name: 'Caveat', provider: 'google', weights: [500, 600, 700] },
      { name: 'Noto Sans Devanagari', provider: 'google', weights: [400, 500, 600, 700] }
    ]
  },

  css: ['~/assets/css/main.css'],

  vite: {
    plugins: [tailwindcss()]
  },

  runtimeConfig: {
    geminiApiKey: process.env.GEMINI_API_KEY || '',
    geminiModel: process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite',
    public: {
      appName: 'SignSafe'
    }
  },

  app: {
    head: {
      htmlAttrs: {
        lang: 'en'
      },
      title: 'SignSafe — Understand your employment contract in plain words',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        {
          name: 'description',
          content:
            'Turn dense employment contracts into plain-language summaries with highlighted quotes, deadlines, amounts, risky-term warnings, and quote-backed Q&A in English, Indonesian, Hindi, and Javanese.'
        }
      ]
    }
  },

  nitro: {
    vercel: {
      functions: {
        maxDuration: 60
      }
    },
    routeRules: {
      '/api/**': {
        cors: false
      }
    }
  }
})
