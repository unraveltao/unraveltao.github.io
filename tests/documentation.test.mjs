import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const read = path => readFileSync(join(root, path), 'utf8')
const docs = readdirSync(join(root, 'docs'), { recursive: true }).filter(path => path.endsWith('.md'))

test('project documentation links point to local files or directories', () => {
  const missing = []
  for (const file of ['README.md', 'AGENTS.md', 'GLOSSARY.md', 'tests/README.md', ...docs.map(d => join('docs', d))]) {
    const text = read(file).replace(/^```[^\n]*\n[\s\S]*?^```\s*$/gm, '').replace(/`[^`\n]*`/g, '')
    for (const [, href] of text.matchAll(/(?:\]\(|(?:src|href)=")([^"\s)]+)/g)) {
      const target = href.split(/[?#]/)[0]
      if (!target || /^(?:[a-z]+:|\/)/i.test(target)) continue
      if (!existsSync(resolve(root, dirname(file), decodeURIComponent(target)))) missing.push(`${file} → ${target}`)
    }
  }
  assert.deepEqual(missing, [])
})

test('the decision log lists every numbered ADR', () => {
  const index = read('docs/06-Decision-Log.md')
  for (const file of readdirSync(join(root, 'docs/adr'))) {
    if (/^\d{4}-.+\.md$/.test(file)) assert.ok(index.includes(`](./adr/${file})`), 'Unlisted ADR: ' + file)
  }
})
