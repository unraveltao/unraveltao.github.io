# Maintaining Digital Garden

The shortest way to reproduce the live homepage is to build the repository and serve the result. Use Node.js 22 and pnpm 9. On Windows, a short checkout path helps avoid deep pnpm module paths.

```sh
pnpm install --frozen-lockfile
pnpm test
pnpm build
pnpm preview
```

Open [the local site](http://localhost:4321/). Leave the preview process running while checking the browser. Run another build after a source change. Use `pnpm dev` for React routes and draft previews. Its root page precedes the Garden replacement. The synthetic pagination demo (`/posts/?pagination-preview=30`) is development-only; built previews and production always use published entries.

## Find the owner of a change

| Change | Edit | Verify |
|---|---|---|
| Publish a Post | `content/posts/<slug>/index.md` and any local images | Check the published list, its direct URL and RSS eligibility |
| Update a Project | `content/projects/<slug>/index.mdx` | Check order, summary, direct route and supplied links |
| Update a public journal | [OpenMemory publishing instructions](https://github.com/unraveltao/OpenMemory/blob/main/FEED.md) | Check [the index](https://unraveltao.github.io/OpenMemory/recent.json) and [the reader](https://unraveltao.github.io/#/memory/) |
| Change contacts | [Shared React contacts](../app/lib/contact-links.ts) and [Garden dialog](../garden-experience/index.html) | Compare the footer dialog with `/contact/`. Test copying with and without clipboard permission |
| Adjust a theme | [Theme registry](../app/lib/theme.ts), [React styles](../app/styles/) and [Garden styles](../garden-experience/style.css) | Set a theme in the Garden, open a direct Post, then return via the brand |
| Change the scenes or sound | [Architecture map](04-Technical-Architecture.md#1-architecture-map) | Check animation, pause, reduced motion, silent startup and WebGL fallback |
| Add a public route | [Routes](../app/routes.ts) and [prerender list](../react-router.config.ts) | Check the built HTML, canonical URL, sitemap and missing-slash redirect |

### Publish writing

- [ ] **Confirm the source and scope.** Use the approved Notion Blog Articles version. Search for the existing Post by its verified URL/slug and check the body before creating or replacing anything. Keep published slugs and first-publication dates. Keep private or unapproved drafts in Notion or local only: a public GitHub branch or PR exposes its files even with `draft: true`.
- [ ] **Prepare the Post and assets.** Use one `content/posts/<slug>/index.md`, follow the [schema](../velite.config.ts) and [authoring rules](02-Product-Requirements.md#5-content-model-and-authoring), and explicitly set `draft: false` for an approved release. Commit article-specific images and SVGs beside the Post; use verified public URLs for public cross-references. Do not ship temporary or private Notion file URLs. Check the diff and leave generated files out, including fingerprinted files under `public/static/`.
- [ ] **Open a PR and check that commit.** Run `pnpm test` and `pnpm build` (the build includes `pnpm validate` and `pnpm verify:site`). Inspect *each changed Post* in a built preview or the matching PR preview: title, intended text, images/SVG, internal links and anchors, and mobile layout. `pnpm dev` can show drafts; it is not release evidence.
- [ ] **Verify production after merge.** Check that the correct commit deployed to GitHub Pages. Open each changed Post at its production `/posts/<slug>/` URL, check its canonical URL, title, body, images and internal links, and confirm it appears in Writing (and RSS if among the latest 20). Dates are evaluated in Asia/Shanghai at build time; a future-dated Post needs a build on or after that date. A green build or Vercel preview is not proof of publication.
- [ ] **Sync Notion and read it back.** Only after live verification, write the verified production URL to `Public URL` and set `Status` to `Published`. Record the actual first-publication date if verified, not the commit or Notion creation date; preserve an existing verified date. If a new Post is not live, leave it in Review. If an existing Published entry is missing online, report it without unpublishing or republishing it. If only Notion sync fails, report `Live, Notion sync pending` and include the verified URL. Re-read the affected rows before closing the release.

The journal is independent. Its public feed includes today and the preceding nine dates in Shanghai, skipping gaps. Only an opened day needs a body request. The client reuses a successful index for two minutes and can fall back to a same-tab index less than one hour old. A cached index does not guarantee offline reading.

## Diagnose a release

| Symptom | First check |
|---|---|
| The old homepage appears locally | Visit port 4321 after a fresh build. Confirm `build/client/index.html` references `/garden/app.js` |
| A Post is missing | Check draft status and Shanghai publication date, then the direct HTML and `garden/content.json` under `build/client/` |
| A direct article reports React error 418 | Inspect the generated stylesheet link and matching CSS asset. This was one confirmed cause. Recheck the browser console after hydration |
| Recent entries are missing or stale | Inspect [publisher runs](https://github.com/unraveltao/OpenMemory/actions/workflows/recent.yml), then the public index. Use Retry or the original GitHub link if a body fails verification |
| Windows reports `#module-sync-enabled` during type generation | Reproduce with the same lockfile in a short checkout before considering dependency changes |
| Commit is merged but the old site remains | Check the commit SHA in [CI release runs](https://github.com/unraveltao/unraveltao.github.io/actions/workflows/ci.yml). CI success alone does not establish a successful deployment |

## Release and recovery

Review the diff, [automated checks](../tests/README.md) and Vercel preview for the same commit. Merging to `main` starts one workflow: test, validate and build once; upload the verified `build/client/` artifact; deploy; compare `/release.json` and all sitemap routes, catalog, RSS and sitemap files with the expected commit and SHA-256 hashes. PRs never deploy production. The production readback retries boundedly for CDN propagation. If readback fails, diagnose before retrying the workflow; do not mark Notion Published or assume rollback. Verify the [homepage](https://unraveltao.github.io/), one direct Post, one Project, [RSS](https://unraveltao.github.io/rss.xml) and [sitemap](https://unraveltao.github.io/sitemap-index.xml) after deployment.

For a transient runner failure, inspect the logs before retrying the failed job. If a released change breaks the site, identify the offending commit and prepare a revert PR. Verify the preview and preservation of newer writing before merging. Avoid rewriting the branch history.
