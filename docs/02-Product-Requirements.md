# Product Requirements

> Updated on 2026-12-14. `velite.config.ts` is the source of truth for field types and validation; this document describes product intent.

## 1. Scope

The site is a personal homepage, project portfolio, and selected technical writing. It has two content entities: Post and Project. Series is metadata on Posts, not a separate entity. Article prose remains primarily Chinese; some interface copy is in English. Technical documentation is maintained in English and the README is bilingual. The site does not accept code contributions.

## 2. Pages and URLs

| URL | Purpose |
|---|---|
| `/` | Digital Garden, three latest Posts, ordered Projects and footer contacts |
| `/projects/` | Projects, sorted by `order` and then name |
| `/projects/:slug/` | Project details |
| `/posts/` | Published posts in reverse chronological order with category, title, publication date, and summary |
| `/posts/:slug/` | Category, title, publication date, summary, Post body, table of contents, and optional series navigation |
| `/personal-os/` | Directory of the four registered Post categories |
| `/personal-os/:category/` | Published Posts filtered to one registered category |
| `/contact/` | Public contact methods and links to the author's other platforms, presented in English |
| `/series/:series/` | Published posts in a series |
| `/workshop/`, `/workflow/` | Legacy routes retained for existing links, outside the primary navigation |
| `/404/` | Not-found page; static hosting also receives a root `404.html` |

The build also generates RSS and a sitemap. There is no separate tag index or About page. Public links and canonical URLs use trailing slashes. Published slugs remain stable; URLs do not contain dates.

## 3. Navigation

On the Garden homepage the brand returns home. The navigation opens Writing, Personal OS, Projects and Open Memory. Search, sound and theme controls sit in the header. The footer offers Contact, GitHub and RSS. Direct React pages retain their own header and settings menu.

## 4. Page behavior

### Homepage

Show the introduction and interactive scene, then the three newest published Posts and all public Projects in catalog order. The homepage uses English controls and preserves the original language of each entry. The footer Contact dialog shows approved accounts. Never display example contact values.

Garden views use hash links such as `/#/writing/` and `/#/memory/`. Writing supports text, category and year filters. In Garden Personal OS, categories without Posts are hidden and the Log slot opens Open Memory. The direct category URL `/personal-os/log/` continues to list blog Posts. Share the direct article or project URL for a permanent link.

The remaining subsections describe the direct React pages.

### Projects

Every Project has a name. Add summaries, status, stack, and links only when verified information is available; omit unknown optional values. Project status may be Idea, Active, Done, or Archived. Details may explain the problem, implementation, and trade-offs when source material supports them.

Render repository, documentation, and demo links independently from `repo`, `docs`, and `demo`. Omit missing links without placeholders; never use the site's Workshop as a substitute demo. Do not use decorative product-window imagery on project details. Real screenshots may be added to project content when supplied by the author. The project list may use decorative illustrations.

Below project details, show published Posts whose `project` matches the project slug, in the same date order as the writing list. Hide the section when there are no matches. Projects have no publication date and do not appear in RSS, tag filters, or series.

### Writing

Posts may contain methods, technical decisions, and practice-based retrospectives. Preserve existing URLs. The writing list remains available regardless of homepage selection and orders posts newest first on a vertical timeline. Each row connects its date and a small sequence number to the title, summary, and reading time with a fine left rail and node, and shows its category in the category's seasonal color. Keep a little space between the number and node. Use an underline below article content that is long enough to cover the longest title, while remaining inside the article column. Show at most 20 Posts per page; when there are more results, provide previous/next arrows and a compact current/total page indicator, and number rows 01–20 on each page. Do not add year groups, category filters, or topic-tag chips. Post bodies begin at `h2` and do not skip heading levels. Article pages show Category, Published At, and Summary as labeled properties; do not show publication status. Topic tags remain in frontmatter and can appear as links below the article. Set `updated` only after a substantive revision.

### Personal OS

`/personal-os/` presents four linked editorial categories as a responsive card grid: Thinking, Review, Skill, and Log. Each category page lists published Posts whose required `category` matches that category. The Thinking category is the Personal OS home for thinking articles; the other categories follow the same metadata-driven rule. A category page with no published Posts shows a concise empty state. Existing Post URLs remain unchanged.

### Appearance and reading typography

The header gear opens a compact four-tab personal menu labeled in English: Theme, Reading, Contact, and Support. Show only the selected tab's contents so long controls do not stack into one tall panel. Theme retains the six existing color themes. Reading provides font family (site default, sans, serif), text size, line spacing, and reading width. These preferences apply to long-form Post and Project bodies; navigation, theme colors, article heading hierarchy, and code typography remain stable. Changes apply immediately, persist on the current device, and include a restore-defaults action. Defaults preserve each theme's current body typography. Contact shares the approved links with `/contact/`. Support shows the owner-provided appreciation QR at its original square proportions without masking or cropping the code area, offers a full-size image link, and displays the English slogan as live text. Do not include screenshot framing or image-embedded slogans. Tab labels and all four page titles use the same compact visual system and remain keyboard operable.

### Contact and other platforms

`/contact/` presents public contact methods and content-platform accounts in English, grouped separately. The gear menu's Contact tab uses the same shared component and link data. On both the Garden and the React contact surfaces, the entire QQ and WeChat buttons (brand mark and label) copy their respective contact IDs without displaying them. Each action announces success or failure. Bilibili, Zhihu and GitHub are links to the author’s profiles. Bilibili, Zhihu, GitHub, QQ and WeChat use the same locally served SVG marks from [Simple Icons](https://github.com/simple-icons/simple-icons); the contact buttons and their accessible labels remain independent of the marks. Link data is maintained in `app/lib/contact-links.ts`; do not publish example values or infer personal details from account metadata. Until approved values are added, show a short pending message in each group. The Email link appears alongside QQ and WeChat and opens a message composer without displaying the address as text; visitors attach files themselves. The footer links to this page. Do not add a new content collection for these static links. The Support tab displays the owner-provided appreciation QR and English text; preserve its square scan area and do not invent payment links or account details.

## 5. Content model and authoring

### 5.1 Files

- Posts: `content/posts/<slug>/index.md` (preferred); legacy `index.mdx` is supported
- Projects: `content/projects/<slug>/index.mdx`
- Series metadata: `content/series.json`
- Post images: normally beside the post and referenced with a relative path. Reusable method illustrations may live in `public/assets/`.

There is no Page collection or `content/pages/` directory.

### 5.2 Post fields

A Post requires a registered category (`thinking`, `review`, `skill`, or `log`), a title, a conclusion-oriented summary, a date, and 1–3 kebab-case tags. The title is at most 40 characters and the summary is 20–160 characters. Slugs and tags use lowercase letters, digits, and hyphens. Optional fields include project, series, order, draft, featured, and updated. A Post in a series requires a positive integer `order`. Personal OS category pages use the Post's category metadata; `series` remains for genuine ordered sequences. `updated` records a substantive change, not every edit.

### 5.3 Project fields and publishing

The Project name is required. Summary, stack, status, repository, documentation, demo, order, and draft are optional; when supplied, summary is 20–80 characters, stack contains 1–5 kebab-case values, and status is `idea`, `active`, `done`, or `archived`. Projects have no date.

Field types, defaults, and validation are defined in `velite.config.ts`. Post publication uses only `app/lib/publish.ts`: a Post is published when it is not a draft and its date is no later than the current date in Asia/Shanghai. Development mode exposes drafts and future-dated Posts for preview. Production builds exclude draft Projects.

### 5.4 Writing conventions

Label code fences with their language. Give images descriptive alt text. Use complete HTTPS URLs for external links and root-relative, trailing-slash URLs for internal links. Avoid italic emphasis in Chinese prose. Put the main conclusion in the summary. Base project claims on verified source material.

### 5.5 Validation

Review Velite diagnostics even when the process exits successfully. Cross-file checks cover duplicate series order, unknown series, more than one published featured Post, and `updated` earlier than `date`; these rules are maintained in `scripts/lib/content-rules.mjs` with regression tests. The content validator accepts one source file per Post (`index.md` or `index.mdx`) and reports duplicate files. Source checks enforce chapter numbering, H1 and heading hierarchy, fenced code labels and private Notion references. Built output checks rendered heading hierarchy, same-site route slashes, local link/anchor targets and images with alt text. External sites and the independent OpenMemory deployment are not fetched during build. Custom slug collisions still require review. Legacy MDX syntax, whether an image matches its alt text, factual accuracy, and typos require human review.

## 6. Quality criteria

`pnpm test` and `pnpm build` must pass. At 375px, pages must not scroll horizontally; keyboard users must be able to operate navigation and primary interactions. First-screen JavaScript must remain below 130KB gzip; measurement history is in [Technical Architecture](04-Technical-Architecture.md), and Lighthouse scores need a fresh measurement. Verify readable content, correct links and canonicals, RSS exclusion of Projects and unpublished content, a 301 for missing trailing slashes, and a 404 for unknown paths in the static preview.


## 7. Garden interaction and accessibility

Digital Garden is the default homepage. The interactive experience does not offer a switch back to a classic homepage. Existing direct article, project, and archive URLs and the publishing workflow remain stable.

The workshop keyboard types automatically when motion is enabled. Select the keyboard for a short input or the projector for a demonstration. With the canvas focused, Space and Enter trigger those actions and the arrow keys rotate the view. Sound requires an explicit opt-in. Opening an article or hiding the tab pauses the scene. The public journal spans today and the previous nine calendar days in Shanghai.
