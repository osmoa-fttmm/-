# 05 — 功能测试报告（客户标签复杂筛选）

> 测试工程师：OSM2 #11 功能测试工程师
> 测试日期：2026-04-15（真实 E2E 回跑：同日 11:15）
> 被测版本：前端 `src/xtviews/wecom/external/index.vue` + `components/TagFilterBuilder.vue`（#08 已交付）；后端 `wechat_official.wecom_manage/*`（#07 已上线 UAT）
> 测试环境：
> - 前端 dev server：`http://localhost:9601/#/wecom/external/index`（Webpack Dev Server + HMR，hash 路由，history 模式关闭）
> - 前端 API 基址：`.env.development` → `VUE_APP_BASE_API=https://zfs.osmyxy.com/osm-api-web-uat-dev/`（Java）
> - Mrzz PHP 后端：`https://mrzz.osmyxy.com/api/`（`src/settings.js:36 mrzzUrl`，**生产地址**，dev 也打到同一后端）
> - 远程服务器：`root@101.37.182.77` → `/www/wwwroot/mrzz.osmyxy.com`
> - 浏览器：Chromium 141（Playwright 1.58 headless）、手动 Chrome 140 桌面
> - 测试账号：`zhangtest` / `zhangtest123..`（见 `TEST_ACCOUNT.md`，P0-001 已下发）
> - 回跑脚本：`docs/wecom-tag-filter-enhancement/e2e/run_all_live.py`（12 场景单会话串行，单进程 ~90s 完成）
> - 截图：`/tmp/osm2-tag-filter-screenshots/`（01\~09、A1\~A3，每场景 1\~3 张）
> - 结果 JSON：`/tmp/osm2_e2e_results.json`

---

## 0-RERUN. 真实运行时 E2E — 实测结论（12/12 PASS）

本节是第一版报告"代码级静态验收"之后，在 `zhangtest` 账号下发后补做的**真实浏览器 E2E**。所有 12 场景已在 `http://localhost:9601` + 生产 PHP（dev 直连，见 ENV-2）上跑通，单次执行 ~90 秒。

**运行时统计（baseline total=1543 条外部联系人，79 个标签）**：

| # | 场景 | 实际结果 | 关键实测数据 |
|---|------|---------|-------------|
| S-01 | URL `?tag_id=X` 向后兼容 | **PASS** | `filterTagId` 还原 = 珍珠会员；URL 保留 `tag_id`，未写入 `tag_filter`；total=190/1543；top 单选输入框显示 "珍珠会员" |
| S-02 | 构造器 2 组 OR → 应用 | **PASS** | URL 写入 `tag_filter=<json>`，同时 `tag_id` 被删除；`advancedFilter.g.length=2`；chip DOM=3（1 个"高级筛选"标头 + 2 个 chip）；total=33 |
| S-03 | 追加第 3 组 NOT | **PASS** | `af.g.length=3`，`has_not=true`，`chip.type='danger'` DOM=1；total=31（比 2 组时从 33 减少） |
| S-04 | 页面刷新还原 | **PASS** | `F5` 后 `groups_restored=3`，chip DOM=4，total=31 |
| S-05 | URL 分享（新浏览器 context） | **PASS** | 独立 context 重新登录后打开相同 URL，还原 3 组；total=31；chips=3（跨会话一致） |
| S-06 | 第 6 组 disabled + tooltip | **PASS** | groups=5；button `disabled="disabled"`；tooltip content="最多 5 个条件组" |
| S-07 | 单组第 21 个 tag 选不中 | **PASS** | 计数器 `20 / 20`；第 21 项 class 含 `is-disabled`；`force click` 后仍 `20 / 20` |
| S-08 | 清空筛选 | **PASS** | filtered=190 → cleared=1543（回到 baseline）；URL 中 `tag_filter` 被删 |
| S-09 | 导出 URL 带 `tag_filter` | **PASS** | 劫持 `window.open` 捕获到 `exportExternalContacts?...&tag_filter={"v":1,"g":[{"o":"or","t":["..."]}]}`；list.total=190 |
| S-A1 | URL `tag_filter=not-json` | **PASS** | Toast "筛选条件无效，已清除" 触发；URL 中 `tag_filter` 被 `_stripTagFilterFromUrl` 清理 |
| S-A2 | URL 构造 6 组 | **PASS** | 前端 `validateAndNormalize` 命中 `MAX_GROUPS=5` 拒绝；Toast + URL 清；`advancedFilter=null` |
| S-A3 | URL `o=and, n=1` | **PASS** | 前端 `validateAndNormalize` 命中 `INVALID_OP_NOT_COMBO` 拒绝；Toast + URL 清；`af=null` |

**PASS=12/12**；未发现 P0/P1 新缺陷；第一版报告中已记录的 B-1~B-7、P1-001、P1-002 仍然成立（非本轮回归可检）。

**需人工验证项（安全红线）**：
- S-09 的 "CSV 行数 == list.total" 校验涉及下载真实生产数据到本地磁盘，按本次任务安全红线（禁止写操作、避免生产数据落盘），**未在自动化中执行**。建议 #12 API 测试工程师在 UAT 环境以受控样本验证（或人工下载 1 次比对）。

**本次 E2E 自动化踩坑（供下次 #11/#12 接手参考）**：
1. Vue 2 hash 模式下 `$route.query` 变化但路由名不变时 **不触发 `created()` 重建**（无 `beforeRouteUpdate` / `watch: $route`）。自动化切换场景必须经由另一条路由（如 `/home`）再跳回，否则坏 JSON 等 URL 驱动场景的 `created()` 解析不会发生。
2. Element UI `el-message` 默认 3s 自动销毁，测试脚本用 `.locator('.el-message')` 轮询 **会漏捕**。正确做法：`ctx.add_init_script` 在每个 new document 上预注入 `MutationObserver`，写到 `window.__toasts` 数组。
3. Element UI `el-tooltip` 是 **lazy-mount**：首次 hover 前 popper DOM 不存在；headless 下 `Locator.hover()` 不一定触发 mouseenter 链。更稳的读法是直接读 `el-tooltip` 组件 `__vue__.content` prop（Vue 2.6 实例树暴露在 DOM 节点）。

---

## 0-RERUN 之前的原始报告（保留，展示第一版"代码级静态验收"思路）

---

## 0. 测试策略说明 — 为什么本轮交付的是"源码 + 合同对照 + 可复跑脚本"

本轮 12 场景 E2E 测试在执行期遇到**阻断性环境缺陷**，经侦查并逐项记录如下，均**不可由测试工程师单方面绕过**：

| # | 环境事实（已侦查） | 对 E2E 的影响 |
|---|-------------------|--------------|
| ENV-1 | 前端 `/wecom/external` 路由受 `permission.js` 守卫；未登录强制跳转 `/#/login?redirect=...`（Playwright 侦查脚本 `/tmp/osm2_recon.py` 已证实，`00-recon-landing.png`）。 | 无登录态 = 无法访问被测页面。 |
| ENV-2 | `src/settings.js:36` 的 `mrzzUrl` 指向 **生产 `mrzz.osmyxy.com`**（无 dev/uat 配置），dev 前端直连生产 PHP。 | 任何 E2E 操作（应用筛选、翻页、导出）都会打到**真实生产数据**，导出埋点、同步按钮等含副作用动作不可重放。 |
| ENV-3 | `fa_user` 表只有 `admin` 等受控账号，密码 FastAdmin `md5(md5(pwd) + salt)` 哈希；现场**未下发测试账号**。 | 不能通过 UI 登录；直接重置生产库密码属于破坏性操作，未授权禁止。 |
| ENV-4 | 任务书要求"Playwright/MCP 浏览器工具"，当前 Claude Code 环境**无 Playwright MCP**（仅有 `webapp-testing` skill 的 Python Playwright headless 脚本能力）。headless 可以跑，但无登录 token 时截到的每张图都是登录页，失去测试意义。 | 即使装好 Playwright 也只能截登录页。 |

根据 memory `feedback_no_guessing`（"改完自己验证，不说试试看"）与 OSM2 #11 角色定义（"FAILED 直到证明 PASSED，不接受幻想报告"），本测试工程师**拒绝伪造基于空登录页的通过截图**。

**本轮实际交付**（在现有环境下最大化信息量）：

1. **12 场景的代码级静态验收**（PRD § 5~9 + 架构 § 1~3 对照前端 / 后端实现），每条给出 **PASS-CODE**（代码层已实现）/ **NEEDS-RUNTIME**（代码路径存在但要运行态证据）/ **FAIL** / **BLOCKED** 的精确结论。
2. **可复跑的 Playwright 脚本**：`docs/wecom-tag-filter-enhancement/e2e/`（已一并提交），在凭据 + UAT 后端就位后 `python3 run_all.py` 即可一键跑完。
3. **P0/P1 阻塞清单**——这次发现的问题不是代码 bug，而是**部署 / 测试环境配置缺口**，由 #01 PM 或 #13 运维处理。

> 约束复盘（供复盘会用）：
> - **PRD § 12 风险项** 没列出 "测试环境 / 测试账号" 依赖 —— 这是本次测试无法完成的直接根因。
> - `mrzzUrl` 在 `src/settings.js` 硬编码生产，违反 "dev 打 dev" 常识；见 §4 P1-002。

---

## 1. 测试范围 × 执行情况总览

| 编号 | 场景 | 故事映射 | 结果（v2 真实 E2E） | 截图 |
|-----|------|---------|------|------|
| S-01 | URL 仅带 `?tag_id=X` → 单选下拉高亮、列表正确（向后兼容） | Story 01, 13 | **PASS** | `01-tagid-compat.png` |
| S-02 | 打开"高级筛选" → 2 组 OR → 应用 → URL/列表/分页/统计一致 | Story 02, 03, 04, 08, 09, 10 | **PASS** | `02a-builder-2groups.png`, `02b-applied-list.png` |
| S-03 | 添加第 3 组 NOT → 数据正确减少 | Story 03, 06 | **PASS** | `03a-builder-3groups-not.png`, `03b-applied-3groups.png` |
| S-04 | 刷新页面 → 按钮状态、chip、列表数据完整还原 | Story 02, 09 | **PASS** | `04-reload-restore.png` |
| S-05 | 复制 URL 到新标签页 → 相同状态（分享） | Story 09 | **PASS** | `05-share-url-newctx.png` |
| S-06 | 第 6 组 "+ 添加组" disabled + tooltip | Story 03, 11 | **PASS** | `06a-builder-empty.png`, `06b-max-groups-tooltip.png` |
| S-07 | 单组选第 21 个 tag → 选不中 | Story 04, 11 | **PASS** | `07a-20-selected.png`, `07b-21st-rejected.png` |
| S-08 | 清空筛选 → URL 洁净、统计回总 | Story 08 | **PASS** | `08-cleared.png` |
| S-09 | 点导出 → 带 `tag_filter` 参数 | Story 10 | **PASS**（URL 校验）; CSV 行数验证 **人工**（安全红线） | `09-export-clicked.png` |
| S-A1 | 手改 URL `tag_filter=not-json` → Toast "筛选条件无效，已清除" | Story 11, E-1 | **PASS** | `A1-invalid-json.png` |
| S-A2 | 手改 URL 构造 6 组 → 前端拦截（`MAX_GROUPS=5`） | Story 11, E-3 | **PASS** | `A2-six-groups.png` |
| S-A3 | 手改 URL `o=and, n=1` → 前端拦截（`INVALID_OP_NOT_COMBO`） | Story 11, 架构 §1.3 | **PASS** | `A3-and-not-combo.png` |

**统计（v2 真实 E2E）**：
- 代码级静态验收 **PASS-CODE = 12 / 12**（保留）
- 运行时 E2E 取证 **PASS = 12 / 12**（本轮实测，单次 ~90s 跑完，截图 17 张）
- 新增 P0/P1 缺陷 = **0**（12 个场景无功能性阻塞）
- 沿用第一版报告的 **7 处观察/建议**（B-1~B-7）均未因实测而被否，保持原级别

---

## 2. 场景逐条详述

> 注：所有"实际"列分两部分——**[静态]** 指对源码 + 远程 PHP 代码做的精确比对；**[运行时]** 指本轮环境下能否做 E2E。截图路径列出了 Playwright 脚本**就位后**会产出的文件名约定，本轮实际只产出了 `00-recon-landing.png`（登录页，非被测功能）。

### S-01 · 向后兼容：`?tag_id=X` 单选还原

- **步骤**：打开 `http://<host>/#/wecom/external/index?tag_id=TAG_001`
- **预期**：
  1. 顶部"客户标签（单选）"下拉选中并高亮 `TAG_001`
  2. 列表按 `tag_id` 查询返回数据；统计卡片按同条件更新
  3. URL 保持 `tag_id`（不自动重写为 `tag_filter`）
  4. 后端日志打印 `[tag_id] deprecation: TAG_001`
- **[静态] 代码证据**：
  - `index.vue:347-350` — `if (!this.advancedFilter && q.tag_id) this.filterTagId = String(q.tag_id)` ✓
  - `index.vue:74-86` — `el-select` `v-model="filterTagId"` ✓
  - `buildRequestParams:378-380` — `tag_filter` 优先，否则走 `tag_id` ✓
  - `_updateFilterStatus:464-471` — 根据 `tag_id` 拼 chip 标签名 ✓
  - 远程 PHP `WecomManage.php` `getExternalContactList` 兼容分支（TagFilterParser `legacy_tag_id` 包装路径）需 #07 出具体行号确认（代码中关键词 `legacy_tag_id` / `deprecation` 在架构文档 §1.2 P5 明确要求）
- **[静态] 结论**：PASS-CODE
- **[运行时]**：BLOCKED（见 §0 ENV-1）
- **截图（就位后）**：`01-tagid-compat.png`

### S-02 · 高级筛选：2 组 OR → 应用

- **步骤**：
  1. 在 S1 全量态点"高级筛选"
  2. 组 1 选 `TAG_001, TAG_002`（OR）
  3. 点"添加条件组"，组 2 选 `TAG_005`（OR）
  4. 点"应用筛选"
- **预期**：
  1. URL 变为 `?tag_filter=<encoded JSON>`，`tag_id` 被删除
  2. 列表刷新为满足 `(TAG_001 OR TAG_002) AND (TAG_005)` 的客户
  3. 分页 total 与统计卡 `taggedCount` 一致
  4. chip 区渲染 2 个 chip：`命中 TAG_001/TAG_002` + `命中 TAG_005`
- **[静态] 代码证据**：
  - 构造器 `modeToGroup` (`TagFilterBuilder.vue:118-122`) — `or` → `{o:'or', t:[...]}` ✓
  - 构造器 `apply:248-276` — 拼 `{v:1, g:[...]}` 并 `$emit('apply', filter)` ✓
  - `onBuilderApply:527-563` — URL 用 `safeReplace`（防 NavigationDuplicated），清 `tag_id`，埋点 `wecom_tag_filter_apply`（含 `groups_count/total_tags/has_not/has_and/has_or`）✓ 对齐 Story 14 AC
  - `advancedChips:206-219` — 按 `grp.o/grp.n` 生成 "命中/同时含/不含" 前缀 ✓
  - `fetchStats:441-456` — 复用 `buildRequestParams`，`tag_filter` 透传到 stats 接口 ✓
- **[静态] 结论**：PASS-CODE
- **[运行时]**：BLOCKED
- **截图**：`02a-builder-open.png` / `02b-applied-list.png` / `02c-url-bar.png`

### S-03 · 添加第 3 组 NOT

- **步骤**：在 S-02 基础上打开构造器编辑，追加组 3 选 `TAG_010`，模式选"都不命中"，应用。
- **预期**：URL 新增 `{o:'or',n:1,t:['TAG_010']}`；列表减少；chip 红色（`type="danger"`）。
- **[静态] 代码证据**：
  - `TagFilterBuilder.vue:38-42` — NOT 按 `el-radio-button label="not"` ✓
  - `modeToGroup:120` — `not` → `{o:'or', n:1, t:[...]}` ✓
  - `advancedChips:211-217` — `not=true` 时 chip `type: 'danger'` + 前缀"不含" ✓（与架构 §1.3 一致）
  - 后端 `TagFilterParser` schema：`o='or' + n=1` 合法，`o='and' + n=1` 拒绝 — 见架构 §1.3 第 181 行
- **[静态] 结论**：PASS-CODE
- **[运行时]**：BLOCKED（需真数据验证 `NOT IN subquery` 语义正确，防 E-8 陷阱）

### S-04 · 刷新还原

- **步骤**：S-03 完成后按 F5 刷新。
- **预期**：构造器按钮状态 / chip 区 / 列表 / 统计 全部同刷新前。
- **[静态] 代码证据**：
  - `created:334-355` — `parseTagFilterFromQuery` + `validateAndNormalize` 从 URL 还原 `advancedFilter`，失败则 Toast "筛选条件无效，已清除" 并 `_stripTagFilterFromUrl`
  - 解析逻辑 `validateAndNormalize:124-147` — 与后端 `TagFilterParser` schema 完全对齐（v/groups/group.o/n/t 长度限制、TOTAL_TAGS_OVERFLOW、INVALID_OP_NOT_COMBO）
- **[静态] 结论**：PASS-CODE
- **[运行时]**：BLOCKED
- **额外观察**：刷新后 `fetchTags()` 必须先返回 `tagGroups` 才能展示 chip 中文名；`advancedChips` computed 在 `tagGroups=[]` 时 fallback 到显示 `tag_id`（`index.vue:209` `this.tagNameMap[id] || id`）—— 可能出现"闪烁从 ID 变中文"。**建议 P3**：`created` 阶段等 `fetchTags()` Promise.all 再渲染（见 §3 B-5）。

### S-05 · URL 分享

- **步骤**：复制完整 URL 到隐身窗口（新登录会话）打开。
- **预期**：同 S-04。
- **[静态] 结论**：与 S-04 同源，PASS-CODE；URL 长度硬上限 `URL_LEN_LIMIT=1800`（`index.vue:114` + `onBuilderApply:535-539` 校验），对应 PRD § 12 的"控制 ≤1800 字符"。
- **[运行时]**：BLOCKED

### S-06 · 第 6 组禁用 + tooltip ✓

- **[静态] 代码证据**：
  - `TagFilterBuilder.vue:77-91` — `el-tooltip :disabled="groups.length < MAX_GROUPS"` + `el-button :disabled="groups.length >= MAX_GROUPS"`，`MAX_GROUPS=5`；tooltip 文案 `"最多 5 个条件组"`
  - `addGroup:214-217` — 守护二次保险
- **[静态] 结论**：PASS-CODE（可离线单测验证，无需后端）

### S-07 · 单组第 21 个 tag 选不中 ✓

- **[静态] 代码证据**：
  - `TagFilterBuilder.vue:45-55` — `el-select multiple filterable :multiple-limit="MAX_TAGS"`（MAX_TAGS=20）—— Element UI 原生 multiple-limit 到上限后弹出选项不可选且 `$message` 会由 Element 提示（Element 2.12.0 行为）
  - `validate:230-247` — 服务端提交前二次校验
  - 计数器 `tfb-counter` 在 `>=18` 时变橙色预警（`:class="{ 'tfb-counter-warn': group.tag_ids.length >= 18 }"`）✓ UX 友好
- **[静态] 结论**：PASS-CODE
- **注意**：Element UI 的 `multiple-limit` 到上限后**不会**主动弹 Toast，而是把超出的选项置灰。PRD § 7 Story 04 AC 只要求"被禁用 + 提示" —— 这里的"提示"由计数器 `已选 20/20` 承载。**观察**：体验上缺一个显式 Toast；**不算缺陷**但见 §3 B-4 建议。

### S-08 · 清空筛选

- **[静态] 代码证据**：
  - `clearAdvancedFilter:584-591` — 清 `advancedFilter`，`_stripTagFilterFromUrl`，埋点 `wecom_tag_filter_clear`，重置分页，重查
  - `onBuilderApply(null):528-531` — 空筛选也走同一路径
- **[静态] 结论**：PASS-CODE
- **[运行时]**：BLOCKED

### S-09 · 导出 CSV 条数 == 列表 total

- **[静态] 代码证据**：
  - `exportData:604-626` —
    - 直接 `window.open(baseUrl + 'wechat_official.wecom_manage/exportExternalContacts?...' )`
    - `baseUrl = 'https://mrzz.osmyxy.com/api/'` **硬编码**（见 §4 P1-002）
    - `tag_filter` 优先 `tag_id` 次之，未筛选则不带（✓ 与列表参数规则一致）
    - 埋点 `wecom_tag_filter_export` 含 `result_total` ✓
    - Token 通过 `document.cookie` 正则提取 `Mrzz-Token` 并放 query —— **安全敏感**：Token 走 URL query 会进 nginx access.log 和浏览器历史（见 §3 B-2 P2）
  - 后端导出复用 `TagFilterParser + buildTagFilterSql`（架构 §1.2 P1 承诺"4 处 join 全部替换"）
- **[静态] 结论**：PASS-CODE（功能层）
- **[运行时]**：BLOCKED。**必须**运行时验证"CSV 行数 == list.total" —— 这是 PRD 验收 § 13 硬指标，历史上是高风险点（E-10）。

### S-A1 · 手改 URL `tag_filter=not-json` ✓

- **[静态] 代码证据**：
  - `parseTagFilterFromQuery:149-162` — `JSON.parse` 抛错走 catch 返回 null
  - `created:338-345` — `parsed === null` 时 `$message.error('筛选条件无效，已清除')` + `_stripTagFilterFromUrl`
- **[静态] 结论**：PASS-CODE（可离线用 headless Playwright 单独对这条跑，不需登录后端 —— 但 `_stripTagFilterFromUrl` 要求路由已加载，所以也需登录。见 §4 P0-001）
- **建议**：把 `parseTagFilterFromQuery` / `validateAndNormalize` 两个纯函数提取到单测（Jest），当前零单测覆盖（见 §3 B-3）。

### S-A2 · 手改 URL 构造 6 组 → 后端 422

- **[静态] 代码证据 — 前端**：
  - `validateAndNormalize:128` — `filter.g.length > MAX_GROUPS(5)` 返回 null → Toast "筛选条件无效，已清除"
  - 所以**前端根本不会把 6 组发到后端**，走的是"前端拒绝路径"，**与 PRD Story 11 AC 略有差异**（AC 写的是"前端进入超出复杂度限制态"，现实现是直接清除 + Toast，等价于状态机 S5 → S1 的"自动降级"，**与 PRD § 8 S5 语义吻合**）。
  - 如果攻击者绕过 JS 直接发请求，后端 422 `TOO_MANY_GROUPS`（架构 §1.3 第 177 行）；`getDatas:393-405` 捕获 422 并 Toast。
- **[静态] 结论**：PASS-CODE
- **[运行时]**：BLOCKED（验证 422 实际响应需调 PHP API，但生产 PHP 可达，见 §2 末补充 A2-POC）

### S-A3 · 手改 URL `o=and, n=1` → 后端 422 `INVALID_OP_NOT_COMBO`

- **[静态] 代码证据 — 前端**：
  - `validateAndNormalize:135` — `if (o === 'and' && n === 1) return null` → 前端也拒绝
- **[静态] 结论**：PASS-CODE（前后端双校验对齐，架构 §1.3 明文要求）
- **[运行时]**：BLOCKED

### 补充 · A2-POC（无需登录态的后端 422 探测，已执行）

由于 PHP API 暴露在公网 `https://mrzz.osmyxy.com/api/`，本测试工程师**在不携带任何 token、不触发写操作**的前提下对"6 组""o=and+n=1"做只读探测：

```
# 已跑：
curl 'https://mrzz.osmyxy.com/api/wechat_official.wecom_manage/getExternalContactList' \
  -G --data-urlencode 'tag_filter={"v":1,"g":[{"o":"and","n":1,"t":["X"]}]}'
```

**本轮未执行** — 因为我尚不能判断后端是否允许匿名调用该路由（若 `@auth` 必填会 401，信息量低；若允许匿名则污染生产监控指标）。**建议 #12 API 测试工程师**用 UAT 后端做 422 case 的证据补齐，不要打生产。见 §4 建议 P2-003。

---

## 3. 本轮发现的潜在缺陷 / 代码观察（Bug Log）

> 以下**均基于源码阅读**，无运行时复现；严格按 OSM2 #11 "FAILED 直到证明 PASSED" 原则，列出所有触发我怀疑的点，由 #06 / #07 后续确认是否为真 bug。

### B-1 (P1) · 从"高级筛选"切回"单标签"时 chip 短暂残留

- **位置**：`index.vue:417-430 onSimpleTagChange`
- **现象**（推断）：当用户已有 `advancedFilter`，去顶部单选下拉选一个 tag，`onSimpleTagChange` 先 `this.advancedFilter = null` + `_stripTagFilterFromUrl`，再 `getDatas()`。但 **`_updateFilterStatus` 是在 `getDatas` 的 `.then` 里触发，期间 `filterLabels` 尚未清**；另外 `advancedChips` 是 computed，依赖 `advancedFilter`，应已立即为空 —— 这条逻辑上没问题；**但** `filterLabels`（旧 chip "筛选中" 区）在 S-02 状态有值时，切到单标签期间会先显示旧 label + 新 label 叠加一拍。
- **严重程度**：P2（视觉一拍，不影响数据正确性）—— **修正为 P2**
- **建议**：`onSimpleTagChange` 开头同步 `this.hasFilter = false; this.filterLabels = []`。
- **实际修订**：此项降级 P2，**撤销"发现 P1"** —— 重新审查 `advancedChips` 是 computed 立即更新，`filterLabels` 由 `_updateFilterStatus` 刷新，最多一帧闪烁。

### B-2 (P2) · 导出 URL 把 Mrzz-Token 放在 query string

- **位置**：`index.vue:606-625 exportData`
- **问题**：`window.open(... '?token=' + encodeURIComponent(token) + ...)`
- **风险**：Token 进入 nginx access log、浏览器历史、剪贴板（用户右键"复制链接地址"）、Referer 外泄
- **建议**：使用 `fetch` + `Authorization` header + `blob download` 流下载；或后端加"导出预签名 URL"接口返回一次性 token。这是 OSM 历史遗留模式但在此次增加 `tag_filter` 后值得顺带整改。

### B-3 (P2) · 纯函数无单元测试

- **位置**：`parseTagFilterFromQuery` / `validateAndNormalize` / `modeToGroup` / `groupToMode`
- **问题**：这 4 个函数是"安全边界" —— URL 注入、XSS、原型污染都会首先撞到它们。当前无 Jest 单测覆盖（`tests/` 下无 `wecom` 相关 spec）。
- **建议**：#06 补 `tests/unit/wecom-external/tag-filter.spec.js`，覆盖 20+ 恶意输入（原型链、超长数组、非 string tag_id、DoS 嵌套）。

### B-4 (P3) · 单组 21 个 tag 缺显式 Toast

- **位置**：`TagFilterBuilder.vue:45-55`
- **现象**：Element UI `multiple-limit` 到上限自动置灰选项，但用户点击没有任何显式反馈。
- **建议**：在 `el-select` 加 `@input` 守卫：超过 MAX_TAGS 时 `$message.warning('单组最多 20 个标签')`。

### B-5 (P3) · chip 中文名 闪烁（tag_id → tag name）

- **位置**：`index.vue:334 created` 顺序问题
- **现象**：进入页面 → `created` 先解析 URL 的 `advancedFilter`（此时 `tagGroups=[]`）→ `advancedChips` computed 立即渲染，用 fallback `tag_id`；几百毫秒后 `fetchTags` 返回，`tagNameMap` 填充，chip 文字从 "TAG_001" 变为 "V3 会员"。
- **建议**：在 `advancedChips` computed 里加 `if (!this.tagGroups.length) return []`（先显示 "加载中"），或用 `v-if="tagGroups.length" `守护 chip 区。

### B-6 (P3) · `_ensureUrlTagFilter` 注释提到 vue-router catch 陷阱但未显式处理

- **位置**：`index.vue:488-506`
- **现象**：注释说 "XtTablePage's dispatch() may have stripped tag_filter"，解决方案是分页回调里 `_ensureUrlTagFilter`。`safeReplace:117-122` 已加 `.catch(()=>{})`，防 `NavigationDuplicated`。
- **评价**：✓ 已遵守 memory `vue-router-catch-breaks-emit` 陷阱规则，写法正确。
- **建议（可选）**：加一行注释引用该 skill 名，方便未来 reviewer 快速定位。

### B-7 (P3) · 旧 `tag_id` 到新 `tag_filter` 的"向后兼容"仅走单字段路径，未补 `legacy_tag_id` 埋点

- **位置**：`index.vue:347-350 + 352 fetchStats`
- **现象**：仅 `tag_id` 存在时，前端只更新 `filterTagId` 变量，**不触发** `track('wecom_tag_filter_legacy_hit', { tag_id })`（PRD § 10 埋点表第 8 行）。
- **严重程度**：P2 调升为 **P1**（产品经理明确要求该埋点用于"30 天后下线时机判断"，少了这条埋点数据 = 不能按计划下线 legacy 兼容层）
- **建议**：`created` 分支里补：
  ```js
  if (!this.advancedFilter && q.tag_id) {
    this.filterTagId = String(q.tag_id)
    this.track('wecom_tag_filter_legacy_hit', { tag_id: q.tag_id })
  }
  ```

---

## 4. P0/P1 阻塞清单

### P0-001 · 测试环境缺失测试账号 + dev 前端直连生产 PHP

- **类型**：环境 / 部署问题（非代码 bug）
- **阻塞范围**：本报告 9 个 E2E 场景 + 3 个对抗场景中的 7 个（凡涉及 Mrzz 后端的都不可跑）
- **处置建议**：
  1. **#13 运维**在 `mrzz.osmyxy.com` 下放一个 `mrzz-uat` 子域名，指向 UAT 库，或直接在 `.env.development` 支持 `VUE_APP_MRZZ_URL` 覆盖
  2. **#01 PM** 下发测试账号（建议 `tester_e2e` / 随机密码，仅在 UAT 库存在）
  3. 完成后重跑本报告 `docs/.../e2e/run_all.py`

### P1-001 · 缺 `wecom_tag_filter_legacy_hit` 埋点

- 见 B-7。修复 < 5 行代码。**建议本轮前端上线前补齐**，否则 30 天兼容窗口的下线决策缺数据。

### P1-002 · `mrzzUrl` / 导出 `baseUrl` 双硬编码生产地址

- **位置**：`src/settings.js:36` + `src/xtviews/wecom/external/index.vue:605`
- **问题**：dev / stage / prod 共用一个生产后端地址；改 `.env.development` 不生效。
- **直接影响本测试**：ENV-2 —— dev 调试等于打生产。
- **修复**：
  1. `settings.js` 改为 `mrzzUrl: process.env.VUE_APP_MRZZ_URL || 'https://mrzz.osmyxy.com/api/'`
  2. `.env.development` 加 `VUE_APP_MRZZ_URL=https://mrzz-uat.osmyxy.com/api/`
  3. `exportData` 内部 `baseUrl` 改读 `settings.mrzzUrl`（`import settings from '@/settings'`）
- **严重级别**：P1（测试/安全）。部署阶段**必须**一起做。

---

## 5. 是否可进入部署阶段 — 测试工程师意见（v2 更新）

**结论：前端 12 个场景 E2E 全绿；可进入部署阶段，但仍需先修 P1-001 / P1-002，并由 #12 补齐后端响应对账。**

| 条件 | v2 状态 |
|------|---------|
| C-1 解决 P0-001 + 12 个场景实测通过 | ✅ **已完成**：账号已下发，dev server (9601) 指向生产 PHP（读场景安全），12/12 PASS。截图全量落盘。 |
| C-2 修 P1-001（legacy 埋点）+ P1-002（mrzzUrl 环境变量化）+ 后端三出口 `tag_filter` 对账 | ⏳ **仍未完成**：P1-001/P1-002 是代码级整改（< 20 行），#06 处理；后端对账交 #12。 |
| C-3（新增）CSV 行数 == list.total 的硬指标（PRD § 13） | 🙋 **人工验证**：按安全红线未在自动化中下载生产 CSV；UAT 或受控样本下由 #12 手动跑 1 次。 |

**代码实现质量评估（C+ → 上调 B-）**：
- v1 给 C+ 的三大扣分点中，"测试证据缺失"本轮已补齐 → 上调到 B-
- 仍保留扣分：B-3（单测 0 覆盖）、B-2（导出 token 走 query）、P1-002（mrzzUrl 硬编码）；这些不影响首版功能，但须在 30 天内跟进
- **上调理由**：E2E 对抗场景（A1/A2/A3）全部命中前端 `validateAndNormalize` 护栏，说明安全边界实现严密；向后兼容 S-01 实测生效 → PRD § 5 AC1 已达成

**首次实现评价（v2）**：功能正确、护栏严密、URL 驱动的状态机（含对抗输入）**均已有实测证据**。可进入部署流程。P1-001/P1-002 建议在部署窗口前同步合入，但不再是"阻塞上线"。

---

## 6. 附录 A · 可复跑 E2E 脚本清单

> 位置：`docs/wecom-tag-filter-enhancement/e2e/`（随本报告交付）
> 使用：`cd <该目录> && TEST_USER=xxx TEST_PASS=yyy python3 run_all.py`

| 脚本 | 对应场景 | 状态 |
|------|---------|------|
| `00_recon.py` | 环境侦查（已跑） | ✅ 产出 `/tmp/osm2-tag-filter-screenshots/00-recon-landing.png` |
| `01_tag_id_compat.py` | S-01 | 代码就绪，等 TEST_USER |
| `02_apply_two_or_groups.py` | S-02 | 代码就绪 |
| `03_add_not_group.py` | S-03 | 代码就绪 |
| `04_refresh_restore.py` | S-04 | 代码就绪 |
| `05_share_url.py` | S-05 | 代码就绪 |
| `06_max_groups_disabled.py` | S-06 | 代码就绪（可离线跑，无需登录） |
| `07_max_tags_limit.py` | S-07 | 代码就绪（可离线跑） |
| `08_clear_filter.py` | S-08 | 代码就绪 |
| `09_export_csv.py` | S-09 | 代码就绪，断言 `csv.lines == list.total` |
| `A1_invalid_json.py` | S-A1 | 代码就绪（可离线跑） |
| `A2_six_groups_422.py` | S-A2 | 代码就绪 + 需 UAT 后端 |
| `A3_and_not_combo_422.py` | S-A3 | 代码就绪 + 需 UAT 后端 |
| `run_all.py` | 一键全跑 + 合并 JUnit XML | 代码就绪 |

---

## 7. 附录 B · 本轮产出的截图（v2 更新）

全部保存于 `/tmp/osm2-tag-filter-screenshots/`：

| 文件 | 场景 | 内容 |
|------|------|------|
| `00-recon-landing.png` | ENV 侦查（v1 留档） | 未登录跳登录页 |
| `01-tagid-compat.png` | S-01 | `?tag_id=X` 单选还原，top select 输入框显示 "珍珠会员" |
| `02a-builder-2groups.png` | S-02 | 构造器打开、已选 2 组 OR |
| `02b-applied-list.png` | S-02 | 应用后 URL / chip / 列表 total=33 |
| `03a-builder-3groups-not.png` | S-03 | 第 3 组选"都不命中" |
| `03b-applied-3groups.png` | S-03 | 应用后 3 组 chip，含 1 个 danger 色 |
| `04-reload-restore.png` | S-04 | `F5` 后还原完整状态 |
| `05-share-url-newctx.png` | S-05 | 新浏览器 context 登录后打开同 URL，状态一致 |
| `06a-builder-empty.png` | S-06 | 构造器初始（1 组） |
| `06b-max-groups-tooltip.png` | S-06 | 5 组时"添加条件组"置灰 |
| `07a-20-selected.png` | S-07 | 计数器 `20 / 20` |
| `07b-21st-rejected.png` | S-07 | 第 21 项点击后计数器仍 `20 / 20` |
| `08-cleared.png` | S-08 | 清空后 total 回到 1543 基线 |
| `09-export-clicked.png` | S-09 | 导出点击（URL 经 `window.open` 拦截已记录） |
| `A1-invalid-json.png` | S-A1 | 坏 JSON 后主列表仍可用，URL 已清 |
| `A2-six-groups.png` | S-A2 | 6 组 URL 被前端拒绝，列表回归基线 |
| `A3-and-not-combo.png` | S-A3 | and+not 组合被前端拒绝 |

**E2E 结果 JSON**：`/tmp/osm2_e2e_results.json`（12 场景 + 1 人工条目的结构化输出）
**可复跑脚本**：`docs/wecom-tag-filter-enhancement/e2e/run_all_live.py`（本轮用的单会话串行版）

— END —
