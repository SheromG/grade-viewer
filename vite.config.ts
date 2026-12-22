import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import { BUILD_DIRECTORY } from './src/server/config/constants.ts'
import { createTemporarySessionSecret } from './src/server/config/environment.ts'
import { API_PREFIX, createHttpServer } from './src/server/http/createHttpServer.ts'
import { connectDataStore } from './src/server/storage/connectDataStore.ts'

const PRIVATE_FILES = ['**/secrets/**', '.env', '.env.*', '*.{crt,pem}', '**/.git/**']

function apiPlugin(): Plugin {
  return {
    name: 'grades-api',
    configureServer({ middlewares }) {
      const api = createHttpServer({
        store: connectDataStore(),
        publicDirectory: BUILD_DIRECTORY,
        sessionSecret: createTemporarySessionSecret(),
      })
      middlewares.use((request, response, next) => {
        if (request.url?.startsWith(API_PREFIX)) api.emit('request', request, response)
        else next()
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), apiPlugin()],
  server: { fs: { deny: PRIVATE_FILES } },
})
