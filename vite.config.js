// Use CommonJS so Vite can load this config in the Actions runner (Node expects CJS)
const fs = require('node:fs')
const path = require('node:path')
const { defineConfig } = require('vite')
const { version } = require('./package.json')

// We set base to the repository path so built assets use /impostor/ on GitHub Pages
module.exports = defineConfig({
  base: '/impostor/',
  define: {
    __APP_VERSION__: JSON.stringify(version)
  },
  plugins: [{
    name: 'version-service-worker',
    closeBundle() {
      const serviceWorkerPath = path.resolve(__dirname, 'dist/sw.js')
      const serviceWorker = fs.readFileSync(serviceWorkerPath, 'utf8')
      const currentCacheName = "const CACHE_NAME = 'impostor-v2';"
      if (!serviceWorker.includes(currentCacheName)) {
        throw new Error('The service worker cache version could not be updated')
      }
      fs.writeFileSync(
        serviceWorkerPath,
        serviceWorker.replace(currentCacheName, `const CACHE_NAME = 'impostor-${version}';`)
      )
    }
  }
  ]
})
