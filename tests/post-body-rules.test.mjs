import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkPostBody } from '../scripts/lib/post-body-rules.mjs';

const check = (body) => checkPostBody('---\ntitle: Example\n---\n' + body, 'content/posts/example/index.md');
const rules = (body) => check(body).map(p => p.rule);
test('numbered chapters, nested headings, and terminal appendices pass', () => {
  assert.deepEqual(rules('## 01 / First\n### Detail\n## 02 / Second\n## 参考资料\n### Links\n'), []);
});
test('short articles need no manufactured headings', () => assert.deepEqual(rules('A short post.'), []));
test('chapter numbering rejects gaps, missing delimiter, and appendices in the middle', () => {
  assert.deepEqual(rules('## 01 / First\n## 03 / Gap\n## 3/ Bad\n## References\n## 04 / Final'), ['chapter-number','chapter-number','chapter-number']);
});
test('body H1 and skipped levels are violations', () => {
  assert.deepEqual(rules('# Duplicate\n### Skipped'), ['body-h1','heading-level']);
});
test('fenced examples do not become editorial headings or private links', () => {
  assert.deepEqual(rules('## 01 / Example\n````md\n# Sample\n```\nhttps://app.notion.com/p/demo\n````\n## 02 / Next'), []);
});
test('unlabelled and unclosed fences are rejected', () => {
  assert.deepEqual(rules('~~~\nexample'), ['code-language','unclosed-fence']);
});
test('Notion workspace and file references are rejected', () => {
  assert.deepEqual(rules('[draft](https://app.notion.com/p/demo)\n![x](notion-file-block://fake)'), ['private-notion-reference','private-notion-reference']);
});
