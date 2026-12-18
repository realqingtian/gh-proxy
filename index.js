'use strict'

// 前缀，如果自定义路由为 example.com/gh/*，将 PREFIX 改为 '/gh/'，注意少一个杠都会错
const PREFIX = '/'
// 分支文件使用 jsDelivr 镜像的开关，0 为关闭，默认关闭
const Config = {
    jsdelivr: 0
}

const whiteList = [] // 白名单，路径里面有包含字符的才会通过，e.g. ['/username/']

/** @type {ResponseInit} */
const PREFLIGHT_INIT = {
    status: 204,
    headers: new Headers({
        'access-control-allow-origin': '*',
        'access-control-allow-methods': 'GET,POST,PUT,PATCH,TRACE,DELETE,HEAD,OPTIONS',
        'access-control-max-age': '1728000',
    }),
}

const exp1 = /^(?:https?:\/\/)?github\.com\/.+?\/.+?\/(?:releases|archive)\/.*$/i
const exp2 = /^(?:https?:\/\/)?github\.com\/.+?\/.+?\/(?:blob|raw)\/.*$/i
const exp3 = /^(?:https?:\/\/)?github\.com\/.+?\/.+?\/(?:info|git-).*$/i
const exp4 = /^(?:https?:\/\/)?raw\.(?:githubusercontent|github)\.com\/.+?\/.+?\/.+?\/.+$/i
const exp5 = /^(?:https?:\/\/)?gist\.(?:githubusercontent|github)\.com\/.+?\/.+?\/.+$/i
const exp6 = /^(?:https?:\/\/)?github\.com\/.+?\/.+?\/tags.*$/i

const FAVICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="16" fill="#0d1117"/><path fill="#ffffff" fill-rule="evenodd" clip-rule="evenodd" d="M32 13.5c-10.22 0-18.5 8.28-18.5 18.5 0 8.18 5.3 15.11 12.65 17.56.92.17 1.26-.4 1.26-.89 0-.44-.02-1.9-.03-3.44-5.15 1.12-6.23-2.18-6.23-2.18-.84-2.14-2.06-2.71-2.06-2.71-1.68-1.15.13-1.13.13-1.13 1.86.13 2.84 1.91 2.84 1.91 1.65 2.83 4.33 2.01 5.39 1.54.17-1.2.65-2.01 1.18-2.48-4.11-.47-8.43-2.06-8.43-9.15 0-2.02.72-3.67 1.91-4.96-.19-.47-.83-2.35.18-4.9 0 0 1.56-.5 5.1 1.9a17.7 17.7 0 0 1 4.64-.62c1.57.01 3.16.21 4.64.62 3.54-2.4 5.09-1.9 5.09-1.9 1.01 2.55.37 4.43.18 4.9 1.19 1.29 1.91 2.94 1.91 4.96 0 7.11-4.33 8.67-8.45 9.13.66.57 1.26 1.7 1.26 3.43 0 2.48-.02 4.47-.02 5.08 0 .49.33 1.07 1.27.89A18.51 18.51 0 0 0 50.5 32c0-10.22-8.28-18.5-18.5-18.5Z"/><circle cx="49" cy="49" r="9.5" fill="#10b981" stroke="#0d1117" stroke-width="2.5"/><path d="M50.3 43.8L45.6 50h3.1l-.7 4.4 4.8-6.2h-3.1l.6-4.4z" fill="#ffffff"/></svg>`

function renderHomePage(origin) {
    const host = String(origin).replace(/^https?:\/\//, '').replace(/[<>"'&]/g, '')
    return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light dark">
<title>GitHub Mirror · 文件下载加速</title>
<link rel="icon" href="/favicon.ico" type="image/svg+xml">
<script>
(() => {
  try {
    const saved = localStorage.getItem('gh-mirror-theme');
    if (saved === 'light' || saved === 'dark') {
      document.documentElement.setAttribute('data-theme', saved);
    }
  } catch {}
})();
</script>
<style>
:root {
  --bg: #ffffff;
  --bg-dot: rgba(15, 23, 42, 0.065);
  --ambient-1: rgba(16, 185, 129, 0.08);
  --ambient-2: rgba(99, 102, 241, 0.07);
  --surface: rgba(255, 255, 255, 0.88);
  --surface-2: #f6f8fa;
  --surface-hover: #eef2f6;
  --border: rgba(31, 35, 40, 0.12);
  --border-subtle: rgba(31, 35, 40, 0.07);
  --border-focus: rgba(31, 35, 40, 0.42);
  --focus-ring: rgba(31, 35, 40, 0.08);
  --text: #1f2328;
  --text-secondary: #59636e;
  --text-tertiary: #818b98;
  --btn-bg: #1f2328;
  --btn-hover: #32383f;
  --btn-text: #ffffff;
  --code-bg: #f6f8fa;
  --code-border: rgba(31, 35, 40, 0.10);
  --code-text: #1f2328;
  --logo-bg: #1f2328;
  --logo-fg: #ffffff;
  --accent: #10b981;
  --accent-soft: rgba(16, 185, 129, 0.11);
  --accent-text: #047857;
  --warn-soft: rgba(217, 119, 6, 0.12);
  --warn-text: #b45309;
  --shadow-card: 0 1px 2px rgba(31, 35, 40, 0.04), 0 16px 40px -24px rgba(31, 35, 40, 0.18);
  --shadow-logo: 0 10px 26px -10px rgba(31, 35, 40, 0.45);
}

@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) {
    --bg: #0d1117;
    --bg-dot: rgba(240, 246, 252, 0.055);
    --ambient-1: rgba(16, 185, 129, 0.12);
    --ambient-2: rgba(99, 102, 241, 0.12);
    --surface: rgba(22, 27, 34, 0.84);
    --surface-2: #161b22;
    --surface-hover: #21262d;
    --border: rgba(240, 246, 252, 0.12);
    --border-subtle: rgba(240, 246, 252, 0.07);
    --border-focus: rgba(240, 246, 252, 0.42);
    --focus-ring: rgba(240, 246, 252, 0.08);
    --text: #f0f6fc;
    --text-secondary: #9198a1;
    --text-tertiary: #656c76;
    --btn-bg: #f0f6fc;
    --btn-hover: #ffffff;
    --btn-text: #0d1117;
    --code-bg: #0d1117;
    --code-border: rgba(240, 246, 252, 0.10);
    --code-text: #e6edf3;
    --logo-bg: #f0f6fc;
    --logo-fg: #0d1117;
    --accent: #34d399;
    --accent-soft: rgba(52, 211, 153, 0.14);
    --accent-text: #34d399;
    --warn-soft: rgba(245, 158, 11, 0.15);
    --warn-text: #fbbf24;
    --shadow-card: 0 0 0 1px rgba(240, 246, 252, 0.04) inset, 0 24px 60px -24px rgba(0, 0, 0, 0.85);
    --shadow-logo: 0 12px 30px -10px rgba(0, 0, 0, 0.8);
  }
}

:root[data-theme="dark"] {
  --bg: #0d1117;
  --bg-dot: rgba(240, 246, 252, 0.055);
  --ambient-1: rgba(16, 185, 129, 0.12);
  --ambient-2: rgba(99, 102, 241, 0.12);
  --surface: rgba(22, 27, 34, 0.84);
  --surface-2: #161b22;
  --surface-hover: #21262d;
  --border: rgba(240, 246, 252, 0.12);
  --border-subtle: rgba(240, 246, 252, 0.07);
  --border-focus: rgba(240, 246, 252, 0.42);
  --focus-ring: rgba(240, 246, 252, 0.08);
  --text: #f0f6fc;
  --text-secondary: #9198a1;
  --text-tertiary: #656c76;
  --btn-bg: #f0f6fc;
  --btn-hover: #ffffff;
  --btn-text: #0d1117;
  --code-bg: #0d1117;
  --code-border: rgba(240, 246, 252, 0.10);
  --code-text: #e6edf3;
  --logo-bg: #f0f6fc;
  --logo-fg: #0d1117;
  --accent: #34d399;
  --accent-soft: rgba(52, 211, 153, 0.14);
  --accent-text: #34d399;
  --warn-soft: rgba(245, 158, 11, 0.15);
  --warn-text: #fbbf24;
  --shadow-card: 0 0 0 1px rgba(240, 246, 252, 0.04) inset, 0 24px 60px -24px rgba(0, 0, 0, 0.85);
  --shadow-logo: 0 12px 30px -10px rgba(0, 0, 0, 0.8);
}

* { box-sizing: border-box; }
html, body { margin: 0; padding: 0; min-height: 100%; }

body {
  font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", "Noto Sans", Helvetica, Arial, "PingFang SC", "Microsoft YaHei", sans-serif;
  background-color: var(--bg);
  background-image:
    radial-gradient(680px 360px at 50% -12%, var(--ambient-1), transparent 70%),
    radial-gradient(560px 340px at 82% 8%, var(--ambient-2), transparent 68%),
    radial-gradient(var(--bg-dot) 1px, transparent 1px);
  background-size: 100% 100%, 100% 100%, 24px 24px;
  color: var(--text);
  line-height: 1.55;
  -webkit-font-smoothing: antialiased;
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

.page {
  width: 100%;
  max-width: 780px;
  margin: 0 auto;
  padding: 24px 20px 32px;
  flex: 1;
  display: flex;
  flex-direction: column;
}

/* Top Navigation */
.nav {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 52px;
}

.brand-lockup {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  text-decoration: none;
  color: var(--text);
  min-width: 0;
}

.brand-mark {
  position: relative;
  width: 32px;
  height: 32px;
  border-radius: 9px;
  background: var(--logo-bg);
  color: var(--logo-fg);
  display: grid;
  place-items: center;
  flex-shrink: 0;
}

.brand-mark-badge {
  position: absolute;
  right: -3px;
  bottom: -3px;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: var(--accent);
  color: #fff;
  border: 2px solid var(--bg);
  display: grid;
  place-items: center;
}

.brand-text {
  display: flex;
  align-items: baseline;
  gap: 8px;
  min-width: 0;
}

.brand-name {
  font-size: 15px;
  font-weight: 650;
  letter-spacing: -0.02em;
  white-space: nowrap;
}

.brand-domain {
  font-size: 12px;
  color: var(--text-tertiary);
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* Compact Theme Icon Button + Dropdown Popover */
.theme-menu {
  position: relative;
  flex-shrink: 0;
}

.theme-trigger {
  appearance: none;
  width: 34px;
  height: 34px;
  border-radius: 10px;
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--text-secondary);
  display: grid;
  place-items: center;
  cursor: pointer;
  transition: border-color .15s, color .15s, background .15s;
}

.theme-trigger:hover,
.theme-trigger[aria-expanded="true"] {
  border-color: var(--border-focus);
  color: var(--text);
  background: var(--surface-2);
}

.theme-popover {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  min-width: 132px;
  padding: 5px;
  border-radius: 12px;
  background: var(--surface-2);
  border: 1px solid var(--border);
  box-shadow: var(--shadow-card);
  display: none;
  flex-direction: column;
  gap: 2px;
  z-index: 50;
}

.theme-popover.open { display: flex; }

.theme-opt {
  appearance: none;
  border: none;
  background: transparent;
  color: var(--text-secondary);
  height: 32px;
  padding: 0 10px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  font-size: 12.5px;
  font-weight: 550;
  cursor: pointer;
  transition: background .12s, color .12s;
}

.theme-opt-left {
  display: inline-flex;
  align-items: center;
  gap: 7px;
}

.theme-opt-check {
  opacity: 0;
  color: var(--accent);
}

.theme-opt:hover {
  background: var(--surface-hover);
  color: var(--text);
}

.theme-opt.active {
  color: var(--text);
  background: var(--surface-hover);
}

.theme-opt.active .theme-opt-check { opacity: 1; }

/* Hero Brand Emblem */
.hero {
  text-align: center;
  margin-bottom: 30px;
}

.hero-emblem {
  position: relative;
  width: 64px;
  height: 64px;
  margin: 0 auto 18px;
  border-radius: 18px;
  background: var(--logo-bg);
  color: var(--logo-fg);
  display: grid;
  place-items: center;
  box-shadow: var(--shadow-logo);
}

.hero-emblem-bolt {
  position: absolute;
  right: -5px;
  bottom: -5px;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: var(--accent);
  color: #ffffff;
  border: 3px solid var(--bg);
  display: grid;
  place-items: center;
}

.hero h1 {
  margin: 0 0 10px;
  font-size: clamp(26px, 4.5vw, 34px);
  font-weight: 700;
  letter-spacing: -0.03em;
  line-height: 1.2;
}

.hero p {
  margin: 0 auto;
  max-width: 520px;
  font-size: 14.5px;
  color: var(--text-secondary);
}

/* Spotlight Main Card */
.card {
  background: var(--surface);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border: 1px solid var(--border);
  border-radius: 18px;
  box-shadow: var(--shadow-card);
  padding: 18px;
}

.cmd-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: 13px;
  padding: 6px 6px 6px 14px;
  transition: border-color .16s, box-shadow .16s;
}

.cmd-bar:focus-within {
  border-color: var(--border-focus);
  box-shadow: 0 0 0 4px var(--focus-ring);
}

.cmd-bar input {
  flex: 1;
  min-width: 0;
  border: none;
  outline: none;
  background: transparent;
  color: var(--text);
  font-size: 14.5px;
  padding: 10px 0;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
}

.cmd-bar input::placeholder {
  color: var(--text-tertiary);
  font-family: inherit;
}

.clear-btn {
  border: none;
  background: var(--surface-2);
  color: var(--text-secondary);
  width: 28px;
  height: 28px;
  border-radius: 8px;
  cursor: pointer;
  display: none;
  place-items: center;
  flex-shrink: 0;
}

.clear-btn.show { display: grid; }
.clear-btn:hover { background: var(--surface-hover); color: var(--text); }

.go-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 40px;
  padding: 0 18px;
  border-radius: 9px;
  border: none;
  background: var(--btn-bg);
  color: var(--btn-text);
  font-size: 13.5px;
  font-weight: 600;
  cursor: pointer;
  flex-shrink: 0;
  transition: background .15s, transform .1s;
}

.go-btn:hover { background: var(--btn-hover); }
.go-btn:active { transform: scale(0.98); }

.meta-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-top: 12px;
  flex-wrap: wrap;
}

.status-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  font-weight: 550;
  padding: 4px 10px;
  border-radius: 999px;
  background: var(--surface-2);
  color: var(--text-secondary);
}

.status-pill.ok { background: var(--accent-soft); color: var(--accent-text); }
.status-pill.warn { background: var(--warn-soft); color: var(--warn-text); }

.status-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
}

.chips {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}

.chips-label {
  font-size: 12px;
  color: var(--text-tertiary);
  margin-right: 2px;
}

.chip {
  appearance: none;
  border: 1px solid var(--border);
  background: transparent;
  color: var(--text-secondary);
  font-size: 12px;
  font-weight: 500;
  padding: 4px 10px;
  border-radius: 999px;
  cursor: pointer;
  transition: border-color .15s, color .15s, background .15s;
}

.chip:hover {
  border-color: var(--border-focus);
  background: var(--surface-2);
  color: var(--text);
}

/* Terminal / Command Preview */
.terminal {
  margin-top: 16px;
  border-radius: 12px;
  background: var(--code-bg);
  border: 1px solid var(--code-border);
  overflow: hidden;
}

.term-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 8px 10px;
  border-bottom: 1px solid var(--border-subtle);
  flex-wrap: wrap;
}

.tab-group {
  display: flex;
  gap: 4px;
  flex-wrap: wrap;
}

.tab {
  appearance: none;
  border: none;
  background: transparent;
  color: var(--text-secondary);
  font-size: 12px;
  font-weight: 600;
  padding: 5px 10px;
  border-radius: 7px;
  cursor: pointer;
  transition: background .15s, color .15s;
}

.tab:hover { color: var(--text); }

.tab.active {
  background: var(--surface-hover);
  color: var(--text);
}

.copy-btn {
  appearance: none;
  border: 1px solid var(--border);
  background: var(--bg);
  color: var(--text);
  font-size: 12px;
  font-weight: 550;
  padding: 5px 11px;
  border-radius: 7px;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  cursor: pointer;
  transition: border-color .15s, background .15s;
}

.copy-btn:hover { border-color: var(--border-focus); }

.term-body {
  padding: 13px 14px;
  overflow-x: auto;
  scrollbar-width: none;
}

.term-body::-webkit-scrollbar { display: none; }

.term-body code {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  font-size: 12.5px;
  color: var(--code-text);
  white-space: nowrap;
}

/* Minimal 3-Column Capability Strip */
.specs {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
  margin-top: 20px;
}

.spec {
  min-width: 0;
  padding: 14px 16px;
  border-radius: 14px;
  background: var(--surface);
  border: 1px solid var(--border-subtle);
}

.spec-title {
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 13px;
  font-weight: 650;
  margin: 0 0 4px;
  color: var(--text);
}

.spec-desc {
  margin: 0;
  font-size: 12.5px;
  color: var(--text-secondary);
  line-height: 1.5;
}

footer {
  margin-top: auto;
  padding: 28px 20px 10px;
  text-align: center;
  font-size: 12px;
  color: var(--text-tertiary);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  flex-wrap: wrap;
}

footer a {
  color: var(--text-secondary);
  text-decoration: none;
  display: inline-flex;
  align-items: center;
  gap: 5px;
}

footer a:hover { color: var(--text); }

.toast {
  position: fixed;
  left: 50%;
  bottom: 26px;
  transform: translate(-50%, 14px);
  background: var(--btn-bg);
  color: var(--btn-text);
  padding: 8px 16px;
  border-radius: 999px;
  font-size: 12.5px;
  font-weight: 600;
  opacity: 0;
  pointer-events: none;
  transition: opacity .16s, transform .16s;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.28);
}

.toast.show { opacity: 1; transform: translate(-50%, 0); }

@media (max-width: 680px) {
  .nav { margin-bottom: 30px; }
  .brand-domain { display: none; }
  .specs { grid-template-columns: 1fr; }
  .cmd-bar { flex-wrap: wrap; padding: 8px 10px; }
  .go-btn { width: 100%; }
}
</style>
</head>
<body>
<div class="page">
  <header class="nav">
    <a class="brand-lockup" href="/">
      <span class="brand-mark" aria-hidden="true">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path fill-rule="evenodd" clip-rule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z"/></svg>
        <span class="brand-mark-badge">
          <svg width="8" height="8" viewBox="0 0 24 24" fill="currentColor"><path d="M13 2L4 14h7l-1 8 10-12h-7l0-8z"/></svg>
        </span>
      </span>
      <span class="brand-text">
        <span class="brand-name">GitHub Mirror</span>
        <span class="brand-domain">${host}</span>
      </span>
    </a>

    <div class="theme-menu" id="themeMenu">
      <button class="theme-trigger" id="themeTrigger" type="button" aria-haspopup="menu" aria-expanded="false" aria-label="切换主题" title="切换主题">
        <span id="themeTriggerIcon" aria-hidden="true"></span>
      </button>
      <div class="theme-popover" id="themePopover" role="menu">
        <button class="theme-opt" type="button" role="menuitemradio" data-theme-choice="system">
          <span class="theme-opt-left">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg>
            跟随设备
          </span>
          <svg class="theme-opt-check" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
        </button>
        <button class="theme-opt" type="button" role="menuitemradio" data-theme-choice="light">
          <span class="theme-opt-left">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>
            浅色
          </span>
          <svg class="theme-opt-check" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
        </button>
        <button class="theme-opt" type="button" role="menuitemradio" data-theme-choice="dark">
          <span class="theme-opt-left">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
            深色
          </span>
          <svg class="theme-opt-check" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
        </button>
      </div>
    </div>
  </header>

  <section class="hero">
    <div class="hero-emblem" aria-hidden="true">
      <svg width="36" height="36" viewBox="0 0 24 24" fill="currentColor"><path fill-rule="evenodd" clip-rule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z"/></svg>
      <span class="hero-emblem-bolt">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M13 2L4 14h7l-1 8 10-12h-7l0-8z"/></svg>
      </span>
    </div>
    <h1>GitHub 文件下载加速</h1>
    <p>基于 Cloudflare 边缘节点直连代理，支持 Release、Archive、Raw、Gist 与 Git Clone</p>
  </section>

  <main class="card">
    <form id="proxyForm" autocomplete="off">
      <div class="cmd-bar">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="color:var(--text-tertiary);flex-shrink:0"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>
        <input id="urlInput" type="text" placeholder="粘贴 GitHub 文件、Release 或仓库链接..." spellcheck="false" autofocus>
        <button class="clear-btn" id="clearBtn" type="button" title="清空" aria-label="清空">✕</button>
        <button class="go-btn" type="submit">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
          立即下载
        </button>
      </div>
    </form>

    <div class="meta-row">
      <span class="status-pill" id="statusPill"><span class="status-dot"></span><span id="statusText">就绪 · 粘贴链接自动识别</span></span>
      <div class="chips">
        <span class="chips-label">示例:</span>
        <button class="chip" type="button" data-url="https://github.com/github/gitignore/archive/refs/heads/main.zip">Archive</button>
        <button class="chip" type="button" data-url="https://github.com/jqlang/jq/releases/download/jq-1.8.1/jq-linux-arm64">Release</button>
        <button class="chip" type="button" data-url="https://raw.githubusercontent.com/github/gitignore/main/README.md">Raw</button>
        <button class="chip" type="button" data-url="https://github.com/github/gitignore.git">Git Clone</button>
      </div>
    </div>

    <div class="terminal">
      <div class="term-head">
        <div class="tab-group" role="tablist">
          <button class="tab active" type="button" data-mode="url">加速链接</button>
          <button class="tab" type="button" data-mode="curl">curl</button>
          <button class="tab" type="button" data-mode="wget">wget</button>
          <button class="tab" type="button" data-mode="git">git clone</button>
        </div>
        <button class="copy-btn" id="copyBtn" type="button">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
          <span id="copyLabel">复制</span>
        </button>
      </div>
      <div class="term-body">
        <code id="cmdOutput"></code>
      </div>
    </div>
  </main>

  <section class="specs">
    <div class="spec">
      <div class="spec-title">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color:var(--accent)"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>
        全链路直连
      </div>
      <p class="spec-desc">全部由 Cloudflare Workers 节点直接流式代理，不跳转第三方 CDN。</p>
    </div>
    <div class="spec">
      <div class="spec-title">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color:var(--accent)"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>
        支持终端与 Clone
      </div>
      <p class="spec-desc">直接拼接在本站域名后即可用于 <code>git clone</code>、<code>curl</code>、<code>wget</code>。</p>
    </div>
    <div class="spec">
      <div class="spec-title">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="color:var(--accent)"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
        格式说明
      </div>
      <p class="spec-desc">支持 Release、Archive、Blob/Raw、Gist，不支持 <code>/tree/</code> 文件夹页。</p>
    </div>
  </section>

  <footer>
    <a href="https://github.com/realqingtian/gh-proxy" target="_blank" rel="noopener">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path fill-rule="evenodd" clip-rule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z"/></svg>
      realqingtian/gh-proxy
    </a>
    <span>·</span>
    <span>Cloudflare Workers</span>
  </footer>
</div>

<div class="toast" id="toast">已复制到剪贴板</div>

<script>
(() => {
  const origin = location.origin.replace(/\\/$/, '');
  const prefix = ${JSON.stringify(PREFIX)};
  const input = document.getElementById('urlInput');
  const clearBtn = document.getElementById('clearBtn');
  const statusPill = document.getElementById('statusPill');
  const statusText = document.getElementById('statusText');
  const cmdOutput = document.getElementById('cmdOutput');
  const copyBtn = document.getElementById('copyBtn');
  const copyLabel = document.getElementById('copyLabel');
  const toast = document.getElementById('toast');
  const themeMenu = document.getElementById('themeMenu');
  const themeTrigger = document.getElementById('themeTrigger');
  const themeTriggerIcon = document.getElementById('themeTriggerIcon');
  const themePopover = document.getElementById('themePopover');
  const themeBtns = document.querySelectorAll('[data-theme-choice]');
  let mode = 'url';
  let toastTimer = null;

  const THEME_ICONS = {
    system: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg>',
    light: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>',
    dark: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>',
  };

  function closeThemeMenu() {
    themePopover.classList.remove('open');
    themeTrigger.setAttribute('aria-expanded', 'false');
  }

  // Theme management: defaults strictly to 'system' (live prefers-color-scheme)
  function getThemeChoice() {
    try {
      const v = localStorage.getItem('gh-mirror-theme');
      return (v === 'light' || v === 'dark') ? v : 'system';
    } catch {
      return 'system';
    }
  }

  function setThemeChoice(choice) {
    try {
      if (choice === 'system') {
        localStorage.removeItem('gh-mirror-theme');
        document.documentElement.removeAttribute('data-theme');
      } else {
        localStorage.setItem('gh-mirror-theme', choice);
        document.documentElement.setAttribute('data-theme', choice);
      }
    } catch {
      if (choice === 'system') document.documentElement.removeAttribute('data-theme');
      else document.documentElement.setAttribute('data-theme', choice);
    }
    themeTriggerIcon.innerHTML = THEME_ICONS[choice] || THEME_ICONS.system;
    themeBtns.forEach(b => {
      const active = b.dataset.themeChoice === choice;
      b.classList.toggle('active', active);
      b.setAttribute('aria-checked', String(active));
    });
  }

  themeTrigger.addEventListener('click', e => {
    e.stopPropagation();
    const next = !themePopover.classList.contains('open');
    themePopover.classList.toggle('open', next);
    themeTrigger.setAttribute('aria-expanded', String(next));
  });

  themeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      setThemeChoice(btn.dataset.themeChoice);
      closeThemeMenu();
    });
  });

  document.addEventListener('click', e => {
    if (!themeMenu.contains(e.target)) closeThemeMenu();
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeThemeMenu();
  });

  setThemeChoice(getThemeChoice());

  const rules = [
    { re: /^(?:https?:\\/\\/)?github\\.com\\/.+?\\/.+?\\/(?:releases|archive)\\/.+$/i, label: 'Release / Archive 下载' },
    { re: /^(?:https?:\\/\\/)?github\\.com\\/.+?\\/.+?\\/(?:blob|raw)\\/.+$/i, label: 'GitHub 文件 (自动转 Raw)' },
    { re: /^(?:https?:\\/\\/)?raw\\.(?:githubusercontent|github)\\.com\\/.+?\\/.+?\\/.+?\\/.+$/i, label: 'Raw 原始文件' },
    { re: /^(?:https?:\\/\\/)?gist\\.(?:githubusercontent|github)\\.com\\/.+?\\/.+?\\/.+$/i, label: 'Gist 文件' },
    { re: /^(?:https?:\\/\\/)?github\\.com\\/.+?\\/.+?\\/(?:info|git-|tags).*$/i, label: 'Git 协议链接' },
    { re: /^(?:https?:\\/\\/)?github\\.com\\/[^\\/\\s]+\\/[^\\/\\s]+?(?:\\.git)?\\/?$/i, label: 'Git 仓库 (适用于 git clone)', isRepo: true },
  ];

  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 1800);
  }

  function normalize(raw) {
    let s = raw.trim();
    if (!s) return '';
    if (s.startsWith(origin + prefix)) s = s.slice((origin + prefix).length);
    if (!/^https?:\\/\\//i.test(s)) s = 'https://' + s;
    return s;
  }

  function detect(url) {
    if (!url) return null;
    if (/github\\.com\\/.+?\\/.+?\\/tree\\//i.test(url)) {
      return { warn: true, label: '暂不支持文件夹 (/tree/)，请粘贴单文件或归档链接' };
    }
    for (const r of rules) {
      if (r.re.test(url)) return r;
    }
    return { warn: true, label: '未识别为支持的 GitHub 链接格式' };
  }

  function buildOutput(raw) {
    const sample = 'https://github.com/github/gitignore/archive/refs/heads/main.zip';
    const target = normalize(raw) || sample;
    const proxied = origin + prefix + target;
    if (mode === 'curl') return 'curl -fLO "' + proxied + '"';
    if (mode === 'wget') return 'wget "' + proxied + '"';
    if (mode === 'git') {
      const repoUrl = raw.trim() ? proxied : (origin + prefix + 'https://github.com/github/gitignore.git');
      return 'git clone "' + repoUrl + '"';
    }
    return proxied;
  }

  function update() {
    const raw = input.value;
    clearBtn.classList.toggle('show', raw.length > 0);
    const norm = normalize(raw);
    const info = detect(norm);
    statusPill.className = 'status-pill';
    if (!info) {
      statusText.textContent = '就绪 · 粘贴链接自动识别';
    } else if (info.warn) {
      statusPill.classList.add('warn');
      statusText.textContent = info.label;
    } else {
      statusPill.classList.add('ok');
      statusText.textContent = '已识别 · ' + info.label;
    }
    cmdOutput.textContent = buildOutput(raw);
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    copyLabel.textContent = '已复制';
    showToast('已复制到剪贴板');
    setTimeout(() => { copyLabel.textContent = '复制'; }, 1500);
  }

  input.addEventListener('input', update);
  clearBtn.addEventListener('click', () => { input.value = ''; input.focus(); update(); });

  document.querySelectorAll('.tab').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      mode = btn.dataset.mode;
      update();
    });
  });

  document.querySelectorAll('.chip').forEach(btn => {
    btn.addEventListener('click', () => {
      input.value = btn.dataset.url;
      if (btn.dataset.url.endsWith('.git')) {
        mode = 'git';
        document.querySelectorAll('.tab').forEach(b => b.classList.toggle('active', b.dataset.mode === 'git'));
      }
      update();
      input.focus();
    });
  });

  copyBtn.addEventListener('click', () => copyText(cmdOutput.textContent));

  document.getElementById('proxyForm').addEventListener('submit', e => {
    e.preventDefault();
    const norm = normalize(input.value);
    if (!norm) { showToast('请先粘贴 GitHub 链接'); input.focus(); return; }
    const info = detect(norm);
    if (info && info.isRepo) {
      copyText('git clone "' + origin + prefix + norm + '"');
      showToast('已复制 git clone 加速命令');
      return;
    }
    window.open(origin + prefix + norm, '_blank', 'noopener');
  });

  update();
})();
</script>
</body>
</html>`
}

/**
 * @param {any} body
 * @param {number} status
 * @param {Object<string, string>} headers
 */
function makeRes(body, status = 200, headers = {}) {
    headers['access-control-allow-origin'] = '*'
    return new Response(body, { status, headers })
}

/**
 * @param {string} urlStr
 */
function newUrl(urlStr) {
    try {
        return new URL(urlStr)
    } catch (err) {
        return null
    }
}

export default {
    async fetch(request, env, ctx) {
        return fetchHandler({ request })
            .catch(err => makeRes('cfworker error:\n' + err.stack, 502))
    }
}

function checkUrl(u) {
    for (let i of [exp1, exp2, exp3, exp4, exp5, exp6]) {
        if (u.search(i) === 0) {
            return true
        }
    }
    return false
}

/**
 * @param {{ request: Request }} e
 */
async function fetchHandler(e) {
    const req = e.request
    const urlStr = req.url
    const urlObj = new URL(urlStr)
    let path = urlObj.searchParams.get('q')
    if (path) {
        return Response.redirect('https://' + urlObj.host + PREFIX + path, 301)
    }
    // cfworker 会把路径中的 `//` 合并成 `/`
    path = urlObj.href.slice(urlObj.origin.length + PREFIX.length).replace(/^https?:\/+/, 'https://')
    if (path.search(exp1) === 0 || path.search(exp5) === 0 || path.search(exp6) === 0 || path.search(exp3) === 0) {
        return httpHandler(req, path)
    } else if (path.search(exp2) === 0) {
        if (Config.jsdelivr) {
            const newUrl = path.replace('/blob/', '@').replace(/^(?:https?:\/\/)?github\.com/, 'https://cdn.jsdelivr.net/gh')
            return Response.redirect(newUrl, 302)
        } else {
            path = path.replace('/blob/', '/raw/')
            return httpHandler(req, path)
        }
    } else if (path.search(exp4) === 0) {
        if (Config.jsdelivr) {
            const newUrl = path.replace(/(?<=com\/.+?\/.+?)\/(.+?\/)/, '@$1').replace(/^(?:https?:\/\/)?raw\.(?:githubusercontent|github)\.com/, 'https://cdn.jsdelivr.net/gh')
            return Response.redirect(newUrl, 302)
        }
        else {
            return httpHandler(req, path)
        }
    } else if (path === '' || path === 'index.html') {
        return new Response(renderHomePage(urlObj.origin), {
            status: 200,
            headers: {
                'content-type': 'text/html; charset=utf-8',
                'cache-control': 'public, max-age=300',
            },
        })
    } else if (path === 'favicon.ico') {
        return new Response(FAVICON_SVG, {
            status: 200,
            headers: {
                'content-type': 'image/svg+xml; charset=utf-8',
                'cache-control': 'public, max-age=86400',
            },
        })
    } else {
        return makeRes('Not Found: 请输入合法的 GitHub 链接，或访问首页 ' + urlObj.origin + PREFIX, 404, {
            'content-type': 'text/plain; charset=utf-8',
        })
    }
}

/**
 * @param {Request} req
 * @param {string} pathname
 */
function httpHandler(req, pathname) {
    const reqHdrRaw = req.headers

    // preflight
    if (req.method === 'OPTIONS' &&
        reqHdrRaw.has('access-control-request-headers')
    ) {
        return new Response(null, PREFLIGHT_INIT)
    }

    const reqHdrNew = new Headers(reqHdrRaw)

    let urlStr = pathname
    let flag = !Boolean(whiteList.length)
    for (let i of whiteList) {
        if (urlStr.includes(i)) {
            flag = true
            break
        }
    }
    if (!flag) {
        return new Response('blocked', { status: 403 })
    }
    if (urlStr.search(/^https?:\/\//) !== 0) {
        urlStr = 'https://' + urlStr
    }
    const urlObj = newUrl(urlStr)
    if (!urlObj) {
        return makeRes('invalid url', 400)
    }

    /** @type {RequestInit} */
    const reqInit = {
        method: req.method,
        headers: reqHdrNew,
        redirect: 'manual',
        body: req.body
    }
    return proxy(urlObj, reqInit)
}

/**
 *
 * @param {URL} urlObj
 * @param {RequestInit} reqInit
 */
async function proxy(urlObj, reqInit) {
    const res = await fetch(urlObj.href, reqInit)
    const resHdrOld = res.headers
    const resHdrNew = new Headers(resHdrOld)

    const status = res.status

    if (resHdrNew.has('location')) {
        let _location = resHdrNew.get('location')
        if (checkUrl(_location))
            resHdrNew.set('location', PREFIX + _location)
        else {
            reqInit.redirect = 'follow'
            const nextUrl = newUrl(_location)
            if (!nextUrl) {
                return makeRes('invalid redirect', 502)
            }
            return proxy(nextUrl, reqInit)
        }
    }
    resHdrNew.set('access-control-expose-headers', '*')
    resHdrNew.set('access-control-allow-origin', '*')

    resHdrNew.delete('content-security-policy')
    resHdrNew.delete('content-security-policy-report-only')
    resHdrNew.delete('clear-site-data')

    return new Response(res.body, {
        status,
        headers: resHdrNew,
    })
}
