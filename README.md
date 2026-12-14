<div align="center">

<img src="public/assets/unravel-readme-banner.gif" alt="UNRAVEL — Beyond Boundaries, with cascading green binary rain" width="100%">

<h1>Projects &amp; Writing</h1>

<p><strong>A personal blog and project portfolio.</strong></p>
<p>Projects show what I build. Writing records what I learn and why.</p>

<p>
  🏠 <a href="https://unraveltao.github.io/">Website</a> &nbsp;·&nbsp;
  ✍️ <a href="https://unraveltao.github.io/posts/">Writing</a> &nbsp;·&nbsp;
  🧪 <a href="https://unraveltao.github.io/projects/">Projects</a> &nbsp;·&nbsp;
  🌏 <a href="docs/README.zh-CN.md">简体中文</a>
</p>

</div>

<h2 align="center">🧭 Explore</h2>

The [Digital Garden](https://unraveltao.github.io/) opens with a seasonal scene or a 3D workspace. Try [Geeker](https://unraveltao.github.io/?theme=geeker&time=day) or [Hacker](https://unraveltao.github.io/?theme=hacker&time=night). Turn on sound to hear the keys. [Open Memory](https://unraveltao.github.io/#/memory/) shows the last ten calendar days of public journal entries from a separate repository.

<h3 align="center">✍️ Writing</h3>

Start with **[Hello World](https://unraveltao.github.io/posts/hello-world/)** — a return to programming and blogging, and a reflection on how AI changed the author's approach to making things.

Browse the four writing paths in [Personal OS](https://unraveltao.github.io/personal-os/):

<p align="center">
  💭 <a href="https://unraveltao.github.io/personal-os/thinking/">Thinking</a> ·
  🔎 <a href="https://unraveltao.github.io/personal-os/review/">Review</a> ·
  🧰 <a href="https://unraveltao.github.io/personal-os/skill/">Skill</a> ·
  📝 <a href="https://unraveltao.github.io/personal-os/log/">Log</a>
</p>

<p align="center"><sub>Ideas · reflection · reusable methods · project notes</sub></p>

<h3 align="center">🛠️ Projects</h3>

| Project | What it is |
|---|---|
| 🧠 **[Computer Science Atlas](https://unraveltao.github.io/projects/computer-science-atlas/)** · [source](https://github.com/unraveltao/Computer-Science-Atlas) | A growing, linked map of computer science topics. |
| 🪟 **[Lattice](https://unraveltao.github.io/projects/lattice/)** · [source](https://github.com/unraveltao/Lattice) | A Windows desktop platform for web widgets, plugins, permissions, and agent workflows. |
| 🧩 **[Skills](https://unraveltao.github.io/projects/skills/)** · [source](https://github.com/unraveltao/Skills) | Installable Agent Skills for learning, research, engineering, and repeatable tasks. |

<h2 align="center">🚀 Run locally</h2>

Use **Node.js 22** and **pnpm 9**. From the repository root, run the following to see the deployed homepage locally.

```bash
pnpm install --frozen-lockfile
pnpm test
pnpm build
pnpm preview
```

Open [localhost:4321](http://localhost:4321/). Rebuild after editing Garden files. For fast feedback on React pages or draft posts, run `pnpm dev` and visit [localhost:5173/posts/](http://localhost:5173/posts/). The development server shows the React homepage before the build replaces it with Digital Garden.

<details>
<summary>📦 Technology and content format</summary>

Velite processes Markdown Posts and MDX Projects. React Router 7 prerenders the direct URLs with React 19 and Vite 8. The final build creates the interactive homepage from the published catalog, then checks the output. Run `pnpm verify:site` to repeat those checks without rebuilding.

New Posts go in `content/posts/<slug>/index.md`. Existing MDX Posts still work. Projects use `content/projects/<slug>/index.mdx`. See the [maintenance guide](docs/07-Maintenance.md) for file ownership, publication and troubleshooting.

</details>

<details>
<summary>📚 Project documentation</summary>

- [Maintenance guide](docs/07-Maintenance.md)
- [Project overview](docs/00-Project-Overview.md)
- [Repository instructions](AGENTS.md)
- [Product requirements](docs/02-Product-Requirements.md)
- [Design system](docs/03-Design-System.md)
- [Technical architecture](docs/04-Technical-Architecture.md)
- [Decision log](docs/06-Decision-Log.md)
- [中文说明](docs/README.zh-CN.md)

</details>

<details>
<summary>🌱 Maintenance and deployment</summary>

GitHub Actions runs `pnpm test` and `pnpm build` for pull requests and pushes to `main`. Pushes to `main` deploy the static site to GitHub Pages. Vercel provides preview deployments for branch and pull request review.

This is a personally maintained website. The repository is public for transparency and reference; it does not accept code contributions and is not a supported starter template.

</details>
