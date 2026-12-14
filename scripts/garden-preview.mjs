import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

const scenes = ['terrain', 'meadow', 'tree', 'bench', 'light', 'viewer']
const files = [
  'index.html', 'app.js', 'journals.js', 'style.css', 'workshop.js', 'sound.js',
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
    writeFile(join(target, 'content.json'), JSON.stringify(catalog)),
  ])
  return catalog
}
