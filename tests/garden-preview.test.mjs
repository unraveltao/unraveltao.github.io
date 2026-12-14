import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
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

test('Garden carries theme initialization and feed discovery into the public shell', () => {
  const html = gardenHome(
    '<head><meta name="robots" content="noindex,nofollow"><link rel="icon" href="data:,"></head>',
    '<head><link rel="alternate" href="/rss.xml"><script>document.documentElement.dataset.theme="winter"</script></head>',
  )
  assert.match(html, /document.documentElement.dataset.theme/)
  assert.match(html, /href="\/rss.xml"/)
})

for (const dark of [true, false]) {
  test((dark ? 'Hacker' : 'Geeker') + ' types, signals, repairs, and releases its keys', () => {
    const source = ['model', 'track'].map(file =>
      readFileSync(new URL('../garden-experience/studio/' + file + '.js', import.meta.url), 'utf8')
    ).join('\n')
    const { build, performanceTrack } = runInNewContext(source + '\n;({ build, performanceTrack })')
    const { keys } = build(dark)
    const events = []
    const track = performanceTrack(keys, dark, (token, pan) => {
      assert.ok(Number.isFinite(pan))
      events.push(token)
    })
    for (let i = 0; i < 1200 && !track.state().done; i++) track.advance(1 / 60)
    assert.deepEqual(events.filter(x => ['Enter', 'alert', 'done'].includes(x)), ['Enter', 'alert', 'Enter', 'done'])
    assert.equal(track.state().line, dark ? 'repair(frame08)' : 'isolate(node07)')
    for (let i = 0; i < 30; i++) track.advance(1 / 60)
    assert.ok(track.motion.every(n => n === 0))
    track.start('signal')
    assert.equal(events.at(-1), 'alert')
    track.start('keys')
    for (let i = 0; i < 360 && !track.state().done; i++) track.advance(1 / 60)
    assert.equal(track.state().line, dark ? 'trace loop' : 'audit flow')
  })
}
