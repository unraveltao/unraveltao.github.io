// Check links in Velite's emitted HTML, not regex matches in source examples.
// The caller supplies the built file reader so tests need no filesystem or network.
import { APPENDICES } from "./post-body-rules.mjs";
const unescape = text => text.replace(/&(?:amp|quot|apos|lt|gt|#\d+|#x[0-9a-f]+);/gi, entity => {
  const named = { amp: '&', quot: '"', apos: "'", lt: '<', gt: '>' };
  const key = entity.slice(1, -1).toLowerCase();
  if (!key.startsWith('#')) return named[key] ?? entity;
  const code = key.startsWith('#x') ? parseInt(key.slice(2), 16) : Number(key.slice(1));
  return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : entity;
});
function attr(tag, name) {
  const match = tag.match(new RegExp('(?:^|\\s)' + name + '\\s*=\\s*(?:"([^"]*)"|\\u0027([^\\u0027]*)\\u0027|([^\\s>]+))', 'i'));
  return match ? unescape(match[1] ?? match[2] ?? match[3]) : undefined;
}


export function checkRenderedPost(html, page, site, readFile) {
  const problems = [];
  const fail = message => problems.push(`${page}: ${message}`);
  let chapter = 0, level = 1, inAppendix = false;
  for (const match of html.matchAll(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi)) {
    const next = Number(match[1]);
    const title = unescape(match[2].replace(/<[^>]*>/g, '')).trim();
    if (next === 1 || next > level + 1) fail(`Invalid rendered H${next}: ${title}`);
    if (next === 2) {
      if (APPENDICES.has(title)) inAppendix = true;
      else {
        const prefix = String(++chapter).padStart(2, '0') + ' / ';
        if (inAppendix || !title.startsWith(prefix) || !title.slice(prefix.length).trim()) fail(`Invalid rendered chapter: ${title}`);
      }
    }
    level = next;
  }
  for (const [tag, kind] of html.matchAll(/<(a|img)\b[^>]*>/gi)) {
    const image = kind.toLowerCase() === 'img';
    if (image && !attr(tag, 'alt')?.trim()) fail('Image needs descriptive alt text.');
    const value = attr(tag, image ? 'src' : 'href');
    if (!value) { if (image) fail('Image needs src.'); continue; }
    let url;
    try { url = new URL(value, new URL(page, site)); }
    catch { fail(`Invalid URL: ${value}`); continue; }
    if (/(^|\.)notion\.so$|^app\.notion\.com$/i.test(url.hostname) || url.protocol === 'notion-file-block:') {
      fail(`Private Notion reference: ${value}`); continue;
    }
    if (url.origin !== new URL(site).origin) continue; // No unreliable external-network checks.
    if (url.pathname.startsWith('/OpenMemory/')) continue; // Separate deployment, checked by its own workflow.
    let pathname, fragment;
    try { pathname = decodeURIComponent(url.pathname); fragment = decodeURIComponent(url.hash.slice(1)); }
    catch { fail(`Invalid URL encoding: ${value}`); continue; }
    if (pathname.includes('\\') || pathname.split('/').some(part => part === '..' || part === '.')) {
      fail(`Invalid local path: ${value}`); continue;
    }
    const isRoute = pathname.endsWith('/');
    if (!image && !isRoute && !/\.[a-z0-9]+$/i.test(pathname)) {
      fail(`Internal route needs trailing slash: ${value}`); continue;
    }
    const file = pathname.slice(1) + (isRoute ? 'index.html' : '');
    const target = readFile(file);
    if (target === undefined) { fail(`Missing built target: ${value}`); continue; }
    if (!image && fragment && isRoute && ![...String(target).matchAll(/<[^>]+\sid\s*=\s*(?:"([^"]*)"|'([^']*)')/gi)]
      .some(match => unescape(match[1] ?? match[2]) === fragment)) fail(`Missing anchor: ${value}`);
  }
  return problems;
}
