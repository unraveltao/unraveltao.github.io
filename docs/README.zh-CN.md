<div align="center">

<img src="../public/assets/unravel-readme-banner.gif" alt="UNRAVEL — Beyond Boundaries" width="100%">

<h1>🌱 数字花园 · Digital Garden</h1>

<p><strong>Let Ideas Grow · 让思想自然生长。</strong></p>
<p>我是古月开源，记录学习所得，并在探索中创造工具。</p>

<p>
  <a href="https://unraveltao.github.io/">🏡 首页</a> ·
  <a href="https://unraveltao.github.io/#/writing/">✍️ 文章</a> ·
  <a href="https://unraveltao.github.io/#/personal-os/">🧠 Personal OS</a> ·
  <a href="https://unraveltao.github.io/#/projects/">🛠️ 项目</a> ·
  <a href="https://unraveltao.github.io/#/memory/">📓 Open Memory</a>
</p>
<p><a href="../README.md">English</a> · <a href="https://unraveltao.github.io/rss.xml">RSS</a> · <a href="https://unraveltao.github.io/contact/">联系我</a></p>

</div>

## 🌿 探索花园

一个关于写作、学习、创造与记录的交互式个人网站。首页展示最新文章、精选项目，以及可自由探索的 3D 场景。

| 入口 | 内容 |
| --- | --- |
| ✍️ [Writing](https://unraveltao.github.io/#/writing/) | 公开文章、技术笔记与思考，支持搜索及分类、年份筛选。 |
| 🧠 [Personal OS](https://unraveltao.github.io/#/personal-os/) | 将思想、复盘与可复用的方法整理为阅读路径。 |
| 🛠️ [Projects](https://unraveltao.github.io/#/projects/) | 精选工程项目、项目目标以及源码入口。 |
| 📓 [Open Memory](https://unraveltao.github.io/#/memory/) | 来自独立 [OpenMemory 仓库](https://github.com/unraveltao/OpenMemory) 的近期公开日记。 |

### 🎨 六种主题

[🌸 春](https://unraveltao.github.io/?theme=spring) · [☀️ 夏](https://unraveltao.github.io/?theme=summer) · [🍂 秋](https://unraveltao.github.io/?theme=autumn) · [❄️ 冬](https://unraveltao.github.io/?theme=winter) · [💻 Geeker](https://unraveltao.github.io/?theme=geeker&time=day) · [⌨️ Hacker](https://unraveltao.github.io/?theme=hacker&time=night)

探索四季花园与交互式工作空间。可以切换光照、拖动视角、进入 3D 探索模式，也可以按需开启声音。阅读文章时，通过 Aa 调节阅读偏好。

## ✍️ 文章与 Personal OS

| 阅读路径 | 内容 |
| --- | --- |
| 💭 [Thinking](https://unraveltao.github.io/#/writing/thinking/) | 思想、观点与决策原则。 |
| 🔎 [Review](https://unraveltao.github.io/#/writing/review/) | 真实实践中的复盘与改进。 |
| 🧩 [Skill](https://unraveltao.github.io/#/writing/skill/) | 可复用的方法、工作流与实践笔记。 |
| 📓 [Open Memory](https://unraveltao.github.io/#/memory/) | 上海时间当天及此前九个自然日的公开日记。 |

新版花园中的 Log 入口由 Open Memory 承接，原有 [Log 文章](https://unraveltao.github.io/personal-os/log/) 仍保留在文章归档中。长期引用时使用[独立文章归档](https://unraveltao.github.io/posts/)及文章的直接链接。

## 🛠️ 精选项目

| 项目 | 简介 | 源码 |
| --- | --- | --- |
| [Lattice](https://unraveltao.github.io/#/projects/lattice/) | 面向 Windows 的桌面平台，支持 Web 小组件、插件、权限与 Agent 工作流。 | [GitHub](https://github.com/unraveltao/Lattice) |
| [Computer Science Atlas](https://unraveltao.github.io/#/projects/computer-science-atlas/) | 持续建设、相互连接的开放计算机科学知识地图。 | [GitHub](https://github.com/unraveltao/Computer-Science-Atlas) |
| [Skills](https://unraveltao.github.io/#/projects/skills/) | 用于学习、研究、工程与重复任务的独立可安装 Agent Skills。 | [GitHub](https://github.com/unraveltao/Skills) |

## ⚙️ 本地开发

网站使用 React 19、React Router 7、Vite 8、TypeScript 和 Velite。构建过程预渲染独立文章和项目页面、生成交互式花园首页，并校验静态站点产物。

使用 Node.js 22 和 pnpm 9：

```bash
pnpm install --frozen-lockfile
pnpm test
pnpm build
pnpm preview
```

访问 [localhost:4321](http://localhost:4321/) 查看构建后的花园。只需开发 React 页面或本地预览草稿时，使用 `pnpm dev` 并访问 [localhost:5173/posts/](http://localhost:5173/posts/)。

<details>
<summary>📚 维护与工程文档</summary>

- [维护与发布指南](07-Maintenance.md)
- [文档索引](00-Project-Overview.md)
- [技术架构](04-Technical-Architecture.md)
- [设计系统](03-Design-System.md)
- [测试指南](../tests/README.md)
- [仓库协作规则](../AGENTS.md)

新文章使用 `content/posts/<slug>/index.md`（兼容旧 MDX），项目使用 `content/projects/<slug>/index.mdx`。花园源文件位于 `garden-experience/`。公开日记由 [OpenMemory](https://github.com/unraveltao/OpenMemory/blob/main/FEED.md) 独立发布。

GitHub Actions 负责检查变更，GitHub Pages 托管正式网站，Vercel 提供分支与 PR 预览。本站由个人维护，仓库公开供展示与参考，不接受代码贡献，也不是受支持的项目模板。

</details>

---

<div align="center">
  <p>Let ideas grow. Build what matters.</p>
  <sub>古月开源 · 以代码炼道</sub>
</div>
