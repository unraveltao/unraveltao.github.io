# Publish Digital Garden alongside prerendered articles

**Status:** Accepted

**Date:** 2026-12-14

## Context

The [V4 release](https://github.com/unraveltao/unraveltao.github.io/pull/44) introduced animated workspaces, seasonal scenes and a journal reader. Readers still rely on the existing Post and Project URLs. [ADR-0012](0012-portfolio-and-selected-writing.md) remains the editorial direction. This decision updates how the published homepage selects writing.

## Decision

Prerender the regular routes first. During postbuild, use the resulting detail pages to select published records from Velite. Write the Garden catalog and assets to `/garden/`, then replace the root shell while retaining its public metadata and theme initializer. The root lists the three newest Posts and public Projects in catalog order. Keep `/garden/` as a noindex compatibility entry.

Garden views use fragments for navigation. Direct links, RSS and the sitemap point to the stable prerendered pages. Open Memory reads a separately published index and verifies the selected entry on demand. The blog owns only Post and Project content.

## Alternatives Considered

- Publishing the standalone preview bundle would require refreshing a second content snapshot with each release.
- Migrating every detail route to the Garden reader would change existing links and the experience for readers without JavaScript.

## Consequences

The production root is visible after building. The development server still serves the React home. The two interfaces share theme identity but maintain separate reading controls and contact presentation. Verify changes on both.

Direct React pages retain the stylesheet link alongside inline CSS. Removing the link caused a reproducible hydration mismatch. Preserving it may add a cacheable CSS request. The [output check](../../scripts/verify-site.mjs) verifies file structure, while browser tests are still needed to verify interaction and hydration.
