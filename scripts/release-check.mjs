import { readFileSync, writeFileSync, appendFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { setTimeout as sleep } from 'node:timers/promises';
import { manifestFor, sha256, verifyRelease } from './lib/release-check.mjs';

const root = fileURLToPath(new URL('../build/client/', import.meta.url));
const site = JSON.parse(readFileSync(new URL('../app/lib/site.json', import.meta.url), 'utf8')).url;
const [mode, commit = process.env.GITHUB_SHA, digest = process.env.EXPECTED_MANIFEST_SHA, origin = site] = process.argv.slice(2);
if (mode === 'prepare') {
  const manifest = manifestFor(commit, site, readFileSync(join(root, 'sitemap-0.xml'), 'utf8'), file => readFileSync(join(root, file)));
  const bytes = Buffer.from(JSON.stringify(manifest) + '\n');
  writeFileSync(join(root, 'release.json'), bytes);
  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `manifest_sha256=${sha256(bytes)}\n`);
  console.log(`Prepared release ${commit}: ${manifest.files.length} routes and indexes, manifest SHA256 ${sha256(bytes)}`);
} else if (mode === 'verify') {
  if (!/^[0-9a-f]{40}$/.test(commit ?? '') || !/^[0-9a-f]{64}$/.test(digest ?? '')) throw new Error('Expected commit and manifest SHA256 are required');
  // Pages can report deployment success just before the edge cache has the new artifact.
  for (let attempt = 1; attempt <= 6; attempt++) {
    try {
      const count = await verifyRelease(origin, commit, digest);
      console.log(`Verified live release ${commit}: ${count} routes and indexes match build bytes`);
      break;
    } catch (error) {
      console.error(`Attempt ${attempt}/6: ${error.message}`);
      if (attempt === 6) throw error;
      await sleep(10000);
    }
  }
} else {
  throw new Error('Usage: node scripts/release-check.mjs prepare|verify [commit] [manifest-sha256] [origin]');
}
