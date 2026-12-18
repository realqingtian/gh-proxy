# gh-proxy

基于 **Cloudflare Workers (ES Module)** 的 GitHub 文件下载与 `git clone` 加速服务，内置零外部依赖的现代化前端界面，支持 Release、Archive、Raw、Blob、Gist 与 Git 协议流式代理。

## 特性

- **ES Module 原生兼容**：适配最新 Cloudflare Workers 运行时（`export default { async fetch(...) }`），支持直接复制部署、Wrangler CLI 或 Git 自动部署。
- **内置零外部依赖前端**：无需回源外部 GitHub Pages，边缘直出单页 HTML 与 SVG Favicon：
  - 统一品牌 LOGO 与 Spotlight 一体化命令输入栏
  - 原生 `@media (prefers-color-scheme: dark)` 实时跟随设备深浅色，右上角提供紧凑图标下拉菜单切换「跟随设备 / 浅色 / 深色」
  - 自动识别链接类型，一键下载或生成并复制 `加速链接 / curl / wget / git clone` 命令
- **全链路直连转发**：默认关闭第三方 CDN 跳转（`Config.jsdelivr = 0`），全部请求由 Cloudflare Workers 直接流式代理，并增加非法 URL / 重定向空值保护。
- **灵活可控**：支持自定义路由前缀 `PREFIX` 与路径白名单 `whiteList`。

## 支持的链接格式

直接将 GitHub 链接拼接在你的 Worker 域名后（例如 `https://your-domain.example/<github-url>`），或在首页输入框粘贴使用：

| 类型 | 示例 |
| --- | --- |
| 分支 / 标签源码（Archive） | `https://github.com/github/gitignore/archive/refs/heads/main.zip` |
| Release 发行文件 | `https://github.com/jqlang/jq/releases/download/jq-1.8.1/jq-linux-arm64` |
| Raw / Blob 单文件 | `https://raw.githubusercontent.com/github/gitignore/main/README.md` |
| Gist 文件 | `https://gist.githubusercontent.com/<user>/<id>/raw/<file>` |
| Git Clone | `git clone https://your-domain.example/https://github.com/github/gitignore.git` |

> 不支持 GitHub 仓库文件夹浏览页（`/tree/...`）。

## Cloudflare Workers 部署

### 方式一：Dashboard 粘贴部署

1. 登录 [Cloudflare Dashboard](https://dash.cloudflare.com/) → **Workers & Pages** → 创建 Worker（从 Hello World 开始）。
2. 点击 **编辑代码**，将本仓库的 [`index.js`](index.js) 全文粘贴覆盖 `worker.js` 后点击 **部署**。
3. 在 Worker 的 **设置 → 域和路由** 中绑定你的自定义域名。

### 方式二：Wrangler / Git 自动部署

仓库根目录已提供 [`wrangler.jsonc`](wrangler.jsonc)（入口 `index.js`）：

```sh
npx wrangler deploy
```

或在 Cloudflare Workers & Pages 中直接关联本仓库，推送后自动构建部署。

## 配置项说明（`index.js` 顶部）

- `PREFIX`：路由前缀，根路径部署保持 `'/'`；若挂载在子路径如 `example.com/gh/*`，改为 `'/gh/'`（前后斜杠均不可省略）。
- `Config.jsdelivr`：默认为 `0`（全部直连转发）；设为 `1` 时对分支/Raw 文件重定向至 jsDelivr。
- `whiteList`：默认 `[]`（允许所有匹配的 GitHub 路径）；填入关键词数组（如 `['/your-org/']`）可仅放行包含对应片段的路径。

## 配额与说明

Cloudflare Workers 免费计划提供每日 10 万次请求额度，常规个人下载与规则同步完全够用；如面向大流量公开使用，建议配置 `whiteList` 或升级付费计划。

仓库保留了原有 `app/`（Python Flask）与 `Dockerfile` 目录供参考；Cloudflare Workers 线上维护以根目录 `index.js` 为准。

## 致谢与协议

基于 [hunshcn/gh-proxy](https://github.com/hunshcn/gh-proxy) 派生并重构前端与 ES Module 入口，沿用 [MIT License](LICENSE)。
