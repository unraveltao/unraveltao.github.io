<div align="center">

<img src="../public/assets/unravel-readme-banner.gif" alt="UNRAVEL — Beyond Boundaries" width="100%">

# 个人博客

工程实践、技术学习与独立开发。

[访问博客](https://unraveltao.github.io/) · [文章](https://unraveltao.github.io/#/writing/) · [Personal OS](https://unraveltao.github.io/#/personal-os/) · [项目](https://unraveltao.github.io/#/projects/) · [Open Memory](https://unraveltao.github.io/#/memory/)

[English](../README.md) · [RSS](https://unraveltao.github.io/rss.xml) · [联系我](https://unraveltao.github.io/contact/)

</div>

## 文章

记录软件工程、计算机科学、我所创造的工具，以及实践中的学习与思考。

- [Thinking](https://unraveltao.github.io/#/writing/thinking/) — 思想与观点。
- [Review](https://unraveltao.github.io/#/writing/review/) — 实践与复盘。
- [Skill](https://unraveltao.github.io/#/writing/skill/) — 方法与工作流。
- [Open Memory](https://unraveltao.github.io/#/memory/) — 来自[公开日记](https://github.com/unraveltao/OpenMemory)的近期记录。

原有 [Log 文章](https://unraveltao.github.io/personal-os/log/) 仍然保留。长期引用请使用[独立文章归档](https://unraveltao.github.io/posts/)中的直接链接。

[Computer Science Atlas](https://unraveltao.github.io/Computer-Science-Atlas/) 是另一项持续建设的计算机科学知识地图。

## 代表作品

**[Lattice](https://github.com/unraveltao/Lattice)**

面向 Windows 的桌面平台，支持 Web 小组件安装、权限管理与 Agent 工作流。[版本发布](https://github.com/unraveltao/Lattice/releases) · [技术架构](https://github.com/unraveltao/Lattice/blob/main/docs/ARCHITECTURE.md)

**[Unravel Skills](https://github.com/unraveltao/Skills)**

用于学习、工程实践和日常自动化的独立可安装 Agent Skills。[在线目录](https://unraveltao.github.io/Skills/skills/) · [安装指南](https://unraveltao.github.io/Skills/docs/getting-started/installation/)

**[AutoCopy](https://github.com/unraveltao/Automated-Copywriting)**

为真实的多平台文章发布流程开发的自动化工具，包含 Markdown 转换、可恢复的发布队列和 HTML 运行报告。浏览器自动化仍依赖平台行为。

## 网站体验

Digital Garden（数字花园）是博客的交互式首页，包含四季场景和两种工作空间。

[春](https://unraveltao.github.io/?theme=spring) · [夏](https://unraveltao.github.io/?theme=summer) · [秋](https://unraveltao.github.io/?theme=autumn) · [冬](https://unraveltao.github.io/?theme=winter) · [Geeker](https://unraveltao.github.io/?theme=geeker&time=day) · [Hacker](https://unraveltao.github.io/?theme=hacker&time=night)

## 本地开发

React · React Router · Vite · TypeScript · Velite

使用 Node.js 22 和 pnpm 9。

```bash
pnpm install --frozen-lockfile
pnpm test
pnpm build
pnpm preview
```

访问 [localhost:4321](http://localhost:4321/) 查看构建后的正式站点效果。使用 `pnpm dev` 开发 React 页面与本地预览草稿。

正式网站托管于 GitHub Pages，Vercel 提供分支与 PR 预览。

## 工程文档

- [文档索引](00-Project-Overview.md)
- [维护与文章发布](07-Maintenance.md#publish-writing)
- [部署与故障恢复](07-Maintenance.md#release-and-recovery) · [部署工作流](../.github/workflows/deploy.yml)
- [技术架构](04-Technical-Architecture.md) · [设计系统](03-Design-System.md)
- [测试验收指南](../tests/README.md) · [仓库协作规则](../AGENTS.md)

仓库公开供参考，不接受代码贡献，也不是受支持的项目模板。
