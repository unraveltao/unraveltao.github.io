<div align="center">

<img src="public/assets/unravel-readme-banner.gif" alt="UNRAVEL — Beyond Boundaries" width="100%">

# Personal Blog

Engineering, learning, and independent development.

[Visit the blog](https://unraveltao.github.io/) · [Writing](https://unraveltao.github.io/#/writing/) · [Personal OS](https://unraveltao.github.io/#/personal-os/) · [Projects](https://unraveltao.github.io/#/projects/) · [Open Memory](https://unraveltao.github.io/#/memory/)

[简体中文](docs/README.zh-CN.md) · [RSS](https://unraveltao.github.io/rss.xml) · [Contact](https://unraveltao.github.io/contact/)

</div>

## Writing

I write about software engineering, computer science, the tools I build, and what I learn through practice.

- [Thinking](https://unraveltao.github.io/#/writing/thinking/) — Ideas and perspectives.
- [Review](https://unraveltao.github.io/#/writing/review/) — Reflections on practice.
- [Skill](https://unraveltao.github.io/#/writing/skill/) — Methods and workflows.
- [Open Memory](https://unraveltao.github.io/#/memory/) — Recent entries from my [public journal](https://github.com/unraveltao/OpenMemory).

The [Log archive](https://unraveltao.github.io/personal-os/log/) remains available. For permanent references, use the [direct article archive](https://unraveltao.github.io/posts/).

[Computer Science Atlas](https://unraveltao.github.io/Computer-Science-Atlas/) is a separate, growing knowledge map.

## Selected work

**[Lattice](https://github.com/unraveltao/Lattice)**

A Windows desktop platform with installable web widgets, permissions, and agent workflows. [Releases](https://github.com/unraveltao/Lattice/releases) · [Architecture](https://github.com/unraveltao/Lattice/blob/main/docs/ARCHITECTURE.md)

**[Unravel Skills](https://github.com/unraveltao/Skills)**

Independently installable Agent Skills for learning, engineering and everyday automation. [Live catalog](https://unraveltao.github.io/Skills/skills/) · [Installation guide](https://unraveltao.github.io/Skills/docs/getting-started/installation/)

**[AutoCopy](https://github.com/unraveltao/Automated-Copywriting)**

A Markdown-to-publication workflow with a resumable queue and HTML reports, developed for a real multi-platform publishing operation. Its browser automation is platform-dependent.

## The website

Digital Garden is the blog's interactive homepage, with seasonal scenes and two workspaces.

[Spring](https://unraveltao.github.io/?theme=spring) · [Summer](https://unraveltao.github.io/?theme=summer) · [Autumn](https://unraveltao.github.io/?theme=autumn) · [Winter](https://unraveltao.github.io/?theme=winter) · [Geeker](https://unraveltao.github.io/?theme=geeker&time=day) · [Hacker](https://unraveltao.github.io/?theme=hacker&time=night)

## Development

React · React Router · Vite · TypeScript · Velite

Use Node.js 22 and pnpm 9.

```bash
pnpm install --frozen-lockfile
pnpm test
pnpm build
pnpm preview
```

Open [localhost:4321](http://localhost:4321/) to view the built site. For React pages and local draft previews, use `pnpm dev`.

Production is hosted on GitHub Pages, with Vercel previews for branches and pull requests.

## Documentation

Active engineering retired on 2026-12-26. The blog remains online. See the [engineering archive and restart guide](ARCHIVE.md).

- [Documentation index](docs/00-Project-Overview.md)
- [Maintenance and publishing](docs/07-Maintenance.md#publish-writing)
- [Deployment and recovery](docs/07-Maintenance.md#release-and-recovery) · [Deployment workflow](.github/workflows/ci.yml)
- [Technical architecture](docs/04-Technical-Architecture.md) · [Design system](docs/03-Design-System.md)
- [Verification guide](tests/README.md) · [Repository instructions](AGENTS.md)

This repository is public for reference, not a supported starter template or a repository accepting code contributions.
