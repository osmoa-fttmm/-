---
date: 2026-05-06
team: OSM2
project: osm-backend-admin (Vue) + mrzz.osmyxy.com (PHP TP5)
status: design-approved-pending-user-review
related-existing:
  - application/api/service/FansStoreAlignService.php (重构: 抽 resolveTarget / applyTarget)
  - application/api/controller/zfs/FansStoreAlign.php (登录路径, 不动)
  - src/xtviews/userManage/userManagement/index.vue (相邻菜单, 不动)
---

# 修复小程序门店绑定 — 设计文档

## 背景

OSM 小程序大量用户的门店绑定（`osm_fans.store_id` / `cs_store`）落在「临时门店」上（如「林雪的店（百货）」、「美如珍珠线上店」等 `is_offline != 1` 的非实体门店）。需要一个后台批量工具，把这些用户对齐到他们在 POS 系统中真正归属的实体门店（`osm_bing_kun_user_info.belong_counter_code` → `osm_store.counter_code` 实体店）。

现有 `FansStoreAlignService::run($openid)` 实现了**单用户登录时**的门店校正（POS → URL → fallback 三级回退），但运营无批量入口、无预览、无可撤销审计。本设计新增一个**后台批量修复工具**，复用现有 service 的对齐逻辑，加预览、二次确认、任务历史。

## 业务流程

1. 运营进入 Vue 后台菜单「修复门店绑定」
2. **Tab1 问题门店配置**：系统按规则识别 `is_offline != 1` 的所有非实体门店为「问题门店」，运营可手动追加 / 排除
3. **Tab2 预览**：根据问题门店清单拉出绑定用户，逐个跑 POS 解析（不写库），展示命中明细
4. **Tab3 执行**：二次确认（输入总数）后，分批轮询执行；进度可见、可取消
5. **Tab4 历史任务**：查看 `repair_run` 记录、失败明细、before 快照；可重跑失败明细

## 关键决策（Q&A 结论）

| # | 问题 | 决策 |
|---|------|------|
| Q1 | 问题门店来源 | **D 混合**：默认按规则识别（`is_offline!=1`）+ 允许手动追加 / 排除 |
| Q2 | 非 POS 会员处理 | **B+C 逐行决策**：默认不动；运营可勾选放行到 fallback 门店 |
| Q3 | 预览粒度 | **D 自适应**：总数 < 2000 全量明细；≥ 2000 分页 + 例外清单（反勾） |
| Q4 | 执行模式 | **D 同步分批 + 前端轮询 + repair_run 任务记录** |
| Q5 | 入口位置 | **B 独立菜单** `/userManage/storeBindingRepair/index`；菜单 SQL 由用户在 osm_content 库自行执行；角色挂载用户自处理 |
| Q6 | 后端复用 | **B + D + (i)**：抽 `resolveTarget` / `applyTarget` 双函数；批量路径不早退；跑标签 upsert |
| Q7 | 撤销机制 | **C**：`repair_item.before_json` 快照仅审计，UI 无撤销按钮，强二次确认（输入总数） |

## 架构总览

```
┌─────────────────────────────────────────────────────────────────┐
│  Vue 后台：/userManage/storeBindingRepair/index                  │
│  Tab1 问题门店    Tab2 预览     Tab3 执行     Tab4 历史任务       │
└──────┬──────────────┬──────────────┬───────────────┬────────────┘
       │              │              │               │
       ▼ POST         ▼ POST         ▼ POST          ▼ POST
  /problemStore     /preview     /runBatch        /runs, /items
  /list,/save                    /start,/cancel   /retryFailed

┌─────────────────────────────────────────────────────────────────┐
│  PHP TP5  application/api/controller/zfs/FansStoreRepair.php    │
│  ─────────────────────────────────────────────────              │
│  application/api/service/FansStoreRepairService.php (新建)      │
│            │ 复用 ↓                                             │
│  application/api/service/FansStoreAlignService.php (重构)        │
│    - resolveTarget($fans, $opts)  ── 不写库                     │
│    - applyTarget($fans, $target, $source, $ctx)                 │
│    - run($openid, $urlStoreId)  ← 老入口, 内部调上面两个         │
└─────────────────────────────────────────────────────────────────┘
                    │
                    ▼ MySQL  database.osm_content
   既有: osm_fans / osm_store / osm_bing_kun_user_info /
         osm_fans_tag / osm_label_table
   新增: osm_problem_store / osm_fans_store_repair_run /
         osm_fans_store_repair_item
```

**关键不变量**：
- 预览阶段调 `preview()` → 内部对每个候选 fans 跑 `resolveTarget()` → 仅 SELECT，零写库
- 执行阶段调 `runBatch()` → 对勾选 fans 跑 `applyTarget()` → 写 5 件套 + 标签 + 计数 + `before_json` 快照
- 登录路径 `FansStoreAlignService::run($openid)` 入口未变，行为不变（仍含 is_offline=1 早退）
- 批量路径**必传** `$opts['skipEarlyExitOnPhysical'] = true`（运营有权强制覆盖问题门店里已是实体店的用户）；登录路径**不传**（保持早退）

## 数据模型

### `osm_problem_store` — 问题门店配置

```sql
CREATE TABLE `osm_problem_store` (
  `id`            VARCHAR(32) NOT NULL,
  `store_id`      VARCHAR(32) NOT NULL COMMENT 'osm_store.id',
  `source`        TINYINT     NOT NULL DEFAULT 1
                  COMMENT '1=规则识别 2=手动追加 3=手动排除',
  `note`          VARCHAR(255) DEFAULT NULL,
  `del_flag`      TINYINT     NOT NULL DEFAULT 0,
  `create_at`     DATETIME    NOT NULL,
  `update_at`     DATETIME    DEFAULT NULL,
  `create_by`     VARCHAR(64) DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_store_id` (`store_id`),
  KEY `idx_source_del` (`source`, `del_flag`)
) ENGINE=InnoDB COMMENT='待修复的小程序门店配置';
```

- 当前问题门店清单 = `WHERE del_flag=0 AND source IN (1,2)`
- `source=3` 为「主动排除」，规则刷新时不重新识别

### `osm_fans_store_repair_run` — 修复任务头

```sql
CREATE TABLE `osm_fans_store_repair_run` (
  `id`               VARCHAR(32) NOT NULL,
  `status`           TINYINT     NOT NULL DEFAULT 0
                     COMMENT '0=draft 1=running 2=success 3=partial_failed 4=cancelled 5=cancelling 6=success_with_drift',
  `total_count`      INT         NOT NULL DEFAULT 0,
  `done_count`       INT         NOT NULL DEFAULT 0,
  `failed_count`     INT         NOT NULL DEFAULT 0,
  `skipped_count`    INT         NOT NULL DEFAULT 0,
  `pos_count`        INT         NOT NULL DEFAULT 0,
  `fallback_count`   INT         NOT NULL DEFAULT 0,
  `drift_count`      INT         NOT NULL DEFAULT 0 COMMENT 'apply 前 resolve 与 start 快照漂移的 item 数',
  `concurrent_skipped_count` INT NOT NULL DEFAULT 0 COMMENT '因 from_store_id 在途变更被 CAS 跳过的 item 数',
  `problem_store_ids` TEXT       DEFAULT NULL COMMENT 'JSON 数组',
  `options_json`     TEXT        DEFAULT NULL COMMENT 'schema: {nonPosBehavior, batchSize, includeFallbackForNonPos, problemStoreSnapshot[]}',
  `create_at`        DATETIME    NOT NULL,
  `update_at`        DATETIME    DEFAULT NULL,
  `finish_at`        DATETIME    DEFAULT NULL,
  `create_by`        VARCHAR(64) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_status_create_at` (`status`, `create_at`)
) ENGINE=InnoDB COMMENT='门店绑定批量修复任务头';
```

### `osm_fans_store_repair_item` — 修复明细 + before 快照

```sql
CREATE TABLE `osm_fans_store_repair_item` (
  `id`             VARCHAR(32) NOT NULL,
  `run_id`         VARCHAR(32) NOT NULL,
  `openid`         VARCHAR(64) NOT NULL,
  `phone`          VARCHAR(32) DEFAULT NULL,
  `is_pos_member`  TINYINT     NOT NULL DEFAULT 0,
  `target_source`  VARCHAR(16) NOT NULL COMMENT 'pos/fallback/skip',
  `from_store_id`        VARCHAR(32) DEFAULT NULL COMMENT 'start 阶段 resolve 的 from（snapshot）',
  `actual_from_store_id` VARCHAR(32) DEFAULT NULL COMMENT 'apply 前 SELECT 的 from（CAS 用）',
  `to_store_id`          VARCHAR(32) DEFAULT NULL COMMENT 'start 阶段 resolve 的 target',
  `actual_to_store_id`   VARCHAR(32) DEFAULT NULL COMMENT 'apply 前 re-resolve 的 target，与 to_store_id 不一致即 drift',
  `before_json`    LONGTEXT    DEFAULT NULL COMMENT '回滚快照(见下方结构)',
  `status`         TINYINT     NOT NULL DEFAULT 0
                   COMMENT '0=pending 1=success 2=failed 3=skipped (drift 不独立，drifted item 仍 status=1, 仅 run.drift_count 计数)',
  `error_msg`      VARCHAR(500) DEFAULT NULL COMMENT '失败/跳过原因 token，见下表',
  `create_at`      DATETIME    NOT NULL,
  `update_at`      DATETIME    DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_run_status` (`run_id`, `status`)
) ENGINE=InnoDB COMMENT='门店绑定修复明细';
```

**before_json 内容**（够 DBA 手动 SQL 回滚某行 — P1①补全）：
```json
{
  "fans": {
    "store_id": "...",
    "cs_store": "...",
    "store_province": "...",
    "store_city": "...",
    "store_area": "...",
    "has_fans_tag_before": "2",
    "update_at_before": "2026-05-06 10:23:11"
  },
  "fans_tag": {
    "op": "update",
    "id": "...",
    "user_tag_id_before": "<original tag id, NULL if op=insert>"
  },
  "label_table": {
    "id": "<a76cced...>",
    "number_of_people_before": 42
  }
}
```

`fans_tag.op` 三态：
- `insert` — apply 时创建了新 fans_tag 行；rollback 需要 DELETE
- `update` — apply 时把已有 fans_tag 行的 `user_tag_id` 改为"有门店"；rollback 需要 UPDATE 还原 `user_tag_id_before`
- `noop` — apply 时已是"有门店"标签未动；rollback 不需操作 fans_tag

**error_msg token 表**（机器可解析，便于 Tab4 失败明细分类统计）：

| token | 含义 |
|-------|------|
| `fans_not_found` | osm_fans 行被并发删除 |
| `pos_store_unresolvable` | POS 命中但 osm_store counter_code 找不到实体店 |
| `fallback_store_missing` | fallback 门店 800fd... 不存在 |
| `tag_upsert_failed` | osm_fans_tag upsert 死锁/唯一键冲突 retry 后仍失败 |
| `apply_pdo_exception` | applyTarget 内部 PDO 异常 |
| `cancelled_by_operator` | 被 cancel（status=skipped） |
| `target_drifted` | apply 前 re-resolve 与 start 快照不一致（item status=success，按最新 target 写库；run.drift_count+1） |
| `store_changed_concurrently` | CAS 失败：apply 时 osm_fans.store_id 已不等于 from_store_id（status=skipped） |
| `already_aligned` | resolve 出的 target == current store（status=skipped，对应 P2⑬） |

**约束**：
- 三张表均在 `database.osm_content` 库
- 主键 32 hex（`md5(uniqid())`）沿用现有风格
- 修复明细不加 FK 到 `osm_fans`（fans 物理删除时不级联）
- `target_source` 仅 `pos / fallback / skip` 三个值
- `idx_openid` 已删除（P3⑭：业务上少查，省空间），需要时通过 `openid + create_at` 走全表 OK
- `before_json` 用 LONGTEXT 防演进（P3⑮）

## 前端页面

**路径**：`src/xtviews/userManage/storeBindingRepair/index.vue`（4 个 `el-tabs`）

**路由**：`src/router/xtmodules/manage_user.js` 追加
```js
makeSubPage('userManage/storeBindingRepair/index', '修复门店绑定', false, {
  roles: ['userManage_storeBindingRepair']
}),
```

**角色 code 硬约定**（P2⑨）：`userManage_storeBindingRepair`。菜单 SQL 与 vue-element-admin 路由 `meta.roles` 必须用同一字符串，否则菜单挂上点进 401。

**菜单 SQL**（osm_content 库菜单表，由用户执行）：
```sql
-- 1. 先确认菜单表名（osm_content 库内，可能为 osm_menu / osm_admin_menu / 其他）
-- 2. 先查父节点 id：
--    SELECT id, name, path FROM <menu_table> WHERE path LIKE '/userManage%' AND parent IS NULL;
-- 3. 再 INSERT：
INSERT INTO `<menu_table>` (id, name, path, parent, ...)
VALUES (..., '修复门店绑定', '/userManage/storeBindingRepair/index',
        '<userManage parent id>', ...);
-- 角色挂载用户自处理
```

### Tab 1 — 问题门店配置

- 顶部：`[刷新规则识别]`（30s 限频）+ `[+ 手动追加门店]` + 关键字搜索
- 列表：`门店名 / counter_code / is_offline / source / 备注 / 操作`
- 批量操作：`[批量加入排除]`（运营把规则识别错误的门店踢出）
- 数据：`POST /repair/problemStoreList`、`/scanProblemStores`、`/addProblemStores`、`/excludeProblemStores`

### Tab 2 — 预览（自适应）

- 顶部：当前问题门店徽章 + `[刷新预览]` + 选项三选一（P2⑦合并）：
  - 「nonPosBehavior」单选：
    - `skip`（默认，对应 Q2=B）— 非 POS 不动
    - `allowlist`（对应 Q2=C 增量放行）— 仅勾选的非 POS 走 fallback
    - `all` — 所有非 POS 一律走 fallback
- 命中汇总：`总命中 N / POS 命中 / 非 POS / 目标门店 TopN 分布`
- 明细：
  - 总数 < 2000：全量明细，逐行勾选 / 反选
  - 总数 ≥ 2000：分页（200/页）+ 默认全选 + 反勾构成例外清单
- 字段：`openid 后4 / 手机脱敏 / 当前门店 / 建议目标门店 / 状态(POS/非POS)`
- `[下一步：执行]` → `POST /repair/start` 创建 run，切 Tab3

### Tab 3 — 执行

- **二次确认**：弹窗显示「即将修复 N 条用户门店绑定。POS 命中 M / fallback K。**此操作不可撤销**。」要求输入 `N` 严格匹配才能 enable `[开始执行]`
- 执行：前端循环 `POST /repair/runBatch { runId, batchSize: 200 }`
  - **轮询节奏**（P3⑰）：上一批响应回来后 +200ms idle 再发下一批，防死循环、给 RDS 喘口气
  - 每批返回 `done(含drift) / failed / skipped / drift / concurrent_skipped / remaining / batchErrors[]`
  - 进度条 + 失败计数 + drift 计数（提示性，不算异常）+ 当前批次显示
- `[暂停]`：前端停止下一批轮询；`[取消任务]`：`POST /repair/cancel { runId }`
  - 二段式 cancel（P1④）：cancel 仅设 `run.status='cancelling'`，下一次 runBatch 进入时把剩余 pending → skipped 后退出
- 完成态：
  - 全部成功 → `success`
  - 含 failed → `partial_failed`
  - drift_count > 0 且 drift_count / total > 5% → `success_with_drift`，UI 提示「N 条 item 在 apply 前漂移，已按最新解析写入 / 跳过」
  - 含 cancelled → `cancelled`
  - `[查看任务详情]` 跳 Tab4

### Tab 4 — 历史任务

- 列表筛选：日期范围（默认 30 天）/ 创建人 / 状态
- 列：`ID / 状态 / 创建时间 / 总/成功(含drift)/失败/跳过 / 创建人 / 操作`
- 详情抽屉：
  - Tab A 概览（任务头字段、问题门店、选项快照、drift_count、concurrent_skipped_count）
  - Tab B 异常明细（status IN failed/skipped 的 item；drift item 在 Tab A 单独筛选 `error_msg='target_drifted'` 列出，因为它们 status=success 已写库）+ `before_json` 查看按钮 + **before/after 对比抽屉**（P3⑲）
- `[重跑失败明细]`：`POST /repair/retryFailed { fromRunId }` 创建新 run
  - **problem_store_ids 来源**（P2⑩）：取**当前最新清单**（不拷 fromRun 快照），保持"重跑只针对失败用户但仍按当下问题门店配置"语义；前端在弹窗里显式提示当前清单与 fromRun 快照差异（如有）

## 后端接口

控制器：`application/api/controller/zfs/FansStoreRepair.php`（新增）

| Method | Path | 用途 | 关键入参 | 关键出参 |
|--------|------|------|----------|----------|
| POST | `/zfs/fans_store_repair/problemStoreList` | Tab1 列表 | `keyword?` | `list[]` |
| POST | `/zfs/fans_store_repair/scanProblemStores` | Tab1 规则识别 | - | `added, total` |
| POST | `/zfs/fans_store_repair/addProblemStores` | Tab1 追加 | `storeIds, note` | `added` |
| POST | `/zfs/fans_store_repair/excludeProblemStores` | Tab1 排除 | `ids` | `excluded` |
| POST | `/zfs/fans_store_repair/preview` | Tab2 预览 | `problemStoreIds, nonPosBehavior, currpage, pagesize` | `summary, list, hasMore` |
| POST | `/zfs/fans_store_repair/start` | Tab3 创建任务 | `problemStoreIds, nonPosBehavior, excludeOpenids, selectedNonPosOpenids` | `runId, total, pos, fallback, skipped` |
| POST | `/zfs/fans_store_repair/runBatch` | Tab3 跑一批 | `runId, batchSize` | `done, failed, skipped, drift, concurrent_skipped, remaining, batchErrors[]`（drift ⊆ done） |
| POST | `/zfs/fans_store_repair/cancel` | Tab3 取消 | `runId` | `status='cancelling' or 'cancelled'` |
| POST | `/zfs/fans_store_repair/runs` | Tab4 列表 | `dateRange, createBy, status, currpage, pagesize` | `list, total, pages` |
| POST | `/zfs/fans_store_repair/items` | Tab4 明细 | `runId, status?, currpage, pagesize` | `list, total, pages` |
| POST | `/zfs/fans_store_repair/retryFailed` | Tab4 重跑 | `fromRunId` | `runId, total` |

**鉴权**：沿用 admin token 中间件（与 `Fans::getPageList` 同模式）。

## Service 重构

### `FansStoreAlignService` 重构（抽双函数）

```php
class FansStoreAlignService
{
    /** 仅查不写：解析目标门店 */
    public static function resolveTarget(array $fans, array $opts = []): array
    // $opts: ['urlStoreId' => '', 'allowFallback' => true, 'skipEarlyExitOnPhysical' => false]
    // return: [
    //   'target' => storeRow|null,
    //   'source' => 'pos'|'url'|'fallback'|'none',
    //   'currentIsOffline' => '1'|'2'|null,
    //   'alreadyAligned' => bool   // P2⑬: target.id == current.store_id
    // ]
    // 内部 POS 查询补 ->order('id desc')->limit(1) (P2⑥)

    /** 仅写不查：把 target 落到 fans + 标签，CAS 防并发 */
    public static function applyTarget(array $fans, array $target, string $source, array $ctx = []): array
    // $ctx: [
    //   'skipTagUpsert' => false,
    //   'inTransaction' => false,
    //   'expectFromStoreId' => string  // P1③ CAS guard，传则 UPDATE WHERE store_id = ?
    // ]
    // return: [
    //   'changed' => bool,
    //   'casFailed' => bool,    // 影响行数 0 → true
    //   'before' => {            // P1①: 完整 rollback 快照
    //     fans: { store_id, cs_store, store_province, store_city, store_area,
    //             has_fans_tag_before, update_at_before },
    //     fans_tag: { op: 'insert'|'update'|'noop', id, user_tag_id_before },
    //     label_table: { id, number_of_people_before }
    //   },
    //   'after' => [...]
    // ]

    /** 老入口保持兼容 */
    public static function run($openid, $urlStoreId = '')
    // 内部改为：fetch fans → early-return on is_offline=1 → resolveTarget → applyTarget
    // 外部行为 0 影响
}
```

### `FansStoreRepairService` 新建（核心逻辑）

```php
class FansStoreRepairService
{
    private static $connKey = 'database.osm_content';

    // === Tab1 ===
    public static function listProblemStores($keyword = ''): array
    public static function scanProblemStores(): array  // 扫 osm_store WHERE is_offline != 1
    public static function addProblemStores($storeIds, $note, $createBy): array
    public static function excludeProblemStores($ids): array

    // === Tab2 ===  P1② 一次性 JOIN 出全量预览，禁 N+1
    public static function preview($problemStoreIds, $nonPosBehavior,
                                   $currpage, $pagesize): array
    // 1. 单 SQL JOIN（NEW P2 子查询去重 + NULL/空守卫，与 P2⑥ order id desc limit 1 语义对齐）：
    //    SELECT f.openid, f.phone, f.store_id AS from_store_id,
    //           bk.belong_counter_code,
    //           s.id AS pos_target_store_id, s.name AS pos_target_store_name
    //    FROM osm_fans f
    //    LEFT JOIN (
    //      SELECT mobile_phone,
    //             SUBSTRING_INDEX(GROUP_CONCAT(belong_counter_code ORDER BY id DESC), ',', 1)
    //               AS belong_counter_code
    //      FROM osm_bing_kun_user_info
    //      WHERE mobile_phone IS NOT NULL AND mobile_phone <> ''
    //      GROUP BY mobile_phone
    //    ) bk ON bk.mobile_phone = f.phone
    //         AND f.phone IS NOT NULL AND f.phone <> ''
    //    LEFT JOIN osm_store s
    //         ON s.counter_code = bk.belong_counter_code
    //        AND s.is_offline = 1
    //    WHERE f.store_id IN (?) AND f.del_flag = 0
    //    ORDER BY f.create_at DESC LIMIT ?, ?
    //    （子查询防 mobile_phone 重复行笛卡尔积；f.phone 空/NULL 守卫防空字符串自匹配）
    // 2. 同时 SELECT COUNT(*) 拿总数
    // 3. JOIN 命中 pos_target_store_id 非空 → POS 命中
    //    JOIN 失配 → nonPos，按 nonPosBehavior 决定 target：
    //       - 'skip'      → target=null target_source='skip'
    //       - 'allowlist' → target=null（运营在 UI 勾选触发 'fallback'）
    //       - 'all'       → target=fallback target_source='fallback'
    // 4. resolveTarget 不在 preview 内逐行调，只在 runBatch 单条 apply 前再 resolve（保最新一致性 + drift 检测）
    // 5. 区分 POS / nonPos 命中、统计 topTargets（GROUP BY pos_target_store_id）

    // === Tab3 ===
    public static function start($problemStoreIds, $nonPosBehavior, $excludeOpenids,
                                 $selectedNonPosOpenids, $createBy): string
    // 1. 重跑 preview 同款 JOIN 拿到完整候选集（不复用前端传回的预览结果）
    // 2. 创建 osm_fans_store_repair_run (status=draft)
    //    options_json = {nonPosBehavior, batchSize, problemStoreSnapshot:[...]}
    // 3. 落 osm_fans_store_repair_item (status=pending)
    //    每行写 from_store_id（start 快照）+ to_store_id（start resolve 结果）
    //    actual_from_store_id / actual_to_store_id 留空，apply 前再填
    //    excludeOpenids 直接落 status=skipped error_msg='excluded_by_operator'
    //    nonPosBehavior=allowlist 且 openid 不在 selectedNonPosOpenids → status=skipped error_msg='nonpos_not_allowlisted'

    public static function runBatch($runId, $batchSize): array
    // P1④ 二段式 cancel guard:
    // 0. SELECT run.status FOR UPDATE
    //    若 status='cancelling' → 把所有 status=pending UPDATE 为 skipped error_msg='cancelled_by_operator'
    //                          → run.status='cancelled' + finish_at, return {cancelled: true}
    //    若 status='cancelled'/终态 → return {finished: true}
    // 1. SELECT item WHERE run_id=? AND status=pending LIMIT batchSize
    // 2. run.status = running (idempotent)
    // 3. 逐 item:
    //    a. SELECT fans 行（拉 actual_from_store_id 快照）
    //       fans 不存在 → status=failed error_msg='fans_not_found'
    //    b. resolveTarget(fans, ['skipEarlyExitOnPhysical'=>true, 'allowFallback'=>...])  P1⑤ apply 前 re-resolve
    //       resolved.alreadyAligned=true → status=skipped error_msg='already_aligned'  P2⑬
    //       resolved.target.id != item.to_store_id → 标记 isDrifted=true（局部变量，不改 status）
    //                                                actual_to_store_id = resolved.target.id
    //                                                run.drift_count += 1
    //                                                error_msg='target_drifted'（审计 token，但 status 仍走成功路径）
    //                                                继续按 resolved.target apply
    //       NEW P1: drifted 不是独立 status —— item 仍 status=success，仅 run.drift_count 计数
    //    c. applyTarget(fans, target, source, ['expectFromStoreId' => actual_from_store_id])
    //       casFailed=true → status=skipped error_msg='store_changed_concurrently'
    //                       run.concurrent_skipped_count += 1
    //                       不写 before_json (没改库)
    //       PDO 异常       → status=failed error_msg='apply_pdo_exception:...'
    //       changed=true   → status=success + before_json (apply 返回的完整快照)
    //    d. UPDATE item ... WHERE id=? AND status='pending'  （CAS 防 cancel 中途改）
    // 4. 累计 run.done_count / failed_count / skipped_count / drift_count / concurrent_skipped_count
    // 5. 剩余 pending=0:
    //    failed=0 && drift_rate<=5%   → status=success
    //    failed=0 && drift_rate>5%    → status=success_with_drift
    //    failed>0                     → status=partial_failed
    //    + finish_at = now

    public static function cancel($runId): void
    // 仅设 run.status='cancelling'（不动 item，由下一次 runBatch 处理）  P1④

    // === Tab4 ===
    public static function listRuns($filters, $page): array
    public static function listItems($runId, $statusFilter, $page): array
    public static function retryFailed($fromRunId, $createBy): string
    // 1. SELECT item WHERE run_id=fromRunId AND status=failed
    //    （不拷 skipped — 运营有意排除；不拷 drifted — drifted 已 status=success 写过库）
    // 2. problem_store_ids = listProblemStores() 当前最新（P2⑩）
    // 3. 创建新 run + 拷 pending items（重置 actual_*、重置 to_store_id 为 null
    //    待 runBatch 时 resolveTarget 再算）
}
```

**事务粒度**：每条 item 独立事务（不整批 → 防一行死锁拖整批回滚）。失败行写 `status=failed` 后跳过下一行。

**CAS / 幂等**：
- `applyTarget` 内 UPDATE 用 `WHERE store_id = expectFromStoreId`（P1③）；**`expectFromStoreId` 缺省 = 不做 CAS，保留兼容老 `run($openid)` 入口**（NEW P3）
- `runBatch` item UPDATE 用 `WHERE id=? AND status='pending'`（P1④ 防 cancel 竞态）
- `runBatch` 之间用 `WHERE status=pending` 自然不重跑成功的；同 batch 前端串行（间隔 200ms）

**fallback 上限**（P3⑱）：单 run `target_source=fallback` 数 > 5000 → `start` 接口硬限拒绝。多 run 累加可绕过 — 这是预期（运营有意分批就该可以），不做跨 run 累计。

## 错误处理

### 失败定义（item 级 — 完整 token 表见 §数据模型 error_msg token 表）

| 场景 | item.status | error_msg token |
|------|-------------|-----------------|
| `osm_fans` 行被并发删除 | `failed` | `fans_not_found` |
| POS 命中但 `osm_store` 找不到 counter_code 实体店 | `failed` | `pos_store_unresolvable` |
| fallback 门店缺失 | `failed` | `fallback_store_missing`（整批中止，run=partial_failed） |
| `osm_fans_tag` 死锁 / 唯一键冲突 retry 失败 | `failed` | `tag_upsert_failed` |
| `osm_label_table` 计数行不存在 | `success` | (warn 日志，主流程不阻塞) |
| `applyTarget` PDO 异常 | `failed` | `apply_pdo_exception:<msg>` |
| 运营 cancel 后剩余 pending | `skipped` | `cancelled_by_operator` |
| apply 前 re-resolve 出 target == current | `skipped` | `already_aligned`（P2⑬） |
| apply 时 osm_fans.store_id 已被在途登录改 | `skipped` | `store_changed_concurrently`（P1③ CAS） |
| apply 前 re-resolve target 与 start 快照不一致 | `success` | `target_drifted`（仍按最新 target 写库，run.drift_count+1；item 不独立 drifted 状态） |
| start 时被运营反勾 | `skipped` | `excluded_by_operator` |
| nonPosBehavior=allowlist 但未被勾选 | `skipped` | `nonpos_not_allowlisted` |

### 任务级状态机

```
                ┌─────── cancel API ────────┐
                │                            │
draft (start)──┴──────────────┐              ▼
  │                            │         cancelling
  ▼ 第一次 runBatch             │              │
running ────── cancel API ─────┘              │
  │                                           ▼ 下一次 runBatch 进入
  │                                       pending → skipped
  │                                           │
  │                                           ▼
  │                                       cancelled (终态)
  │
  ├─ 全部 item 终态 + failed=0 + drift/total<=5% ──→ success
  ├─ 全部 item 终态 + failed=0 + drift/total >5% ──→ success_with_drift
  └─ 全部 item 终态 + failed>0                   ──→ partial_failed
```

NEW P3 边界：`draft` 状态（start 创建后未跑过 runBatch）也允许 cancel — `cancel` 接口对 `status IN (draft, running)` 都生效设置为 `cancelling`，下次 runBatch 进入或运营手动调 `runBatch` 一次驱动状态机推进到 `cancelled`；若 draft 状态下永远不再触发 runBatch，可由 Tab4 提供"强制清理 draft 任务"入口手动推进（实现优先级低，初版可不做）。

终态不变量：
`success_count + failed_count + skipped_count == total_count`

其中 `success_count = done_count`（drifted item 也归入 done_count，不另起计数）。`drift_count` 与 `concurrent_skipped_count` 是审计计数器：
- `drift_count` ⊆ `success_count`（drifted item 已成功写库）
- `concurrent_skipped_count` ⊆ `skipped_count`（CAS 失败的 item 走 skipped）

不参与上述等式。

### 边界与防误用

- `[刷新规则识别]` 30 秒限频（P2⑧ 实现机制硬约定）：
  - 后端用 **Redis** key `repair:scan:lock:<adminUserId>` SET NX EX 30 实现（OSM2 PHP 已接 Redis）
  - 前端 sessionStorage 仅 advisory 提示（防误点）
- 预览结果 10 分钟后失效（P2⑧）：
  - 前端 `previewedAt` timestamp，> 600s 时 `[下一步：执行]` disabled，提示重跑预览
  - **不依赖**前端 — `start` 接口内重新跑 preview JOIN 拿当下候选集（前端传回的勾选状态作为筛选依据，但 from_store_id / to_store_id 以 start 时的 JOIN 为准）
- 同 admin user 同时只能有 1 个 `draft / running / cancelling` 任务
- 单 run `target_source=fallback` 数 > 5000 时拒绝创建（P3⑱ 硬限单 run，多 run 累加不阻断）
- 登录路径不变：刚批量修到 fallback 的非 POS 用户下次登录可能被自动改回 — 这是预期行为
- 03:00 ~ 03:05 Java 服务 cron 重启窗口，前端 advisory 提示，不强制阻断

### 日志

- `runBatch` 异常 + cancel 操作 → `think\Log` 通道 `repair`
- `error_msg` 不写敏感信息，手机号脱敏 `138****7821`

## 测试策略

OSM2 PHP 项目无 PHPUnit 基础设施，采用三层验证：

### 静态对照（PR 提交前）

老入口 `FansStoreAlignService::run()` 重构前后对**同一 openid** 的 fans 表 5 件套写入、fans_tag upsert、label_table 计数变化、事务边界**逐字段比对**完全一致。

### 影子环境演练（提测前）

- 真实问题门店 2 个，`preview` 命中数 vs 手工 SQL `SELECT COUNT(*) FROM osm_fans WHERE store_id IN (...)` 对账
- `start` 创建 run，`runBatch` 跑前 10 条 → 校对 5 件套写入 + tag upsert + before_json 完整性
- `cancel` 验证 pending → skipped、运行中 item 不被中断

### 灰度上线

- 第一次 `total ≤ 50`，运营 + PM 共同 review 10 个 before/after
- 通过后 ≤ 500
- 通过后无上限（fallback 上限 5000 仍受控）

### 回归点

| 项 | 验证方法 |
|----|----------|
| 小程序登录门店校正不变（无问题门店用户） | 取一个无问题门店的用户登录 → fans.store_id 不被影响 |
| **小程序登录门店校正不变（在问题门店用户）** P2⑫ | 取一个 fans.store_id IN 问题门店 的用户登录 → 触发 `FansStoreAlignService::run` 早退/解析逻辑与 batch 路径行为不同（登录仍含 is_offline=1 早退），登录路径不应受 batch 路径 `skipEarlyExitOnPhysical=true` 影响 |
| 用户列表 createAt 时间筛选 | 之前修复仍工作（已验收） |
| 标签 IS_SINGLE 模式 | 同 openid 重复 apply 两次，fans_tag 仅 1 条 |
| label_table 计数 | 1000 条修复后「有门店」标签计数正确 |
| **CAS 防并发（P1③）** | 模拟用户在 start 后、runBatch 前主动登录触发 store_id 变更 → batch 应跳过该 item 标 `store_changed_concurrently` |
| **二段式 cancel（P1④）** | 在 runBatch 进行中调 cancel → run.status='cancelling'，下一批进入时把剩余 pending 改 skipped 后退出，正在跑的批次不被强中断 |
| **drift 检测（P1⑤）** | 模拟 start → runBatch 之间问题门店清单变更/POS 数据变化 → batch re-resolve 出与 start 快照不一致 → item.status=`success`（按最新 target 写库）+ error_msg=`target_drifted`，run.drift_count+1；drift_count/total > 5% → run.status='success_with_drift' |
| **rollback 完整性（P1①）** | 跑 1 条 success item → 用 before_json 手写 SQL 还原 → fans 5件套+has_fans_tag+update_at + fans_tag 行（视 op insert/update/noop）+ label_table 计数完全恢复初始 |

## 工作量估

| 角色 | 内容 | 估时 |
|------|------|------|
| OSM2 #07 远程 PHP TP5 | `FansStoreAlignService` 重构（含 CAS / drift / rollback 快照）+ `FansStoreRepairService` 新建（含二段式 cancel / preview JOIN）+ `FansStoreRepair` 控制器 + 3 张表 SQL | 2.0 天 |
| OSM2 #06 Vue2 后台 | `storeBindingRepair/index.vue` 4 Tab 页 + 路由（含 role meta）+ API 客户端 + before/after 对比抽屉 | 1.5 天 |
| OSM2 #01 PM | 影子演练 + 灰度跟进 + P1 5 项验收用例 | 1.0 天 |
| **总计** | | **≈ 4.5 天 1 人**（review 后从 3.5 上调） |

## 上线步骤

1. 建表 SQL（3 张新表）→ 用户执行
2. 菜单 SQL → 用户执行
3. PHP 改动部署到 mrzz.osmyxy.com
4. Vue 改动部署到 `/data/www/admin`
5. 灰度演练 ≤ 50 → 放开 ≤ 500 → 无上限
6. 关联 OSM2 issue（issue 编号待开）跟踪进度

## 不做的事（YAGNI）

- 不做 UI 撤销按钮（Q7=C，仅快照审计）
- 不做异步任务队列 / cron 接管（Q4=D 同步分批已够用）
- 不做权限审批流（运营即时执行，事后审计代替事前审批）
- 不做定时自动修复（运营触发即可，自动会失控）
- 不做跨库 join（三张新表都在 osm_content 同库）
- 不做撤销恢复后的 osm_store 白名单标记（Q7 已否决路径 D）

---

## 附录 A：Review 修正清单（2026-05-06 二审）

### P1 致命（设计层补正）

| # | 问题 | 修正落点 |
|---|------|----------|
| ① | before_json 不够回滚（缺 has_fans_tag/update_at/fans_tag.op） | §数据模型 before_json 结构、回归点表 P1① |
| ② | preview 必走 JOIN，禁 N+1 | §Service `preview()` 注释、关键不变量 |
| ③ | runBatch UPDATE 无 CAS，可覆盖在途登录 | applyTarget 加 `expectFromStoreId` ctx；`store_changed_concurrently` token；新增 `actual_from_store_id` 列；回归点 P1③ |
| ④ | cancel 与 runBatch 竞态 | 二段式 cancel（cancelling → 下一 batch 处理）；run 状态 5=cancelling；item UPDATE 加 status=pending CAS；回归点 P1④ |
| ⑤ | start vs runBatch 双重 resolve 语义 | 选定"start 固化 + runBatch re-resolve 验证"；item 加 `actual_to_store_id`；run 加 `drift_count`；状态 6=success_with_drift；~~item 状态 4=drifted~~（被 ⑳ 推翻：drifted item 仍 status=success）；回归点 P1⑤ |

### P2 中危（设计层补正）

| # | 问题 | 修正落点 |
|---|------|----------|
| ⑥ | POS 表 mobile_phone 重复行 | resolveTarget 注释加 `->order('id desc')->limit(1)` |
| ⑦ | nonPos 双参数冗余 | 合并为 `nonPosBehavior: 'skip'/'allowlist'/'all'` |
| ⑧ | 30s 限频 / 10min 失效 实现机制 | Redis SET NX EX 30；start 接口重跑 preview JOIN 不依赖前端缓存 |
| ⑨ | 角色 code 硬约定 | `userManage_storeBindingRepair`，路由 meta + 菜单 SQL 同字符串 |
| ⑩ | retryFailed problem_store_ids 来源 | 取当前最新清单（不拷 fromRun 快照），UI 显式提示差异 |
| ⑪ | from_store_id 时机 | 存两份：`from_store_id`（start）+ `actual_from_store_id`（apply 前） |
| ⑫ | 测试缺"问题门店登录"路径 | 回归点表新增 P2⑫ 行 |
| ⑬ | POS 命中 target == current 静默 noop | resolveTarget 返回 `alreadyAligned`；item 标 `skipped/already_aligned` |

### P3 小问题

| # | 问题 | 修正落点 |
|---|------|----------|
| ⑭ | idx_openid 业务少查 | 已删除该索引 |
| ⑮ | before_json 改 LONGTEXT | 已改 |
| ⑯ | options_json schema | 列出 `{nonPosBehavior, batchSize, includeFallbackForNonPos, problemStoreSnapshot[]}` |
| ⑰ | 前端轮询间隔 | 上批响应 + 200ms idle |
| ⑱ | fallback 5000 上限语义 | 硬限单 run，多 run 累加是预期 |
| ⑲ | Tab4 before/after 对比抽屉 | 已加（详情抽屉 Tab B） |

### 三审遗留（用户二次 review 发现，2026-05-06 二审）

| # | 问题 | 修正落点 |
|---|------|----------|
| ⑳ NEW P1 | drifted 状态机自相矛盾（独立 status 4 vs 子集计数） | 选定方案 A：删除 item.status=4=drifted；drifted item 仍 status=success，仅 run.drift_count 计数；error_msg=`target_drifted` 用作审计 token；line 142 注释、Service 注释、错误表、状态机不变量等式、Tab3/Tab4 字段、回归点 P1⑤ 全部对齐 |
| ㉑ NEW P2 | preview JOIN 笛卡尔积放大 | preview SQL 改子查询去重（GROUP BY mobile_phone + SUBSTRING_INDEX 取最新 belong_counter_code）+ f.phone 空/NULL 守卫，与 P2⑥ `order id desc limit 1` 语义对齐 |
| ㉒ NEW P3 | applyTarget 老入口兼容性 + draft cancel 边界 | (a) `expectFromStoreId` 缺省 = 不做 CAS（保留兼容老 `run($openid)` 入口），CAS / 幂等段补一行；(b) 状态机图加 `draft → cancelling` 边，附文字描述 draft 也允许 cancel |
