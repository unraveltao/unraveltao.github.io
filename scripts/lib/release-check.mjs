import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';

export const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');

// Sitemap paths and the public content indexes are the release acceptance surface.
export function manifestFor(commit, site, sitemap, read) {
  assert.match(commit, /^[0-9a-f]{40}$/);
  const origin = new URL(site).origin;
  const routes = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => {
    const url = new URL(match[1]);
    assert.equal(url.origin, origin);
    assert.ok(url.pathname.endsWith('/') && !url.search && !url.hash);
    return url.pathname;
  });
  assert.ok(routes.includes('/'), 'Sitemap must contain the homepage');
  const paths = [...new Set([...routes, '/garden/content.json', '/rss.xml', '/sitemap-index.xml', '/sitemap-0.xml'])].sort();
  return { commit, files: paths.map(path => ({
    path, sha256: sha256(read(path.slice(1) + (path.endsWith('/') ? 'index.html' : ''))),
  })) };
}

export async function verifyRelease(site, commit, digest, request = fetch) {
  const get = async path => {
    // Versioned query avoids accepting stale CDN entries. Exact bytes must also match.
    const url = new URL(path, site);
    url.searchParams.set('release', commit);
    const response = await request(url, { redirect: 'error', cache: 'no-store', signal: AbortSignal.timeout(15000) });
    assert.equal(response.status, 200, `${path}: HTTP ${response.status}`);
    return Buffer.from(await response.arrayBuffer());
  };
  const bytes = await get('/release.json');
  assert.equal(sha256(bytes), digest, 'Live release manifest differs from this build');
  const manifest = JSON.parse(bytes);
  assert.equal(manifest.commit, commit, 'Live commit differs');
  assert.ok(manifest.files?.length, 'Release manifest has no files');
  const paths = new Set();
  for (const item of manifest.files) {
    assert.match(item.path, /^\/(?!\/)[^?#\\]*$/);
    assert.match(item.sha256, /^[0-9a-f]{64}$/);
    assert.equal(new URL(item.path, site).origin, new URL(site).origin);
    assert.ok(!paths.has(item.path), `Duplicate release path: ${item.path}`);
    paths.add(item.path);
  }
  for (const required of ['/', '/garden/content.json', '/rss.xml', '/sitemap-index.xml', '/sitemap-0.xml']) {
    assert.ok(paths.has(required), `Release manifest missing ${required}`);
  }
  for (let i = 0; i < manifest.files.length; i += 8) {
    await Promise.all(manifest.files.slice(i, i + 8).map(async item => {
      const actual = await get(item.path);
      assert.equal(sha256(actual), item.sha256, `${item.path}: served bytes differ from verified artifact`);
    }));
  }
  return manifest.files.length;
}
