import { test } from 'node:test';
import assert from 'node:assert/strict';
import { manifestFor, sha256, verifyRelease } from '../scripts/lib/release-check.mjs';
const commit = 'a'.repeat(40);
const site = 'https://example.test';
const sitemap = '<loc>https://example.test/</loc><loc>https://example.test/posts/example/</loc>';
const built = file => Buffer.from('verified ' + file);
const manifest = manifestFor(commit, site, sitemap, built);
const bytes = Buffer.from(JSON.stringify(manifest) + '\n');
const digest = sha256(bytes);
const mock = (changes = {}) => async url => {
  const path = url.pathname;
  if (Object.hasOwn(changes, path)) return new Response(changes[path].body, { status: changes[path].status ?? 200 });
  return new Response(path === '/release.json' ? bytes : built(path.slice(1) + (path.endsWith('/') ? 'index.html' : '')));
};
test('release hashes include all sitemap routes and public indexes', async () => {
  assert.equal(await verifyRelease(site, commit, digest, mock()), 6);
});
test('a stale release manifest fails even when HTTP succeeds', async () => {
  await assert.rejects(verifyRelease(site, commit, digest, mock({'/release.json':{body:'{}'}})), /manifest differs/);
});
test('a missing post fails rather than trusting a successful deployment', async () => {
  await assert.rejects(verifyRelease(site, commit, digest, mock({'/posts/example/':{body:'Not found',status:404}})), /HTTP 404/);
});
test('wrong content with HTTP 200 still fails', async () => {
  await assert.rejects(verifyRelease(site, commit, digest, mock({'/posts/example/':{body:'stale article'}})), /served bytes differ/);
});
test('unexpected sitemap origins cannot become public release targets', () => {
  assert.throws(() => manifestFor(commit, site, '<loc>https://other.test/</loc>', built));
});
