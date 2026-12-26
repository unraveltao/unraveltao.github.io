# Documentation index

[English README](../README.md) · [中文说明](README.zh-CN.md) · [Repository instructions](../AGENTS.md) · [Glossary](../GLOSSARY.md)

For the verified retirement baseline and instructions to resume engineering, start with the [project archive](../ARCHIVE.md).

## Product and design

- [Project scope](01-Project-Brief.md) — Purpose, editorial goals and boundaries.
- [Product requirements](02-Product-Requirements.md) — Site behavior, content model and acceptance criteria.
- [Design system](03-Design-System.md) — Visual specifications, accessibility and historical design decisions.
- [Architecture design workflow](04-Technical-Architecture.md#11-architecture-design-workflow) — Design a substantial change, compare options, review decisions and define verification.

## Architecture and implementation

- [Technical architecture](04-Technical-Architecture.md) — Directory ownership, rendering, data flow, invariants and deployment behavior.
- [Decision log and ADR index](06-Decision-Log.md) — Why lasting decisions were made and which have been superseded.
- [Digital Garden ADR](adr/0015-digital-garden-homepage.md) — Why the built homepage differs from the development server.
- [Maintenance plan](05-Development-Roadmap.md) — Scope and proportional tracking of ongoing work.

## Verification and delivery

- [Verification guide](../tests/README.md) — Automated tests and manual browser checks.
- [CI workflow](../.github/workflows/ci.yml) — Required PR verification, production build, deployment and readback.
- [Deployment and recovery](07-Maintenance.md#release-and-recovery) — Release verification, diagnosis and revert procedure.

## Daily maintenance

- [Maintenance guide](07-Maintenance.md) — Local preview, file ownership and troubleshooting.
- [Publishing checklist](07-Maintenance.md#publish-writing) — Approved articles, PR review, live verification and Notion synchronization.

Use the smallest applicable workflow. Historical ADRs and measurements describe their recorded revisions; they are not evidence that the current implementation has passed the same checks.
