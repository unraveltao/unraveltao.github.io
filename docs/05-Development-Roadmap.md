# Maintenance Plan

> Active engineering retired on 2026-12-26. The [archive](../ARCHIVE.md) records the baseline and restart checks. Approved writing can continue through the [publishing checklist](07-Maintenance.md#publish-writing).

## Current maintenance approach

The original documentation closeout was tracked under Linear milestone M6. The published Garden and direct React routes now share the same build. Review both surfaces when changing shared themes, navigation or content.

Keep the site small. Reopen engineering with the owner for a reproducible defect, a security or delivery risk, or a concrete author or reader need. Publishing an article alone does not reopen the backlog.

Routine npm and GitHub Actions version PRs are paused through two zero limits in [Dependabot configuration](../.github/dependabot.yml). Security updates use separate repository settings. Check those settings independently when resuming maintenance.

## Tracking changes

- A typo, formatting correction, or small edit to one Post usually needs only one focused commit and a small PR.
- A batch of Posts that forms one publication can share one content change.
- Use an existing tracker or a GitHub Issue as a personal checklist when work spans several files or needs decisions. Tracking does not imply that the repository accepts outside contributions.
- Every change to `main` uses a GitHub PR and the required `verify` check. PRs are a maintenance and verification tool, not an invitation to contribute.

Do not create a separate Issue for every post; related approved articles may share one PR. Keep the process proportional to the change.

## Current safeguards

- The [CI workflow](../.github/workflows/ci.yml) verifies PRs; pushes to `main` validate and build once, deploy the verified artifact, and compare live files to a commit-specific release manifest.
- Vercel provides preview deployments for branches and PRs; inspect the preview before merging a user-visible change.
- Velite validates frontmatter. The content validator rejects duplicate Post source files, cross-file rule violations, malformed chapter headings and code fences, and private Notion references. Built output checks verify rendered headings and local targets.
- The test suite checks local documentation references and the ADR index. The build compares the published catalog with prerendered pages, feed and sitemap. See [test coverage](../tests/README.md).
- Human review remains necessary for factual accuracy, prose, alt text, and visual behavior.

## Conditional follow-up

| Possible work | Trigger |
|---|---|
| Improve authoring tools | Repeated friction not addressed by Markdown, frontmatter validation, or the existing local workflow |
| Per-post social images | Distinct previews show clear value that justifies manual assets or build complexity |
| Analytics or comments | A concrete reader need outweighs extra scripts, third-party requests, privacy considerations, and maintenance |
| Performance budget automation | A measured regression or recurring difficulty maintaining the documented gzip budget |

These are conditional options, not commitments. Continue with the current static setup unless real use provides a reason to change it.
