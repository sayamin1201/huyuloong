# huyuloong 技术文档

本文档面向维护者和协作者，说明项目的开发方式、静态导出原理与 GitHub Pages 部署流程。对外介绍见仓库根目录的 `README.md`，AI 协作约束见 `../AGENTS.md`。

## 1. 项目概览

- **框架**：Next.js 16.5.3（App Router）+ React 19 + TypeScript（strict）
- **包管理器**：pnpm 11（版本写在 `package.json` 的 `packageManager` 字段）
- **运行环境**：Node.js 22 及以上
- **交付形态**：纯静态 HTML、CSS 与 JavaScript，输出到 `out/`
- **目标平台**：GitHub Pages，同时兼容用户站点和项目站点
- **页面结构**：深色编辑式多页面个人主页：首页 `/` 包含终端开机首屏、滚动动态条和内容概览；「关于 / 近况 / 文章 / 有趣的东西 / 联系」分别是 `/about/`、`/now/`、`/writing/`、`/fun/`、`/contact/` 独立静态页面；「有趣的东西」的卡片列表下挂「记忆配对」`/fun/memory/`、数字合并游戏「2048」`/fun/2048/` 与管道旋转游戏「管道连接」`/fun/pipes/`

> 页面中的人名、简介、邮箱和示例近况都是占位内容。它们集中在 `src/data/site.ts`，正式发布前请统一替换。

## 2. 本地开发

在项目根目录执行：

```bash
pnpm install --frozen-lockfile
pnpm dev
```

打开 <http://localhost:3000>。常用命令：

| 命令 | 作用 |
| --- | --- |
| `pnpm dev` | 启动本地开发服务器 |
| `pnpm lint` | 运行 ESLint |
| `pnpm build` | 类型检查并静态导出到 `out/` |
| `pnpm check:export` | 检查导出 HTML 的资源、路径、锚点和基础语义 |
| `pnpm verify` | 依次执行 lint、build 和 check:export |

静态导出模式不使用 `next start`。本地查看构建产物时，用任意静态文件服务器托管 `out/` 即可，例如 `pnpm dlx serve out`。

## 3. 目录结构

```text
.
├─ .github/workflows/deploy.yml   # GitHub Pages 构建与部署
├─ docs/technical.md              # 本文档
├─ scripts/check-export.mjs       # 静态导出产物自检
├─ STYLE.md                       # 视觉与风格约束（唯一风格依据）
├─ src/
│  ├─ app/
│  │  ├─ fonts/                    # 本地托管的 woff2 字体文件
│  │  ├─ fonts.ts                  # next/font/local 字体定义
│  │  ├─ globals.css              # 全局样式重置与设计 token
│  │  ├─ layout.tsx               # 根布局、metadata、viewport
│  │  ├─ page.tsx                 # 首页（Hero + Ticker + 区块概览）
│  │  ├─ page.module.css          # 首页样式与响应式规则
│  │  ├─ about/page.tsx           # 关于独立页
│  │  ├─ now/page.tsx             # 近况独立页
│  │  ├─ writing/page.tsx         # 文章独立页
│  │  ├─ fun/page.tsx             # 有趣的东西卡片列表页
│  │  ├─ fun/memory/page.tsx      # 记忆配对游戏页
│  │  ├─ fun/2048/page.tsx        # 2048 数字合并游戏页
│  │  ├─ fun/pipes/page.tsx       # 管道连接游戏页
│  │  ├─ contact/page.tsx         # 联系独立页
│  │  └─ icon.svg                 # 站点图标
│  ├─ components/
│  │  ├─ game/
│  │  │  ├─ logos.tsx                  # 游戏 logo 注册表（可选字段）
│  │  │  ├─ 2048/
│  │  │  │  ├─ index.tsx               # 2048（客户端组件）
│  │  │  │  ├─ logic.ts                # 纯函数：移动、合并、计分、生成、判负
│  │  │  │  ├─ 2048.module.css
│  │  │  │  ├─ logo.tsx                # 2048 logo v1（二生四）
│  │  │  │  └─ logo.module.css
│  │  │  ├─ pipes/
│  │  │  │  ├─ index.tsx               # 管道连接（客户端组件）
│  │  │  │  ├─ logic.ts                # 纯函数：生成、接口、通水、旋转
│  │  │  │  ├─ pipes.module.css
│  │  │  │  ├─ logo.tsx                # 管道连接 logo v1（一管通）
│  │  │  │  └─ logo.module.css
│  │  │  └─ memory-match/
│  │  │     ├─ index.tsx              # 记忆配对（客户端组件）
│  │  │     ├─ memory-match.module.css
│  │  │     ├─ logo.tsx               # 记忆配对 logo v1（对星）
│  │  │     └─ logo.module.css
│  │  ├─ layout/
│  │  │  ├─ page-effects/index.tsx   # 滚动显现（IntersectionObserver）
│  │  │  ├─ site-footer/index.tsx    # 首页与子页面共用页脚
│  │  │  ├─ site-header/
│  │  │  │  ├─ index.tsx             # 固定导航、移动菜单、当前页面高亮
│  │  │  │  └─ site-header.module.css
│  │  │  └─ subpage-shell/
│  │  │     ├─ index.tsx             # 子页面外壳、返回链接与紧凑模式
│  │  │     └─ subpage-shell.module.css
│  │  └─ section/
│  │     ├─ about-section/index.tsx    # 首页 / 子页面复用的内容区块
│  │     ├─ contact-section/index.tsx
│  │     ├─ now-section/index.tsx
│  │     ├─ writing-section/index.tsx
│  │     └─ fun-section/index.tsx      # 有趣的东西卡片（整卡链接）
│  ├─ config/deployment.ts        # basePath 与站点 URL 推导
│  └─ data/site.ts                # 页面文案与占位资料
├─ AGENTS.md                      # AI 开发约束
├─ next.config.ts                 # 静态导出配置
└─ package.json
```

## 4. 开发约定

### 内容与样式

- 修改姓名、简介、近况、导航和邮箱时，优先编辑 `src/data/site.ts`，不要把文案散落在组件中。
- 首页结构在 `src/app/page.tsx`，内容区块在 `src/components/section/*-section/index.tsx`，共享样式在 `src/app/page.module.css`。
- `src/components/` 按职责分三类，不要把组件目录直接平铺在 `components/` 根目录：`game/<game-name>/` 放独立小游戏（每个游戏一个小写目录名，当前为 `game/memory-match/`、`game/2048/`、`game/pipes/`，后续新增游戏沿用此结构）；`layout/` 放跨页面布局与全局外壳（`site-header`、`site-footer`、`subpage-shell`、`page-effects`）；`section/` 放页面内容区块（`about-section`、`now-section`、`writing-section`、`fun-section`、`contact-section`）。每个组件目录入口统一为 `index.tsx`，组件专属样式放同目录的 `<name>.module.css`；外部通过 `@/components/<category>/<name>` 导入（解析到目录入口），同一分类内部可用相对路径；不要把组件文件重新平铺到 `components/` 根目录。
- 顶部导航的 `href` 指向 `/about/`、`/now/`、`/writing/`、`/fun/`、`/contact/` 等独立路由（顺序为 关于 / 近况 / 文章 / 有趣的东西 / 联系），不要改回 `#about` 这类页内锚点；所有站内跳转使用 `next/link` 以自动适配 `basePath`。
- 左上角品牌与一级子页面的「返回首页」都指向 `/`；`/fun/` 下的游戏页用 `SubpageShell` 的 `backHref="/fun/"` / `backLabel="返回有趣的东西"` 返回列表，并传 `compact` 压缩顶部留白（该模式只用于游戏页，不改变其他子页面节奏）。子页面用 `SubpageShell` 包裹，并向复用的 Section 组件传入 `headingLevel="h1"`，首页保持 `h2`，每页只有一个 `h1`。
- `FunSection` 复用 `page.module.css` 的 Now 段头与 `nowGrid` / `nowCard` 视觉，卡片数据在 `siteConfig.fun.items`（`href` 指向对应静态游戏页），整张卡片是 `next/link` 且 `prefetch={false}`。新增条目时同时补上对应路由。
- 卡片媒体区右上角支持可选的游戏 logo：`siteConfig.fun.items[].logo` 填注册表 key，`FunSection` 从 `src/components/game/logos.tsx` 取对应组件渲染，并在媒体区设置 `data-has-logo="true"` 以隐藏 `.nowMedia::before` 的默认圆环；字段缺失或 key 未注册时不渲染 logo，自动回退到原有 `--tone` 圆环。logo 使用内联 SVG，不依赖 `public/` 与 `basePath`；媒体区仍整体 `aria-hidden`。后续游戏把 logo 放 `game/<game-name>/logo.tsx`（可选 `logo.module.css`）并注册到 `game/logos.tsx`。
- 记忆配对是纯客户端小游戏：牌组洗牌、翻牌、配对、步数、计时与结果都在浏览器内完成，不请求服务器；固定初始种子保证静态 HTML 与客户端首次渲染一致，后续切换难度、「重新开始」或「再来一局」再换随机种子。方阵预设、默认难度与 20 种形状颜色数据在 `siteConfig.memory.presets` / `defaults` / `symbols`。每种卡片数必为偶数且可有多对；`buildBoard()` 把「总对数」尽量均分给所选种类，`handleCardClick()` 只比较两张卡的种类索引——连续翻开的两张同种卡片即可配对，不绑定固定副本。当前难度由 `settings`（方阵预设与种类数）和一个新的随机种子共同驱动牌局；缩小方阵使种类上限降低时，`handlePresetChange()` 会把种类数钳制到 `min(20, 总对数)`。视觉规范见 `STYLE.md` 的「有趣的东西与游戏」一节。
- 2048 是纯客户端数字合并小游戏：`src/components/game/2048/logic.ts` 以纯函数实现 `createInitialState()`、`move()`、`isGameOver()`、`getMaxTile()`，不依赖 React 或浏览器 API，便于用 Node 直接做单元测试。`move()` 对四个方向逐行/列压缩，相邻同值两两合并且只合并一次；返回新状态、是否有效移动、本步得分、合并值列表与是否首次达成 2048；有效移动后才在随机空位生成新方块（90% 为 2、10% 为 4）。初始棋盘使用固定种子 `INITIAL_SEED = 0x2048`（2 在 r0c1 与 r3c3）以保证静态 HTML 与客户端 hydration 一致；`index.tsx` 在事件处理器内调用 `Math.random`，初始渲染不读取随机数或时间。
- 2048 的组件 `Game2048`（`index.tsx`）用 `useState` 保存单个 `GameState`（`tiles`、`score`、`moves`、`nextId`、`hasWon`、`keepPlaying`），`useSyncExternalStore` + 模块级监听器读取 `localStorage` 中的 `huyuloong:2048:best`（服务端快照固定为 0，避免 hydration 不一致）；只在产生新最高分时写入该键，存储不可用时退化为仅内存。当前对局不持久化。键盘监听挂在 `window`，映射方向键与 WASD；`pointerdown/up/cancel` 实现 24px 阈值滑动，`touch-action: none` 只作用于棋盘；弹层出现时暂停输入，把焦点移到主按钮，操作后还给棋盘。`prefers-reduced-motion` 下关闭方块移动/缩放、弹层渐入、得分飘字与终端闪烁。数据在 `siteConfig.game2048`；各游戏 logo 在 `src/components/game/<game-name>/logo.tsx`，注册于 `src/components/game/logos.tsx`，卡片条目并用 `logo` 字段引用。视觉与交互细则见 `STYLE.md` 的「有趣的东西与游戏」一节。
- 管道连接是纯客户端旋转解谜小游戏：`src/components/game/pipes/logic.ts` 导出 `createPuzzle()`、`computeFlow()`、`rotatePipe()`、`getPorts()` 与 `DIFFICULTY_RULES`，不依赖 React 或浏览器 API。生成器用带种子的随机源自避路径在两条边界之间连出保证解：路径内部放直管/弯管，其余格做干扰并按配额保证四种形态（直管、弯管、三通、四通）都出现；所有管道初始随机旋转，若初始已连通则重试。难度为轻松 4×4（路径 4–6）、标准 5×5（路径 7–11，默认）、挑战 6×6（路径 12–18），三档的控制点集中在 `DIFFICULTY_RULES`，对应的界面标签与摘要放在 `siteConfig.pipes.presets`。`computeFlow()` 从起点按接口匹配做 BFS 返回已通水集合与是否到达终点；`rotatePipe()` 只对管道递增 90° 旋转并保持不可变。`INITIAL_SEED = 0x41` 用于 SSR 初始棋盘，组件在事件处理器里才调用 `Math.random`。
- 管道连接的组件 `PipesGame`（`index.tsx`）用 `useState` 保存 `puzzle`、`moves`、`solved`、`showWin` 与 `announcement`；点击管道按钮或聚焦后按 Enter / 空格调用 `rotatePipe()`，再由 `computeFlow()` 决定是否通关并播报。起点 / 终点是固定端口的非交互 `role="img"` 格子；`showWin` 时弹层为 `role="dialog" aria-modal="true"`、焦点移到「再来一局」，关闭后底部显示通水结果与「再来一局 →」；`新的一局` 或切换难度会清零并换盘。棋盘容器 `role="group"`、`aria-describedby` 指向隐藏帮助文本；管道用内联 SVG 按**基准端口**（`getBasePorts(shape)`）画正交粗管，外层 `.pipeRotator` 统一按 `rotation × 90deg` 做 CSS 旋转过渡（180ms），避免「路径已旋转 + 容器再旋转」的双重旋转；`getPorts()` 仅用于逻辑和端点管道。`prefers-reduced-motion` 下关闭管道旋转/光晕过渡、弹层淡入、终端闪烁与 logo 动画。当前对局不写入 `localStorage`、不请求网络。视觉与交互细则见 `STYLE.md` 的「有趣的东西与游戏」一节。
- 全局颜色、字体、间距等变量集中在 `src/app/globals.css`。样式以 CSS 变量和 CSS Modules 为主，Tailwind CSS v4 仅作为已有基础能力保留。
- 目前所有个人资料均为占位内容；在获得真实资料前不要编造个人经历、账号或联系方式。
- 视觉方向与组件规范以 `STYLE.md` 为准：深色编辑式排版 + 终端 / 像素游戏感点缀，主强调色为橙色，lime 用于状态，粉 / 青 / 琥珀用于分类。
- 字体通过 `next/font/local` 加载，文件位于 `src/app/fonts/`（Archivo Display、JetBrains Mono、Silkscreen、Noto Sans SC，均为 SIL OFL 开源字体）。Next.js 会自动把字体资源纳入静态导出并处理 `basePath`；不要改为远程字体请求。
- 客户端组件：`SiteHeader`（移动菜单和基于 `usePathname()` 的当前页面高亮）、`PageEffects`（滚动显现）、`MemoryGame`（记忆配对状态与计时）、`Game2048`（2048 状态与键盘/滑动输入）与 `PipesGame`（管道棋盘生成、旋转与通关弹层）；其余页面与区块保持 Server Component。

### Next.js 16

- 当前 Next.js 版本较新，使用相关 API 前先阅读 `node_modules/next/dist/docs/` 中的对应文档。
- 默认使用 Server Component，仅在需要状态、事件或浏览器 API 时添加 `"use client"`。
- `AGENTS.md` 中由 Next.js 管理的规则区块会被开发或构建过程重写，请保留这些标记区块。
- `next/font/local` 生成的字体文件位于 `out/_next/static/media/`，会随导出产物一起部署，无需手动复制到 `public/`。
- 多页面 `next/link` 统一设置 `prefetch={false}`：Next.js 16.5.3 静态导出默认预取会请求不存在的路由级 payload（如 `/about/__next.about.__PAGE__.txt`）并产生 404；关闭预取后点击链接仍可正常客户端跳转并加载 `index.txt`。

### 可访问性与响应式

- 保留语义化的 `header`、`main`、`section`、`footer` 与正确标题层级。
- 装饰性图形需要从辅助技术中隐藏，交互元素需要清晰的键盘焦点样式。
- 动效需遵守 `prefers-reduced-motion`，颜色对比度应满足 WCAG AA。
- 样式改动后至少检查 320、390、768、1024 和 1440px 宽度，确认没有横向溢出或文字遮挡；移动菜单需验证打开、Esc 关闭与关闭后页面恢复滚动。

更完整的 AI 协作规则、禁止事项与完成定义见 `../AGENTS.md`。

## 5. 静态导出

`next.config.ts` 中的关键配置：

```ts
output: "export",
trailingSlash: true,
images: { unoptimized: true },
basePath: resolveBasePath(process.env),
```

- `pnpm build` 会生成 `out/`；该目录已被 Git 忽略，不应提交。
- `out/index.html` 是首页，`out/404.html` 是 404 页面，`out/_next/` 存放构建后的 CSS 与 JavaScript。
- 当前版本不支持同时启用 `cacheComponents` 或 `partialPrefetching` 与静态导出，请保持关闭。
- 不要使用依赖请求时服务器的功能，例如 cookies、headers、Server Actions、动态 rewrites/redirects、默认图片优化接口或在请求时读取数据的 Route Handler。
- 新增站内页面路由时优先使用 `next/link`（会自动添加 `basePath`）；`public/` 下的静态资源、下载链接和手写 `<img>` / `<a>` 路径不会自动加前缀，需通过 `basePath` 拼接。
- 动态路由在静态导出时必须提供 `generateStaticParams()`，且 `dynamicParams` 不能为 `true`。

## 6. GitHub Pages 部署

### 工作流

`.github/workflows/deploy.yml` 只在 `deploy` 分支收到新的合并提交时自动运行。`master` 是开发分支，推送到 `master` 不会触发部署；工作流不再提供 `workflow_dispatch` 手动入口。

`deploy` 分支已启用 GitHub 分支保护：必须通过 Pull Request 合并进入，禁止直接 push、强制推送和删除分支，规则对管理员同样生效。日常流程是在 `master` 提交并推送，然后创建 `master → deploy` 的 Pull Request 并合并；合并后 `deploy` 的 push 事件会自动触发部署。不要直接向 `deploy` 推送本地提交。

```bash
git switch master
git add .
git commit -m "content: update site"
git push origin master
```

推送 `master` 后，在 GitHub 创建 `master → deploy` 的 Pull Request 并点击 **Merge pull request**。PR 合并成功后，再在 **Actions** 页面确认 **Deploy to GitHub Pages** 的结果。

仓库的 `github-pages` environment 只允许 `deploy` 分支部署。如果从其他分支运行部署，环境分支策略会阻止发布。

工作流依次执行：

1. Checkout 仓库
2. 安装 pnpm 与 Node.js 22，并缓存 pnpm 依赖
3. `pnpm install --frozen-lockfile`
4. `pnpm lint`
5. `pnpm build`
6. `pnpm check:export`
7. 配置并上传 `out/` 为 Pages artifact
8. 由 `actions/deploy-pages` 发布

工作流权限仅包含 `contents: read`、`pages: write`、`id-token: write`。

### 首次启用

在 GitHub 仓库打开 **Settings → Pages → Build and deployment**，把 **Source** 设置为 **GitHub Actions**。之后将 `master` 通过 Pull Request 合并进 `deploy`，即可自动构建并发布。

### 路径规则

`src/config/deployment.ts` 会依据 Actions 提供的 `GITHUB_REPOSITORY` 自动推导 `basePath`：

| 仓库类型 | 公开地址 | `basePath` |
| --- | --- | --- |
| 用户/组织站点，仓库名为 `<owner>.github.io` | `https://<owner>.github.io/` | 空（根路径） |
| 普通项目仓库，例如 `huyuloong` | `https://<owner>.github.io/huyuloong/` | `/huyuloong` |

本地开发与本地构建默认使用根路径。以下 Actions 变量可覆盖默认行为：

| 变量 | 用途 | 示例 |
| --- | --- | --- |
| `NEXT_PUBLIC_BASE_PATH` | 显式指定资源前缀；`/` 表示强制根路径 | `/huyuloong` 或 `/` |
| `NEXT_PUBLIC_SITE_URL` | 覆盖 metadata 使用的公开站点地址 | `https://blog.example.com` |

绑定自定义域名并部署在域名根路径时，应同时设置 `NEXT_PUBLIC_SITE_URL=https://blog.example.com` 和 `NEXT_PUBLIC_BASE_PATH=/`。

### 本地模拟项目站点

在 PowerShell 中模拟仓库名为 `huyuloong` 的 GitHub Actions 构建：

```powershell
$env:GITHUB_REPOSITORY = "sample-owner/huyuloong"
pnpm build
pnpm check:export
Remove-Item Env:GITHUB_REPOSITORY
```

此时 `out/index.html` 中的 `/_next/...` 资源应带有 `/huyuloong` 前缀，`og:url` 等 metadata 也会使用对应地址。`pnpm check:export` 会把导出结果与当前环境变量推导出的 `basePath` 对比；如果两者不一致会直接报错。

## 7. 导出检查

`scripts/check-export.mjs` 不依赖额外包，会检查：

- `out/index.html` 和 `out/404.html` 是否存在
- `out/about/index.html`、`out/now/index.html`、`out/writing/index.html`、`out/fun/index.html`、`out/fun/memory/index.html`、`out/fun/2048/index.html`、`out/fun/pipes/index.html`、`out/contact/index.html` 是否都存在
- 每个页面的绝对 `src` / `href` 引用是否都能在 `out/` 中找到（目录路由映射到其 `index.html`），并且没有越出输出目录
- 导出的 `basePath` 是否与 `NEXT_PUBLIC_BASE_PATH` / `GITHUB_REPOSITORY` 推导结果一致
- 首页是否包含指向五个一级独立页面（`/about/`、`/now/`、`/writing/`、`/fun/`、`/contact/`）的导航链接
- 每个页面的页内 `#` 锚点是否都有对应的 `id`
- 每个页面是否包含 `zh-CN` 语言标记、`main` 地标和唯一的 `h1`，以及是否残留 create-next-app 默认文案

提交前建议直接运行 `pnpm verify`，确保 lint、构建与导出检查全部通过。

## 8. 发布前检查

- 将 `src/data/site.ts` 中的占位姓名、简介、邮箱、近况替换为真实内容
- 完成视觉方向确认并补齐风格约束
- 确认 `pnpm verify` 通过
- 在 GitHub 仓库启用 GitHub Actions 作为 Pages 来源
- 查看 Actions 部署结果，并实际访问 Pages 地址检查 CSS、JavaScript、图标与页内导航

仓库公开后，提交历史和仓库中的全部文件都会对所有人可见；不要在仓库里提交密钥、访问令牌、真实密码或其他私人信息。

## 9. Cloudflare Workers 部署（可选）

仓库根目录的 `wrangler.jsonc` 将 `out/` 配置为纯静态 assets Worker：

- Worker 名称：`huyuloong`
- 静态目录：`./out`
- 404 处理：`404-page`（使用导出的 `out/404.html`）
- HTML 路由：`auto-trailing-slash`
- 不包含 Worker 脚本（`main` 为空），只托管静态资源

Cloudflare Dashboard 的 **Workers Builds** 连接仓库后使用：

| 设置 | 值 |
| --- | --- |
| Production branch | `deploy`（推荐，与 GitHub Pages 发布分支一致） |
| Build command | `pnpm run build` |
| Deploy command | `npx wrangler deploy` |
| Preview command | `npx wrangler versions upload` |

修改 **Production branch** 只会影响之后的新构建，不会把已经存在的构建改为从新分支构建；对旧构建点击 **Retry** 仍会重试它原来的提交。切换为 `deploy` 后，需要向 `deploy` 合并/推送一条新的提交，Cloudflare 才会创建一条 production branch 为 `deploy` 的新构建。看到新构建后再确认部署结果，不要继续重试旧的 `master` 构建。

Cloudflare 从域名根路径提供站点，因此 Build variables 必须添加 `NEXT_PUBLIC_BASE_PATH=/`，覆盖 GitHub Pages 使用的 `/huyuloong` 前缀。首次部署拿到 Cloudflare 的正式地址后，可再设置 `NEXT_PUBLIC_SITE_URL` 为完整的 `https://…` 地址。不要填写 GitHub Pages 的 `/huyuloong/` 作为 Cloudflare 的 base path。

`wrangler` 已锁定在 `devDependencies`，`pnpm-workspace.yaml` 允许其 `esbuild` 与 `workerd` 安装脚本，确保 Cloudflare 构建环境可以直接执行 `npx wrangler deploy`。
