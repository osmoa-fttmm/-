# 企微外部联系人 — 客户标签复杂筛选 PRD

> 角色: OSM2 #03 产品设计师
> 日期: 2026-04-15
> 关联需求: `01-requirements.md`
> 关联页面: `/wecom/external/index?pagesize=10&currpage=1`
> 关联文件: `src/xtviews/wecom/external/index.vue`
> 版本: v1.0（业务决策已锁，不再开放 OQ-1~OQ-8）

---

## 1. 概述（Executive Summary）

为 OSM 总部 / 区域品牌运营人员，在企微外部联系人页交付一套**单层分组、组内 AND/OR/NOT、组间固定 AND** 的客户标签复杂筛选能力，替代当前"只能选一个标签 → 导出 → Excel 二次过滤"的低效流程，让"分层运营圈选"在 1 500+ 客户、79 标签规模下从「分钟级 + 工具切换」降到「秒级 + 一次性 URL 分享」。v1 不做嵌套、不做保存方案、跟进人维度独立，最大复杂度 ≤5 组 / 每组 ≤20 tag。

---

## 2. 问题陈述（Problem Statement）

### Who
OSM 总部 / 区域品牌运营人员（私域、客户成功、活动经理）。

### What
当前列表筛选仅支持**单标签等值**，运营圈选复合人群（典型场景见 01-requirements 2.2）必须导出全量后用 Excel 多条件过滤；导出 + 切工具 + 校对 + 回灌触达系统是一条断裂链路。

### Why painful
- **效率**：一次复合圈选 5–15 分钟；每周 10+ 次。
- **正确性**：Excel 手筛易错，回灌触达系统时人群与列表/统计/导出 4 个出口不一致。
- **能力天花板**：业务方已能用标签表达需求，但工具不让用，运营自我审查、降级运营策略。

### Evidence
来自 01-requirements 1.1/1.2/2.2：单值 `tag_id` 直传，4 处 join 重复抄写；3 个真实业务场景均无法在前端表达。

---

## 3. 目标用户（Target Users）

### 主画像：区域品牌运营 Sara
- **角色**：私域运营 / 客户成功，1–10 人小团队
- **技术栈**：熟练 Excel 多条件、不写 SQL、能理解 AND/OR/NOT 三个词
- **频次**：每天 5–10 次圈选；每次客户量 50–500
- **目标**：用现有标签精准圈出"该被某次推送/活动/回访"触达的客户子集
- **痛点**：单选、断链、Excel 二次工

### 次画像：总部活动经理
- 周期性大促 / 新品试用招募，单次圈选 200–800 客户
- 需要把"筛选后链接"扔到飞书 / 企微群，给地方运营复核 → **强 URL 分享需求**

---

## 4. 产品策略（Strategic Context）

| 项 | 内容 |
|----|------|
| 业务目标 | 私域精细化运营效率提升；让"标签资产"真正可消费 |
| 与 OSM2 路线图 | 属于"企微会员运营基建"主线，复杂筛选是后续"标签人群推送""AB 触达"的前置依赖 |
| Why now | 标签字典已稳定（79 个），关系表已到 5 167 行，体量小、性能不构成卡点；先做表达力，性能不会回归 |
| 不做的边界 | v1 不做嵌套（OQ-1）、不做保存方案（OQ-4）、不做与跟进人耦合（OQ-5）、不做跨页持久化（仅 URL）|

---

## 5. 解决方案（Solution Overview）

### 5.1 入口与界面三层
1. **顶部精简筛选条**（沿用现页位）：单标签快速筛 + 「高级筛选」按钮 + 「筛选中」表达式 chip 区。
2. **高级筛选构造器弹窗**（`el-dialog`）：一次性编辑全部条件组，预览表达式，「应用」生效。
3. **URL 表达式**：`?tag_filter=<URL-encoded JSON>` 可分享、可收藏、可刷新还原。

### 5.2 主筛选流（Mermaid）

```mermaid
flowchart TD
    A[用户进入外部联系人页] --> B{URL 是否带 tag_filter 或 tag_id?}
    B -- 带 tag_filter --> C[解析 JSON → 校验 schema/复杂度]
    B -- 仅带 tag_id 旧链接 --> D[包裹为单组单标签 tag_filter\n打 deprecation 日志]
    B -- 都没有 --> E[空筛选 = 全量列表]
    C -->|校验失败| F[超出复杂度限制态\n清空筛选 + Toast 提示]
    C -->|校验通过| G[渲染 chip + 调列表/统计/导出 4 出口]
    D --> G
    E --> G
    G --> H{用户操作}
    H -- 点单标签快选 --> I[覆盖 tag_filter 为单组单标签]
    H -- 点 高级筛选 --> J[打开构造器弹窗]
    H -- 点 chip × --> K[移除该组 → 重算 tag_filter]
    H -- 点 清空 --> E
    I --> G
    J --> L[构造器弹窗流]
    L --> G
```

### 5.3 构造器弹窗流（Mermaid）

```mermaid
flowchart TD
    S[打开弹窗\n初始态 = 当前 URL tag_filter] --> T[渲染 N 个条件组]
    T --> U{用户操作}
    U -- 添加组 --> U1{当前组数 < 5?}
    U1 -- 是 --> U2[追加空组] --> T
    U1 -- 否 --> U3[禁用按钮 + tooltip\n最多 5 组] --> T
    U -- 组内多选标签 --> V1{该组标签数 < 20?}
    V1 -- 是 --> V2[加入选中] --> P
    V1 -- 否 --> V3[禁用未选项 + 提示] --> T
    U -- 切组内 AND/OR --> P
    U -- 勾选/取消 NOT --> P
    U -- 删除组 --> P
    U -- 清空 --> S0[全部组重置] --> P
    U -- 取消 --> X[弹窗关闭, 不影响 URL]
    U -- 应用 --> Y{表达式合法?\n至少 1 组且每组至少 1 tag\n或 整体为空}
    Y -- 空 --> Z[清空 tag_filter 等于不筛选] --> R[关闭弹窗 → 主流]
    Y -- 合法非空 --> W[序列化 JSON → URL replace] --> R
    Y -- 非法 中间态 --> Y1[Toast 指出非法组 → 不关闭]
    P[实时刷新表达式预览] --> T
```

### 5.4 URL 分享流（Mermaid）

```mermaid
flowchart LR
    A[用户 A 应用复杂筛选] --> B[URL = ?tag_filter=encodeURIComponent JSON]
    B --> C[复制 URL 到飞书/企微]
    C --> D[用户 B 点开]
    D --> E{Schema 合法?}
    E -- 是 --> F[渲染相同 chip + 相同列表]
    E -- 否/超限 --> G[超出复杂度限制态]
    F --> H[B 可继续编辑/分享]
```

---

## 6. 功能列表（Feature List with Priority）

| ID | 功能 | 优先级 | 关联需求 |
|----|------|------|---------|
| F-1 | 顶部「高级筛选」按钮 + chip 表达式区 | P0 | FR-3 |
| F-2 | 构造器弹窗（增删组、组内多选 tag、AND/OR、NOT） | P0 | FR-1, FR-2, FR-3 |
| F-3 | 表达式预览（人类可读） | P0 | FR-3 |
| F-4 | URL `tag_filter` 序列化 / 还原 / 兼容旧 `tag_id` | P0 | FR-5 |
| F-5 | 列表 / 统计 / 分页 / 导出 4 出口共用解析 | P0 | FR-4 |
| F-6 | 复杂度护栏（≤5 组、组内 ≤20 tag，前后端双校） | P0 | NFR-1 |
| F-7 | 五种页面状态机（见第 8 节） | P0 | — |
| F-8 | 埋点（构造器使用率、复杂度分布、URL 分享率） | P1 | — |
| F-9 | 旧 `tag_id` 30 天向后兼容 + deprecation 日志 | P0 | NFR-4 |

---

## 7. 用户故事（INVEST + Gherkin）

> 拆分原则：按 Richard Lawrence Pattern 1（workflow steps）+ Pattern 4（acceptance criteria complexity）。每条独立可交付、独立可测，1–3 天工作量。

### Story 01 — 旧链接平滑兼容
- **Summary**：旧 `?tag_id=X` 链接打开后自动适配新筛选体系，不破坏外部分享与收藏夹
- **Use Case**：作为收到旧链接的运营，我希望点开后看到与原来一致的筛选结果，从而不需要业务方重新发链接
- **AC**
  - Given URL 仅带 `tag_id=TAG_001`
  - When 页面初始化
  - Then chip 区显示「单组：TAG_001」，列表/统计/导出与旧版完全一致，后端日志打 `deprecation: tag_id`

### Story 02 — 顶部入口与"筛选中"chip 区
- **Summary**：在原标签下拉位旁新增「高级筛选」按钮和已生效表达式 chip
- **Use Case**：作为运营，我希望一眼看到当前筛选了什么、能在外面就清掉某个组
- **AC**
  - Given 当前已应用 2 组筛选
  - When 页面加载完成
  - Then chip 区按"组 1 / 组 2"渲染，每个 chip 可关闭，关闭单组立即重算 URL 和列表

### Story 03 — 构造器：新增 / 删除条件组
- **Summary**：在弹窗里增删条件组
- **Use Case**：作为运营，我希望按场景增加 2–5 个条件组拼出复合表达式
- **AC**
  - Given 弹窗已打开，已有 1 组
  - When 我点「添加组」
  - Then 追加一个空组，组数达 5 后按钮禁用并 tooltip 提示「最多 5 组」
  - And When 我点某组的「删除」
  - Then 该组消失，剩 0 组时表达式预览区显示「空筛选 = 不筛选」

### Story 04 — 构造器：组内多选标签
- **Summary**：单个条件组内可多选 ≤20 个标签
- **Use Case**：作为运营，我希望在一个"会员等级"组内选 V3+V4+V5
- **AC**
  - Given 组内已选 19 个 tag
  - When 我尝试再选第 20 个
  - Then 选中成功，第 21 个起被禁用 + 提示
  - And When 我选了 ≥2 个 tag
  - Then 默认连接符为 OR（与单标签不一致提示自动隐藏）

### Story 05 — 构造器：组内 AND/OR 切换
- **Summary**：每个条件组的组内运算符可在 AND / OR 之间切换
- **AC**
  - Given 组内有 3 个 tag、运算符 OR
  - When 我切换为 AND
  - Then 表达式预览同步更新为 `(A AND B AND C)`，组与组之间仍显示 AND

### Story 06 — 构造器：整组 NOT 取反
- **Summary**：每组前可勾选 NOT，对整组结果取反（OQ-2 决策）
- **AC**
  - Given 组 2 = (TAG_009)
  - When 我勾选组 2 的 NOT
  - Then 表达式预览显示 `... AND NOT (TAG_009)`，应用后列表中**不含**任何 TAG_009 的客户被保留

### Story 07 — 构造器：实时表达式预览
- **Summary**：弹窗底部一行人类可读表达式
- **AC**
  - Given 当前编辑态：组1=(A OR B)，组2=NOT(C)
  - When 任意组发生变更
  - Then 预览区即时刷新为「(A 或 B) 且 非(C)」，无需点应用

### Story 08 — 构造器：取消 / 清空 / 应用
- **AC**
  - Given 已修改但未应用
  - When 我点「取消」或关闭弹窗
  - Then URL 与列表保持原状，编辑态丢弃
  - And When 我点「清空」
  - Then 所有组被清空（编辑态），但 URL 不动，需点「应用」才生效
  - And When 我点「应用」且表达式为空
  - Then 等于清除筛选（OQ-8 决策），URL 移除 `tag_filter`

### Story 09 — URL 序列化与分享
- **Summary**：表达式以 JSON 写入 `tag_filter` 查询参数（OQ-7 决策）
- **AC**
  - Given 我应用了一个 3 组表达式
  - When URL 更新完成
  - Then `?tag_filter=` 是合法 URL-encoded JSON，长度 ≤ 1800 字符
  - And When 同事用此 URL 在新浏览器打开
  - Then 看到与我完全相同的 chip、列表 total、统计卡片

### Story 10 — 列表 / 统计 / 分页 / 导出 4 出口一致
- **Summary**：复杂表达式下 4 个数据出口同源（FR-4）
- **AC**
  - Given 任意合法表达式
  - When 我对比"列表 total" vs "统计卡 taggedCount" vs "导出 CSV 行数"
  - Then 三者完全一致（含 0 结果场景）
  - And When 我翻到第 3 页
  - Then `tag_filter` 在 URL 中保留，刷新页面不丢

### Story 11 — 复杂度上限护栏
- **Summary**：前端禁止超限输入；后端二次校验返回 422（NFR-1）
- **AC**
  - Given 用户构造了 6 个组（异常路径，比如手改 URL）
  - When 前端解析
  - Then 进入"超出复杂度限制态"，按钮置灰 + 提示「最多 5 组，请精简」
  - And Given 后端收到 6 组
  - When 处理请求
  - Then 返回 HTTP 422 `{code: 'TAG_FILTER_TOO_COMPLEX'}`，前端 toast 不崩溃

### Story 12 — 无结果态
- **Summary**：复杂筛选后 0 命中时给出明确反馈与下一步建议
- **AC**
  - Given 表达式合法但 total = 0
  - When 列表渲染
  - Then 显示空状态插画 + 文案「当前条件下没有客户，试试放宽某组运算符为 OR / 移除 NOT 组」+ 「打开构造器」CTA

### Story 13 — 旧 `tag_id` 与新 `tag_filter` 共存优先级
- **AC**
  - Given URL 同时带 `tag_id=X` 和 `tag_filter=…`
  - When 后端处理
  - Then 以 `tag_filter` 为准，`tag_id` 忽略 + 打 deprecation 日志（FR-5）

### Story 14 — 埋点
- **AC**
  - Given 用户应用一次复杂筛选
  - When 「应用」按钮触发
  - Then 上报事件 `wecom_tag_filter_apply` 含字段 `groups_count / total_tags / has_not / source(button|url|legacy)`
  - And 当用户复制 URL（`copy` 监听）Then 上报 `wecom_tag_filter_share`

**用户故事条数：14**

---

## 8. 页面状态机

| 状态 | 触发条件 | UI 表现 | 可用操作 |
|------|---------|---------|---------|
| **S1 空筛选** | `tag_filter` 不存在或为空对象 | chip 区隐藏；列表 = 全量 1 540；标题「全部客户」| 单标签快选 / 高级筛选 |
| **S2 简单筛选** | `groups_count == 1 && tags == 1 && !not` | chip 区 1 个 chip；行为等价旧版 | 编辑 / 清空 / 升级到复杂 |
| **S3 复杂筛选** | `groups_count >= 1` 且不满足 S2 | chip 区按组渲染；表达式 hover tooltip 显示完整；分页保持 | 编辑 / 单 chip 删除 / 清空 |
| **S4 无结果** | 任意表达式且 `total == 0` | 列表空插画 + 引导文案 + 「打开构造器」CTA；统计卡显示 0 / 0 / 0 | 编辑 / 清空 |
| **S5 超出复杂度** | URL 解析失败 / 校验失败 / 后端 422 | 顶部红色横幅「筛选条件超出限制（最多 5 组，每组 20 标签）」+ 自动降级为空筛选；chip 区隐藏 | 重新打开构造器 |

```mermaid
stateDiagram-v2
    [*] --> S1
    S1 --> S2: 选单标签
    S1 --> S3: 高级筛选应用
    S2 --> S3: 升级为多组
    S2 --> S1: 清空
    S3 --> S2: 简化为单组单 tag
    S3 --> S1: 清空
    S2 --> S4: 数据为 0
    S3 --> S4: 数据为 0
    S4 --> S2: 编辑后命中
    S4 --> S3: 编辑后命中
    S4 --> S1: 清空
    任意 --> S5: schema/复杂度违规
    S5 --> S1: 自动降级
```

---

## 9. 边界与异常处理清单

| # | 场景 | 处理策略 |
|---|------|---------|
| E-1 | URL 中 `tag_filter` JSON 解析失败 | 进入 S5，吞掉异常，列表降级为 S1，控制台 warn |
| E-2 | URL 中 `tag_filter` schema 合法但含未知 tag_id（被业务方删了） | 静默丢弃未知 tag；若该组所有 tag 均未知则丢弃整组；丢弃后若整体为空 → S1；toast 一次「部分标签已失效」 |
| E-3 | 组数 > 5 / 组内 tag > 20 | 前端禁止输入 + 后端 422，前端进入 S5 |
| E-4 | 整组 NOT 但组内 0 个 tag | 视为非法，「应用」按钮置灰 + 该组红框 |
| E-5 | 表达式整体为空 | 等于不筛选（OQ-8）；URL 移除 `tag_filter` |
| E-6 | 同时传 `tag_id` 与 `tag_filter` | 以 `tag_filter` 为准（FR-5）；deprecation 日志 |
| E-7 | 跟进人筛选 + 标签筛选 | 两者独立合 AND（OQ-5）；标签子查询 `DISTINCT external_userid`，不带 `userid` 维度（01-req 5.4）|
| E-8 | NOT 在 1:N 关系表的语义陷阱 | 强制走 `external_userid NOT IN (subquery)`，禁止 `WHERE tag_id != X`（01-req 5.1） |
| E-9 | 翻页时 URL 丢 `tag_filter` | XtTablePage 分页 hook 必须把 `tag_filter` 透传（注意 vue-router catch trap 风险） |
| E-10 | 导出 CSV 与列表 total 不一致 | 共用同一 `buildTagFilterSql()`，禁止 4 处手抄 join；E2E 用例覆盖（FR-4）|
| E-11 | URL 长度爆表（> 2000 字符） | 5 组 × 20 tag × ~10 字符 ≈ 1000 字符，留 2 倍冗余；超出走 422 |
| E-12 | 复杂度白名单内但 SQL 慢（P95 > 800ms） | 复合索引 `(tag_id, external_userid)`（DB-MIGRATION-1） |
| E-13 | 移动端浏览器宽度 | v1 仅桌面端验证；移动端构造器不可用，按钮隐藏 |
| E-14 | 弹窗未应用直接刷新页面 | 编辑态丢失，URL 不变；不做"草稿恢复" |
| E-15 | 国际化 / 多语言 | v1 仅中文；预留 i18n key `wecom.tagFilter.*` |

---

## 10. 埋点建议

| 事件名 | 触发时机 | 关键字段 | 分析价值 |
|-------|---------|---------|---------|
| `wecom_tag_filter_open_dialog` | 点「高级筛选」打开弹窗 | `entry: button\|chip_edit`, `current_groups_count` | 入口转化率 |
| `wecom_tag_filter_apply` | 弹窗点「应用」成功 | `groups_count`, `total_tags`, `has_not`, `has_and`, `has_or`, `source: button\|url\|legacy_tag_id` | 复杂度分布、功能采纳深度 |
| `wecom_tag_filter_clear` | 点「清空」或全清 chip | `previous_groups_count` | 反向漏斗 |
| `wecom_tag_filter_chip_remove` | chip × 单组移除 | `removed_group_index`, `remaining_groups_count` | chip 区可用性 |
| `wecom_tag_filter_share` | URL 复制（`document.execCommand('copy')` 或 clipboard API 监听 chip 区右侧"复制链接"按钮） | `groups_count`, `total_tags` | 分享率 → 验证 OQ-7 价值 |
| `wecom_tag_filter_validation_fail` | 前端禁止输入 / 后端 422 | `reason: too_many_groups\|too_many_tags\|empty_group\|schema_invalid` | 护栏触发热点 |
| `wecom_tag_filter_zero_result` | 进入 S4 | `groups_count`, `has_not` | 是否需要"放宽建议"算法 |
| `wecom_tag_filter_legacy_hit` | 旧 `tag_id` URL 命中（前端检测） | `tag_id` | 30 天后下线时机判断 |
| `wecom_tag_filter_export` | 导出按钮 | `groups_count`, `total_tags`, `result_total` | 复杂筛选 → 导出转化 |

**分析看板建议**：
- 漏斗：`open_dialog` → `apply` → `share` / `export`
- 分布：`groups_count` 直方图（验证 ≤5 上限是否合理）
- 反例：`validation_fail` Top 3 原因 → 决定是否上 v1.5 智能建议

---

## 11. 排除范围（Out of Scope）

| 项 | 不做原因 |
|----|---------|
| 嵌套分组 `A AND (B OR (C AND D))` | OQ-1 决策；覆盖 90% 场景且 UI 复杂度暴涨 |
| 单标签前置 NOT | OQ-2 决策；整组 NOT 表达力够 |
| 组间 OR | OQ-3 决策；可用同组多 tag OR 实现 |
| 保存常用筛选方案 | OQ-4 决策；留 v1.5 |
| 跟进人维度耦合（"该跟进人打的"） | OQ-5 决策；与现有语义一致 |
| 前端持久化（localStorage 草稿） | URL 已是分享态，避免双源真相 |
| 移动端构造器 | v1 仅桌面 |
| 标签筛选与"客户阶段/性别/类型"交叉的高级表达式 | 那些字段已有独立 select，组合走 AND，不进 `tag_filter` |

---

## 12. 依赖与风险

| 类型 | 项 | Owner | 备注 |
|-----|----|-------|------|
| 后端 | `tag_filter` 解析 + SQL 构造抽到统一 Service | #07 远程 PHP | 4 出口共用，避免手抄 |
| 后端 | DB-MIGRATION-1 复合索引 `(tag_id, external_userid)` | #07 远程 PHP | 上线前执行 |
| 前端 | 构造器组件复用 `el-select` + `el-checkbox-group` | #06 Vue2 Web | 不引入 vant |
| 前端 | XtTablePage 分页透传 query | #06 | 注意 `vue-router-catch-breaks-emit` 陷阱 |
| 风险 | NOT IN 子查询性能 | #07 | 5 167 行体量内可控；监控 P95 |
| 风险 | URL 在企微/飞书被截断 | #06 | 控制 ≤1800 字符；超出降级 |

---

## 13. 验收标准（汇总）

- [ ] 14 条用户故事全部 AC 通过
- [ ] 5 种页面状态可手动在 1 分钟内全部复现
- [ ] 15 条边界用例全部覆盖
- [ ] 列表 total / 统计卡 / 导出 CSV 在 5 个典型表达式下完全一致
- [ ] 旧 `?tag_id=X` 链接 30 天兼容验证通过
- [ ] 9 个埋点事件在测试环境可见
- [ ] 列表查询 P95 ≤ 800ms（NFR-2）
- [ ] OWASP 安全：所有 tag_id 参数绑定，运算符白名单（NFR-3）

---

## 14. 协作下一步

- 由 **#06 Vue2 Web** 按 F-1~F-3、F-7 出实现稿；构造器交互细节走 `frontend-design` skill
- 由 **#07 远程 PHP** 按 F-4~F-6、F-9 实现 `TagFilterParser` Service + DB-MIGRATION-1
- 由 **#02 需求分析师** 在 v1 上线 2 周后回收埋点，决策是否启动 v1.5（保存方案 / 智能放宽建议）
