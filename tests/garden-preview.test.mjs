import { test } from 'node:test'
import assert from 'node:assert/strict'
import { gardenCatalog, gardenHome } from '../scripts/garden-preview.mjs'

test('Garden includes only prerendered public content and keeps canonical URLs', () => {
  const base = { title: 'Writing', summary: 'A public summary', category: 'thinking', tags: [], html: '<p>Public</p>' }
  const posts = [
    { ...base, slug: 'older', date: '2026-12-13T00:00:00.000Z', raw: 'not for this index' },
    { ...base, slug: 'newer', date: '2026-12-14T00:00:00.000Z' },
    { ...base, slug: 'draft', date: '2026-12-14T00:00:00.000Z', html: 'PRIVATE_SENTINEL' },
    { ...base, slug: 'future', date: '2099-12-31T00:00:00.000Z', html: 'FUTURE_SENTINEL' },
    { ...base, slug: '../outside', date: '2026-12-14T00:00:00.000Z', html: 'INVALID_SENTINEL' },
  ]
  const projects = [
    { slug: 'first-project', name: 'First', order: 1, html: '<p>First</p>' },
    { slug: 'last-project', name: 'Last', order: 3, html: '<p>Last</p>' },
    { slug: 'draft', name: 'Private', html: 'PRIVATE_SENTINEL' },
  ]
  const catalog = gardenCatalog({
    posts, projects, categories: { thinking: { name: 'Thinking' } },
    isPrerendered: (_, slug) => !['draft', 'future'].includes(slug),
  })
  assert.deepEqual(catalog.posts.map(p => p.url), ['/posts/newer/', '/posts/older/'])
  assert.equal(catalog.posts[0].date, '2026-12-14')
  assert.deepEqual(catalog.projects.map(p => p.url), ['/projects/first-project/', '/projects/last-project/'])
  assert.deepEqual(catalog.projects[0].stack, [])
  assert.doesNotMatch(JSON.stringify(catalog), /SENTINEL|not for this index/)
})

test('the default home keeps public metadata and uses Garden assets without redirecting', () => {
  const template = '<html><head><meta name="robots" content="noindex,nofollow"><script src="./app.js"></script></head><body><a href="#/writing/">Writing</a></body></html>'
  const prerender = '<html><head><meta name="description" content="Public blog"><meta property="og:title" content="Blog"><script src="/assets/old.js"></script></head><body>OLD</body></html>'
  const html = gardenHome(template, prerender)
  assert.match(html, /name="description" content="Public blog"/)
  assert.match(html, /property="og:title"/)
  assert.match(html, /src="\/garden\/app.js"/)
  assert.match(html, /href="#\/writing\/"/)
  assert.match(html, /<noscript>/)
  assert.doesNotMatch(html, /noindex|old.js|>OLD</)
})
