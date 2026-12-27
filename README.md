# huyuloong-person · 个人博客

一个为 GitHub Pages 准备的中文个人博客项目。当前包含：

- 单页型个人总页面（首屏、关于、近况、文章、联系）
- 基于 Next.js App Router 的静态导出配置
- GitHub Actions 自动检查、构建并部署到 GitHub Pages 的工作流
- 面向 AI 编程助手的项目约束：[`AGENTS.md`](./AGENTS.md)

> 当前文案、姓名与邮箱均为占位内容，统一放在 `src/data/site.ts`。发布前请替换为自己的真实信息。风格约束文件 `STYLE.md` 将在确认视觉方向后补充。

## 本地开发

环境：Node.js 22+、pnpm 11（`package.json` 已声明 `packageManager`）。

```bash
pnpm install
pnpm dev
```

打开 <http://localhost:3000>。

常用命令：

```bash
pnpm lint          # ESLint
pnpm build         # 静态导出到 out/
pnpm check:export  # 检查导出文件、资源路径与锚点
pnpm verify        # lint + build + check:export
```

本地预览构建产物时，用任意静态文件服务器托管 `out/` 即可，例如 `pnpm dlx serve out`。

## 项目结构

```text
.
├─ .github/workflows/deploy.yml   # GitHub Pages 构建与部署
├─ src/
│  ├─ app/
│  │  ├─ globals.css              # 全局 reset 与设计 token
│  │  ├─ layout.tsx               # 根布局、metadata、viewport
│  │  ├─ page.tsx                 # 个人总页面
│  │  ├─ page.module.css          # 首页样式
│  │  └─ icon.svg                 # 站点图标
│  ├─ config/deployment.ts        # basePath / site URL 推导
│  └─ data/site.ts                # 所有可见文案（先改这里）
├─ scripts/check-export.mjs       # 导出产物完整性检查
├─ next.config.ts                 # 静态导出配置
└─ AGENTS.md                      # AI 开发约束
```

## 部署到 GitHub Pages

工作流在推送到 `main` / `master` 或手动触发时运行：安装依赖 → lint → 静态构建 → 导出检查 → 上传 `out/` → 部署。

1. 在 GitHub 创建仓库并推送本项目。
2. 打开仓库 **Settings → Pages → Build and deployment**，把 **Source** 设为 **GitHub Actions**。
3. 推送到 `main` 或 `master`，或在 **Actions** 页手动运行 **Deploy to GitHub Pages**。
4. 部署完成后访问 `https://<owner>.github.io/<repo>/`，用户站点仓库则是 `https://<owner>.github.io/`。

### 路径会自动适配两种 Pages 站点

| 仓库名 | Pages 站点地址 | `basePath` |
| --- | --- | --- |
| `<owner>.github.io` | `https://<owner>.github.io/` | 空（根路径） |
| 其他名称，如 `huyuloong-person` | `https://<owner>.github.io/huyuloong-person/` | `/huyuloong-person` |

在 GitHub Actions 中，`src/config/deployment.ts` 会根据内置的 `GITHUB_REPOSITORY` 自动推导；本地开发/构建默认使用根路径。可使用仓库 **Settings → Secrets and variables → Actions → Variables** 覆盖：

| 变量 | 用途 | 示例 |
| --- | --- | --- |
| `NEXT_PUBLIC_BASE_PATH` | 显式指定 `basePath`；`/` 可强制根路径 | `/huyuloong-person` 或 `/` |
| `NEXT_PUBLIC_SITE_URL` | 覆盖 metadata 中使用的公开站点地址；绑定自定义域名时设置 | `https://blog.example.com` |

绑定自定义域名并部署在域名根路径时，同时设置 `NEXT_PUBLIC_SITE_URL=https://blog.example.com` 与 `NEXT_PUBLIC_BASE_PATH=/`。

本地验证项目站点的子路径构建（PowerShell）：

```powershell
$env:NEXT_PUBLIC_BASE_PATH = "/huyuloong-person"
pnpm build
pnpm check:export
Remove-Item Env:NEXT_PUBLIC_BASE_PATH
```

应确认 `out/index.html`、`out/404.html` 存在，且 HTML 中的 `/_next/...` 资源路径带有 `/huyuloong-person` 前缀。`out/` 是构建产物，已被 Git 忽略，不需要提交。

## 技术栈与约束

- Next.js 16.5.3（App Router）+ React 19 + TypeScript strict
- `output: "export"`，产物为纯静态 HTML/CSS/JS，不使用 Node.js 服务器
- 样式以 `globals.css` 中的 CSS 变量 + CSS Modules 为主，Tailwind CSS v4 仅作为已有基础能力保留
- 为 GitHub 项目站点与用户站点同时做好 `basePath` 适配；新增站内链接优先使用 `next/link`，公开目录资源需自行考虑 `basePath`

完整开发规则见 [`AGENTS.md`](./AGENTS.md)。开始视觉修改前请先阅读风格约束 `STYLE.md`（待确认后建立）。
