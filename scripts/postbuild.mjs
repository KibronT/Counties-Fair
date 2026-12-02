// Copy dist/index.html to dist/404.html so static hosts (e.g. GitHub Pages)
// serve the app for deep links such as /directory/some-organization.
import { copyFileSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'

const dist = resolve(process.cwd(), 'dist')
const index = resolve(dist, 'index.html')
if (existsSync(index)) {
  copyFileSync(index, resolve(dist, '404.html'))
  console.log('Created dist/404.html for client-side routing fallback.')
}
