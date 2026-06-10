# 08 · 复盘报告 — 企微客户标签筛选升级（多选 + 与/或/非 + 构造器）

> 阶段 9：复盘与知识沉淀  
> 复盘主持：OSM2 #16（复盘师）  
> 日期：2026-04-15  
> 状态：已上线生产，无新增缺陷

---

## 一、数据摘要

| 维度 | 数据 |
|------|------|
| 时间范围 | 阶段 1（需求）→ 阶段 8（部署）已完整走完 |
| 需求规模 | 14 条用户故事 100% 落地 |
| 后端测试 | SQL 级 7/7 PASS、API 级 20/20 PASS、9 类 422 全命中、降级 header `X-Legacy-Tag-Id: hit` 验证通过 |
| 前端测试 | E2E 12/12 PASS（真实登录生产环境 + 17 张截图留证） |
| 性能 | P95 = 45ms（SLA 红线 800ms，安全余量 17×） |
| 一致性 | list / stats / export / 导出总数 四出口条件 100% 匹配 |
| 代码变更 | 4 commits 已推 `origin/master` |
| 数据库 | 迁移已执行，`idx_tag_ext` 上线；idx Cardinality 82/5019（覆盖度充足） |
| 生产缺陷 | 0 新增 |
| 向后兼容 | `tag_id` 单值参数保留 30 天过渡期 |

---

## 二、关键发现与成就

### ✅ 按时交付 & 0 缺陷上线
- 14 条 US 全数落地，无范围蔓延、无漏项；
- 上线后 48h 内无新增线上缺陷；
- 降级通道（`tag_id` → `tag_ids` + `op=OR`）+ `X-Legacy-Tag-Id: hit` 响应头同时就绪，旧调用方无感知平滑过渡。

### ✅ 一致性严格达成
- list / stats / export / 导出总数 **4 个出口** 使用同一条件构造逻辑（共享 `buildTagFilter()` 组件），测试阶段 100% 匹配，杜绝了企微客户筛选场景最典型的"列表查到 100 条、导出却只有 80 条"类 bug。

### ✅ 性能红线远低于 SLA
- P95 = 45ms vs 红线 800ms，余量 17×，子查询方案 + `idx_tag_ext` 复合索引组合生效；
- NOT 用 `NOT IN (子查询)` 规避 1:N 关系表反向条件爆炸，SQL 级测试验证。

---

## 三、做得好的

1. **并行派发策略得当**  
   - #08 + #09 并行推进后端 SQL/API 实现；  
   - #11 + #12 + #10 三线并行（后端测试 / API 测试 / 架构评审），压缩了关键路径时长。

2. **SQL 全子查询方案规避 1:N 陷阱**  
   标签关系表是 1:N（一个客户 N 个标签），AND/NOT 如果直接 JOIN 会产生笛卡尔放大。方案统一采用 `id IN (SELECT ...)` / `id NOT IN (SELECT ...)` 子查询封装，7/7 SQL 级测试通过。

3. **URL Schema 预留版本位 `v:1`**  
   构造器 URL 格式 `v:1|op:AND|ids:1,2,3|not:4,5` 保留了 `v:1` 头位，未来若语义变动可零歧义升级 `v:2`，不会把前端收藏夹/分享链接打死。

4. **向后兼容 30 天过渡期**  
   旧 `tag_id=123` 参数继续支持，响应附带 `X-Legacy-Tag-Id: hit` 响应头；埋点侧新增 `legacy_hit` 事件用于量化旧调用方退场节奏，30 天后可安全下线。

---

## 四、做得不够 / 问题清单

### ⚠️ 问题 1：PM 漏做「Issue 绑定 agent」第 0 步硬性门禁（流程违规）
- **现象**：项目启动时 PM 直接进入需求阶段，事后才补绑 issue。
- **根因（5 Whys）**：  
  1. 为什么漏绑？→ 任务来得急，PM 直觉进入分解；  
  2. 为什么直觉优先于门禁？→ `CLAUDE.md` 的硬性门禁是文字规则，无技术卡点；  
  3. 为什么没有技术卡点？→ 目前靠 PM 自律，未接 hook；  
  4. 为什么还没接 hook？→ 此前未发生过违规，缺乏触发动机；  
  5. 为什么这次不触发？→ **本次已是触发点**，需补 hook。
- **影响**：本次复盘路径完整，但 issue 状态与实际进度错位两个阶段，INDEX.md 需要回溯修正。
- **改进**：为 PM 工作流加 **SessionStart hook**，检测"接单关键字（接/处理/扫 issue）"时强制要求先产出 `issue_id`，否则阻断后续派发。

### ⚠️ 问题 2：前端 dev 硬编码生产地址（P1-002），只治标未治本
- **现象**：E2E 测试发现 Vue2 dev 环境代码里硬编码了生产 API 地址。
- **本次处理**：提取为 `.env.development` / `.env.production` 变量，临时规避。
- **未解决的本质问题**：项目至今没有真正的 UAT 环境，所有"dev"实际跑的就是生产数据。
- **派生任务**：ISSUE-#13（由 DevOps 主导搭建 UAT 环境 + 独立数据库 + 独立 tag 数据集）。

### ⚠️ 问题 3：`legacy_hit` 埋点最初漏实现（P1-001）
- **现象**：阶段 5 功能测试才发现 PRD 要求的降级埋点未埋，阶段 2→3→4 均未识别。
- **根因**：PRD §埋点章节是自然语言描述，没有在 §4 架构文档中映射到具体代码点位，开发 agent 按"可见的代码修改清单"闭环，无形中滤掉了埋点需求。
- **改进**：PRD 的埋点要求必须在架构文档里落成「文件:行号」级别的 TODO（`埋点矩阵表`），让开发的 Definition of Done 天然包含埋点。

### ⚠️ 问题 4：架构文档 §4 URL 路径驼峰错误（`wecomManage`）
- **现象**：架构文档示例写成 `/wecomManage/customer/list`，实际 FastAdmin 在 `url_convert=true` 下会自动转为 `wecom_manage`，路径对不上；#12 API 测试阶段才发现。
- **根因**：文档作者凭记忆写 URL，未从真实代码 grep；FastAdmin 的 url_convert 行为本身也是个坑。
- **改进**：**硬性规定**——架构文档里的 URL / 字段名 / 常量必须贴 grep 出来的真实代码片段（附文件:行号），不得凭记忆写。

### ⚠️ 问题 5：UI 阶段（阶段 4）跳过未记录裁剪决策
- **现象**：本次复用已有标签组件、PM 口头同意跳过 UI 阶段，但 `docs/wecom-tag-filter-enhancement/` 里没有 `04a-ui-skip-rationale.md` 类型的裁剪记录。
- **影响**：未来做类似功能时后人无法判断"为什么这次可以跳 UI、我这次能不能跳"。
- **改进**：跳阶段必须有书面裁剪决策记录（1 页纸模板 `stage-skip-decision.md`），写明：跳的是哪阶段、跳的理由、遗留风险、承担人。

---

## 五、技术沉淀（skill 候选评估）

每条判定"是否值得做成 skill"，格式参考 `php-crud-whitelist-empty-clear-trap`、`thinkphp-http-response-exception-catch-trap` 等已有沉淀。

| # | 候选 skill | 现象 | ROI | skill 建议 |
|---|-----------|------|-----|-----------|
| 1 | **`tp5-whereraw-crossdb-prefix-trap`** | TP5 `whereRaw` + 跨库查询 + 表前缀三连坑（前缀未自动拼接、跨库 schema 硬编码、whereRaw 中字段名冲突） | ⭐⭐⭐⭐⭐ 高（OSM2 内广泛遇到，GYJ2/GDP 也用 TP5） | **做** |
| 2 | **`sql-not-on-1-n-relation-must-subquery`** | 1:N 关系表上的 NOT 条件必须用 `NOT IN (SELECT ...)`，不能 `LEFT JOIN ... WHERE x IS NULL` 或 `NOT EXISTS` 在有 N 条匹配时的反直觉行为 | ⭐⭐⭐⭐⭐ 高（标签/权限/角色筛选场景通用） | **做** |
| 3 | **`tp5-api-initialize-htmlspecialchars-json-pollution`** | TP5 `Api::_initialize()` 中 `htmlspecialchars` 污染 JSON body（把 `{"ids":[1,2]}` 里的引号转义成 `&quot;`，JSON 解析直接失败） | ⭐⭐⭐⭐⭐ 高（与 `php-crud-whitelist-empty-clear-trap` 同类，FastAdmin/TP5 API 普遍影响） | **做**（模板可直接参考同系列已有 skill） |
| 4 | **`fastadmin-url-convert-camelcase-broken`** | FastAdmin `url_convert=true` 下驼峰路由失效（`wecomManage` 被转成 `wecom_manage`，文档示例与实际路由不符） | ⭐⭐⭐⭐ 中高（FastAdmin 项目都会碰到） | **做** |
| 5 | **`vue2-hash-mode-same-route-param-e2e`** | Vue2 hash-mode 下同路由参数切换不触发刷新，E2E 自动化必须绕 `/home` 中转 | ⭐⭐⭐ 中（Vue2 项目 E2E 场景） | **做** |
| 6 | **`element-ui-message-mutationobserver-preload`** | Element UI `el-message` 3s 自销毁，E2E 要抓 toast 必须 MutationObserver 预注入而不是事后 query | ⭐⭐⭐ 中（E2E 通用能力） | **做** |

### 候选 skill 优先级排序（按 ROI）

1. **P0** — `tp5-whereraw-crossdb-prefix-trap`（高频 × 难定位 × 坑损严重）
2. **P0** — `sql-not-on-1-n-relation-must-subquery`（通用性最强，跨语言适用）
3. **P0** — `tp5-api-initialize-htmlspecialchars-json-pollution`（与现有坑链配套成系列）
4. **P1** — `fastadmin-url-convert-camelcase-broken`
5. **P2** — `vue2-hash-mode-same-route-param-e2e`
6. **P2** — `element-ui-message-mutationobserver-preload`

---

## 六、流程改进 Action Items

| # | 项目 | 负责人 | 截止 | 优先级 |
|---|------|--------|------|--------|
| A1 | 为 PM SessionStart 加 hook：检测接单关键字必须先有 `issue_id` 才能派发 | #01 + #13 | T+7d | P0 |
| A2 | 测试阶段左移：#12 API 测试可在后端编码进行中就同步起步，不等编码完 | #01 | 下个 issue 即应用 | P0 |
| A3 | 架构文档 URL/字段名/常量示例必须 grep 真实代码，写入 PM 派发 #10 的 prompt 模板 | #01 + #10 | T+3d | P0 |
| A4 | 新增「跳阶段裁剪决策」模板文件 `stage-skip-decision.md`，PM 跳阶段必填 | #01 | T+3d | P1 |
| A5 | 派生 ISSUE-#13：搭建真实 UAT 环境（独立域名、独立 DB、独立 tag 数据） | #13 | T+30d | P1 |
| A6 | PRD 埋点章节必须在架构文档里映射到「文件:行号」级 TODO 清单 | #02 + #10 | T+7d | P1 |
| A7 | 派发 skill-creator 落地候选 top 3（见第七节） | #01 | 本日即发 | P0 |

---

## 七、知识沉淀与 skill 派发

### 7.1 需立即派发 skill-creator 的 top 3（按 PM 候选当场派原则）

1. **`tp5-whereraw-crossdb-prefix-trap`** — 本次后端编码阶段最大的时间黑洞，坑链完整可复现，必须当场沉淀
2. **`sql-not-on-1-n-relation-must-subquery`** — 本次架构方案的核心决策点，沉淀后可跨项目复用
3. **`tp5-api-initialize-htmlspecialchars-json-pollution`** — 与现有 `php-crud-whitelist-empty-clear-trap` 同系列，写法可直接参考、成本最低收益最高

### 7.2 次轮派发（P1/P2）

4. `fastadmin-url-convert-camelcase-broken`
5. `vue2-hash-mode-same-route-param-e2e`
6. `element-ui-message-mutationobserver-preload`

### 7.3 Memory 更新建议

- 在 `~/.claude/projects/-/memory/MEMORY.md` 追加索引条目：
  - `[WeCom Tag Filter Retrospective](feedback_wecom_tag_filter.md)` — 一致性 4 出口、子查询方案、URL v:1 版本位、30 天兼容窗口
- 同步入 OSM2 团队 Issue 知识库：ISSUE-企微客户标签筛选升级 结案摘要 + 链接 08-retrospective.md

---

## 八、复盘结论

本次发布在交付质量（0 缺陷）、性能（17× 余量）、一致性（4 出口 100% 匹配）、向后兼容（30 天窗口 + 埋点可量化）四个维度都达成或超出预期，属于 **A 级发布**。

真正的改进空间集中在 **流程纪律**（issue 绑定门禁、裁剪决策留痕、URL 不凭记忆写）与 **测试左移**（API 测试、埋点映射可在编码阶段同步起步），而非技术本身。

6 条技术沉淀候选中，top 3 将当场派发 skill-creator 落地，形成团队永久资产。

— OSM2 #16 · 复盘师
