import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkRenderedPost } from '../scripts/lib/rendered-post-rules.mjs';
const page = '/posts/example/';
const site = 'https://example.test';
const files = { 'posts/example/index.html': '<h2 id="one">01 / One</h2>', 'posts/other/index.html': '<h2 id="another">01 / Another</h2>', 'assets/test.svg': '<svg />' };
const check = html => checkRenderedPost(html, page, site, file => files[file]);
test('rendered links, anchors and images resolve against built files', () => {
  assert.deepEqual(check('<h2 id="one">01 / One</h2><a href="#one">Here</a><a href="/posts/other/#another">Other</a><img src="/assets/test.svg" alt="Diagram"><a href="https://outside.test/x">External</a>'), []);
});
test('rendered setext and raw HTML headings cannot bypass the heading gate', () => {
  assert.equal(check('<h1>Duplicate</h1><h2>Missing numbering</h2>').length, 2);
});
test('missing slash, target, anchor, image alt and private link fail', () => {
  assert.equal(check('<a href="/posts/other">Slash</a><a href="/posts/missing/">Missing</a><a href="#missing">Anchor</a><img src="/assets/test.svg"><a href="https://app.notion.com/p/test">Private</a>').length, 5);
});
test('external sites and separately deployed OpenMemory are not treated as local files', () => {
  assert.deepEqual(check('<a href="https://outside.test/page">External</a><a href="/OpenMemory/recent.json">Journal</a>'), []);
});
