# Verification guide

Run from the repository root with Node.js 22 and pnpm 9. [Maintenance and release steps](../docs/07-Maintenance.md) cover the full workflow.

| Command | Coverage |
|---|---|
| `pnpm test` | Node tests for content rules, Garden behavior, local documentation links and decision records |
| `pnpm validate` | Post source selection, cross-file frontmatter rules, chapter numbering, heading hierarchy, code fences and private Notion references |
| `pnpm build` | Content processing, validation, type checks, prerendering, postbuild and the output check |
| `pnpm verify:site` | Recheck the existing `build/client/` and rendered Post links, anchors, headings and images without contacting external services |
| `pnpm preview` | Serve the built site on port 4321 for manual browser checks |

## Test ownership

- [Content rules](content-rules.test.mjs) cover parsing, registered series, duplicate order, featured count and date order. Keep the own-property regression case. Inherited keys such as `constructor` must never pass as registered series.
- [Post body rules](post-body-rules.test.mjs) and [rendered Post rules](rendered-post-rules.test.mjs) cover heading order, reference appendices, fences, private references, trailing slashes, and missing link/image/anchor targets.
- [Release checks](release-check.test.mjs) cover exact artifact matching, stale manifests, 404, wrong successful responses and unrelated sitemap origins. On `main`, CI generates `release.json`, deploys the same build, and verifies its live SHA-256 hashes; PRs never deploy.
- [Garden tests](garden-preview.test.mjs) cover catalog filtering, preserved metadata, synchronous initialization, automatic key motion and event sequences. These tests do not render GPU frames or measure audible latency.
- [Documentation tests](documentation.test.mjs) check relative inline file links in project Markdown and numbered ADRs in the decision log. External URLs, anchors and prose accuracy require human review.
- [Output verification](../scripts/verify-site.mjs) compares generated Post and Project paths with the catalog. It checks direct canonical URLs, stylesheet assets, sitemap entries, Garden startup files, thumbnail fallbacks and up to 20 recent Post links in RSS. The expected catalog comes from the prerendered tree. The check cannot detect an omission shared by both the prerender and the catalog.

Keep the Node test glob quoted so Node expands it consistently on Windows. Use focused regression tests for new failure cases. The prebuild test suite must run without generated content.

## Browser smoke test

1. At 375px and desktop widths, use keyboard navigation and check for horizontal overflow. Open a Post from the Garden and by direct URL, then check the console for hydration errors.
2. Switch through all six themes. In a workspace, use Space and Enter with the canvas focused. Check sound opt-in, pause, muted reading and static fallback. Check that reduced motion starts paused.
3. Open Open Memory, test Retry with the journal origin unavailable and confirm Writing still works. Check reading preferences after a reload and the Contact dialog in the footer.
4. Check a missing trailing slash redirects, an unknown URL returns 404 and a direct page returns to the Garden through its brand link.

Record which environments were actually tested. Browser emulation cannot establish physical device performance, speaker timing or visual approval.
