# Maintaining Digital Garden

The shortest way to reproduce the live homepage is to build the repository and serve the result. Use Node.js 22 and pnpm 9. On Windows, a short checkout path helps avoid deep pnpm module paths.

```sh
pnpm install --frozen-lockfile
pnpm test
pnpm build
pnpm preview
```

Open [the local site](http://localhost:4321/). Leave the preview process running while checking the browser. Run another build after a source change. Use `pnpm dev` for React routes and draft previews. Its root page precedes the Garden replacement.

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

1. Follow [the schema](../velite.config.ts) and [authoring rules](02-Product-Requirements.md#5-content-model-and-authoring). Preserve published slugs and dates. Use one source file per Post directory.
2. Run `pnpm validate` for cross-file rules. Run the full build for Velite, TypeScript and output checks. Read warnings as well as the exit status.
3. Check `/posts/<slug>/` and the Garden Writing view. The publication date is evaluated in Asia/Shanghai at build time. A scheduled article needs a build on or after that date.
4. Review `git status --short` before staging. Keep generated output out of the commit, including fingerprinted files Velite writes to `public/static/`.

The journal is independent. Its public feed includes today and the preceding nine dates in Shanghai, skipping gaps. Only an opened day needs a body request. The client reuses a successful index for two minutes and can fall back to a same-tab index less than one hour old. A cached index does not guarantee offline reading.

## Diagnose a release

| Symptom | First check |
|---|---|
| The old homepage appears locally | Visit port 4321 after a fresh build. Confirm `build/client/index.html` references `/garden/app.js` |
| A Post is missing | Check draft status and Shanghai publication date, then the direct HTML and `garden/content.json` under `build/client/` |
| A direct article reports React error 418 | Inspect the generated stylesheet link and matching CSS asset. This was one confirmed cause. Recheck the browser console after hydration |
| Recent entries are missing or stale | Inspect [publisher runs](https://github.com/unraveltao/OpenMemory/actions/workflows/recent.yml), then the public index. Use Retry or the original GitHub link if a body fails verification |
| Windows reports `#module-sync-enabled` during type generation | Reproduce with the same lockfile in a short checkout before considering dependency changes |
| Commit is merged but the old site remains | Check the commit SHA in [Pages deployments](https://github.com/unraveltao/unraveltao.github.io/actions/workflows/deploy.yml). CI success alone does not establish a successful deployment |

## Release and recovery

Review the diff, [automated checks](../tests/README.md) and Vercel preview for the same commit. Merging to `main` starts CI and Pages deployment. Verify the [homepage](https://unraveltao.github.io/), one direct Post, one Project, [RSS](https://unraveltao.github.io/rss.xml) and [sitemap](https://unraveltao.github.io/sitemap-index.xml) after deployment.

For a transient runner failure, inspect the logs before retrying the failed job. If a released change breaks the site, identify the offending commit and prepare a revert PR. Verify the preview and preservation of newer writing before merging. Avoid rewriting the branch history.
