# Repository Instructions

## Project boundaries

- This repository is a static personal website built with Vite 8, React Router 7, and Velite. Content and page code are separate.
- The only content entities are Post and Project. Posts use `content/posts/<slug>/index.md`; legacy `.mdx` Posts remain readable during migration. Projects use `content/projects/<slug>/index.mdx`. Methods and related writing use Post plus Series; do not add another content collection.
- `garden-experience/` contains the production homepage, scene modules and media. `app/` contains routes, components, shared logic, and styles. `public/` contains site-wide assets. `scripts/` and `tests/` contain build and content validation code.
- `.velite/`, `.react-router/`, and `build/` are generated directories. Do not edit them by hand.

## Content rules

- `velite.config.ts` is the source of truth for frontmatter field shapes. A Post requires a registered `category`, title, a 20-160 character summary, publication `date`, and 1-3 kebab-case tags. Categories are Thinking, Review, Skill, and Log, registered in `content/post-categories.json`; tags describe topics.
- Use `series` only for a genuine ordered sequence, with a positive integer `order`; do not use Series as broad Post categories. Personal OS category pages are selected by the Post's explicit `category` field.
- Write new Posts in plain Markdown (`index.md`). `.mdx` remains supported for existing Posts; do not add MDX components or migrate content solely to change extensions.
- Follow the [Blog Formatting skill](.agents/skills/blog-formatting/SKILL.md). Do not use an `h1` in Post bodies. Begin at `h2`, number main chapters `01 / Title`, `02 / Title`, and do not skip heading levels. Only terminal reference appendices (`参考资料`, `思想来源与关联`, `References`) are unnumbered; short pieces need no manufactured chapters. Add a language to code fences. Post images normally use a relative path to the same post directory and include descriptive alt text. Methodology SVGs may live in `public/assets/` and be referenced as `/assets/<name>.svg`. Internal links must use trailing slashes.
- Published slugs and dates are stable. Do not delete, overwrite, or rewrite existing posts or images unless the task explicitly identifies the content to change.
- Do not invent personal experiences, project facts, or outcomes. Clearly label unverified methods and results as unverified.

## Implementation boundaries

- Read content through `app/lib/content.ts`; use only `app/lib/publish.ts` for publication decisions.
- Reuse the existing six-theme system. Define color values only in the existing theme token styles. Follow existing component style conventions and preserve visible focus indicators.
- Do not add dependencies, a third content entity, a database, or a CMS. Avoid unrelated refactoring, bulk renaming, and formatting.
- Update `docs/02-Product-Requirements.md` when page behavior changes. Update `docs/04-Technical-Architecture.md` when maintenance entry points, build behavior, or prerendering changes. Update `docs/03-Design-System.md` when visual specifications change.
- Register static pages in both `app/routes.ts` and the prerender list in `react-router.config.ts`. Dynamic post routes are generated from content. All public URLs use trailing slashes.
- Preserve `routeDiscovery: { mode: 'initial' }`, CSS assets after CSS inlining, synchronous theme initialization, and hydration-time theme restoration.

## Verification and publishing

```bash
pnpm test
pnpm build
pnpm preview
```

`pnpm validate` enforces source metadata and editorial constraints; `pnpm build` includes that validation, TypeScript checks and `pnpm verify:site` (rendered headings, internal links, anchors and images). Preserve negative tests; never weaken checks to get green. Use `pnpm preview` for the built Garden. `pnpm dev` serves the underlying React pages. For page changes, also inspect narrow layouts, keyboard operation, theme display, and trailing-slash URLs. Do not claim checks that were not run.

For article releases, follow the [publishing checklist](docs/07-Maintenance.md#publish-writing). Every change to `main` uses a PR with the required `verify` check; do not push directly to `main`. The [CI workflow](.github/workflows/ci.yml) verifies PRs, builds once on `main`, deploys that exact artifact to GitHub Pages, and verifies the production commit and file hashes. A successful build/preview does not prove publication; only update Notion after production readback. Stage only files for the current task. Never force-push, use `--no-verify`, or overwrite another person's work. If GitHub HTTPS fails, use the established SSH remote for the PR branch; changing transport is not permission to push to `main`.
