<div align="center">

<img src="public/assets/unravel-readme-banner.gif" alt="UNRAVEL — Beyond Boundaries" width="100%">

<h1>🌱 Digital Garden</h1>

<p><strong>Let Ideas Grow.</strong></p>
<p>I’m unraveltao. I write about what I learn and build tools along the way.</p>

<p>
  <a href="https://unraveltao.github.io/">🏡 Home</a> ·
  <a href="https://unraveltao.github.io/#/writing/">✍️ Writing</a> ·
  <a href="https://unraveltao.github.io/#/personal-os/">🧠 Personal OS</a> ·
  <a href="https://unraveltao.github.io/#/projects/">🛠️ Projects</a> ·
  <a href="https://unraveltao.github.io/#/memory/">📓 Open Memory</a>
</p>
<p><a href="docs/README.zh-CN.md">简体中文</a> · <a href="https://unraveltao.github.io/rss.xml">RSS</a> · <a href="https://unraveltao.github.io/contact/">Contact</a></p>

</div>

## 🌿 Explore the garden

An interactive personal website for writing, learning, building and remembering. The homepage brings together the latest writing, selected projects and a 3D scene you can explore.

| Destination | What you will find |
| --- | --- |
| ✍️ [Writing](https://unraveltao.github.io/#/writing/) | Published essays, technical notes and reflections, searchable and filterable by category and year. |
| 🧠 [Personal OS](https://unraveltao.github.io/#/personal-os/) | Ideas, reflections and reusable methods, organized into reading paths. |
| 🛠️ [Projects](https://unraveltao.github.io/#/projects/) | Selected engineering projects, their purpose and links to their source. |
| 📓 [Open Memory](https://unraveltao.github.io/#/memory/) | Recent public journal entries from a separate [OpenMemory repository](https://github.com/unraveltao/OpenMemory). |

### 🎨 Six ways to visit

[🌸 Spring](https://unraveltao.github.io/?theme=spring) · [☀️ Summer](https://unraveltao.github.io/?theme=summer) · [🍂 Autumn](https://unraveltao.github.io/?theme=autumn) · [❄️ Winter](https://unraveltao.github.io/?theme=winter) · [💻 Geeker](https://unraveltao.github.io/?theme=geeker&time=day) · [⌨️ Hacker](https://unraveltao.github.io/?theme=hacker&time=night)

Explore the seasonal garden or the interactive workspaces. Change daylight, drag to look around, explore in 3D, and enable sound if you wish. On article pages, adjust reading preferences using the Aa control.

## ✍️ Writing & Personal OS

| Reading path | Focus |
| --- | --- |
| 💭 [Thinking](https://unraveltao.github.io/#/writing/thinking/) | Ideas, perspectives and principles that shape decisions. |
| 🔎 [Review](https://unraveltao.github.io/#/writing/review/) | Reflections on real practice and what can change. |
| 🧩 [Skill](https://unraveltao.github.io/#/writing/skill/) | Reusable methods, workflows and practical notes. |
| 📓 [Open Memory](https://unraveltao.github.io/#/memory/) | Today and the preceding nine calendar days of public journals (Asia/Shanghai). |

The Garden links the journal in place of Log. Existing [Log posts](https://unraveltao.github.io/personal-os/log/) remain available in the article archive. Use the [direct writing archive](https://unraveltao.github.io/posts/) and direct article URLs for permanent references.

## 🛠️ Selected projects

| Project | Purpose | Source |
| --- | --- | --- |
| [Lattice](https://unraveltao.github.io/#/projects/lattice/) | A Windows desktop platform for web widgets, plugins, permissions and agent workflows. | [GitHub](https://github.com/unraveltao/Lattice) |
| [Computer Science Atlas](https://unraveltao.github.io/#/projects/computer-science-atlas/) | An open, interconnected map of computer science knowledge. | [GitHub](https://github.com/unraveltao/Computer-Science-Atlas) |
| [Skills](https://unraveltao.github.io/#/projects/skills/) | Independently installable Agent Skills for learning, research, engineering and repeatable tasks. | [GitHub](https://github.com/unraveltao/Skills) |

## ⚙️ Development

The site uses React 19, React Router 7, Vite 8, TypeScript and Velite. The build prerenders direct article and project URLs, generates the interactive Garden homepage, and validates the resulting static site.

Use Node.js 22 and pnpm 9:

```bash
pnpm install --frozen-lockfile
pnpm test
pnpm build
pnpm preview
```

Open [localhost:4321](http://localhost:4321/) to see the built Garden. For React pages and local draft previews, use `pnpm dev` and [localhost:5173/posts/](http://localhost:5173/posts/).

<details>
<summary>📚 Maintenance and documentation</summary>

- [Maintenance and publishing](docs/07-Maintenance.md)
- [Documentation index](docs/00-Project-Overview.md)
- [Architecture](docs/04-Technical-Architecture.md)
- [Design system](docs/03-Design-System.md)
- [Test guide](tests/README.md)
- [Repository instructions](AGENTS.md)

New Posts use `content/posts/<slug>/index.md` (legacy MDX remains supported); Projects use `content/projects/<slug>/index.mdx`. The Garden is built from `garden-experience/`. Public journals are published separately through [OpenMemory](https://github.com/unraveltao/OpenMemory/blob/main/FEED.md).

GitHub Actions checks changes; GitHub Pages hosts the production site and Vercel provides branch/PR previews. This is a personally maintained public website for reference, not a supported starter template or a repository accepting code contributions.

</details>

---

<div align="center">
  <p>Let ideas grow. Build what matters.</p>
  <sub>unraveltao · 以代码炼道</sub>
</div>
