// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  modules: [
    '@nuxt/eslint',
    '@nuxt/ui',
    '@sidebase/nuxt-auth',
    '@nuxthub/core'
  ],

  devtools: {
    enabled: true
  },

  css: ['~/assets/css/main.css'],

  ui: {
    eslint: {
      rules: {
        'no-unknown-classes': 'error',
        'no-conflicting-classes': 'error',
        'no-palette-colors': 'error'
      }
    }
  },

  runtimeConfig: {
    public: {
      apiBase: process.env.API_BASE || '/api'
    },
    apiSecret: process.env.API_SECRET || 'default_secret',
    baseURL: process.env.BASE_URL || '/api/auth'
  },

  routeRules: {
    '/': { prerender: true }
  },

  compatibilityDate: '2026-06-30',

  nitro: {
    experimental: {
      tasks: true
    }
  },

  hub: {
    db: {
      dialect: 'mysql',
      connection: {
        connectionString: process.env.DATABASE_URL,
        allowPublicKeyRetrieval: true
        // ssl: {
        //   rejectUnauthorized: true,
        //   servicePublicKey: process.env.DATABASE_SSL_SERVICE_PUBLIC_KEY
        // }
      },
      casing: 'snake_case'
    }
  },

  auth: {
    isEnabled: true,
    disableServerSideAuth: false,
    globalAppMiddleware: true,
    originEnvKey: 'AUTH_ORIGIN',
    baseURL: '/api/auth',
    provider: {
      type: 'local',
      pages: {
        login: 'users/login'
      },
      session: {
        dataType: {
          id: 'number',
          name: 'string',
          email: 'string'
        },
        dataResponsePointer: '/user'
      },
      endpoints: {
        signIn: { path: '/login', method: 'post' },
        signOut: { path: '/logout', method: 'post' },
        signUp: { path: '/register', method: 'post' },
        getSession: { path: '/session', method: 'get' }
      },
      token: {
        signInResponseTokenPointer: '/token',
        type: 'Bearer',
        cookieName: 'auth.token',
        headerName: 'Authorization',
        maxAgeInSeconds: 60 * 60 * 24 * 7, // 1 week
        sameSiteAttribute: 'lax',
        cookieDomain: '',
        secureCookieAttribute: false,
        httpOnlyCookieAttribute: false
      }
      // refresh: {
      //   isEnabled: true,
      //   endpoint: { path: '/refresh', method: 'post' },
      //   refreshOnlyToken: true,
      //   token: {
      //     signInResponseRefreshTokenPointer: '/refresh-token',
      //     refreshResponseTokenPointer: '',
      //     refreshRequestTokenPointer: '/refresh-token',
      //     cookieName: 'auth.token',
      //     maxAgeInSeconds: 60 * 60 * 24 * 7, // 1 week
      //     sameSiteAttribute: 'lax',
      //     secureCookieAttribute: false,
      //     cookieDomain: 'sidebase.io',
      //     httpOnlyCookieAttribute: false
      //   }
      // }
    },
    sessionRefresh: {
      enablePeriodically: 60 * 1000,
      enableOnWindowFocus: true
    }
  },

  eslint: {
    config: {
      stylistic: {
        commaDangle: 'never',
        braceStyle: '1tbs'
      }
    }
  }
})
