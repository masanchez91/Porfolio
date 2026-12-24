import { defineConfig } from 'astro/config'
import tailwind from "@astrojs/tailwind"
import mdx from '@astrojs/mdx'
import react from "@astrojs/react"
import robotsTxt from "astro-robots-txt"

// https://astro.build/config
export default defineConfig({
  integrations: [
    tailwind(),
    react(),
    robotsTxt({
      policy: [
        {
          userAgent: '*',
          allow: '/',
        }
      ],
      sitemap: true,
      host: 'https://holy-code.com'
    }), 
    mdx()
  ],
  output: 'static',
  site: 'https://holy-code.com/',
  image: {
    service: {
      entrypoint: 'astro/assets/services/noop'
    }
  },
  trailingSlash: 'ignore',
  build: {
    format: 'directory'
  },
  markdown: {
    shikiConfig: {
      theme: 'dark-plus',
      wrap: true,
      transformers: []
    },
    remarkPlugins: [],
    rehypePlugins: []
  },
  i18n: {
    defaultLocale: 'es',
    locales: ['es', 'en'],
    routing: {
      prefixDefaultLocale: true
    }
  },
  server: {
    port: 3000,
    host: false
  },
  vite: {
    optimizeDeps: {
      include: ['@astrojs/mdx']
    },
    build: {
      assetsInlineLimit: (filePath) => {
        if (/\.(woff2?|ttf|otf|eot)$/i.test(filePath)) return false
      }
    }
  }
})
