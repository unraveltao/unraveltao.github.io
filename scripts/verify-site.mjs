// Check the files that will actually be uploaded. The prerendered directories
// are authoritative here, so this check never implements a second date filter.
import assert from 'node:assert/strict'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { checkRenderedPost } from './lib/rendered-post-rules.mjs'

const root = fileURLToPath(new URL('../build/client/', import.meta.url))
const site = JSON.parse(readFileSync(new URL('../app/lib/site.json', import.meta.url), 'utf8'))
const absolute = path => new URL(path, site.url).href
const read = path => readFileSync(join(root, path), 'utf8')
const present = path => {
  const file = statSync(join(root, path), { throwIfNoEntry: false })
  assert.ok(file?.isFile() && file.size > 0, `Missing or empty build/client/${path}`)
}

const home = read('index.html')
assert.ok(home.includes('src="/garden/app.js"'), 'Missing Garden script on homepage')
assert.ok(home.includes('document.documentElement.dataset.theme'), 'Missing synchronous theme initialization')
assert.ok(home.includes(`rel="canonical" href="${absolute('/')}"`), 'Incorrect home canonical')
assert.doesNotMatch(home, /<meta[^>]*noindex/i)
assert.match(read('garden/index.html'), /<meta[^>]*noindex/i)
for (const name of ['app.js', 'style.css', 'sound.js', 'journals.js', 'garden.js', 'workshop.js', 'sky.bin',
  'spring.webp', 'summer.webp', 'autumn.webp', 'winter.webp', 'geeker.webp', 'hacker.webp']) {
  present('garden/' + name)
}
for (const name of ['404.html', 'rss.xml', 'sitemap-index.xml', 'sitemap-0.xml']) present(name)

const catalog = JSON.parse(read('garden/content.json'))
assert.deepEqual(Object.keys(catalog).sort(), ['categories', 'posts', 'projects'], 'Unexpected Garden content collections')
const sitemap = new Set(Array.from(read('sitemap-0.xml').matchAll(/<loc>([^<]+)<\/loc>/g), m => m[1]))
assert.ok(sitemap.has(absolute('/')) && !sitemap.has(absolute('/garden/')), 'Check the sitemap home entry')
for (const section of ['posts', 'projects']) {
  const pages = readdirSync(join(root, section), { withFileTypes: true })
    .filter(entry => entry.isDirectory()).map(entry => `/${section}/${entry.name}/`).sort()
  assert.deepEqual(catalog[section].map(item => item.url).sort(), pages, `Garden differs from /${section}/ output`)
  for (const item of catalog[section]) {
    assert.equal(item.url, `/${section}/${item.slug}/`)
    const url = absolute(item.url)
    assert.ok(sitemap.has(url), `Missing sitemap entry for ${url}`)
    const html = read(item.url + 'index.html')
    assert.ok(html.includes(`rel="canonical" href="${url}"`), `Incorrect canonical for ${url}`)
    // Dropping the link while inlining CSS broke hydration on direct visits.
    const styles = Array.from(html.matchAll(/<link rel="stylesheet" href="(\/assets\/[^"]+\.css)"/g))
    assert.ok(styles.length, `Missing hydration stylesheet link on ${item.url}`)
    for (const [, href] of styles) present(href.slice(1))
  }
}

// Synthetic pagination fixtures belong only to the React development server.
for (const file of readdirSync(join(root, 'assets'), { recursive: true, withFileTypes: true })) {
  if (!file.isFile() || !file.name.endsWith('.js')) continue
  const js = readFileSync(join(file.parentPath, file.name), 'utf8')
  assert.doesNotMatch(js, /Pagination preview article|Temporary preview data: 30 entries/,
    `Development pagination fixture shipped in ${file.name}`)
}
assert.doesNotMatch(read('posts/index.html'), /Pagination preview article|Temporary preview data: 30 entries/)

const renderedPosts = JSON.parse(readFileSync(new URL('../.velite/posts.json', import.meta.url), 'utf8'))
const readTarget = file => {
  const target = join(root, file)
  if (!statSync(target, { throwIfNoEntry: false })?.isFile()) return undefined
  return file.endsWith('.html') ? readFileSync(target, 'utf8') : ''
}
const publishedSlugs = new Set(catalog.posts.map(post => post.slug))
const bodyProblems = renderedPosts.filter(post => publishedSlugs.has(post.slug))
  .flatMap(post => checkRenderedPost(post.html, '/posts/' + post.slug + '/', site.url, readTarget))
assert.equal(bodyProblems.length, 0, bodyProblems.join('\n'))
const feed = Array.from(read('rss.xml').matchAll(/<item>[\s\S]*?<link>([^<]+)<\/link>/g), m => m[1])
assert.deepEqual(feed, catalog.posts.slice(0, 20).map(post => absolute(post.url)), 'RSS differs from the latest published posts')
console.log(`Verified Garden, ${catalog.posts.length} posts, ${catalog.projects.length} projects and ${feed.length} feed items`)
