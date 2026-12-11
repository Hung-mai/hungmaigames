import { defineConfig, type Plugin } from 'vite'
import { fileURLToPath } from 'node:url'
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'

const root = fileURLToPath(new URL('.', import.meta.url))

// Chỉ dùng khi chạy dev: trang gallery gửi ảnh PNG (ảnh bìa, icon, ảnh màn hình) để lưu vào art/, art/covers, art/icons, art/screens.
function saveArt(): Plugin {
  return {
    name: 'save-art',
    configureServer(server) {
      server.middlewares.use('/__save', (req, res) => {
        const url = new URL(req.url ?? '', 'http://localhost')
        const name = (url.searchParams.get('name') ?? '').replace(/[^a-zA-Z0-9_./-]/g, '')
        if (req.method !== 'POST' || !/^((covers|icons|screens)\/)?[a-z0-9_-]+\.png$/i.test(name)) {
          res.statusCode = 400
          res.end('bad request')
          return
        }
        const chunks: Buffer[] = []
        req.on('data', (c: Buffer) => chunks.push(c))
        req.on('end', () => {
          const file = resolve(root, 'art', name)
          mkdirSync(dirname(file), { recursive: true })
          writeFileSync(file, Buffer.concat(chunks))
          res.end('ok')
        })
      })
    },
  }
}

export default defineConfig({
  base: './',
  plugins: [saveArt()],
  server: { port: 5173, strictPort: true },
  build: {
    rollupOptions: {
      input: { main: resolve(root, 'index.html'), gallery: resolve(root, 'gallery.html') },
    },
  },
})
