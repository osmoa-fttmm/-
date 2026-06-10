# 企微外部联系人 — 客户标签复杂筛选 架构设计文档

> 角色: OSM2 #10 软件架构师
> 日期: 2026-04-15
> 关联文档: `01-requirements.md` / `02-prd.md` / `03-ux.md`
> 决策版本: v1.1（业务规则锁定：单层、组间固定 AND、NOT 仅作用整组、≤5 组 × ≤20 tag、总 ≤60 tag）
> 主要消费方: #08 Web 前端 / #09 PHP 后端

---

## Changelog

| 版本 | 日期 | 修订人 | 变更要点 |
|------|------|--------|----------|
| v1.0 | 2026-04-15 | #10 | 初版架构定稿 |
| v1.1 | 2026-04-15 | #10 | 基于 #12 API 回归测试结果修订 3 处偏差：<br>① §0.1/§4 URL 路径统一为 `wecom_manage`（TP5 `url_convert=true` 将驼峰自动转下划线）<br>② §4 分页参数字段由 `pageNum` 修正为 `page`<br>③ §5.1/§5.3 `TagFilterParser` 独立类方案 → 接受 #09 实际内联实现（`WecomManage.php` L40-280 private method）；§7.2 PHPUnit 单测要求降级为"接口级 curl 回归（已由 #09 + #12 覆盖）" |

---

## 0. 架构概览

### 0.1 数据流

```
[Vue Page index.vue]
   │  query.tag_filter = encodeURIComponent(JSON.stringify({v:1,g:[...]}))
   ▼
[GET /api/wechat_official/wecom_manage/getExternalContactList?tag_filter=...]
[GET /api/wechat_official/wecom_manage/getExternalStats?tag_filter=...]
[GET /api/wechat_official/wecom_manage/exportExternalContacts?tag_filter=...]
   │
   ▼
[WecomManage.php]
   │ ① $raw  = $this->request->get('tag_filter')
   │ ② $filter = TagFilterParser::parseAndValidate($raw, $tagDictIds)  // 422 守卫
   │ ③ [$where, $bind] = $this->buildTagFilterSql($filter)             // 共用方法
   │ ④ $query->whereRaw($where, $bind)                                  // 统一拼接
   ▼
[osm-content DB]
```

### 0.2 设计原则

| # | 原则 | 落地 |
|---|------|------|
| P1 | 单一事实来源 | 4 处 join 全部替换为 `buildTagFilterSql()` 私有方法，避免手抄漂移 |
| P2 | 1:N 关系语义安全 | 全部走 `external_userid IN/NOT IN (subquery)`，禁止 `t.tag_id != X` |
| P3 | 强参数绑定 | 所有 tag_id 走 PDO `?` 占位符，运算符走白名单枚举 |
| P4 | 失败前置 | JSON 解析/复杂度/版本校验失败立即 422，不进入查询层 |
| P5 | 向后兼容 30 天 | 旧 `tag_id=X` 透明转 `{v:1,g:[{t:[X]}]}`，打 deprecation 日志 |

---

## 1. 表达式 → SQL 映射方案（核心）

### 1.1 输入 Schema（与 UX §4.2 对齐）

```jsonc
{
  "v": 1,                        // 版本号，非 1 直接 422
  "g": [                         // groups，1..5
    {
      "o": "or" | "and",         // 组内运算符；省略默认 "or"
      "n": 0 | 1,                // 整组取反；省略默认 0
      "t": ["TAG_001", ...]      // tag_ids，1..20
    }
  ]
}
```

### 1.2 单组 SQL 模板（4 种排列）

设当前组 tag_ids = `[a, b, c]`，N = `count(distinct tag_ids)`：

| 组配置 | SQL 片段 |
|---------|----------|
| `o=or,  n=0`（命中任一）   | `c.external_userid IN (SELECT external_userid FROM osm_wecom_external_tag WHERE tag_id IN (?,?,?))` |
| `o=and, n=0`（同时命中）   | `c.external_userid IN (SELECT external_userid FROM osm_wecom_external_tag WHERE tag_id IN (?,?,?) GROUP BY external_userid HAVING COUNT(DISTINCT tag_id) = 3)` |
| `o=or,  n=1`（都不命中）   | `c.external_userid NOT IN (SELECT external_userid FROM osm_wecom_external_tag WHERE tag_id IN (?,?,?))` |
| `o=and, n=1`（不全命中，v1 不开放） | 见 §1.5，UX 没暴露此态，**后端校验时拒绝** |

> **关键安全锁**：`n=1` 时的 NOT IN 子查询永远写 `tag_id IN (...)`（正向 IN），靠外层 NOT IN 反转客户集合，绝不能在子查询里写 `tag_id != ...` —— 那会因为 1:N 把"客户的其他行"也 SELECT 出来，导致客户被错误排除/保留。

### 1.3 组间拼接

固定 `AND`，无括号需要（单层结构，无运算优先级）：

```sql
WHERE <group1_sql> AND <group2_sql> AND ... AND <groupN_sql>
```

### 1.4 PHP 伪代码（可直接抄）

放在 `WecomManage.php` 私有方法（v1）；v1.5 拆 Service。

```php
/**
 * 把 tag_filter 数组（已通过 parseAndValidate）翻译为 (whereSql, bindings)
 * 调用方应当：$query->whereRaw($whereSql, $bindings) —— TP5 的 whereRaw 支持 ? 占位符
 *
 * @param array $filter 形如 ['v'=>1, 'g'=>[['o'=>'or','n'=>0,'t'=>['T1','T2']], ...]]
 * @return array [$whereSql, $bindings]
 */
private function buildTagFilterSql(array $filter): array
{
    if (empty($filter['g'])) {
        return ['1=1', []];   // 空表达式 = 不筛选
    }

    $clauses  = [];
    $bindings = [];

    foreach ($filter['g'] as $group) {
        $op   = ($group['o'] ?? 'or') === 'and' ? 'and' : 'or';   // 白名单
        $not  = !empty($group['n']);
        $tags = array_values(array_unique($group['t']));          // 去重防 HAVING 误判
        if (empty($tags)) {
            continue;   // 解析层已校验，这里再防一次
        }

        $placeholders = implode(',', array_fill(0, count($tags), '?'));
        $cnt          = count($tags);

        if ($op === 'or') {
            // 命中任一 / 都不命中
            $sub = "SELECT external_userid FROM osm_wecom_external_tag WHERE tag_id IN ({$placeholders})";
        } else {
            // 同时命中（HAVING 强制全部满足；DISTINCT 防同 tag 多 userid 行误计）
            $sub = "SELECT external_userid FROM osm_wecom_external_tag "
                 . "WHERE tag_id IN ({$placeholders}) "
                 . "GROUP BY external_userid HAVING COUNT(DISTINCT tag_id) = {$cnt}";
            // 注意：{$cnt} 是后端代码生成的 int，已经强转 (int)；非用户输入，不存在注入
        }

        $clauses[]  = $not
            ? "c.external_userid NOT IN ({$sub})"
            : "c.external_userid IN ({$sub})";
        $bindings   = array_merge($bindings, $tags);
    }

    if (empty($clauses)) {
        return ['1=1', []];
    }

    return ['(' . implode(' AND ', $clauses) . ')', $bindings];
}
```

调用样板（替换原来 4 处 join）：

```php
$tagFilter = TagFilterParser::parseAndValidate(
    $this->request->get('tag_filter', ''),
    $this->request->get('tag_id', '')   // 老参数兜底
);
if ($tagFilter !== null) {
    [$tagWhere, $tagBind] = $this->buildTagFilterSql($tagFilter);
    if ($tagWhere !== '1=1') {
        $query->whereRaw($tagWhere, $tagBind);
        // ⚠️ 不要再 join osm_wecom_external_tag —— 子查询自己包了
    }
}
```

### 1.5 v1 强约束（解析层拒绝非法形态）

| 形态 | v1 行为 | 理由 |
|------|---------|------|
| `o=and, n=1`（同时命中且取反） | 422 `INVALID_OP_NOT_COMBO` | UX 不暴露；语义"至少缺一个"业务价值低 |
| 单标签的 `o=and` | 自动归一化为 `o=or` | 单标签下 AND/OR 等价，简化 SQL |
| 任意 `o` 字段非 `or/and` | 422 `INVALID_OP` | 白名单 |
| `v != 1` | 422 `UNSUPPORTED_VERSION` | 留 v2 嵌套余地 |

---

## 2. 复杂度护栏（后端强校验）

### 2.1 校验流程

```
raw string
  │
  ├─→ urldecode + json_decode (深度限制 5)        失败 → 422 INVALID_JSON
  ├─→ schema 字段白名单（v/g/o/n/t）              失败 → 422 INVALID_SCHEMA
  ├─→ v === 1                                    失败 → 422 UNSUPPORTED_VERSION
  ├─→ count(g) ∈ [1,5]                           失败 → 422 TOO_MANY_GROUPS
  ├─→ 每组 count(t) ∈ [1,20]                     失败 → 422 TOO_MANY_TAGS
  ├─→ Σ count(t) ≤ 60                            失败 → 422 TOTAL_TAGS_OVERFLOW
  ├─→ o ∈ {or, and}, n ∈ {0,1}                   失败 → 422 INVALID_OP / INVALID_NOT
  ├─→ 拒绝 o=and && n=1                          失败 → 422 INVALID_OP_NOT_COMBO
  ├─→ 每个 tag_id 类型 string|int 且 ≤32 字符     失败 → 422 INVALID_TAG_ID
  └─→ 与 osm_wecom_corp_tag.id 取交集            ⚠ 见 §2.2 决策
```

### 2.2 未知 tag_id 的处理决策（**降级，不报错**）

**决策**：与现有 `osm_wecom_corp_tag.id` 做白名单交集，**未知 ID 静默剔除**，原因：

1. UX §3.3 明确要求"标签被删除后旧条件降级"，前端会拉新 `tagGroups` 做同样过滤
2. 422 会让分享链接失效（用户体验断裂），降级保留链接可用性
3. 若降级后某组 `t` 为空 → 整组剔除；若所有组都剔除 → 等价于不筛选（OQ-8）
4. 在 response header 附加 `X-Tag-Filter-Dropped: TAG_99,TAG_102`，前端据此显示黄色 banner
5. 同步写 `\think\Log::warning('[tag_filter] dropped unknown tag_ids', [...])` 便于排障

**例外**：解析期"结构非法"仍 422，仅"tag_id 业务上不存在"做降级。两类错误不要混。

### 2.3 错误响应统一格式

```json
{
  "code": 422,
  "msg": "筛选条件超出限制（最多 5 个条件组，每组 20 个标签）",
  "data": {
    "reason": "TOO_MANY_GROUPS",
    "limit": 5,
    "actual": 6
  }
}
```

通过 `$this->error($msg, ['reason'=>'TOO_MANY_GROUPS', ...], 422)`，前端按 `data.reason` 走精细化文案/埋点。

---

## 3. 索引建议

### 3.1 现状（已确认）

`osm_wecom_external_tag` 现有：
- `UNIQUE (external_userid, userid, tag_id)` — 联合唯一
- `KEY idx_ext (external_userid)`
- `KEY idx_tag (tag_id)`

### 3.2 评估

子查询模板 `SELECT external_userid FROM ... WHERE tag_id IN (?,?,?)`：

- MySQL 优化器走 `idx_tag` → 先按 tag_id 定位行 → 回表取 external_userid
- 外层 `c.external_userid IN (subquery)` → MySQL 5.6+ semi-join 优化，无需手动改 EXISTS

体量：5167 行，最坏 5 组 × 20 tag = 100 个 tag IN 条件，索引扫描 + 回表 ~5000 次，单查询 < 50ms，远达不到 NFR-2 的 800ms 红线。

### 3.3 推荐：建覆盖索引（DB-MIGRATION-1）

```sql
ALTER TABLE osm_wecom_external_tag
  ADD INDEX idx_tag_ext (tag_id, external_userid);
```

理由：
- **覆盖索引**：子查询的 SELECT external_userid + WHERE tag_id 全在索引内，**无需回表**
- 对 `o=and` 的 `GROUP BY external_userid HAVING COUNT(DISTINCT tag_id)` 也加速（按 tag_id 聚簇）
- 替代 `idx_tag` 而非新增？**保留** `idx_tag`，因为别处可能单字段查（评估保守起见不动）
- 写入开销：5167 行小表，索引维护成本可忽略

### 3.4 上线前压测建议

构造 5 组 × 20 tag + 2 组 NOT 的极端表达式，连续跑 100 次取 P95，目标 < 200ms（远低于 NFR-2 的 800ms）。压测脚本由 #09 PHP 出。

---

## 4. API 接口契约

所有接口走 PHP 后端，认证头 `Mrzz-Token`，FastAdmin `$this->success/error` 统一封装。

> **URL 路径约定（#12 测试确认）**：TP5 `config/config.php` 启用 `url_convert = true`，控制器名 `WecomManage` 在路由解析时自动降为小写下划线 `wecom_manage`。**不要**在 URL 中使用驼峰 `wecomManage`，会 404。本文档全部示例 URL 均已按实际路径 `wecom_manage` 书写。

> **分页参数约定（#12 测试确认）**：列表类接口分页字段名为 `page` / `limit`（FastAdmin 默认），**不是** `pageNum` / `pageSize`。前端 `XtTablePage` 已按此约定透传。

### 4.1 GET /api/wechat_official/wecom_manage/getExternalContactList（改造）

**新增参数**：

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| `tag_filter` | string (URL-encoded JSON) | 否 | 复杂筛选表达式，schema 见 §1.1 |
| `tag_id` | string | 否 | **保留 30 天兼容**；与 `tag_filter` 同传时 `tag_filter` 优先，写 deprecation 日志 |
| `page` | int | 否 | 页码，默认 1。**字段名为 `page`，非 `pageNum`** |
| `limit` | int | 否 | 每页条数，默认 10 |

**响应**：保持现有 `{rows, total, ...}` 结构不变。

### 4.2 GET /api/wechat_official/wecom_manage/getExternalStats（同步改造）

同 §4.1，参数透传到统计 SQL，确保 `taggedCount`、`miniMatched` 与列表 total 完全同步。

### 4.3 GET /api/wechat_official/wecom_manage/exportExternalContacts（同步改造）

同 §4.1，导出 CSV 行数 == 列表 total（FR-4 一致性铁律）。

### 4.4 GET /api/wechat_official/wecom_manage/getCorpTagList（**已存在，无需新建**）

经核对，`WecomManage.php:1391` 已实现并返回前端期望的 `[{group_id, group_name, tags:[{id,name,...}]}]` 结构，前端构造器复用即可。

### 4.5 错误码（新增）

| HTTP | data.reason | 触发 |
|------|------------|------|
| 422 | `INVALID_JSON` | JSON 解析失败 |
| 422 | `INVALID_SCHEMA` | 字段缺失/类型错 |
| 422 | `UNSUPPORTED_VERSION` | v != 1 |
| 422 | `TOO_MANY_GROUPS` | groups > 5 |
| 422 | `TOO_MANY_TAGS` | 单组 tags > 20 |
| 422 | `TOTAL_TAGS_OVERFLOW` | Σ tags > 60 |
| 422 | `INVALID_OP` | o 非白名单 |
| 422 | `INVALID_OP_NOT_COMBO` | o=and + n=1（v1 不支持） |
| 422 | `INVALID_TAG_ID` | tag_id 类型/长度非法 |
| 200 | （正常）+ header `X-Tag-Filter-Dropped: id1,id2` | 未知 tag_id 降级 |

---

## 5. 代码改造点清单（精确到文件/方法名）

### 5.1 筛选解析逻辑（v1：内联 private method；v1.5 视复用需求再抽 Service）

> **实现现状修订（v1.1，基于 #09 实际交付 + #12 回归验证）**：
> 原方案要求新建 `application/api/library/TagFilterParser.php` 独立工具类。#09 实施时判断当前只有 `WecomManage.php` 一个消费方（列表/统计/导出 3 个出口同文件），独立类反而增加跨文件跳转成本，故**内联为 `WecomManage.php` 的 private method**（`parseAndValidateTagFilter()` + 辅助方法，L40-280）。
>
> **接受现状的理由**：
> 1. 单一控制器使用，无跨类复用需求
> 2. #12 接口级 curl 回归已覆盖全部 9 类 422 + 降级 + legacy 兜底路径，质量门禁已过
> 3. 降低认知负担：读控制器即可理解全链路，不需要额外切到 library 目录
>
> **v1.5 升级触发条件**：若出现第二个控制器需要复用（例如新增客户分析、标签报表等接口），立即提取为 `application/api/service/WecomTagFilterService.php`，届时 private method 迁出即可，调用点无感。

**当前落地位置**：`application/api/controller/wechat_official/WecomManage.php` L40-280

**核心 private method 清单**（供架构 review/排障定位）：

| 方法 | 职责 |
|------|------|
| `parseAndValidateTagFilter(string $rawFilter, string $legacyTagId): ?array` | raw → 校验后 array；失败 throw HttpResponseException(422) |
| `fromLegacyTagId(string $tagId): array` | 旧 `tag_id=X` 包装为 `{v:1,g:[{t:[$tagId]}]}` |
| `buildTagFilterSql(array $filter): array` | 见 §1.4，返回 `[whereSql, bindings]` |
| `loadValidCorpTagIds(): array` | 查 `osm_wecom_corp_tag.id` 做白名单（带静态缓存） |
| `abortTagFilter422(string $reason, string $msg, array $extra = []): void` | 统一 422 出口 |

**常量**（挂在类顶部）：

```php
const TAG_FILTER_V1 = 1;
const TAG_FILTER_MAX_GROUPS = 5;
const TAG_FILTER_MAX_TAGS_PER_GROUP = 20;
const TAG_FILTER_MAX_TOTAL_TAGS = 60;
```

### 5.2 改造：`WecomManage.php` 三个方法

| 方法 | 行号（参考） | 改造点 |
|------|------------|--------|
| `getExternalContactList` | 2190 起 | 删除 2279/2314 处的 `join + where('t.tag_id', $tagId)`，统一调 `buildTagFilterSql()` |
| `getExternalStats` | 1746 起 | 删除 1800 处的 join，统一调 `buildTagFilterSql()`；`taggedCount` 子查询同步用新 where |
| `exportExternalContacts` | 2757 起 | 删除 2843 处的 join，统一调 `buildTagFilterSql()` |

### 5.3 新增：`WecomManage::buildTagFilterSql()` 私有方法

代码见 §1.4，挂在 controller 内（v1）。

> **决策（v1.1 确认）**：v1 采用 private method 内联实现（`WecomManage.php` L40-280），因为 4 处调用全在同一个 controller。若 v1.5 出现跨控制器复用诉求，再提取为 `application/api/service/WecomTagFilterService.php`。此决策已由 #09 实施、#12 接口级回归验证通过。

### 5.4 改造前后对比（diff 概要）

```diff
- $tagId = $this->request->get('tag_id', '');
- if ($tagId) {
-     $query->join('osm_wecom_external_tag t', 'c.external_userid = t.external_userid')
-           ->where('t.tag_id', $tagId);
- }
+ $tagFilter = TagFilterParser::parseAndValidate(
+     $this->request->get('tag_filter', ''),
+     $this->request->get('tag_id', ''),
+     $this->loadValidCorpTagIds()       // 内部缓存 osm_wecom_corp_tag.id
+ );
+ if ($tagFilter !== null) {
+     [$tagWhere, $tagBind] = $this->buildTagFilterSql($tagFilter);
+     $query->whereRaw($tagWhere, $tagBind);
+ }
```

### 5.5 DB Migration

**SQL（由 #09 上线前在生产 osm-content 库执行）**：

```sql
ALTER TABLE osm_wecom_external_tag
  ADD INDEX idx_tag_ext (tag_id, external_userid);
```

预计耗时：< 1 秒（5167 行）。无需停机。

---

## 6. 风险与回滚

### 6.1 向后兼容策略

| 场景 | 行为 |
|------|------|
| 仅 `?tag_id=X` | `TagFilterParser::fromLegacyTagId()` 包装为单组单 tag；`Log::info('[tag_filter] legacy tag_id hit', [...])` |
| 仅 `?tag_filter=...` | 标准路径 |
| 两者都传 | 取 `tag_filter`，忽略 `tag_id`，`Log::warning('[tag_filter] both params present, prefer tag_filter')` |
| 都不传 | 不筛选（与现状一致） |

下线计划：上线 30 天后回收 `legacy tag_id hit` 日志，若 < 1% 流量则下线 `tag_id` 入参（保留接口、删除参数解析）。

### 6.2 压测建议

| 场景 | QPS | 表达式 | 期望 P95 |
|------|-----|--------|----------|
| 单标签（=旧版） | 50 | `{v:1,g:[{t:[X]}]}` | < 50ms |
| 中等复杂 | 30 | 3 组 × 5 tag | < 100ms |
| 极限复杂 | 10 | 5 组 × 20 tag, 含 2 组 NOT | < 200ms |

由 #09 在 UAT 用 wrk/ab 跑 5 分钟稳定性测试。

### 6.3 灰度 / 开关

**不上 feature flag**。理由：
- 4 处改造在同一文件，无法做"列表用新、统计用旧"的拆分灰度（FR-4 一致性铁律）
- 旧 `tag_id` 路径透明走新解析器，不存在新旧混用风险
- 单文件回滚成本低（git revert 即可）

**回滚预案**：保留旧 4 处 join 代码作为注释 30 天，紧急情况切回原代码 + 注释新代码即可。

### 6.4 已知陷阱（开发必读）

1. **TP5 Query Builder 状态消费陷阱** — `$query` 一旦被 `count()`/`select()` 消费，内部状态会被重置，4 处出口必须各自构建 `$query` 实例或使用 `clone`，避免同一实例跨方法复用。
2. **跨库连接** — 必须 `Db::connect('database.osm_content')`，不能用默认连接（默认是 mrzz 主库，没有这些表）。
3. **表前缀 `osm_`** — `database.php` 的 osm_content 配置带 `prefix => 'osm_'`，但 `whereRaw` 走原生 SQL 时 **不会自动加前缀**，子查询里必须写完整表名 `osm_wecom_external_tag`。
4. **TP5 没有 `whereRaw` 的命名参数** — 只支持 `?` 位置占位符，按 array 顺序绑定，写错顺序会导致 SQL 与 binding 错位，必须严格保序。
5. **`leftJoin` 不存在** — TP5 5.0.x 需用 `join('table alias', 'on', 'LEFT')` 形式，但本方案靠子查询完全规避了 join，无需踩坑。

---

## 7. 派发建议

### 7.1 #08 Web 前端任务要点

**主任务**：实现 03-ux.md 描述的简单态/复杂态双形态、构造器 Dialog、URL 序列化。

**关键陷阱**：
1. **vue-router catch trap** — `this.$router.replace({query:{...}}).catch(()=>{})` 在 vue-router < 3.1 会破坏后续 `@click` 事件链。本项目 vue-router 版本未确认，请先查 `package.json`，必要时升级或用 `try/catch async/await` 替代。参考 skill `vue-router-catch-breaks-emit`。
2. **XtTablePage 分页透传** — 翻页时必须把 `tag_filter` 透传到 URL，否则刷新丢条件。参考 skill `xt-table-page-pagination-filter-loss`。
3. **URL 长度** — 极端情况 5×20 tag ≈ 1.2KB，编码后 ≈ 2.5KB，控制 ≤1800 字符（PRD E-11）。前端在序列化前做长度预检，超出走 422 降级态 S5。
4. **`tag_id` 老链接兼容** — 进入页面时若 URL 仅有 `tag_id`，前端**不要**自动重写 URL 为 `tag_filter`（保持旧链接形态便于排障），但内部状态用统一 model；只有用户主动操作才写新格式。
5. **未知 tag_id 降级** — 后端通过 `X-Tag-Filter-Dropped` header 告知，前端 axios 拦截器需暴露 response headers（默认 axios 只暴露 simple headers，CORS 场景下后端要 `Access-Control-Expose-Headers: X-Tag-Filter-Dropped`）。
6. **构造器组件复用** — 用 `el-select multiple + el-option-group + filterable + collapse-tags + multiple-limit=20`（UX §2.3 已选定方案 B），不要引入 vant。
7. **JSON key 顺序** — `tag_filter` JSON 序列化时不依赖 key 顺序（后端按字段名取），但默认值省略策略要与后端一致（`o=or` 省略、`n=0` 省略），减小 URL 长度。

**派发模板**：
```
OSM2 #08 (Vue2 Web后台): 先阅读 ~/.claude/skills/frontend-design/SKILL.md
和 ~/.claude/skills/xt-table-page-pagination-filter-loss/SKILL.md
和 ~/.claude/skills/vue-router-catch-breaks-emit/SKILL.md，
在 osm-backend-admin 项目中按 04-architecture.md §7.1 + 03-ux.md 实现客户标签复杂筛选前端。
```

### 7.2 #09 PHP 后端任务要点

**主任务**：实现 `TagFilterParser` + `WecomManage::buildTagFilterSql()` + 改造 3 个出口方法 + DB-MIGRATION-1。

**关键陷阱**：
1. **TP5 `whereRaw` 的子查询不能 alias 错** — 主查询 `osm_wecom_external_contact` 别名是 `c`，子查询里直接写 `external_userid` 不要加 `c.` 前缀（子查询是独立作用域）。
2. **跨库连接 + 子查询** — 子查询表名 `osm_wecom_external_tag` 必须**与主表同库**（osm-content），跨库子查询需要 `database.table` 全名。本案两表同库，无需特殊处理。
3. **PHP 数组顺序敏感** — `array_merge($bindings, $tags)` 必须与 SQL 占位符顺序严格对应；3 个出口共用 `buildTagFilterSql()` 才能保证不漂移。
4. **`int` 强转防注入** — `HAVING COUNT(DISTINCT tag_id) = {$cnt}` 的 `$cnt` 必须 `(int)count($tags)`（PHP `count` 已返回 int，但显式标注更安全），不能依赖 `?` 占位（HAVING 后的常量某些 MySQL 版本下不接受占位符）。
5. **未知 tag_id 降级 vs 422 边界** — 结构非法（schema/复杂度）→ 422；业务上 tag 不存在 → 降级。两类错误必须分清，否则会让分享链接被误判失效。
6. **Log 通道** — `\think\Log::warning('[tag_filter] ...', $context)`，方便后续埋点回收 OQ-9（旧 tag_id 下线时机）。
7. **回归测试策略（v1.1 修订）** — 原计划对独立 `TagFilterParser` 跑 PHPUnit 全分支；v1 内联后改为**接口级 curl 回归**覆盖（解析失败、复杂度超限、降级、合法路径、legacy 兜底 5 类路径），已由 #09 + #12 完成并验收通过。若 v1.5 提取为 Service，再补 PHPUnit。
8. **PHP `Db::raw` vs `whereRaw`** — TP5 5.0.x `whereRaw($sql, $bind)` 支持参数绑定数组；不要用 `Db::raw()` 做条件（无绑定）。

**派发模板**：
```
OSM2 #09 (远程PHP TP5): 先阅读 ~/.claude/skills/thinkphp5-query-builder-compat/SKILL.md
和 ~/.claude/skills/fastadmin-controller-base-class/SKILL.md，
通过 SSH 在 mrzz.osmyxy.com 项目中按 04-architecture.md §1+§2+§5 实现
parseAndValidateTagFilter + buildTagFilterSql（内联在 WecomManage.php private method）
+ 改造 WecomManage 三个出口方法 + 执行 DB-MIGRATION-1。
要求：① 接口级 curl 回归覆盖 9 类 422 + 降级 + legacy 兜底（由 #12 执行）；
② 3 处出口共用同一 buildTagFilterSql 方法不许手抄；
③ 上线前 SQL EXPLAIN 验证子查询走 idx_tag_ext；
④ URL 路径使用 `wecom_manage`（下划线），分页参数 `page` 而非 `pageNum`。
```

---

## 8. 附录：完整端到端示例

### 8.1 场景 3 表达式

业务：高消费意向 AND (孕产 OR 敏感肌) AND NOT 已成交

### 8.2 URL

```
?tag_filter=%7B%22v%22%3A1%2C%22g%22%3A%5B%7B%22t%22%3A%5B%22TAG_HIGH%22%5D%7D%2C%7B%22t%22%3A%5B%22TAG_MOM%22%2C%22TAG_SEN%22%5D%7D%2C%7B%22n%22%3A1%2C%22t%22%3A%5B%22TAG_DEAL%22%5D%7D%5D%7D
```

解码后：`{"v":1,"g":[{"t":["TAG_HIGH"]},{"t":["TAG_MOM","TAG_SEN"]},{"n":1,"t":["TAG_DEAL"]}]}`

### 8.3 buildTagFilterSql 输出

```
whereSql:
  (c.external_userid IN (SELECT external_userid FROM osm_wecom_external_tag WHERE tag_id IN (?))
   AND c.external_userid IN (SELECT external_userid FROM osm_wecom_external_tag WHERE tag_id IN (?,?))
   AND c.external_userid NOT IN (SELECT external_userid FROM osm_wecom_external_tag WHERE tag_id IN (?)))

bindings:
  ['TAG_HIGH', 'TAG_MOM', 'TAG_SEN', 'TAG_DEAL']
```

### 8.4 最终执行 SQL（pseudo）

```sql
SELECT c.* FROM osm_wecom_external_contact c
WHERE 1=1
  AND (c.external_userid IN (SELECT external_userid FROM osm_wecom_external_tag WHERE tag_id IN ('TAG_HIGH'))
       AND c.external_userid IN (SELECT external_userid FROM osm_wecom_external_tag WHERE tag_id IN ('TAG_MOM','TAG_SEN'))
       AND c.external_userid NOT IN (SELECT external_userid FROM osm_wecom_external_tag WHERE tag_id IN ('TAG_DEAL')))
ORDER BY c.create_time DESC
LIMIT 0, 10;
```

---

## 9. 验收清单

- [x] ~~`TagFilterParser` 单测覆盖全部 9 类 422 + 降级 + legacy 路径~~ → v1.1 修订为**接口级 curl 回归覆盖**（#09 + #12 已完成）
- [ ] `buildTagFilterSql` 输出对场景 1/2/3 + 单标签 + 空 5 种 case 字符串级断言
- [ ] 3 个出口的 SQL 经 `Db::getLastSql()` 抓取后人工 review 一致性
- [ ] DB-MIGRATION-1 在 UAT 执行 + EXPLAIN 验证走 `idx_tag_ext`
- [ ] 极限表达式 (5×20 + NOT) P95 < 200ms
- [ ] 旧 `?tag_id=X` 链接列表/统计/导出三处与新 `?tag_filter={...}` 单组单标签结果完全一致
- [ ] response header `X-Tag-Filter-Dropped` 在 CORS 下前端可读取
- [ ] 4 处出口结果一致性 E2E（list total == stats taggedCount == export rows）

---

## 10. 协作下一步

- **#01 项目经理**：基于 §7 派发 #08 / #09 并行开发，建议 3 工作日完成
- **#08 / #09**：开发完成后由 **#11 测试** 跑 §9 验收清单
- **#13 运维**：DB-MIGRATION-1 在生产的执行窗口需协调（建议低峰期）
- **#02 需求**：v1 上线 2 周后回收 §6.1 deprecation 日志，决策旧 `tag_id` 下线时机
