# AGENTS.md — AI 开发约束

本文件约束所有参与本仓库的 AI 编程助手。开始改动前，先阅读本文件、`docs/technical.md`；`STYLE.md` 建立后，任何视觉改动还必须先阅读它。先运行 `git status`，保留用户或其他人的未提交改动，不要覆盖、重置或批量删除不属于本次任务的内容。

## 1. 项目定位与不可违背的约束

- 这是一个中文个人博客，最终以**纯静态站点**发布在 **GitHub Pages** 的 `github.io` 域名下，不使用 Vercel、Node.js 常驻服务、数据库或云端函数。
- `next.config.ts` 必须保持 `output: "export"`，`pnpm build` 的最终交付物是 `out/` 下的静态文件。
- 不要重新启用 `cacheComponents` 或 `partialPrefetching`：当前 Next.js 版本明确不支持它们与静态导出同时使用。
- 不使用依赖请求时服务器的能力：cookies、headers、Server Actions、rewrites、redirects、动态 `dynamicParams`、默认图片优化接口、在请求时读取数据的 Route Handler 等。需要交互时优先用客户端组件在浏览器内完成。
- 不引入追踪脚本、远程字体、外部运行时接口或新的付费服务；确需第三方资源时先说明目的、隐私影响和静态导出兼容性，并得到用户同意。
- 不捏造用户的真实姓名、经历、项目、社交账号或联系方式。未获得真实资料前，保留 `src/data/site.ts` 中明确的占位内容，并在交付说明里提醒替换。

## 2. 部署目标写清楚：路径与域名

部署目标是 GitHub Pages，且必须同时兼容以下两种仓库：

| 仓库 | 公开地址 | 资源根路径 |
| --- | --- | --- |
| `<owner>.github.io`（用户/组织站点） | `https://<owner>.github.io/` | `""` |
| 其他仓库，例如 `huyuloong`（项目站点） | `https://<owner>.github.io/huyuloong/` | `"/huyuloong"` |

- `src/config/deployment.ts` 的 `resolveBasePath()` 在 Actions 中根据 `GITHUB_REPOSITORY` 自动判断；本地构建默认根路径。
- 非空的 `NEXT_PUBLIC_BASE_PATH` 是显式覆盖；`/` 表示强制根路径。`src/config/deployment.ts` 的 `resolveSiteUrl()` 负责 metadata 使用的绝对地址，`NEXT_PUBLIC_SITE_URL` 可覆盖（自定义域名场景）。
- 自定义域名部署在域名根路径时，应同时设置 `NEXT_PUBLIC_SITE_URL` 与 `NEXT_PUBLIC_BASE_PATH=/`；不要只改其中一个而让资源路径与 metadata 不一致。
- 不要硬编码用户名、仓库名或域名。不要假设站点一定在根路径：站内路由用 `next/link`（会自动加 `basePath`），但 `public/` 下的静态资源、下载链接、`<img>` / `<a>` 手写路径、Open Graph 图片等不会自动加前缀，必须通过带 `basePath` 的辅助函数生成。
- 本地导出验证至少覆盖两种路径：根路径，以及 `NEXT_PUBLIC_BASE_PATH=/huyuloong pnpm build`。检查 `out/index.html` 中的 `/_next/...` 资源已带前缀，并实际打开页面确认 CSS/JS/锚点正常。
- 部署工作流是 `.github/workflows/deploy.yml`：只有 push 到 `deploy` 分支才会自动部署；`master` 是开发分支，不触发部署，也没有 `workflow_dispatch` 手动入口。`deploy` 已启用分支保护（要求 Pull Request、禁止直接 push 和强推、规则对管理员生效），只能通过 PR 合并进入；常规流程是在 `master` 提交并推送，然后创建 `master → deploy` 的 PR 并合并。`github-pages` environment 的部署分支策略只允许 `deploy`。使用 GitHub 官方 Pages Actions，权限只有 `contents: read`、`pages: write`、`id-token: write`。不要恢复 `main` / `master` 触发，也不要改用会在构建时改写配置的 `configure-pages` 的 `static_site_generator` 选项。
- 未经用户明确要求，不要自行创建 GitHub 仓库、推送到远端、开启/修改 Pages、改仓库可见性或绑定自定义域名。也不能在没有实际运行成功的情况下声称“已部署上线”。

## 3. Next.js 16 的使用方式

- 当前安装版本是 Next.js 16.5.3。这个版本与训练数据中的旧版可能有破坏性差异：写代码之前先读 `node_modules/next/dist/docs/` 中与本次改动相关的文档（静态导出、配置、metadata、路由等），遵循文档中的新约定和弃用提示。
- 使用 App Router + `src/` 目录；路径别名 `@/*` 指向 `src/*`。默认写 Server Component，只有需要 state、事件处理或浏览器 API 时才给最小范围的组件加 `"use client"`。
- 多页面站内 `next/link` 保持 `prefetch={false}`：当前 Next.js 静态导出的默认预取会请求不存在的路由级 payload 并产生 404，关闭后点击跳转仍正常。
- `LayoutProps<"/">` 等类型由 Next.js 生成；改动后以 `pnpm build` 的类型检查为准，不手写重复的框架类型。
- `AGENTS.md` 末尾由 Next.js 管理的 nextjs-agent-rules 与 nextjs-agent-upgrade 区块可能被 `next dev` / `next build` 重写，保留其标记和区块。项目自身的约束写在这些区块之外；正文里不要原样写出管理区块的起始标记，否则 Next 的生成器会从正文中的第一处标记开始替换，误删中间的约束内容。
- 图片放 `public/`，`next/image` 已配置 `images.unoptimized: true`；使用 `next/image` 时仍需自行处理 `basePath` 前缀。静态导出不会运行默认图片优化服务。

## 4. 代码、内容与视觉

- 文案与个人资料集中在 `src/data/site.ts`，优先改数据而不是把文字散落在 JSX 中；引用多行标题时保留 `titleLines` 的手动分行结构，并在窄屏检查溢出。
- 顶部导航指向 `/about/`、`/now/`、`/writing/`、`/fun/`、`/contact/` 独立页面，不要改回首页区块锚点；站内链接使用 `next/link`。左上角品牌与一级子页面「返回首页」链接到 `/`，子页面复用 Section 组件并传 `headingLevel="h1"`，首页保持 `h2`；`/fun/` 下的游戏页是列表的子页面，通过 `SubpageShell` 的 `backHref` 返回 `/fun/`，每页仍保持唯一 `h1`。
- `src/components/` 按职责分目录，不要把组件目录直接平铺在根目录：`game/<game-name>/` 放独立小游戏（每个游戏一个小写目录名，新增游戏沿用此结构，当前为 `game/memory-match/`、`game/2048/`、`game/pipes/`）；`layout/` 放跨页面布局与全局外壳（`site-header`、`site-footer`、`subpage-shell`、`page-effects`）；`section/` 放页面内容区块（`about-section`、`now-section`、`writing-section`、`fun-section`、`contact-section`）。组件目录入口统一为 `index.tsx`，专属样式放同目录 `<name>.module.css`；外部通过 `@/components/<category>/<name>` 导入，分类内部可用相对路径。
- 「有趣的东西」条目可通过 `siteConfig.fun.items[].logo` 选择右上角自定义 logo，并在 `src/components/game/logos.tsx` 注册对应的 `game/<game-name>/logo.tsx`；字段缺失或未注册时必须回退到原有 `.nowMedia::before` 默认圆环（`data-has-logo` 只在自定义 logo 实际渲染时设置），不要影响 Now 卡片的默认圆环。
- 颜色、字体、间距、圆角等共享视觉决策必须使用 `src/app/globals.css` 中的设计 token，不在组件里散落重复的魔法色值；插画内部的渐变、透明叠加等局部细节可以留在对应 CSS Module。页面级样式放 CSS Modules。项目已带 Tailwind CSS v4，但不要同时引入另一套 UI 框架或 CSS-in-JS。
- `STYLE.md` 是风格唯一依据，不要凭个人偏好另起炉灶；需要偏离时先更新文档并说明理由。
- TypeScript `strict`；不使用 `any` 逃避类型；不通过禁用 ESLint 规则来掩盖问题。组件与类名用清晰语义命名，避免巨型单文件；可复用结构及时抽为组件。
- 可访问性是交付标准：保留语义化 header/main/section/footer 与正确标题层级，图片有 alt 或显式装饰性标记，键盘可访问、`:focus-visible` 清晰，颜色对比达标，装饰性动效尊重 `prefers-reduced-motion`。
- 移动优先检查 320px、375px、768px、1024px、1440px；不要出现横向滚动、文字遮挡、不可点击的占位链接或无效导航。没有真实内容的栏目提供诚实、完整的空状态，不编造文章或链接。
- 保持静态优先与轻量：不引入只为小效果的大型客户端依赖，不把整页改成客户端组件，不提交生成的 `.next/`、`out/`、`node_modules/`。

## 5. 开发闭环

```bash
pnpm install --frozen-lockfile
pnpm dev        # 本地 http://localhost:3000
pnpm lint       # ESLint；必须通过
pnpm build      # 类型检查 + 静态导出到 out/；必须通过
pnpm check:export # 检查导出 HTML 的资源、basePath 与锚点；必须通过
pnpm verify     # 依次执行 lint、build、check:export
```

完成定义（DoD）：

1. 改动符合本文件与 `STYLE.md`，内容已放进合适的数据/组件位置。
2. `pnpm lint`、`pnpm build` 通过；相关脚本或配置不存在未经验证的错误。
3. `out/index.html` 存在，根路径与 GitHub 项目子路径下的 HTML/CSS/JS 引用正确。
4. 页面在桌面与手机宽度可正常阅读、操作，动效降级有效；有视觉改动时用真实浏览器截图自查。
5. 交付时说明改了哪些文件、实际验证了什么，以及仍需用户提供的真实资料、GitHub 用户名/仓库名或尚未完成的部署步骤。

## 6. 常见改动入口

| 想改什么 | 先看哪里 |
| --- | --- |
| 姓名、简介、近况、邮箱、导航 | `src/data/site.ts` |
| 首页 / 独立页面 / 内容区块 | `src/app/page.tsx`、`src/app/*/page.tsx`、`src/components/section/*-section/index.tsx` |
| 导航 / 页脚 / 子页面外壳 / 滚动显现 | `src/components/layout/site-header/`、`site-footer/`、`subpage-shell/`、`page-effects/` |
| 首页视觉与响应式 | `src/app/page.module.css`、`src/app/globals.css` |
| 字体、颜色、圆角、间距 token | `src/app/globals.css` |
| 页面标题、描述、Open Graph | `src/app/layout.tsx` |
| 有趣的东西列表与游戏 | `src/app/fun/page.tsx`、`src/app/fun/memory/page.tsx`、`src/app/fun/2048/page.tsx`、`src/app/fun/pipes/page.tsx`、`src/components/section/fun-section/`、`src/components/game/memory-match/`、`src/components/game/2048/`、`src/components/game/pipes/` |
| 站点图标 | `src/app/icon.svg` |
| `basePath` / 站点 URL 推导 | `src/config/deployment.ts` |
| 导出产物自检 | `scripts/check-export.mjs` |
| GitHub Pages 部署 | `.github/workflows/deploy.yml`、`docs/technical.md` |
| Cloudflare Workers 部署（可选） | `wrangler.jsonc`、`docs/technical.md` |
| AI 行为约束 / 视觉约束 | `AGENTS.md` / `STYLE.md` |

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
