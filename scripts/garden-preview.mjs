import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

const scenes = ['terrain', 'meadow', 'tree', 'bench', 'light', 'viewer']
const files = [
  'index.html', 'app.js', 'journals.js', 'style.css', 'sound.js',
  'sky.bin', 'spring.webp', 'summer.webp', 'autumn.webp', 'winter.webp',
  'geeker.webp', 'hacker.webp', 'atlas.jpg', 'lattice.jpg', 'skills.jpg',
]
const safeSlug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

export function gardenCatalog({ posts, projects, categories, isPrerendered }) {
  const eligible = (section, slug) => safeSlug.test(slug) && isPrerendered(section, slug)
  return {
    categories,
    posts: posts.filter(p => eligible('posts', p.slug))
      .sort((a, b) => b.date.localeCompare(a.date))
      .map(({ slug, title, summary, date, category, tags, html }) => ({
        slug, title, summary, date: date.slice(0, 10), category, tags, html, url: '/posts/' + slug + '/',
      })),
    projects: projects.filter(p => eligible('projects', p.slug))
      .sort((a, b) => (a.order ?? Infinity) - (b.order ?? Infinity) || a.name.localeCompare(b.name, 'zh-CN'))
      .map(({ slug, name, summary, status, stack, repo, docs, demo, html }) => ({
        slug, title: name, summary: summary ?? '', status: status ?? '', stack: stack ?? [], repo, docs, demo,
        html, url: '/projects/' + slug + '/',
      })),
  }
}

// Retain normal prerendered metadata, without loading the old application's
// CSS or JavaScript. Keep a minimal no-script navigation fallback.
export function gardenHome(template, prerendered) {
  const head = prerendered.match(/<head[^>]*>([\s\S]*?)<\/head>/i)?.[1] ?? ''
  const kept = [...head.matchAll(/<meta\s+[^>]+>/gi)]
    .map(([tag]) => tag)
    .filter(tag => /(?:name="(?:description|twitter:[^"]+)"|property="og:[^"]+")/i.test(tag))
    .join('')
  const links = [...head.matchAll(/<link\s+[^>]+>/gi)]
    .map(([tag]) => tag)
    .filter(tag => /rel="(?:alternate|icon|apple-touch-icon|sitemap)"/i.test(tag))
    .join('')
  // Reuse the synchronous theme initialization from app/root.tsx without
  // loading the React bundle or changing the direct routes' hydration.
  const init = [...head.matchAll(/<script>([\s\S]*?)<\/script>/gi)]
    .find(([, body]) => body.includes('document.documentElement.dataset.theme'))?.[1]
  const fallback = '<noscript><p>JavaScript is needed for the interactive garden.</p><p><a href="/posts/">Writing</a> · <a href="/projects/">Projects</a> · <a href="/personal-os/">Personal OS</a></p></noscript>'
  return template
    .replace('<meta name="robots" content="noindex,nofollow">', () => kept + (init ? '<script>(()=>{' + init + '})()</script>' : ''))
    .replace('<link rel="icon" href="data:,">', () => links)
    .replace(/(href|src)="\.\//g, '$1="/garden/')
    .replace('</body>', fallback + '</body>')
}

export async function writeGardenPreview(root, client, existingHtmlFiles) {
  const source = join(root, 'garden-experience')
  const target = join(client, 'garden')
  const readJSON = async (file) => JSON.parse(await readFile(join(root, file), 'utf8'))
  const [posts, projects, categories] = await Promise.all([
    readJSON('.velite/posts.json'), readJSON('.velite/projects.json'),
    readJSON('content/post-categories.json'),
  ])
  const rendered = new Set(existingHtmlFiles)
  const catalog = gardenCatalog({
    posts, projects, categories,
    isPrerendered: (section, slug) => rendered.has(join(client, section, slug, 'index.html')),
  })
  const parts = await Promise.all(scenes.map(name => readFile(join(source, 'scene', name + '.js'), 'utf8')))
  const studio = await Promise.all(['studio/model', 'studio/track', 'studio/gpu', 'workshop']
    .map(name => readFile(join(source, name + '.js'), 'utf8')))
  const workshop = ["(function(){'use strict';", ...studio, '})();'].join('\n')
  const runtime = [
    "'use strict';",
    'window.makeGarden=function(canvas,options,bakedSky){',
    'const el=id=>document.getElementById(id);',
    "const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:true});",
    'const fail=msg=>{throw new Error(msg)};',
    "if(!gl)fail('WebGL unavailable');",
    ...parts, '};', '',
  ].join('\n')
  await mkdir(target, { recursive: true })
  await Promise.all([
    ...files.map(file => copyFile(join(source, file), join(target, file))),
    writeFile(join(target, 'garden.js'), runtime),
    writeFile(join(target, 'workshop.js'), workshop),
    writeFile(join(target, 'content.json'), JSON.stringify(catalog)),
  ])
  const home = join(client, 'index.html')
  const [template, prerendered] = await Promise.all([
    readFile(join(source, 'index.html'), 'utf8'), readFile(home, 'utf8'),
  ])
  await writeFile(home, gardenHome(template, prerendered))
  return catalog
}
