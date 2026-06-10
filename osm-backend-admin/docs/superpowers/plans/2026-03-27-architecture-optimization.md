# osm-backend-admin 架构优化实施方案

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 优化 osm-backend-admin 的构建产物体积和代码整洁度，实现真正的按路由代码分割，删除无用的 vendored 文件。

**Architecture:** 当前 `makeSubPage()` 使用 webpack AMD-style `require([...], resolve)` 动态加载页面，但由于模板字符串的动态路径，webpack 将 641 个 vue 文件打包进了约 3-4 个大 chunk（最大 3.2MB），而非按页面分割。改为 ES `import()` + `webpackChunkName: "[request]"` 可实现真正的按页面分割。同时删除已被 npm 包替代的 `utils/jspdf.js` 和 `utils/html2canvas.js`（12,876 行死代码）。

**Tech Stack:** Vue 2.6, Webpack 4 (vue-cli-service 3.5.3), ES dynamic import()

---

## 发现摘要

在分析过程中发现以下关键事实：

1. **`makeSubPage()` 已在用动态加载**，但用的是 AMD require 语法 `(resolve) => require([\`_v/${path}\`], resolve)`，webpack 为此创建了 context module，641 个页面被打包进少数几个大 chunk（dist/static/js/ 仅 14 个文件，最大 3.2MB）。

2. **`jspdf` 和 `html2canvas` 已经是 npm 依赖**（package.json 中 `jspdf: ^2.5.1` 和 `html2canvas: ^1.4.1`），`src/utils/` 中的是 2014/2016 年的古老版本（jsPDF 1.0.272、html2canvas 0.5.0-beta3），完全没有被任何文件引用，是死代码。

---

## File Map

| 操作 | 文件 | 说明 |
|------|------|------|
| Modify | `src/router/tool.js` | 将 AMD require 改为 ES import() |
| Delete | `src/utils/jspdf.js` | 9,358 行死代码（已被 npm 包替代） |
| Delete | `src/utils/html2canvas.js` | 3,518 行死代码（已被 npm 包替代） |

注意：27 个路由模块文件（`src/router/xtmodules/*.js`）**不需要修改**——它们都通过 `makeSubPage()` 加载页面组件，只需改 `tool.js` 一处即可。

---

### Task 1: 删除无用的 vendored 文件

**Files:**
- Delete: `src/utils/jspdf.js` (9,358 lines)
- Delete: `src/utils/html2canvas.js` (3,518 lines)

- [ ] **Step 1: 确认这两个文件没有被任何代码引用**

运行:
```bash
grep -rn "utils/jspdf\|utils/html2canvas\|from.*['\"].*utils/jspdf\|from.*['\"].*utils/html2canvas" src/ --include="*.js" --include="*.vue"
```
Expected: 无输出（0 匹配）。如果有匹配，停止并排查。

实际引用 jspdf/html2canvas 的文件用的是 npm 包路径：
- `src/xtviews/activityManage/bhftExam/statistics/index.vue` → `import html2canvas from 'html2canvas'` + `import jsPDF from 'jspdf'`
- `src/xtviews/skinTest/skinTestRecordDataConfig/index.vue` → `import jsPDF from "jspdf"` + `import html2canvas from "html2canvas"`

这些都指向 `node_modules/` 中的 npm 包，不受删除影响。

- [ ] **Step 2: 删除文件**

```bash
rm src/utils/jspdf.js src/utils/html2canvas.js
```

- [ ] **Step 3: 验证项目能正常启动**

```bash
npm run dev
```
Expected: 编译成功，无报错。在浏览器中打开 http://localhost:9527 确认登录页正常。

- [ ] **Step 4: Commit**

```bash
git add src/utils/jspdf.js src/utils/html2canvas.js
git commit -m "chore(admin): 删除已被 npm 包替代的 vendored jspdf/html2canvas（12,876 行死代码）"
```

---

### Task 2: 将 makeSubPage 从 AMD require 改为 ES dynamic import()

**Files:**
- Modify: `src/router/tool.js`

**背景：** 当前写法 `(resolve) => require([\`_v/${path}\`], resolve)` 是 webpack AMD 异步加载语法。webpack 对含模板字符串的 require 创建 context module，会将所有匹配 `_v/**` 的文件打包进少数几个大 chunk。改为 ES `import()` 语法 + `webpackChunkName: "[request]"` 后，webpack 会为每个页面生成独立 chunk，实现真正的按需加载。

- [ ] **Step 1: 修改 tool.js**

将 `src/router/tool.js` 的内容替换为：

```javascript
/**
 * @param {Array} parents 父级数组
 * @param {String} path 路由路径
 * @param {String} title 标题
 * @param {Boolean} hidden
 */
export function makeSubPage(path, title, hidden, meta, paramsstr) {
  if (!meta) meta = { }
  meta.title = title
  if (hidden) {
    if(!meta.activeMenu){
      meta.activeMenu = `/${path.substr(0, path.lastIndexOf('/'))}/index`
    }
  } else {
    meta.breadcrumb = false
  }
  var allpath = path.indexOf('/') == 0 ? path : '/' + path;
  if (paramsstr) {
    allpath += paramsstr
  }
  return {
    path: allpath,
    component: () => import(/* webpackChunkName: "[request]" */ `_v/${path}`),
    name: path.replace(new RegExp('/', 'g'), '_'),
    meta: meta,
    hidden: hidden
  }
}
```

**变更说明：**
- 第 31 行 `component: (resolve) => require([\`_v/${path}\`], resolve)` 改为 `component: () => import(/* webpackChunkName: "[request]" */ \`_v/${path}\`)`
- `[request]` 是 webpack magic comment，指示 webpack 用实际路径作为 chunk 名称
- 这使得 webpack 为每个页面生成独立的 JS chunk 文件

- [ ] **Step 2: 验证开发环境正常**

```bash
npm run dev
```
Expected: 编译成功。在浏览器中打开 http://localhost:9527，登录后点击几个不同菜单页面，确认：
1. 页面能正常加载
2. 浏览器 Network tab 中能看到按需加载的 JS chunk 请求

- [ ] **Step 3: 构建生产版本并比对 chunk 数量**

```bash
npm run build:prod
ls dist/static/js/ | wc -l
ls dist/static/js/ | head -30
du -sh dist/static/js/
```

Expected:
- chunk 文件数量应从 14 显著增加（接近页面数量）
- 不应再有 3MB+ 的单个 chunk 文件
- 总体积可能略增（chunk overhead），但单个 chunk 更小

- [ ] **Step 4: Commit**

```bash
git add src/router/tool.js
git commit -m "perf(admin): makeSubPage 改用 ES import() 实现真正的按路由代码分割"
```

---

### Task 3: 端到端验证 + 部署

- [ ] **Step 1: 完整构建并检查产物**

```bash
npm run build:prod
```

确认无构建错误或警告。

- [ ] **Step 2: 检查关键页面的 chunk 存在**

```bash
# 检查是否有按页面命名的 chunk（webpackChunkName: "[request]" 的效果）
ls dist/static/js/ | grep -i "banner\|user\|activity" | head -10
```

Expected: 能看到按路由路径命名的 chunk 文件。

- [ ] **Step 3: 推送触发 CI/CD 自动部署**

```bash
git push origin master
```

GitHub Actions 会自动构建并部署到 118.178.172.204:/data/www/admin/。

- [ ] **Step 4: 验证线上部署正常**

访问线上管理后台，确认：
1. 登录页正常加载
2. 点击不同菜单，页面正常切换
3. 包含 jspdf 功能的页面正常（考试统计页导出 PDF）

---

## 预期收益

| 指标 | 优化前 | 优化后 |
|------|--------|--------|
| JS chunk 数量 | 14 | ~100+ |
| 最大单 chunk | 3.2MB | < 500KB |
| 首屏加载 JS | ~7.9MB 全量 | ~1.5MB（仅登录页+框架） |
| 仓库代码行数 | 减少 12,876 行死代码 | — |
| 页面切换 | 已全部下载 | 按需加载，切换时才请求 |

## 风险评估

| 风险 | 等级 | 缓解措施 |
|------|------|---------|
| import() 语法与 vue-cli 3.5 不兼容 | 低 | vue-cli 3.x 基于 webpack 4，原生支持 import() |
| webpackChunkName: "[request]" 不生效 | 低 | 若不生效，去掉 magic comment 即可，webpack 仍会生成 hash chunk |
| 页面切换时按需加载有短暂白屏 | 低 | 可接受，管理后台内网环境加载快 |
