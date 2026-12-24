// Source-level editorial checks; deterministic, dependency-free, and no network.
export const APPENDICES = new Set(['参考资料', '思想来源与关联', 'References']);

export function checkPostBody(raw, file) {
  const front = raw.match(/^---\r?\n[\s\S]*?\r?\n---[ \t]*(?:\r?\n|$)/);
  if (!front) return []; // The existing frontmatter parser reports this.
  const lines = raw.slice(front[0].length).split(/\r?\n/);
  const offset = front[0].split(/\r?\n/).length - 1;
  const problems = [];
  const report = (rule, index, message) => problems.push({
    rule, files: [file], message: `line ${offset + index + 1}: ${message}`,
  });
  let fence, level = 1, chapter = 0, appendix = false;
  for (const [index, line] of lines.entries()) {
    const marker = line.match(/^ {0,3}(`{3,}|~{3,})(.*)$/);
    if (fence) {
      if (marker && marker[1][0] === fence[0] && marker[1].length >= fence.length && !marker[2].trim()) fence = undefined;
      continue;
    }
    if (marker) {
      fence = marker[1];
      if (!marker[2].trim()) report('code-language', index, 'Code fence needs a language (use text for plain text).');
      continue;
    }
    // An indented code block is not a heading or a public link.
    if (/^(?: {4}|\t)/.test(line)) continue;
    const heading = line.match(/^ {0,3}(#{1,6})(?:\s+|$)(.*?)\s*#*\s*$/);
    if (heading) {
      const next = heading[1].length;
      const title = heading[2];
      if (next === 1) report('body-h1', index, 'The page title is separate; body headings start at H2.');
      if (next > level + 1) report('heading-level', index, 'Do not skip heading levels.');
      level = next;
      if (next === 2) {
        if (APPENDICES.has(title)) {
          appendix = true;
        } else {
          chapter++;
          const prefix = String(chapter).padStart(2, '0') + ' / ';
          if (appendix || !title.startsWith(prefix) || !title.slice(prefix.length).trim()) {
            report('chapter-number', index, `Expected "${prefix}Title"; unnumbered reference appendices must be last.`);
          }
        }
      }
    }
    // Also reject private file references in ordinary prose or Markdown/HTML links.
    if (/(?:https?:\/\/(?:app\.notion\.com|(?:www\.)?notion\.so)\/|notion-file-block:\/\/)/i.test(line)) {
      report('private-notion-reference', index, 'Use a verified public URL or repository-local asset, not a Notion workspace/file reference.');
    }
  }
  if (fence) report('unclosed-fence', lines.length - 1, 'Unclosed code fence.');
  return problems;
}
