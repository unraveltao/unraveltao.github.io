# Blog engineering archive

The owner retired active engineering on **2026-12-26** to close the development backlog and keep the [personal blog](https://unraveltao.github.io/) available for reading and writing. The [repository](https://github.com/unraveltao/unraveltao.github.io) remains writable for reviewed publications. The site records software projects, technical decisions and lessons from practice.

**Product baseline** · [`bb329f9c397de5bff3d119b30e450ca9b3d72b1b`](https://github.com/unraveltao/unraveltao.github.io/commit/bb329f9c397de5bff3d119b30e450ca9b3d72b1b) · [PR #61](https://github.com/unraveltao/unraveltao.github.io/pull/61). The [package](package.json) declares `0.1.0`. There was no [tagged release](https://github.com/unraveltao/unraveltao.github.io/releases). The archive change follows this baseline.

## What to preserve

- **Two ways to read.** Velite processes content. React Router 7 and Vite 8 prerender direct URLs. Postbuild derives the public catalog from those pages and replaces the root with Digital Garden. This keeps article links, RSS and the sitemap stable without a second hand-maintained catalog. Preserve the stylesheet link alongside inlined CSS to avoid hydration errors. See [architecture](docs/04-Technical-Architecture.md) and [ADR 0015](docs/adr/0015-digital-garden-homepage.md).
- **Two content types.** Use Markdown for new Posts and MDX for Projects. Keep existing MDX Posts readable. Preserve published slugs, dates, images and trailing slashes. Check the [schema](velite.config.ts), [formatting rules](.agents/skills/blog-formatting/SKILL.md) and [publication filter](app/lib/publish.ts). A future-dated Post needs a new build when eligible in Shanghai.
- **Editorial work stays independent.** Follow the [publishing checklist](docs/07-Maintenance.md#publish-writing) for approved writing. Keep private drafts out of public branches, including posts marked as drafts. [Open Memory](https://github.com/unraveltao/OpenMemory) publishes its own journal feed. This repository only reads it.

## Evidence on 2026-12-26

The baseline passed a frozen install, 50 tests and a local production build with Node.js 22 and pnpm 9. The output check found 36 Posts, 3 Projects and 20 RSS entries. The [main workflow](https://github.com/unraveltao/unraveltao.github.io/actions/runs/51666369224) passed verification, deployment and production readback. An independent fetch matched the baseline commit and all 54 file hashes in the live [release manifest](https://unraveltao.github.io/release.json). That URL follows later deployments.

This check covered released bytes. Interactive scenes, sound, keyboard navigation and external journal availability still require [browser checks](tests/README.md#browser-smoke-test). The build reported length notices for the `qd-engineer` title and `lattice` summary, a deprecated `envFile` option and a large bundle warning.

At review there were no open [GitHub issues](https://github.com/unraveltao/unraveltao.github.io/issues) or milestones. Five version proposals remained outside the baseline ([#27](https://github.com/unraveltao/unraveltao.github.io/pull/27), [#32](https://github.com/unraveltao/unraveltao.github.io/pull/32), [#50](https://github.com/unraveltao/unraveltao.github.io/pull/50), [#51](https://github.com/unraveltao/unraveltao.github.io/pull/51), [#52](https://github.com/unraveltao/unraveltao.github.io/pull/52)). Reassess dependencies against the current lockfile before resuming work.

## Restart engineering

1. Confirm a concrete reason to reopen the project with the owner. Compare the current default branch, latest successful [release run](https://github.com/unraveltao/unraveltao.github.io/actions/workflows/ci.yml) and live manifest. Start from current `main` to preserve later writing. Use the baseline above for historical comparison.
2. Read [repository instructions](AGENTS.md), the [decision log](docs/06-Decision-Log.md) and the [maintenance plan](docs/05-Development-Roadmap.md). Recheck runtime support, dependency alerts and deployment access. To resume routine version PRs, review both limits in [Dependabot configuration](.github/dependabot.yml).
3. In a clean clone with Node.js 22 and pnpm 9, run the following commands.

```sh
pnpm install --frozen-lockfile
pnpm test
pnpm build
pnpm preview
```

4. Check the [built Garden](http://localhost:4321/), a direct [Post](http://localhost:4321/posts/hello-world/), a [Project](http://localhost:4321/projects/lattice/) and RSS. The development server presents the React homepage before postbuild.
5. Use a PR with the required `verify` check. Vercel provides previews. A merge to `main` deploys even documentation changes to GitHub Pages. Confirm the production commit, hashes and affected URLs. For a regression, use a reviewed revert PR following [release and recovery](docs/07-Maintenance.md#release-and-recovery).

## Revival history

No restart at retirement. On revival, append the date, reason, starting commit, checks and outstanding risks here. Keep this baseline intact.
