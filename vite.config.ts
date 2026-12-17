import tailwindcss from '@tailwindcss/vite'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import viteReact from '@vitejs/plugin-react'
import { nitro } from 'nitro/vite'
import { defineConfig } from 'vite'
import { getSlugs } from './src/data/index.ts'

export default defineConfig({
  server: {
    port: 3000,
    watch: {
      ignored: ['**/.output/**', '**/.amplify-hosting/**', '**/test-results/**', '**/playwright-report/**'],
    },
  },
  envPrefix: ['VITE_', 'NEXT_PUBLIC_'],
  resolve: {
    tsconfigPaths: true,
  },
  plugins: [
    tailwindcss(),
    tanstackStart({
      srcDirectory: 'src',
      prerender: {
        enabled: true,
        autoStaticPathsDiscovery: true,
        crawlLinks: false,
        failOnError: true,
        retryCount: 2,
      },
      pages: getSlugs().flatMap((slug) => [
        { path: `/${slug}`, prerender: { enabled: true } },
        { path: `/${slug}/malla`, prerender: { enabled: true } },
      ]),
    }),
    viteReact({ compiler: true }),
    nitro({
      preset: 'aws_amplify',
      awsAmplify: { runtime: 'nodejs24.x' },
    }),
  ],
})
