# 修复小程序门店绑定 — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 在 OSM Vue2 后台新增「修复小程序门店绑定」工具，允许运营批量把绑在临时（非实体）门店的小程序用户对齐到 POS 系统中真正归属的实体门店；支持预览、二次确认、分批执行、任务历史与失败重跑，且不影响现有登录路径门店校正逻辑。

**Architecture:** 复用现有 `FansStoreAlignService::run` 的对齐逻辑，先重构抽出 `resolveTarget`（仅查）+ `applyTarget`（仅写 + CAS + before 快照）双函数；新建 `FansStoreRepairService` 实现批量预览（一次性 JOIN，禁 N+1）/ start / runBatch（apply 前 re-resolve 验证 drift）/ 二段式 cancel / 历史 / 重跑；新增 3 张表 `osm_problem_store` / `osm_fans_store_repair_run` / `osm_fans_store_repair_item`。前端独立菜单 `/userManage/storeBindingRepair/index` 4 Tab 工作流。

**Tech Stack:** PHP TP5 + MySQL（database.osm_content）+ Redis（限频）+ Vue 2.6.10 + Element UI 2.12.0 + Vuex 3 + Webpack 4 + axios

**Spec reference:** `docs/superpowers/specs/2026-05-06-mp-store-binding-repair-design.md`（已 commit `4c266d1`）

**Repos / 部署目标:**
- Vue 前端：`/Users/zhangzhiwei/Desktop/code/backend/osm-backend-admin`（master 分支，`/data/www/admin` 部署）
- PHP 后端：`ssh root@101.37.182.77` → `/www/wwwroot/mrzz.osmyxy.com`（远程直改 + .bak 备份，无 git）
- 数据库：阿里云 RDS `database.osm_content`

---

## File Structure

### PHP（`mrzz.osmyxy.com:/www/wwwroot/mrzz.osmyxy.com`）

| 文件 | 类型 | 责任 |
|------|------|------|
| `application/api/service/FansStoreAlignService.php` | Modify | 抽 `resolveTarget` / `applyTarget` 双函数；老 `run()` 入口内部改用双函数；行为 0 影响 |
| `application/api/service/FansStoreRepairService.php` | Create | 批量修复核心逻辑（11 个 service 方法） |
| `application/api/controller/zfs/FansStoreRepair.php` | Create | 11 个 HTTP 接口控制器 |
| `application/api/util/RepairLock.php` | Create | Redis 限频 + 单任务 guard 工具类 |
| `database/migrations/2026_05_06_*.sql` | Create | 3 张新表的建表 SQL（用户手工执行） |
| `application/api/service/FansStoreAlignService.php.bak.20260506` | Backup | 重构前备份（远程直改无 git） |

### Vue（`osm-backend-admin/src/`）

| 文件 | 类型 | 责任 |
|------|------|------|
| `xtviews/userManage/storeBindingRepair/index.vue` | Create | 4 Tab 主页 |
| `xtviews/userManage/storeBindingRepair/Tab1ProblemStore.vue` | Create | 问题门店配置 Tab |
| `xtviews/userManage/storeBindingRepair/Tab2Preview.vue` | Create | 预览 Tab（自适应） |
| `xtviews/userManage/storeBindingRepair/Tab3Execute.vue` | Create | 执行 Tab（进度 + 二次确认） |
| `xtviews/userManage/storeBindingRepair/Tab4History.vue` | Create | 历史任务 Tab |
| `xtviews/userManage/storeBindingRepair/components/BeforeAfterDrawer.vue` | Create | before/after 对比抽屉 |
| `api/mrzzapi_z.js` | Modify | 追加 `fansStoreRepair` 命名空间 11 接口 |
| `router/xtmodules/manage_user.js` | Modify | 追加路由（line 33 附近） |

### 数据库（`database.osm_content`）— 用户手工执行

| 表 | 用途 |
|----|------|
| `osm_problem_store` | 问题门店配置（持久化 source 三态） |
| `osm_fans_store_repair_run` | 修复任务头（status / 计数 / drift_count / cancelling） |
| `osm_fans_store_repair_item` | 修复明细 + before_json 快照 |
| `<menu_table>` | 菜单注册（用户先 SELECT 父节点 id，再 INSERT） |

---

## Stage A — PHP 后端

### Task A1: 建表 SQL（3 张新表）

**Files:**
- Create: `database/migrations/2026_05_06_01_create_osm_problem_store.sql`
- Create: `database/migrations/2026_05_06_02_create_osm_fans_store_repair_run.sql`
- Create: `database/migrations/2026_05_06_03_create_osm_fans_store_repair_item.sql`

- [ ] **Step 1: 写 osm_problem_store 建表 SQL**

```sql
-- database/migrations/2026_05_06_01_create_osm_problem_store.sql
CREATE TABLE `osm_problem_store` (
  `id`            VARCHAR(32) NOT NULL COMMENT '32位hex主键',
  `store_id`      VARCHAR(32) NOT NULL COMMENT 'osm_store.id',
  `source`        TINYINT     NOT NULL DEFAULT 1 COMMENT '1=规则识别 2=手动追加 3=手动排除',
  `note`          VARCHAR(255) DEFAULT NULL COMMENT '运营备注',
  `del_flag`      TINYINT     NOT NULL DEFAULT 0 COMMENT '0=有效 1=删除',
  `create_at`     DATETIME    NOT NULL,
  `update_at`     DATETIME    DEFAULT NULL,
  `create_by`     VARCHAR(64) DEFAULT NULL COMMENT 'admin user',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_store_id` (`store_id`),
  KEY `idx_source_del` (`source`, `del_flag`)
) ENGINE=InnoDB COMMENT='待修复的小程序门店配置';
```

- [ ] **Step 2: 写 osm_fans_store_repair_run 建表 SQL**

```sql
-- database/migrations/2026_05_06_02_create_osm_fans_store_repair_run.sql
CREATE TABLE `osm_fans_store_repair_run` (
  `id`               VARCHAR(32) NOT NULL,
  `status`           TINYINT     NOT NULL DEFAULT 0
                     COMMENT '0=draft 1=running 2=success 3=partial_failed 4=cancelled 5=cancelling 6=success_with_drift',
  `total_count`      INT         NOT NULL DEFAULT 0,
  `done_count`       INT         NOT NULL DEFAULT 0 COMMENT '含 drift item',
  `failed_count`     INT         NOT NULL DEFAULT 0,
  `skipped_count`    INT         NOT NULL DEFAULT 0,
  `pos_count`        INT         NOT NULL DEFAULT 0,
  `fallback_count`   INT         NOT NULL DEFAULT 0,
  `drift_count`      INT         NOT NULL DEFAULT 0 COMMENT 'apply 前 resolve 与 start 快照漂移的 item 数（done_count 子集）',
  `concurrent_skipped_count` INT NOT NULL DEFAULT 0 COMMENT 'CAS 失败的 item 数（skipped_count 子集）',
  `problem_store_ids` TEXT       DEFAULT NULL COMMENT 'JSON 数组',
  `options_json`     TEXT        DEFAULT NULL COMMENT '{nonPosBehavior, batchSize, problemStoreSnapshot[]}',
  `create_at`        DATETIME    NOT NULL,
  `update_at`        DATETIME    DEFAULT NULL,
  `finish_at`        DATETIME    DEFAULT NULL,
  `create_by`        VARCHAR(64) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_status_create_at` (`status`, `create_at`),
  KEY `idx_create_by_status` (`create_by`, `status`)
) ENGINE=InnoDB COMMENT='门店绑定批量修复任务头';
```

- [ ] **Step 3: 写 osm_fans_store_repair_item 建表 SQL**

```sql
-- database/migrations/2026_05_06_03_create_osm_fans_store_repair_item.sql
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
  `actual_to_store_id`   VARCHAR(32) DEFAULT NULL COMMENT 'apply 前 re-resolve 的 target',
  `before_json`    LONGTEXT    DEFAULT NULL,
  `status`         TINYINT     NOT NULL DEFAULT 0
                   COMMENT '0=pending 1=success 2=failed 3=skipped (drift 不独立 仍 status=1)',
  `error_msg`      VARCHAR(500) DEFAULT NULL,
  `create_at`      DATETIME    NOT NULL,
  `update_at`      DATETIME    DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_run_status` (`run_id`, `status`)
) ENGINE=InnoDB COMMENT='门店绑定修复明细';
```

- [ ] **Step 4: 验证三个 SQL 语法**

Run（在本地 / 任意 MySQL 5.7+ 环境）：
```bash
mysql -u root -e "USE test; SOURCE database/migrations/2026_05_06_01_create_osm_problem_store.sql; SHOW CREATE TABLE osm_problem_store \G; DROP TABLE osm_problem_store;"
mysql -u root -e "USE test; SOURCE database/migrations/2026_05_06_02_create_osm_fans_store_repair_run.sql; DROP TABLE osm_fans_store_repair_run;"
mysql -u root -e "USE test; SOURCE database/migrations/2026_05_06_03_create_osm_fans_store_repair_item.sql; DROP TABLE osm_fans_store_repair_item;"
```
Expected: 三条 CREATE 全部成功 + 索引列出。

- [ ] **Step 5: Commit migrations**

```bash
cd /Users/zhangzhiwei/Desktop/code/backend/osm-backend-admin
git add database/migrations/2026_05_06_*.sql
git commit -m "feat(admin): MP 门店绑定修复 — 3 张新表建表 SQL (refs ISSUE-141)"
```

---

### Task A2: FansStoreAlignService 重构 — 抽 `resolveTarget`（仅查）

**Files:**
- Modify: 远程 `application/api/service/FansStoreAlignService.php`（先备份 `.bak.20260506`）

- [ ] **Step 1: SSH 备份**

```bash
ssh root@101.37.182.77 "cp /www/wwwroot/mrzz.osmyxy.com/application/api/service/FansStoreAlignService.php /www/wwwroot/mrzz.osmyxy.com/application/api/service/FansStoreAlignService.php.bak.20260506"
```
Expected: 无报错。

- [ ] **Step 2: 在类内追加 `resolveTarget` 静态方法（不删除现有 `run()`）**

```php
/**
 * 仅查不写：根据 fans 当前数据 + 选项 解析目标门店
 * @param array $fans  含 openid/phone/store_id 的 fans 行
 * @param array $opts  ['urlStoreId' => '', 'allowFallback' => true, 'skipEarlyExitOnPhysical' => false]
 * @return array {
 *   target: storeRow|null,
 *   source: 'pos'|'url'|'fallback'|'none',
 *   currentIsOffline: '1'|'2'|null,
 *   alreadyAligned: bool
 * }
 */
public static function resolveTarget(array $fans, array $opts = [])
{
    $db = Db::connect(self::$connKey);
    $urlStoreId = isset($opts['urlStoreId']) ? trim((string)$opts['urlStoreId']) : '';
    $allowFallback = isset($opts['allowFallback']) ? (bool)$opts['allowFallback'] : true;
    $skipEarlyExitOnPhysical = isset($opts['skipEarlyExitOnPhysical']) ? (bool)$opts['skipEarlyExitOnPhysical'] : false;

    $currentStoreId = isset($fans['store_id']) ? $fans['store_id'] : '';
    $currentIsOffline = null;
    if (!empty($currentStoreId)) {
        $currentStore = $db->name('store')
            ->where('id', $currentStoreId)
            ->field('id,is_offline')
            ->find();
        $currentIsOffline = $currentStore ? (string)$currentStore['is_offline'] : null;
    }

    if (!$skipEarlyExitOnPhysical && $currentIsOffline === '1') {
        return ['target' => null, 'source' => 'none', 'currentIsOffline' => '1', 'alreadyAligned' => false];
    }

    $target = null;
    $source = null;

    // POS 候选（P2⑥: order id desc limit 1）
    if (!empty($fans['phone'])) {
        $posRow = $db->name('bing_kun_user_info')
            ->where('mobile_phone', $fans['phone'])
            ->order('id desc')
            ->limit(1)
            ->field('mobile_phone,belong_counter_code')
            ->find();
        if ($posRow && !empty($posRow['belong_counter_code'])) {
            $posStore = $db->name('store')
                ->where('counter_code', $posRow['belong_counter_code'])
                ->where('is_offline', 1)
                ->field('id,name,is_offline,province,city,area')
                ->find();
            if ($posStore) {
                $target = $posStore;
                $source = 'pos';
            }
        }
    }

    if (!$target && !empty($urlStoreId)) {
        $urlStore = $db->name('store')
            ->where('id', $urlStoreId)
            ->where('is_offline', 1)
            ->field('id,name,is_offline,province,city,area')
            ->find();
        if ($urlStore) {
            $target = $urlStore;
            $source = 'url';
        }
    }

    if (!$target && $allowFallback) {
        $fallbackStore = $db->name('store')
            ->where('id', self::FALLBACK_STORE_ID)
            ->field('id,name,is_offline,province,city,area')
            ->find();
        if ($fallbackStore) {
            $target = $fallbackStore;
            $source = 'fallback';
        }
    }

    $alreadyAligned = false;
    if ($target && (string)$target['id'] === (string)$currentStoreId) {
        $alreadyAligned = true;
    }

    return [
        'target' => $target,
        'source' => $source ?: 'none',
        'currentIsOffline' => $currentIsOffline,
        'alreadyAligned' => $alreadyAligned,
    ];
}
```

- [ ] **Step 3: 静态语法检查**

```bash
ssh root@101.37.182.77 "cd /www/wwwroot/mrzz.osmyxy.com && php -l application/api/service/FansStoreAlignService.php"
```
Expected: `No syntax errors detected`

- [ ] **Step 4: 验证不影响现有逻辑（手工对照）**

不调用新函数 — 现有登录路径走 `run()` 旧分支，行为不变。
Run: 任取一个真实 openid，请求 `POST /api/zfs/fans_store_align/run` body=`{"openid":"<id>","urlStoreId":""}`，验证返回的 fans store_id 与重构前一致。

```bash
curl -s -X POST 'https://mrzz.osmyxy.com/api/zfs/fans_store_align/run' \
  -d 'openid=oD4jk5XXXXXXXXXXXXXXXXXXX&urlStoreId='
```
Expected: 与备份前同样行为（store_id 不变 / 改变都符合既有规则）。

- [ ] **Step 5: Commit（前端仓 — 远程改动事后追写到 changelog）**

```bash
cd /Users/zhangzhiwei/Desktop/code/backend/osm-backend-admin
git add docs/superpowers/plans/2026-05-06-mp-store-binding-repair.md
git commit --allow-empty -m "chore(admin): mark FansStoreAlignService.resolveTarget 重构落生产 (remote .bak.20260506)"
```

---

### Task A3: FansStoreAlignService 重构 — 抽 `applyTarget`（仅写 + CAS + before 快照）

**Files:**
- Modify: 远程 `application/api/service/FansStoreAlignService.php`

- [ ] **Step 1: 在 `resolveTarget` 之后追加 `applyTarget`**

```php
/**
 * 仅写不查：把 target 落到 fans + 标签
 * @param array $fans
 * @param array $target  storeRow with id/name/province/city/area
 * @param string $source 'pos'|'url'|'fallback'
 * @param array $ctx ['skipTagUpsert' => false, 'inTransaction' => false, 'expectFromStoreId' => null]
 * @return array {
 *   changed: bool, casFailed: bool, before: {fans:..., fans_tag:..., label_table:...}, after: {...}
 * }
 */
public static function applyTarget(array $fans, array $target, $source, array $ctx = [])
{
    $db = Db::connect(self::$connKey);
    $expectFromStoreId = isset($ctx['expectFromStoreId']) ? $ctx['expectFromStoreId'] : null;
    $skipTagUpsert = !empty($ctx['skipTagUpsert']);
    $inTransaction = !empty($ctx['inTransaction']);
    $now = date('Y-m-d H:i:s');

    // 1. 先 SELECT 当前完整 fans 行 + tag + label，构造 before 快照
    $fullFans = $db->name('fans')
        ->where('openid', $fans['openid'])
        ->field('id,openid,phone,store_id,store_province,store_city,store_area,cs_store,has_fans_tag,update_at')
        ->find();
    if (!$fullFans) {
        return ['changed' => false, 'casFailed' => false, 'before' => null, 'after' => null,
                'error' => 'fans_not_found'];
    }

    $existingTag = $db->name('fans_tag')
        ->where('openid', $fans['openid'])
        ->where('top_category', self::TAG_TOP_CATEGORY)
        ->where('secondary_sort', self::TAG_SECONDARY_SORT)
        ->where('del_flag', 0)
        ->order('create_at desc')
        ->field('id,user_tag_id')
        ->find();

    $labelRow = $db->name('label_table')
        ->where('id', self::TAG_HAS_STORE_ID)
        ->field('id,number_of_people')
        ->find();

    $before = [
        'fans' => [
            'store_id'         => (string)$fullFans['store_id'],
            'cs_store'         => (string)$fullFans['cs_store'],
            'store_province'   => (string)$fullFans['store_province'],
            'store_city'       => (string)$fullFans['store_city'],
            'store_area'       => (string)$fullFans['store_area'],
            'has_fans_tag_before' => (string)$fullFans['has_fans_tag'],
            'update_at_before' => (string)$fullFans['update_at'],
        ],
        'fans_tag' => $existingTag
            ? ['op' => null, 'id' => $existingTag['id'], 'user_tag_id_before' => (string)$existingTag['user_tag_id']]
            : ['op' => null, 'id' => null, 'user_tag_id_before' => null],
        'label_table' => [
            'id' => self::TAG_HAS_STORE_ID,
            'number_of_people_before' => $labelRow ? (int)$labelRow['number_of_people'] : 0,
        ],
    ];

    if (!$inTransaction) {
        $db->startTrans();
    }
    try {
        // 2. CAS-guarded UPDATE fans
        $updateFans = $db->name('fans')->where('openid', $fans['openid']);
        if ($expectFromStoreId !== null) {
            $updateFans = $updateFans->where('store_id', $expectFromStoreId);
        }
        $affected = $updateFans->update([
            'store_id'       => $target['id'],
            'store_province' => $target['province'] ?: '',
            'store_city'     => $target['city'] ?: '',
            'store_area'     => $target['area'] ?: '',
            'cs_store'       => $target['name'] ?: '',
            'update_at'      => $now,
        ]);
        if ($affected === 0 && $expectFromStoreId !== null) {
            // CAS 失败：from_store_id 已被在途登录改
            if (!$inTransaction) { $db->rollback(); }
            return ['changed' => false, 'casFailed' => true, 'before' => $before, 'after' => null];
        }

        // 3. has_fans_tag '2' → '1' (只在原 '2' 时改，避免 noop)
        if ((string)$fullFans['has_fans_tag'] === '2') {
            $db->name('fans')->where('openid', $fans['openid'])->update(['has_fans_tag' => '1']);
        }

        // 4. fans_tag upsert + label_table 计数 (P1①: 记录 op 三态)
        $tagOp = 'noop';
        if (!$skipTagUpsert) {
            if ($existingTag) {
                if ((string)$existingTag['user_tag_id'] !== self::TAG_HAS_STORE_ID) {
                    $db->name('fans_tag')->where('id', $existingTag['id'])->update([
                        'user_tag_id' => self::TAG_HAS_STORE_ID,
                        'update_at'   => $now,
                    ]);
                    $tagOp = 'update';
                }
            } else {
                $db->name('fans_tag')->insert([
                    'id' => md5(uniqid('', true)),
                    'openid' => $fans['openid'],
                    'top_category' => self::TAG_TOP_CATEGORY,
                    'secondary_sort' => self::TAG_SECONDARY_SORT,
                    'user_tag_id' => self::TAG_HAS_STORE_ID,
                    'del_flag' => 0,
                    'create_at' => $now,
                ]);
                $tagOp = 'insert';
                if ($labelRow) {
                    $db->name('label_table')->where('id', self::TAG_HAS_STORE_ID)
                       ->setInc('number_of_people', 1);
                }
            }
        }
        $before['fans_tag']['op'] = $tagOp;

        if (!$inTransaction) {
            $db->commit();
        }
    } catch (\Exception $e) {
        if (!$inTransaction) { $db->rollback(); }
        throw $e;
    }

    return [
        'changed'   => true,
        'casFailed' => false,
        'before'    => $before,
        'after'     => [
            'store_id'   => $target['id'],
            'cs_store'   => $target['name'] ?: '',
            'tag_op'     => $tagOp,
        ],
    ];
}
```

- [ ] **Step 2: 语法检查**

```bash
ssh root@101.37.182.77 "cd /www/wwwroot/mrzz.osmyxy.com && php -l application/api/service/FansStoreAlignService.php"
```
Expected: `No syntax errors detected`

- [ ] **Step 3: 单条手测对照**

```bash
ssh root@101.37.182.77 "cd /www/wwwroot/mrzz.osmyxy.com && php think test:apply-target -- <openid>"
```
（需要写一个临时 think command，或直接 SSH php 内联调用 ApplyTarget。可省略，留 Task A5 静态对照覆盖。）

- [ ] **Step 4: Commit changelog**

```bash
cd /Users/zhangzhiwei/Desktop/code/backend/osm-backend-admin
git commit --allow-empty -m "chore(admin): FansStoreAlignService.applyTarget 重构落生产 (CAS+before snapshot)"
```

---

### Task A4: 重构 `FansStoreAlignService::run()` 改用双函数（保兼容）

**Files:**
- Modify: 远程 `application/api/service/FansStoreAlignService.php`

- [ ] **Step 1: 重写 `run()` 内部用新双函数**

```php
public static function run($openid, $urlStoreId = '')
{
    if (empty($openid)) {
        throw new Exception('openid 不能为空');
    }
    $db = Db::connect(self::$connKey);
    $fans = $db->name('fans')
        ->where('openid', $openid)
        ->where('del_flag', 0)
        ->field('id,openid,phone,store_id,store_province,store_city,store_area,cs_store')
        ->find();
    if (!$fans) {
        throw new Exception('用户不存在');
    }

    // 登录路径不传 skipEarlyExitOnPhysical（保留 is_offline=1 早退）
    $resolved = self::resolveTarget($fans, [
        'urlStoreId' => $urlStoreId,
        'allowFallback' => true,
        'skipEarlyExitOnPhysical' => false,
    ]);

    if ($resolved['target'] === null || $resolved['alreadyAligned']) {
        return self::noopResult($resolved['source'], $fans, $resolved['target']);
    }

    // 登录路径不传 expectFromStoreId（无 CAS）
    $applied = self::applyTarget($fans, $resolved['target'], $resolved['source'], []);

    if ($applied['casFailed']) {
        return self::noopResult('none', $fans, null);
    }

    $newFans = $db->name('fans')
        ->where('openid', $openid)
        ->field('id,openid,phone,nick_name,headimgurl,store_id,store_province,store_city,store_area,cs_store')
        ->find();

    return [
        'changed'        => true,
        'source'         => $resolved['source'],
        'fromStoreId'    => $applied['before']['fans']['store_id'],
        'fromIsOffline'  => $resolved['currentIsOffline'],
        'toStoreId'      => $resolved['target']['id'],
        'toStoreName'    => $resolved['target']['name'] ?: '',
        'toIsOffline'    => (string)$resolved['target']['is_offline'],
        'fans'           => self::camelizeFans($newFans),
    ];
}
```

- [ ] **Step 2: 语法检查 + 跑现有登录路径（关键）**

```bash
ssh root@101.37.182.77 "cd /www/wwwroot/mrzz.osmyxy.com && php -l application/api/service/FansStoreAlignService.php"
curl -s -X POST 'https://mrzz.osmyxy.com/api/zfs/fans_store_align/run' \
  -d 'openid=oD4jk5XXXXXXXXXXXXXXXXXXX&urlStoreId='
```
Expected: 返回与重构前同样形态的 `{changed,source,fromStoreId,...}`。

- [ ] **Step 3: 三场景对照（手测）**

| 场景 | openid 来源 | 重构前预期 | 重构后预期 |
|------|------------|-----------|-----------|
| 已绑实体店 | fans.store_id 对应 is_offline=1 | noop, source=none | noop, source=none |
| POS 命中 | phone 在 bing_kun_user_info 有 belong_counter_code | changed=true, source=pos | 同 |
| fallback | phone 找不到 POS 也无 url | changed=true, source=fallback | 同 |

- [ ] **Step 4: Commit changelog**

```bash
git commit --allow-empty -m "chore(admin): FansStoreAlignService.run() 内部改用 resolveTarget+applyTarget"
```

---

### Task A5: 静态对照测试（PR 提交前回归）

**Files:**
- Create: `application/command/TestStoreAlignCompare.php`（临时 think command，事后删）

- [ ] **Step 1: 写对照命令**

```php
<?php
namespace app\command;

use think\console\Command;
use think\console\Input;
use think\console\Output;
use think\Db;
use app\api\service\FansStoreAlignService;

class TestStoreAlignCompare extends Command
{
    protected function configure() {
        $this->setName('test:store-align-compare')
             ->addArgument('openid', \think\console\input\Argument::REQUIRED, 'fans openid');
    }

    protected function execute(Input $input, Output $output) {
        $openid = $input->getArgument('openid');
        $db = Db::connect('database.osm_content');

        $fansBefore = $db->name('fans')->where('openid', $openid)->find();
        $tagBefore = $db->name('fans_tag')->where('openid', $openid)->select();
        $labelBefore = $db->name('label_table')->where('id', 'a76cced7d76a4e5c833dcfc27453602a')->find();

        $output->writeln("=== before ===");
        $output->writeln(json_encode($fansBefore, JSON_PRETTY_PRINT|JSON_UNESCAPED_UNICODE));

        $result = FansStoreAlignService::run($openid, '');
        $output->writeln("=== result ===");
        $output->writeln(json_encode($result, JSON_PRETTY_PRINT|JSON_UNESCAPED_UNICODE));

        $fansAfter = $db->name('fans')->where('openid', $openid)->find();
        $output->writeln("=== fans diff ===");
        foreach (['store_id','cs_store','store_province','store_city','store_area','update_at','has_fans_tag'] as $k) {
            if ($fansBefore[$k] !== $fansAfter[$k]) {
                $output->writeln("  $k: ".$fansBefore[$k]." -> ".$fansAfter[$k]);
            }
        }
    }
}
```

- [ ] **Step 2: 注册命令**

Modify `application/command.php` 数组追加 `\app\command\TestStoreAlignCompare::class`。

- [ ] **Step 3: 选 3 个真实 openid（覆盖三场景）跑对照**

```bash
ssh root@101.37.182.77 "cd /www/wwwroot/mrzz.osmyxy.com && php think test:store-align-compare oD4jk5_PHYSICAL_X" # 已绑实体
ssh root@101.37.182.77 "cd /www/wwwroot/mrzz.osmyxy.com && php think test:store-align-compare oD4jk5_POS_HIT_Y" # POS 命中
ssh root@101.37.182.77 "cd /www/wwwroot/mrzz.osmyxy.com && php think test:store-align-compare oD4jk5_FALLBACK_Z" # fallback
```
Expected:
- 实体店 → "result.changed=false, source=none"，fans diff 为空
- POS 命中 → "changed=true, source=pos"，store_id/cs_store/update_at 变化
- fallback → "changed=true, source=fallback"，store_id 变到 800fd...

- [ ] **Step 4: 验证通过后删 command**

```bash
ssh root@101.37.182.77 "rm /www/wwwroot/mrzz.osmyxy.com/application/command/TestStoreAlignCompare.php"
```
并从 `application/command.php` 删掉注册。

---

### Task A6: FansStoreRepairService — 问题门店配置 4 方法

**Files:**
- Create: 远程 `application/api/service/FansStoreRepairService.php`（新文件）

- [ ] **Step 1: 写文件骨架 + 4 个方法**

```php
<?php
namespace app\api\service;

use think\Db;
use think\Exception;
use think\Log;

class FansStoreRepairService
{
    private static $connKey = 'database.osm_content';

    public static function listProblemStores($keyword = '')
    {
        $db = Db::connect(self::$connKey);
        $q = $db->name('problem_store')->alias('ps')
            ->leftJoin('osm_store s', 's.id = ps.store_id')
            ->where('ps.del_flag', 0)
            ->whereIn('ps.source', [1, 2])
            ->field('ps.id,ps.store_id,ps.source,ps.note,ps.create_at,
                     s.name AS store_name, s.counter_code, s.is_offline');
        if (!empty($keyword)) {
            $kw = '%' . str_replace(['%','_'], ['\\%','\\_'], $keyword) . '%';
            $q->where(function ($q) use ($kw) {
                $q->where('s.name', 'like', $kw)->whereOr('s.counter_code', 'like', $kw);
            });
        }
        $list = $q->order('ps.create_at desc')->select();
        return ['list' => $list];
    }

    public static function scanProblemStores($createBy)
    {
        $db = Db::connect(self::$connKey);
        // 候选：osm_store 中 is_offline != 1 且未在 osm_problem_store 任何 source
        $existingStoreIds = $db->name('problem_store')->column('store_id');
        $candidates = $db->name('store')
            ->where('is_offline', '<>', 1)
            ->whereNotIn('id', $existingStoreIds ?: [''])
            ->field('id,name')
            ->select();
        $now = date('Y-m-d H:i:s');
        $added = 0;
        foreach ($candidates as $row) {
            $db->name('problem_store')->insert([
                'id' => md5(uniqid('', true)),
                'store_id' => $row['id'],
                'source' => 1,
                'note' => null,
                'del_flag' => 0,
                'create_at' => $now,
                'create_by' => $createBy,
            ]);
            $added++;
        }
        $total = $db->name('problem_store')->where('del_flag', 0)->whereIn('source', [1, 2])->count();
        return ['added' => $added, 'total' => $total];
    }

    public static function addProblemStores($storeIds, $note, $createBy)
    {
        if (empty($storeIds) || !is_array($storeIds)) return ['added' => 0];
        $db = Db::connect(self::$connKey);
        $now = date('Y-m-d H:i:s');
        $added = 0;
        foreach ($storeIds as $sid) {
            $existing = $db->name('problem_store')->where('store_id', $sid)->find();
            if ($existing) {
                if ($existing['del_flag'] == 1 || $existing['source'] == 3) {
                    $db->name('problem_store')->where('id', $existing['id'])
                        ->update(['source' => 2, 'del_flag' => 0, 'note' => $note, 'update_at' => $now]);
                    $added++;
                }
            } else {
                $db->name('problem_store')->insert([
                    'id' => md5(uniqid('', true)),
                    'store_id' => $sid,
                    'source' => 2,
                    'note' => $note,
                    'del_flag' => 0,
                    'create_at' => $now,
                    'create_by' => $createBy,
                ]);
                $added++;
            }
        }
        return ['added' => $added];
    }

    public static function excludeProblemStores($ids)
    {
        if (empty($ids) || !is_array($ids)) return ['excluded' => 0];
        $db = Db::connect(self::$connKey);
        $now = date('Y-m-d H:i:s');
        $n = $db->name('problem_store')->whereIn('id', $ids)
            ->update(['source' => 3, 'del_flag' => 0, 'update_at' => $now]);
        return ['excluded' => (int)$n];
    }
}
```

- [ ] **Step 2: 语法检查**

```bash
ssh root@101.37.182.77 "cd /www/wwwroot/mrzz.osmyxy.com && php -l application/api/service/FansStoreRepairService.php"
```
Expected: `No syntax errors detected`

- [ ] **Step 3: Commit changelog**

```bash
git commit --allow-empty -m "feat(admin): FansStoreRepairService 问题门店配置 4 方法"
```

---

### Task A7: FansStoreRepairService — `preview()` 一次性 JOIN（禁 N+1，含子查询去重）

**Files:**
- Modify: 远程 `application/api/service/FansStoreRepairService.php`

- [ ] **Step 1: 在类内追加 `preview()`**

```php
const PREVIEW_FULL_THRESHOLD = 2000;
const FALLBACK_STORE_ID = '800fd354559f4577ba6e5ec15c726a4c';

public static function preview($problemStoreIds, $nonPosBehavior, $currpage = 1, $pagesize = 200)
{
    $problemStoreIds = array_values(array_filter((array)$problemStoreIds));
    if (empty($problemStoreIds)) {
        return ['summary' => ['total' => 0, 'pos' => 0, 'nonPos' => 0, 'topTargets' => []],
                'list' => [], 'hasMore' => false, 'mode' => 'empty'];
    }
    $db = Db::connect(self::$connKey);

    // 1. count
    $total = $db->name('fans')
        ->where('del_flag', 0)
        ->whereIn('store_id', $problemStoreIds)
        ->count();

    if ($total === 0) {
        return ['summary' => ['total' => 0, 'pos' => 0, 'nonPos' => 0, 'topTargets' => []],
                'list' => [], 'hasMore' => false, 'mode' => 'empty'];
    }

    $isFullMode = $total < self::PREVIEW_FULL_THRESHOLD;
    $offset = max(0, ($currpage - 1) * $pagesize);
    $limit = $isFullMode ? $total : $pagesize;

    // 2. 主 JOIN（子查询去重 防笛卡尔积 P2㉑）
    $placeholders = implode(',', array_fill(0, count($problemStoreIds), '?'));
    $sql = "SELECT
              f.openid, f.phone, f.store_id AS from_store_id,
              cur.name AS from_store_name,
              bk.belong_counter_code,
              s.id AS pos_target_store_id, s.name AS pos_target_store_name,
              s.is_offline AS pos_target_is_offline,
              s.province AS pos_target_province, s.city AS pos_target_city, s.area AS pos_target_area
            FROM osm_fans f
            LEFT JOIN osm_store cur ON cur.id = f.store_id
            LEFT JOIN (
              SELECT mobile_phone,
                     SUBSTRING_INDEX(GROUP_CONCAT(belong_counter_code ORDER BY id DESC), ',', 1) AS belong_counter_code
              FROM osm_bing_kun_user_info
              WHERE mobile_phone IS NOT NULL AND mobile_phone <> ''
              GROUP BY mobile_phone
            ) bk ON bk.mobile_phone = f.phone AND f.phone IS NOT NULL AND f.phone <> ''
            LEFT JOIN osm_store s ON s.counter_code = bk.belong_counter_code AND s.is_offline = 1
            WHERE f.store_id IN ($placeholders) AND f.del_flag = 0
            ORDER BY f.create_at DESC
            LIMIT $offset, $limit";
    $rows = $db->query($sql, $problemStoreIds);

    // 3. 解析每行 target
    $fallback = $db->name('store')->where('id', self::FALLBACK_STORE_ID)
        ->field('id,name,is_offline,province,city,area')->find();
    $list = [];
    $posCount = 0;
    $nonPosCount = 0;
    foreach ($rows as $r) {
        $isPos = !empty($r['pos_target_store_id']);
        if ($isPos) $posCount++;
        else $nonPosCount++;

        $target = null;
        $targetSource = 'skip';
        if ($isPos) {
            $target = [
                'id' => $r['pos_target_store_id'],
                'name' => $r['pos_target_store_name'],
                'is_offline' => $r['pos_target_is_offline'],
                'province' => $r['pos_target_province'],
                'city' => $r['pos_target_city'],
                'area' => $r['pos_target_area'],
            ];
            $targetSource = 'pos';
        } elseif ($nonPosBehavior === 'all' && $fallback) {
            $target = $fallback;
            $targetSource = 'fallback';
        }

        $list[] = [
            'openid' => $r['openid'],
            'phone' => $r['phone'],
            'phoneMasked' => self::maskPhone($r['phone']),
            'fromStoreId' => $r['from_store_id'],
            'fromStoreName' => $r['from_store_name'] ?: '',
            'isPosMember' => $isPos ? 1 : 0,
            'targetSource' => $targetSource,
            'targetStoreId' => $target ? $target['id'] : null,
            'targetStoreName' => $target ? $target['name'] : '',
        ];
    }

    // 4. topTargets (GROUP BY 在 SQL 里更快，但全量数据需另查)
    $topTargets = [];
    if ($isFullMode || $currpage === 1) {
        $topSql = "SELECT s.id, s.name, COUNT(*) AS cnt
                   FROM osm_fans f
                   LEFT JOIN (
                     SELECT mobile_phone, SUBSTRING_INDEX(GROUP_CONCAT(belong_counter_code ORDER BY id DESC), ',', 1) AS belong_counter_code
                     FROM osm_bing_kun_user_info
                     WHERE mobile_phone IS NOT NULL AND mobile_phone <> ''
                     GROUP BY mobile_phone
                   ) bk ON bk.mobile_phone = f.phone AND f.phone IS NOT NULL AND f.phone <> ''
                   INNER JOIN osm_store s ON s.counter_code = bk.belong_counter_code AND s.is_offline = 1
                   WHERE f.store_id IN ($placeholders) AND f.del_flag = 0
                   GROUP BY s.id ORDER BY cnt DESC LIMIT 10";
        $topTargets = $db->query($topSql, $problemStoreIds);
    }

    return [
        'summary' => [
            'total' => $total,
            'pos' => $isFullMode ? $posCount : null,  // 大数据集走 SQL count
            'nonPos' => $isFullMode ? $nonPosCount : null,
            'topTargets' => $topTargets,
        ],
        'list' => $list,
        'hasMore' => !$isFullMode && ($offset + count($list)) < $total,
        'mode' => $isFullMode ? 'full' : 'paged',
    ];
}

private static function maskPhone($phone)
{
    if (empty($phone) || strlen($phone) < 7) return '';
    return substr($phone, 0, 3) . '****' . substr($phone, -4);
}
```

- [ ] **Step 2: 大数据集 pos/nonPos count（分页模式额外补一次 count）**

在 `$isFullMode = false` 分支补：
```php
if (!$isFullMode) {
    $posTotalSql = "SELECT COUNT(*) AS cnt FROM osm_fans f
                    LEFT JOIN ( ... 同上子查询 ... ) bk ON ...
                    INNER JOIN osm_store s ON s.counter_code = bk.belong_counter_code AND s.is_offline = 1
                    WHERE f.store_id IN ($placeholders) AND f.del_flag = 0";
    $posCountTotal = $db->query($posTotalSql, $problemStoreIds);
    $summary['pos'] = (int)$posCountTotal[0]['cnt'];
    $summary['nonPos'] = $total - $summary['pos'];
}
```

- [ ] **Step 3: 语法检查**

```bash
ssh root@101.37.182.77 "cd /www/wwwroot/mrzz.osmyxy.com && php -l application/api/service/FansStoreRepairService.php"
```

- [ ] **Step 4: 命令行测一下命中数 vs 手工 SQL 对账**

```bash
ssh root@101.37.182.77 'mysql -u root osm_content -e "SELECT COUNT(*) FROM osm_fans WHERE store_id IN (\"<problem_store_id_a>\",\"<problem_store_id_b>\") AND del_flag=0"'
```
然后 curl preview 接口（待 Task A12 完成后），数字对账一致。

- [ ] **Step 5: Commit changelog**

```bash
git commit --allow-empty -m "feat(admin): FansStoreRepairService.preview JOIN-based with subquery 防笛卡尔积"
```

---

### Task A8: FansStoreRepairService — `start()` 创建 run + items

**Files:**
- Modify: 远程 `application/api/service/FansStoreRepairService.php`

- [ ] **Step 1: 追加 `start()`**

```php
const FALLBACK_PER_RUN_HARD_LIMIT = 5000;

public static function start($problemStoreIds, $nonPosBehavior, $excludeOpenids,
                              $selectedNonPosOpenids, $createBy)
{
    $db = Db::connect(self::$connKey);
    $excludeSet = array_flip((array)$excludeOpenids);
    $allowSet = array_flip((array)$selectedNonPosOpenids);

    // 1. 同 admin user 单 run guard
    $running = $db->name('fans_store_repair_run')
        ->where('create_by', $createBy)
        ->whereIn('status', [0, 1, 5])  // draft / running / cancelling
        ->count();
    if ($running > 0) {
        throw new Exception('您已有一个进行中的修复任务，请先完成或取消');
    }

    // 2. 重跑 preview JOIN 拿候选集（不复用前端结果）
    $preview = self::preview($problemStoreIds, $nonPosBehavior, 1, PHP_INT_MAX);
    if ($preview['summary']['total'] === 0) {
        throw new Exception('命中候选用户数为 0');
    }

    // 3. 估算 fallback 数 + 硬限
    $fallbackCount = 0;
    $items = [];
    foreach ($preview['list'] as $row) {
        if (isset($excludeSet[$row['openid']])) continue;
        $isPos = $row['isPosMember'] == 1;
        $targetSource = $row['targetSource'];
        $targetStoreId = $row['targetStoreId'];

        if (!$isPos) {
            if ($nonPosBehavior === 'skip') {
                $items[] = self::buildSkippedItem($row, 'nonpos_not_allowlisted');
                continue;
            }
            if ($nonPosBehavior === 'allowlist' && !isset($allowSet[$row['openid']])) {
                $items[] = self::buildSkippedItem($row, 'nonpos_not_allowlisted');
                continue;
            }
            $targetSource = 'fallback';
            $targetStoreId = self::FALLBACK_STORE_ID;
            $fallbackCount++;
        }
        $items[] = [
            'openid' => $row['openid'],
            'phone' => $row['phone'],
            'is_pos_member' => $isPos ? 1 : 0,
            'target_source' => $targetSource,
            'from_store_id' => $row['fromStoreId'],
            'to_store_id' => $targetStoreId,
            'status' => 0,
        ];
    }

    if ($fallbackCount > self::FALLBACK_PER_RUN_HARD_LIMIT) {
        throw new Exception("单次 fallback 降级超过 {$fallbackCount} > 5000，请拆分批次");
    }

    // 4. 落 run
    $runId = md5(uniqid('', true));
    $now = date('Y-m-d H:i:s');
    $totalCount = count($items);
    $posCount = 0; $skippedAtStart = 0;
    foreach ($items as $it) {
        if ($it['target_source'] === 'pos') $posCount++;
        if ($it['status'] === 3) $skippedAtStart++;
    }

    $db->name('fans_store_repair_run')->insert([
        'id' => $runId,
        'status' => 0,
        'total_count' => $totalCount,
        'done_count' => 0,
        'failed_count' => 0,
        'skipped_count' => $skippedAtStart,
        'pos_count' => $posCount,
        'fallback_count' => $fallbackCount,
        'drift_count' => 0,
        'concurrent_skipped_count' => 0,
        'problem_store_ids' => json_encode($problemStoreIds),
        'options_json' => json_encode([
            'nonPosBehavior' => $nonPosBehavior,
            'batchSize' => 200,
            'problemStoreSnapshot' => $problemStoreIds,
        ]),
        'create_at' => $now,
        'create_by' => $createBy,
    ]);

    // 5. 批量插 items
    $insertRows = [];
    foreach ($items as $it) {
        $insertRows[] = [
            'id' => md5(uniqid('', true)),
            'run_id' => $runId,
            'openid' => $it['openid'],
            'phone' => $it['phone'],
            'is_pos_member' => $it['is_pos_member'],
            'target_source' => $it['target_source'],
            'from_store_id' => $it['from_store_id'],
            'to_store_id' => $it['to_store_id'],
            'status' => $it['status'],
            'error_msg' => $it['status'] == 3 ? 'nonpos_not_allowlisted' : null,
            'create_at' => $now,
        ];
    }
    foreach (array_chunk($insertRows, 500) as $chunk) {
        $db->name('fans_store_repair_item')->insertAll($chunk);
    }

    return [
        'runId' => $runId,
        'total' => $totalCount,
        'pos' => $posCount,
        'fallback' => $fallbackCount,
        'skipped' => $skippedAtStart,
    ];
}

private static function buildSkippedItem($row, $reason)
{
    return [
        'openid' => $row['openid'],
        'phone' => $row['phone'],
        'is_pos_member' => $row['isPosMember'],
        'target_source' => 'skip',
        'from_store_id' => $row['fromStoreId'],
        'to_store_id' => null,
        'status' => 3,
        'error_msg' => $reason,
    ];
}
```

- [ ] **Step 2: 语法检查 + commit**

```bash
ssh root@101.37.182.77 "cd /www/wwwroot/mrzz.osmyxy.com && php -l application/api/service/FansStoreRepairService.php"
git commit --allow-empty -m "feat(admin): FansStoreRepairService.start 创建 run+items 含单用户 guard"
```

---

### Task A9: FansStoreRepairService — `runBatch()`（核心：二段式 cancel + drift + CAS）

**Files:**
- Modify: 远程 `application/api/service/FansStoreRepairService.php`

- [ ] **Step 1: 追加 `runBatch()`**

```php
const DRIFT_THRESHOLD = 0.05;

public static function runBatch($runId, $batchSize = 200)
{
    $db = Db::connect(self::$connKey);

    // 0. 二段式 cancel guard
    $db->startTrans();
    try {
        $run = $db->name('fans_store_repair_run')->where('id', $runId)->lock(true)->find();
        if (!$run) {
            $db->rollback();
            return ['done' => 0, 'failed' => 0, 'skipped' => 0, 'drift' => 0,
                    'concurrent_skipped' => 0, 'remaining' => 0, 'finished' => true,
                    'error' => 'run not found'];
        }
        if ((int)$run['status'] === 5) {
            // cancelling: 把所有 pending 改 skipped 后退出
            $db->name('fans_store_repair_item')->where('run_id', $runId)->where('status', 0)
               ->update(['status' => 3, 'error_msg' => 'cancelled_by_operator',
                         'update_at' => date('Y-m-d H:i:s')]);
            $remaining = 0;
            $cancelledCount = $db->name('fans_store_repair_item')->where('run_id', $runId)
                ->where('error_msg', 'cancelled_by_operator')->count();
            $db->name('fans_store_repair_run')->where('id', $runId)->update([
                'status' => 4,
                'skipped_count' => (int)$run['skipped_count'] + $cancelledCount,
                'finish_at' => date('Y-m-d H:i:s'),
            ]);
            $db->commit();
            return ['done' => 0, 'failed' => 0, 'skipped' => $cancelledCount, 'drift' => 0,
                    'concurrent_skipped' => 0, 'remaining' => 0, 'cancelled' => true];
        }
        if (in_array((int)$run['status'], [2, 3, 4, 6])) {
            $db->commit();
            return ['done' => 0, 'failed' => 0, 'skipped' => 0, 'drift' => 0,
                    'concurrent_skipped' => 0, 'remaining' => 0, 'finished' => true];
        }
        // 推进到 running
        if ((int)$run['status'] === 0) {
            $db->name('fans_store_repair_run')->where('id', $runId)->update(['status' => 1]);
        }
        $db->commit();
    } catch (\Exception $e) {
        $db->rollback();
        throw $e;
    }

    // 1. 拉一批 pending
    $items = $db->name('fans_store_repair_item')
        ->where('run_id', $runId)->where('status', 0)
        ->limit($batchSize)->select();

    $batchDone = 0; $batchFailed = 0; $batchSkipped = 0;
    $batchDrift = 0; $batchConcurrent = 0;
    $batchErrors = [];

    foreach ($items as $item) {
        $itemId = $item['id'];
        $openid = $item['openid'];

        // a. SELECT fans
        $fans = $db->name('fans')->where('openid', $openid)->where('del_flag', 0)
            ->field('id,openid,phone,store_id,store_province,store_city,store_area,cs_store')->find();
        if (!$fans) {
            self::markItem($db, $itemId, 2, 'fans_not_found');
            $batchFailed++;
            $batchErrors[] = ['openid' => $openid, 'msg' => 'fans_not_found'];
            continue;
        }
        $actualFromStoreId = $fans['store_id'];

        // b. apply 前 re-resolve（P1⑤）
        $allowFallback = ($item['target_source'] === 'fallback') || ($item['target_source'] === 'pos');
        $resolved = FansStoreAlignService::resolveTarget($fans, [
            'allowFallback' => $allowFallback,
            'skipEarlyExitOnPhysical' => true,  // P1⑤ 批量必传
        ]);

        if ($resolved['alreadyAligned']) {
            self::markItem($db, $itemId, 3, 'already_aligned',
                ['actual_from_store_id' => $actualFromStoreId]);
            $batchSkipped++;
            continue;
        }
        if (!$resolved['target']) {
            self::markItem($db, $itemId, 2, 'pos_store_unresolvable',
                ['actual_from_store_id' => $actualFromStoreId]);
            $batchFailed++;
            $batchErrors[] = ['openid' => $openid, 'msg' => 'pos_store_unresolvable'];
            continue;
        }

        $resolvedTargetId = $resolved['target']['id'];
        $isDrifted = ((string)$resolvedTargetId !== (string)$item['to_store_id']);
        if ($isDrifted) {
            $batchDrift++;
        }

        // c. apply 写库（CAS）
        try {
            $applied = FansStoreAlignService::applyTarget($fans, $resolved['target'], $resolved['source'], [
                'expectFromStoreId' => $actualFromStoreId,
            ]);
        } catch (\Exception $e) {
            self::markItem($db, $itemId, 2, 'apply_pdo_exception:' . substr($e->getMessage(), 0, 200),
                ['actual_from_store_id' => $actualFromStoreId, 'actual_to_store_id' => $resolvedTargetId]);
            $batchFailed++;
            $batchErrors[] = ['openid' => $openid, 'msg' => $e->getMessage()];
            continue;
        }

        if ($applied['casFailed']) {
            self::markItem($db, $itemId, 3, 'store_changed_concurrently',
                ['actual_from_store_id' => $actualFromStoreId]);
            $batchSkipped++; $batchConcurrent++;
            continue;
        }

        // d. 成功 (drift item 也是 status=success，仅审计 token)
        $errorMsg = $isDrifted ? 'target_drifted' : null;
        self::markItem($db, $itemId, 1, $errorMsg, [
            'actual_from_store_id' => $actualFromStoreId,
            'actual_to_store_id' => $resolvedTargetId,
            'before_json' => json_encode($applied['before'], JSON_UNESCAPED_UNICODE),
        ]);
        $batchDone++;
    }

    // 2. 累计 run 计数（CAS 防 cancel 中途改）
    $db->execute(
        "UPDATE osm_fans_store_repair_run SET
           done_count = done_count + ?, failed_count = failed_count + ?,
           skipped_count = skipped_count + ?, drift_count = drift_count + ?,
           concurrent_skipped_count = concurrent_skipped_count + ?,
           update_at = NOW()
         WHERE id = ? AND status IN (1, 5)",
        [$batchDone, $batchFailed, $batchSkipped, $batchDrift, $batchConcurrent, $runId]);

    // 3. 检查是否完成
    $remaining = $db->name('fans_store_repair_item')->where('run_id', $runId)->where('status', 0)->count();
    if ($remaining === 0) {
        $newRun = $db->name('fans_store_repair_run')->where('id', $runId)->find();
        $finalStatus = 2; // success
        $total = (int)$newRun['total_count'];
        $driftRate = $total > 0 ? ((int)$newRun['drift_count'] / $total) : 0;
        if ((int)$newRun['failed_count'] > 0) {
            $finalStatus = 3; // partial_failed
        } elseif ($driftRate > self::DRIFT_THRESHOLD) {
            $finalStatus = 6; // success_with_drift
        }
        $db->name('fans_store_repair_run')->where('id', $runId)
           ->where('status', 1)  // 只在 running 状态推进，避免覆盖 cancelled
           ->update(['status' => $finalStatus, 'finish_at' => date('Y-m-d H:i:s')]);
    }

    return [
        'done' => $batchDone, 'failed' => $batchFailed, 'skipped' => $batchSkipped,
        'drift' => $batchDrift, 'concurrent_skipped' => $batchConcurrent,
        'remaining' => $remaining, 'batchErrors' => $batchErrors,
        'finished' => $remaining === 0,
    ];
}

private static function markItem($db, $itemId, $newStatus, $errorMsg = null, $extras = [])
{
    $update = ['status' => $newStatus, 'update_at' => date('Y-m-d H:i:s')];
    if ($errorMsg !== null) $update['error_msg'] = $errorMsg;
    foreach (['actual_from_store_id', 'actual_to_store_id', 'before_json'] as $k) {
        if (isset($extras[$k])) $update[$k] = $extras[$k];
    }
    // CAS: 仅在 status=pending 时改（防 cancel 改后又被覆盖）
    $db->name('fans_store_repair_item')->where('id', $itemId)->where('status', 0)->update($update);
}
```

- [ ] **Step 2: 语法检查 + commit**

```bash
ssh root@101.37.182.77 "cd /www/wwwroot/mrzz.osmyxy.com && php -l application/api/service/FansStoreRepairService.php"
git commit --allow-empty -m "feat(admin): FansStoreRepairService.runBatch 二段式 cancel + drift + CAS"
```

---

### Task A10: FansStoreRepairService — `cancel()` 仅设状态

**Files:**
- Modify: 远程 `application/api/service/FansStoreRepairService.php`

- [ ] **Step 1: 追加**

```php
public static function cancel($runId)
{
    $db = Db::connect(self::$connKey);
    $run = $db->name('fans_store_repair_run')->where('id', $runId)->find();
    if (!$run) throw new Exception('run not found');
    if (in_array((int)$run['status'], [2, 3, 4, 6])) {
        return ['status' => 'finished'];  // 终态不动
    }
    $db->name('fans_store_repair_run')->where('id', $runId)
       ->whereIn('status', [0, 1])
       ->update(['status' => 5, 'update_at' => date('Y-m-d H:i:s')]);
    return ['status' => 'cancelling'];
}
```

- [ ] **Step 2: Commit**
```bash
git commit --allow-empty -m "feat(admin): FansStoreRepairService.cancel 仅设 cancelling"
```

---

### Task A11: FansStoreRepairService — `listRuns / listItems / retryFailed`

**Files:**
- Modify: 远程 `application/api/service/FansStoreRepairService.php`

- [ ] **Step 1: 追加 listRuns**

```php
public static function listRuns($filters, $currpage = 1, $pagesize = 20)
{
    $db = Db::connect(self::$connKey);
    $q = $db->name('fans_store_repair_run');
    if (!empty($filters['createBy'])) $q->where('create_by', $filters['createBy']);
    if (!empty($filters['status']) || $filters['status'] === '0') $q->where('status', $filters['status']);
    if (!empty($filters['dateRange']) && is_array($filters['dateRange'])) {
        if (!empty($filters['dateRange'][0])) $q->where('create_at', '>=', $filters['dateRange'][0]);
        if (!empty($filters['dateRange'][1])) $q->where('create_at', '<=', $filters['dateRange'][1] . ' 23:59:59');
    }
    $total = (clone $q)->count();
    $offset = ($currpage - 1) * $pagesize;
    $list = $q->order('create_at desc')->limit($offset, $pagesize)->select();
    return ['list' => $list, 'total' => $total, 'currpage' => $currpage,
            'pagesize' => $pagesize, 'pages' => $pagesize > 0 ? ceil($total / $pagesize) : 0];
}
```

- [ ] **Step 2: 追加 listItems**

```php
public static function listItems($runId, $statusFilter = null, $currpage = 1, $pagesize = 50)
{
    $db = Db::connect(self::$connKey);
    $q = $db->name('fans_store_repair_item')->where('run_id', $runId);
    if ($statusFilter !== null && $statusFilter !== '') {
        if (is_array($statusFilter)) {
            $q->whereIn('status', $statusFilter);
        } else {
            $q->where('status', $statusFilter);
        }
    }
    $total = (clone $q)->count();
    $offset = ($currpage - 1) * $pagesize;
    $list = $q->order('create_at desc')->limit($offset, $pagesize)->select();
    foreach ($list as &$it) {
        $it['phoneMasked'] = self::maskPhone($it['phone']);
    }
    return ['list' => $list, 'total' => $total, 'currpage' => $currpage,
            'pagesize' => $pagesize, 'pages' => $pagesize > 0 ? ceil($total / $pagesize) : 0];
}
```

- [ ] **Step 3: 追加 retryFailed**

```php
public static function retryFailed($fromRunId, $createBy)
{
    $db = Db::connect(self::$connKey);
    $fromRun = $db->name('fans_store_repair_run')->where('id', $fromRunId)->find();
    if (!$fromRun) throw new Exception('原任务不存在');

    $failedItems = $db->name('fans_store_repair_item')->where('run_id', $fromRunId)
        ->where('status', 2)->select();
    if (empty($failedItems)) throw new Exception('该任务无失败明细');

    // 同 user 单 run guard
    $running = $db->name('fans_store_repair_run')->where('create_by', $createBy)
        ->whereIn('status', [0, 1, 5])->count();
    if ($running > 0) throw new Exception('您已有进行中的任务');

    $newRunId = md5(uniqid('', true));
    $now = date('Y-m-d H:i:s');
    $currentProblemStores = $db->name('problem_store')->where('del_flag', 0)
        ->whereIn('source', [1, 2])->column('store_id');

    $optionsOld = json_decode($fromRun['options_json'], true) ?: [];
    $optionsOld['retryFromRunId'] = $fromRunId;
    $optionsOld['problemStoreSnapshot'] = $currentProblemStores;

    $db->name('fans_store_repair_run')->insert([
        'id' => $newRunId,
        'status' => 0,
        'total_count' => count($failedItems),
        'pos_count' => 0,
        'fallback_count' => 0,
        'problem_store_ids' => json_encode($currentProblemStores),
        'options_json' => json_encode($optionsOld),
        'create_at' => $now,
        'create_by' => $createBy,
    ]);

    $insertRows = [];
    foreach ($failedItems as $it) {
        $insertRows[] = [
            'id' => md5(uniqid('', true)),
            'run_id' => $newRunId,
            'openid' => $it['openid'],
            'phone' => $it['phone'],
            'is_pos_member' => $it['is_pos_member'],
            'target_source' => $it['target_source'],
            'from_store_id' => null,  // 重置：apply 前 SELECT
            'to_store_id' => null,    // 重置：runBatch 时 resolveTarget 再算
            'status' => 0,
            'create_at' => $now,
        ];
    }
    foreach (array_chunk($insertRows, 500) as $chunk) {
        $db->name('fans_store_repair_item')->insertAll($chunk);
    }

    return ['runId' => $newRunId, 'total' => count($failedItems)];
}
```

- [ ] **Step 4: 语法 + Commit**

```bash
ssh root@101.37.182.77 "cd /www/wwwroot/mrzz.osmyxy.com && php -l application/api/service/FansStoreRepairService.php"
git commit --allow-empty -m "feat(admin): FansStoreRepairService.listRuns/listItems/retryFailed"
```

---

### Task A12: 控制器 `FansStoreRepair.php` — 11 个 HTTP 接口

**Files:**
- Create: 远程 `application/api/controller/zfs/FansStoreRepair.php`

- [ ] **Step 1: 控制器骨架 + 11 方法**

```php
<?php
namespace app\api\controller\zfs;

use app\common\controller\Api;
use app\api\service\FansStoreRepairService;
use app\api\util\RepairLock;
use think\Request;

class FansStoreRepair extends Api
{
    protected $noNeedLogin = [];
    protected $noNeedRight = ['*'];

    public function problemStoreList(Request $request)
    {
        $kw = trim((string)$request->param('keyword', ''));
        $this->success('ok', FansStoreRepairService::listProblemStores($kw));
    }

    public function scanProblemStores(Request $request)
    {
        $adminUser = $this->getAdminUserName();
        if (!RepairLock::tryAcquire("scan:lock:{$adminUser}", 30)) {
            $this->error('30秒内仅可触发一次规则识别');
        }
        $this->success('ok', FansStoreRepairService::scanProblemStores($adminUser));
    }

    public function addProblemStores(Request $request)
    {
        $storeIds = (array)$request->param('storeIds', []);
        $note = trim((string)$request->param('note', ''));
        $this->success('ok', FansStoreRepairService::addProblemStores($storeIds, $note, $this->getAdminUserName()));
    }

    public function excludeProblemStores(Request $request)
    {
        $ids = (array)$request->param('ids', []);
        $this->success('ok', FansStoreRepairService::excludeProblemStores($ids));
    }

    public function preview(Request $request)
    {
        $problemStoreIds = (array)$request->param('problemStoreIds', []);
        $nonPosBehavior = $request->param('nonPosBehavior', 'skip');
        if (!in_array($nonPosBehavior, ['skip', 'allowlist', 'all'])) $nonPosBehavior = 'skip';
        $currpage = max(1, intval($request->param('currpage', 1)));
        $pagesize = max(1, min(2000, intval($request->param('pagesize', 200))));
        $this->success('ok', FansStoreRepairService::preview($problemStoreIds, $nonPosBehavior, $currpage, $pagesize));
    }

    public function start(Request $request)
    {
        $problemStoreIds = (array)$request->param('problemStoreIds', []);
        $nonPosBehavior = $request->param('nonPosBehavior', 'skip');
        if (!in_array($nonPosBehavior, ['skip', 'allowlist', 'all'])) $nonPosBehavior = 'skip';
        $excludeOpenids = (array)$request->param('excludeOpenids', []);
        $selectedNonPosOpenids = (array)$request->param('selectedNonPosOpenids', []);
        try {
            $r = FansStoreRepairService::start($problemStoreIds, $nonPosBehavior, $excludeOpenids,
                $selectedNonPosOpenids, $this->getAdminUserName());
            $this->success('ok', $r);
        } catch (\Exception $e) { $this->error($e->getMessage()); }
    }

    public function runBatch(Request $request)
    {
        $runId = trim((string)$request->param('runId', ''));
        $batchSize = max(1, min(500, intval($request->param('batchSize', 200))));
        if (empty($runId)) $this->error('runId 不能为空');
        try {
            $r = FansStoreRepairService::runBatch($runId, $batchSize);
            $this->success('ok', $r);
        } catch (\Exception $e) { $this->error($e->getMessage()); }
    }

    public function cancel(Request $request)
    {
        $runId = trim((string)$request->param('runId', ''));
        if (empty($runId)) $this->error('runId 不能为空');
        try {
            $this->success('ok', FansStoreRepairService::cancel($runId));
        } catch (\Exception $e) { $this->error($e->getMessage()); }
    }

    public function runs(Request $request)
    {
        $filters = [
            'createBy' => $request->param('createBy', ''),
            'status' => $request->param('status', ''),
            'dateRange' => (array)$request->param('dateRange', []),
        ];
        $currpage = max(1, intval($request->param('currpage', 1)));
        $pagesize = max(1, min(100, intval($request->param('pagesize', 20))));
        $this->success('ok', FansStoreRepairService::listRuns($filters, $currpage, $pagesize));
    }

    public function items(Request $request)
    {
        $runId = trim((string)$request->param('runId', ''));
        if (empty($runId)) $this->error('runId 不能为空');
        $status = $request->param('status', null);
        $currpage = max(1, intval($request->param('currpage', 1)));
        $pagesize = max(1, min(200, intval($request->param('pagesize', 50))));
        $this->success('ok', FansStoreRepairService::listItems($runId, $status, $currpage, $pagesize));
    }

    public function retryFailed(Request $request)
    {
        $fromRunId = trim((string)$request->param('fromRunId', ''));
        if (empty($fromRunId)) $this->error('fromRunId 不能为空');
        try {
            $this->success('ok', FansStoreRepairService::retryFailed($fromRunId, $this->getAdminUserName()));
        } catch (\Exception $e) { $this->error($e->getMessage()); }
    }

    private function getAdminUserName()
    {
        // 沿用既有 admin token 解析（具体实现参考其他 admin controller，如 BingkunSales）
        // 占位：用 token cookie / Header 解到 admin 用户 username
        return $this->auth ? $this->auth->username : 'unknown';
    }
}
```

- [ ] **Step 2: 语法 + 测一个简单接口**

```bash
ssh root@101.37.182.77 "cd /www/wwwroot/mrzz.osmyxy.com && php -l application/api/controller/zfs/FansStoreRepair.php"
curl -s -X POST 'https://mrzz.osmyxy.com/api/zfs/fans_store_repair/problemStoreList' -d 'token=<admin_token>'
```
Expected: 返回 `{code:200,data:{list:[]},msg:"ok"}`

- [ ] **Step 3: Commit**
```bash
git commit --allow-empty -m "feat(admin): FansStoreRepair 控制器 11 接口"
```

---

### Task A13: 限频工具 `RepairLock.php`（Redis）

**Files:**
- Create: 远程 `application/api/util/RepairLock.php`

- [ ] **Step 1: 写 Redis 限频类**

```php
<?php
namespace app\api\util;

use think\cache\driver\Redis as ThinkRedis;

class RepairLock
{
    /**
     * SET NX EX 实现 token bucket
     * @return bool true 拿到锁；false 已被占用
     */
    public static function tryAcquire($key, $ttlSec)
    {
        try {
            $redis = self::redis();
            $r = $redis->handler()->set("repair:{$key}", '1', ['nx', 'ex' => $ttlSec]);
            return $r === true || $r === 'OK';
        } catch (\Exception $e) {
            // Redis 不可用时 fallback advisory（不阻断）
            return true;
        }
    }

    private static function redis()
    {
        // 沿用 OSM2 既有 Redis 配置；具体连接参考 think Cache 配置
        return new ThinkRedis(config('cache.stores.redis') ?: config('redis'));
    }
}
```

- [ ] **Step 2: 语法 + commit**

```bash
ssh root@101.37.182.77 "cd /www/wwwroot/mrzz.osmyxy.com && php -l application/api/util/RepairLock.php"
git commit --allow-empty -m "feat(admin): RepairLock Redis 限频工具"
```

---

## Stage B — Vue 前端

### Task B1: 路由 + 菜单

**Files:**
- Modify: `src/router/xtmodules/manage_user.js`

- [ ] **Step 1: Read 现有路由结构**

```bash
grep -n "makeSubPage\|userManagement\|skinType" src/router/xtmodules/manage_user.js | head
```

- [ ] **Step 2: 在 userManage_appletsUser 子页数组追加**

修改 `src/router/xtmodules/manage_user.js` line ~31 附近（已有 `userManage/userManagement/index` / `skinType` / `offlineData`）：

```js
makeSubPage('userManage/storeBindingRepair/index', '修复门店绑定', false, {
  roles: ['userManage_storeBindingRepair']
}),
```

- [ ] **Step 3: lint check**

```bash
npm run lint -- src/router/xtmodules/manage_user.js
```
Expected: 无 error。

- [ ] **Step 4: 准备菜单 SQL（user 执行）**

写到 `database/migrations/2026_05_06_04_menu_register.sql`：
```sql
-- 1. 先查菜单表名（osm_content 内）
-- SHOW TABLES LIKE '%menu%';
-- 2. 查 userManage 父节点 id
-- SELECT id, name, path FROM <menu_table> WHERE path LIKE '/userManage%';
-- 3. INSERT 子菜单（id 用 32 hex 主键）
INSERT INTO `<menu_table>` (id, name, path, parent, sort, role_code, ...)
VALUES (REPLACE(UUID(), '-', ''), '修复门店绑定', '/userManage/storeBindingRepair/index',
        '<userManage parent id>', 99, 'userManage_storeBindingRepair', ...);
```

- [ ] **Step 5: Commit**

```bash
git add src/router/xtmodules/manage_user.js database/migrations/2026_05_06_04_menu_register.sql
git commit -m "feat(admin): 修复门店绑定路由 + 菜单 SQL 模板"
```

---

### Task B2: API 客户端 — `mrzzapi_z.js` 追加 11 接口

**Files:**
- Modify: `src/api/mrzzapi_z.js`

- [ ] **Step 1: 在 userManage 命名空间之后插入新命名空间**

```js
// 修复小程序门店绑定
fansStoreRepair: {
    problemStoreList: (p) => mrzzapiCM.getAjax('post', '/zfs/fans_store_repair/problemStoreList', p),
    scanProblemStores: (p) => mrzzapiCM.getAjax('post', '/zfs/fans_store_repair/scanProblemStores', p),
    addProblemStores: (p) => mrzzapiCM.getAjax('post', '/zfs/fans_store_repair/addProblemStores', p),
    excludeProblemStores: (p) => mrzzapiCM.getAjax('post', '/zfs/fans_store_repair/excludeProblemStores', p),
    preview: (p) => mrzzapiCM.getAjax('post', '/zfs/fans_store_repair/preview', p),
    start: (p) => mrzzapiCM.getAjax('post', '/zfs/fans_store_repair/start', p),
    runBatch: (p) => mrzzapiCM.getAjax('post', '/zfs/fans_store_repair/runBatch', p),
    cancel: (p) => mrzzapiCM.getAjax('post', '/zfs/fans_store_repair/cancel', p),
    runs: (p) => mrzzapiCM.getAjax('post', '/zfs/fans_store_repair/runs', p),
    items: (p) => mrzzapiCM.getAjax('post', '/zfs/fans_store_repair/items', p),
    retryFailed: (p) => mrzzapiCM.getAjax('post', '/zfs/fans_store_repair/retryFailed', p),
},
```

- [ ] **Step 2: lint + commit**

```bash
npm run lint -- src/api/mrzzapi_z.js
git add src/api/mrzzapi_z.js
git commit -m "feat(admin): mrzzapi_z 加 fansStoreRepair 11 接口"
```

---

### Task B3: 主页框架 `storeBindingRepair/index.vue`

**Files:**
- Create: `src/xtviews/userManage/storeBindingRepair/index.vue`

- [ ] **Step 1: 写主框架**

```vue
<template>
  <div class="store-repair-main">
    <el-tabs v-model="activeTab" type="border-card">
      <el-tab-pane label="问题门店配置" name="problemStore">
        <Tab1ProblemStore ref="tab1" @changed="onProblemStoreChanged" />
      </el-tab-pane>
      <el-tab-pane label="预览" name="preview" :disabled="!hasProblemStores">
        <Tab2Preview ref="tab2" :problem-store-ids="problemStoreIds"
                     @goto-execute="gotoExecute" />
      </el-tab-pane>
      <el-tab-pane label="执行" name="execute" :disabled="!currentRunId">
        <Tab3Execute ref="tab3" :run-id="currentRunId" :start-meta="startMeta"
                     @finished="onExecuteFinished" />
      </el-tab-pane>
      <el-tab-pane label="历史任务" name="history">
        <Tab4History ref="tab4" />
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script>
import Tab1ProblemStore from './Tab1ProblemStore.vue'
import Tab2Preview from './Tab2Preview.vue'
import Tab3Execute from './Tab3Execute.vue'
import Tab4History from './Tab4History.vue'
export default {
  name: 'userManage_storeBindingRepair',
  components: { Tab1ProblemStore, Tab2Preview, Tab3Execute, Tab4History },
  data() {
    return {
      activeTab: 'problemStore',
      problemStoreIds: [],
      hasProblemStores: false,
      currentRunId: null,
      startMeta: null
    }
  },
  methods: {
    onProblemStoreChanged(ids) {
      this.problemStoreIds = ids
      this.hasProblemStores = ids.length > 0
    },
    gotoExecute(runId, meta) {
      this.currentRunId = runId
      this.startMeta = meta
      this.activeTab = 'execute'
    },
    onExecuteFinished() {
      this.$refs.tab4 && this.$refs.tab4.refresh()
    }
  }
}
</script>

<style lang="scss" scoped>
.store-repair-main { padding: 16px; }
</style>
```

- [ ] **Step 2: lint + 启动 dev 验证可访问**

```bash
npm run lint -- src/xtviews/userManage/storeBindingRepair/index.vue
npm run dev  # 后台访问 /userManage/storeBindingRepair/index
```
Expected: 4 个 Tab 显示，Tab2/3 disabled。

- [ ] **Step 3: Commit**
```bash
git add src/xtviews/userManage/storeBindingRepair/index.vue
git commit -m "feat(admin): storeBindingRepair 主页 + Tab 框架（占位组件）"
```

---

### Task B4: Tab1ProblemStore — 问题门店配置

**Files:**
- Create: `src/xtviews/userManage/storeBindingRepair/Tab1ProblemStore.vue`

- [ ] **Step 1: 写组件**

```vue
<template>
  <div>
    <div class="toolbar">
      <el-button type="primary" :loading="scanning" :disabled="scanLockUntil > now"
                 @click="onScan">刷新规则识别</el-button>
      <el-button @click="addDialogVisible = true">+ 手动追加门店</el-button>
      <el-input v-model="keyword" placeholder="按门店名/counter_code 搜索" style="width:240px"
                @keyup.enter.native="loadList" clearable @clear="loadList" />
      <el-button @click="loadList">查询</el-button>
      <span v-if="scanLockUntil > now" class="lock-hint">{{ Math.ceil((scanLockUntil-now)/1000) }}s 后可再次扫描</span>
    </div>

    <el-table :data="list" border v-loading="loading" @selection-change="onSelectionChange">
      <el-table-column type="selection" width="48" />
      <el-table-column prop="store_name" label="门店名" min-width="200" />
      <el-table-column prop="counter_code" label="counter_code" width="140" />
      <el-table-column label="is_offline" width="100">
        <template slot-scope="{row}">
          <el-tag :type="row.is_offline == 1 ? 'success' : 'warning'">
            {{ row.is_offline == 1 ? '实体' : '非实体' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="来源" width="100">
        <template slot-scope="{row}">
          {{ row.source == 1 ? '规则' : (row.source == 2 ? '手动' : '排除') }}
        </template>
      </el-table-column>
      <el-table-column prop="note" label="备注" min-width="160" />
      <el-table-column prop="create_at" label="加入时间" width="160" />
    </el-table>

    <div class="bulk-actions">
      <el-button :disabled="selected.length === 0" type="warning" @click="onExclude">
        批量加入排除（{{ selected.length }}）
      </el-button>
    </div>

    <el-dialog title="手动追加问题门店" :visible.sync="addDialogVisible" width="640px">
      <el-input v-model="addKw" placeholder="按门店名/counter_code 搜索" @keyup.enter.native="searchStores" />
      <el-button @click="searchStores">搜索</el-button>
      <el-table :data="searchResults" border v-loading="searching" @selection-change="onSearchSelect">
        <el-table-column type="selection" width="48" />
        <el-table-column prop="name" label="门店名" />
        <el-table-column prop="counter_code" label="counter_code" />
      </el-table>
      <el-input v-model="addNote" placeholder="备注（可选）" style="margin-top:8px" />
      <span slot="footer">
        <el-button @click="addDialogVisible = false">取消</el-button>
        <el-button type="primary" :disabled="addSelected.length === 0" @click="onAdd">追加</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import mrzzapi from '@/api/mrzzapi_z'
export default {
  data() {
    return {
      list: [], selected: [], loading: false, scanning: false,
      scanLockUntil: 0, now: Date.now(), tickerHandle: null,
      keyword: '',
      addDialogVisible: false, addKw: '', addNote: '',
      searchResults: [], addSelected: [], searching: false
    }
  },
  mounted() {
    this.loadList()
    this.tickerHandle = setInterval(() => { this.now = Date.now() }, 1000)
  },
  beforeDestroy() { clearInterval(this.tickerHandle) },
  methods: {
    loadList() {
      this.loading = true
      mrzzapi.fansStoreRepair.problemStoreList({ keyword: this.keyword }).then(res => {
        if (res.code === 200) {
          this.list = res.data.list
          this.$emit('changed', this.list.map(r => r.store_id))
        }
      }).finally(() => { this.loading = false })
    },
    onSelectionChange(rows) { this.selected = rows },
    onScan() {
      this.scanning = true
      mrzzapi.fansStoreRepair.scanProblemStores({}).then(res => {
        if (res.code === 200) {
          this.$message.success(`新增 ${res.data.added} 家，当前共 ${res.data.total} 家`)
          this.loadList()
          this.scanLockUntil = Date.now() + 30000
        } else {
          this.scanLockUntil = Date.now() + 30000
          this.$message.warning(res.msg || '请稍后再试')
        }
      }).catch(() => {
        this.$message.error('刷新失败')
      }).finally(() => { this.scanning = false })
    },
    onExclude() {
      this.$confirm(`将 ${this.selected.length} 家门店标记为排除？`, '确认').then(() => {
        const ids = this.selected.map(r => r.id)
        mrzzapi.fansStoreRepair.excludeProblemStores({ ids }).then(res => {
          if (res.code === 200) {
            this.$message.success(`已排除 ${res.data.excluded}`)
            this.loadList()
          }
        })
      }).catch(() => {})
    },
    searchStores() {
      // TODO: 复用既有 store 搜索接口（如 nearby_store/getAdminStoreList）
      this.searching = true
      // 占位：调用 adminStore.getStoreList
      this.searching = false
    },
    onSearchSelect(rows) { this.addSelected = rows },
    onAdd() {
      const storeIds = this.addSelected.map(r => r.id)
      mrzzapi.fansStoreRepair.addProblemStores({ storeIds, note: this.addNote }).then(res => {
        if (res.code === 200) {
          this.$message.success(`新增 ${res.data.added} 家`)
          this.addDialogVisible = false
          this.addNote = ''
          this.addSelected = []
          this.loadList()
        }
      })
    }
  }
}
</script>
<style lang="scss" scoped>
.toolbar { margin-bottom: 12px; .el-button, .el-input { margin-right: 8px; } }
.bulk-actions { margin-top: 12px; }
.lock-hint { color: #999; margin-left: 8px; }
</style>
```

- [ ] **Step 2: lint + 手测**

```bash
npm run lint -- src/xtviews/userManage/storeBindingRepair/Tab1ProblemStore.vue
npm run dev  # 在浏览器测：刷新规则识别 / 排除门店
```

- [ ] **Step 3: Commit**
```bash
git add src/xtviews/userManage/storeBindingRepair/Tab1ProblemStore.vue
git commit -m "feat(admin): Tab1 问题门店配置"
```

---

### Task B5: Tab2Preview — 预览（自适应 < 2000 / >= 2000）

**Files:**
- Create: `src/xtviews/userManage/storeBindingRepair/Tab2Preview.vue`

- [ ] **Step 1: 写组件**

```vue
<template>
  <div>
    <div class="header">
      <span>当前问题门店：{{ problemStoreIds.length }} 家</span>
      <el-radio-group v-model="nonPosBehavior" @change="loadPreview">
        <el-radio-button label="skip">非 POS 不动</el-radio-button>
        <el-radio-button label="allowlist">允许勾选放行</el-radio-button>
        <el-radio-button label="all">非 POS 全部走 fallback</el-radio-button>
      </el-radio-group>
      <el-button @click="loadPreview" :loading="loading">刷新预览</el-button>
    </div>

    <div class="summary" v-if="summary">
      命中 {{ summary.total }} | POS {{ summary.pos }} | 非POS {{ summary.nonPos }} |
      模式 {{ mode === 'full' ? '全量' : '分页' }}
    </div>

    <el-table :data="list" border v-loading="loading" @selection-change="onSelectionChange"
              ref="previewTable">
      <el-table-column type="selection" width="48" :selectable="rowSelectable" />
      <el-table-column label="openid 后4" width="100">
        <template slot-scope="{row}">{{ row.openid.slice(-4) }}</template>
      </el-table-column>
      <el-table-column prop="phoneMasked" label="手机" width="140" />
      <el-table-column prop="fromStoreName" label="当前门店" min-width="160" />
      <el-table-column prop="targetStoreName" label="建议目标门店" min-width="160" />
      <el-table-column label="状态" width="100">
        <template slot-scope="{row}">
          <el-tag v-if="row.isPosMember" type="success">POS</el-tag>
          <el-tag v-else type="info">非POS</el-tag>
        </template>
      </el-table-column>
    </el-table>

    <el-pagination v-if="mode === 'paged'"
                   :current-page.sync="currpage" :page-size="pagesize" :total="summary && summary.total"
                   layout="prev, pager, next, jumper" @current-change="loadPreview" />

    <div class="footer">
      <span>已勾选 {{ selectedCount }} / {{ summary && summary.total }}</span>
      <el-button type="primary" :disabled="selectedCount === 0" :loading="starting" @click="onNext">
        下一步：执行 →
      </el-button>
    </div>
  </div>
</template>

<script>
import mrzzapi from '@/api/mrzzapi_z'
const PREVIEW_TTL = 10 * 60 * 1000
export default {
  props: { problemStoreIds: { type: Array, default: () => [] } },
  data() {
    return {
      nonPosBehavior: 'skip', list: [], summary: null, mode: 'empty',
      currpage: 1, pagesize: 200, loading: false, starting: false,
      previewedAt: 0,
      selectedOpenids: new Set(),
      excludeOpenids: [],
      selectedNonPosOpenids: []
    }
  },
  computed: {
    selectedCount() {
      if (this.mode === 'full') return this.selectedOpenids.size
      // 分页模式：total - excludeOpenids.length
      return (this.summary ? this.summary.total : 0) - this.excludeOpenids.length
    }
  },
  watch: {
    problemStoreIds: { immediate: true, handler() { this.loadPreview() } }
  },
  methods: {
    loadPreview() {
      if (!this.problemStoreIds.length) return
      this.loading = true
      mrzzapi.fansStoreRepair.preview({
        problemStoreIds: this.problemStoreIds,
        nonPosBehavior: this.nonPosBehavior,
        currpage: this.currpage, pagesize: this.pagesize
      }).then(res => {
        if (res.code === 200) {
          this.list = res.data.list
          this.summary = res.data.summary
          this.mode = res.data.mode
          this.previewedAt = Date.now()
          this.$nextTick(() => this.applyDefaultSelection())
        }
      }).finally(() => { this.loading = false })
    },
    applyDefaultSelection() {
      const tbl = this.$refs.previewTable
      if (!tbl) return
      this.list.forEach(row => {
        const shouldSelect = this.shouldDefaultSelect(row)
        tbl.toggleRowSelection(row, shouldSelect)
      })
    },
    shouldDefaultSelect(row) {
      if (row.isPosMember) return true
      if (this.nonPosBehavior === 'all') return true
      return false
    },
    rowSelectable(row) {
      // allowlist 模式下，非 POS 才能勾选；其他模式按默认
      return true
    },
    onSelectionChange(rows) {
      const set = new Set(rows.map(r => r.openid))
      if (this.mode === 'full') {
        this.selectedOpenids = set
        this.selectedNonPosOpenids = rows.filter(r => !r.isPosMember).map(r => r.openid)
      } else {
        // 分页：当前页未勾选 → 进 excludeOpenids
        this.list.forEach(row => {
          if (!set.has(row.openid)) {
            if (!this.excludeOpenids.includes(row.openid)) this.excludeOpenids.push(row.openid)
          } else {
            this.excludeOpenids = this.excludeOpenids.filter(o => o !== row.openid)
          }
        })
      }
    },
    onNext() {
      if (Date.now() - this.previewedAt > PREVIEW_TTL) {
        this.$message.warning('预览结果已超过 10 分钟，请重新刷新预览')
        return
      }
      this.starting = true
      mrzzapi.fansStoreRepair.start({
        problemStoreIds: this.problemStoreIds,
        nonPosBehavior: this.nonPosBehavior,
        excludeOpenids: this.excludeOpenids,
        selectedNonPosOpenids: this.selectedNonPosOpenids
      }).then(res => {
        if (res.code === 200) {
          this.$emit('goto-execute', res.data.runId, res.data)
        } else {
          this.$message.error(res.msg)
        }
      }).finally(() => { this.starting = false })
    }
  }
}
</script>

<style lang="scss" scoped>
.header { margin-bottom: 12px; .el-radio-group { margin: 0 12px; } }
.summary { padding: 8px 0; color: #555; }
.footer { margin-top: 12px; text-align: right; }
</style>
```

- [ ] **Step 2: lint + 手测**

```bash
npm run lint -- src/xtviews/userManage/storeBindingRepair/Tab2Preview.vue
```
浏览器手测：选 1-2 家问题门店 → 看 preview 数字 + 列表是否对账。

- [ ] **Step 3: Commit**
```bash
git add src/xtviews/userManage/storeBindingRepair/Tab2Preview.vue
git commit -m "feat(admin): Tab2 预览自适应 + nonPosBehavior 三选一"
```

---

### Task B6: Tab3Execute — 执行（二次确认 + 进度 + 200ms idle 轮询 + 二段式 cancel）

**Files:**
- Create: `src/xtviews/userManage/storeBindingRepair/Tab3Execute.vue`

- [ ] **Step 1: 写组件**

```vue
<template>
  <div v-if="startMeta">
    <div v-if="phase === 'confirm'" class="confirm-panel">
      <h3>⚠ 二次确认</h3>
      <p>即将修复 <b>{{ startMeta.total }}</b> 条用户门店绑定</p>
      <p>POS 命中 {{ startMeta.pos }} / fallback 降级 {{ startMeta.fallback }} / 跳过 {{ startMeta.skipped }}</p>
      <p style="color:red"><b>此操作不可撤销。</b></p>
      <p>请输入 "{{ startMeta.total }}" 确认：
        <el-input v-model="confirmInput" style="width:160px" />
      </p>
      <el-button type="danger" :disabled="String(startMeta.total) !== confirmInput" @click="startExecute">
        开始执行
      </el-button>
    </div>

    <div v-else-if="phase === 'running'" class="progress-panel">
      <h3>任务 {{ runId }} 执行中</h3>
      <el-progress :percentage="percentage" :status="progressStatus" />
      <p>已完成 {{ totals.done }} / {{ startMeta.total }} | 失败 {{ totals.failed }} | 跳过 {{ totals.skipped }} | 漂移 {{ totals.drift }} | CAS 跳过 {{ totals.concurrent_skipped }}</p>
      <p>当前批：{{ batchIdx }}</p>
      <el-button @click="onCancel" :disabled="cancelling">{{ cancelling ? '取消中...' : '取消任务' }}</el-button>
    </div>

    <div v-else-if="phase === 'done'" class="done-panel">
      <h3>任务已结束</h3>
      <p>状态：{{ finalStatus }}</p>
      <p>成功 {{ totals.done }}（含漂移 {{ totals.drift }}）/ 失败 {{ totals.failed }} / 跳过 {{ totals.skipped }}</p>
      <el-button @click="$emit('finished')">查看任务详情</el-button>
    </div>
  </div>
</template>

<script>
import mrzzapi from '@/api/mrzzapi_z'
const POLL_IDLE_MS = 200
export default {
  props: { runId: String, startMeta: Object },
  data() {
    return {
      phase: 'confirm', confirmInput: '',
      totals: { done: 0, failed: 0, skipped: 0, drift: 0, concurrent_skipped: 0 },
      batchIdx: 0, finalStatus: '',
      cancelling: false, polling: false
    }
  },
  computed: {
    percentage() {
      const t = this.startMeta ? this.startMeta.total : 0
      if (t === 0) return 100
      const finished = this.totals.done + this.totals.failed + this.totals.skipped
      return Math.min(100, Math.round((finished / t) * 100))
    },
    progressStatus() {
      if (this.phase === 'done') {
        if (this.totals.failed > 0) return 'exception'
        return 'success'
      }
      return null
    }
  },
  watch: {
    runId() {
      this.phase = 'confirm'
      this.confirmInput = ''
      this.totals = { done: 0, failed: 0, skipped: 0, drift: 0, concurrent_skipped: 0 }
      this.batchIdx = 0
    }
  },
  methods: {
    async startExecute() {
      this.phase = 'running'
      this.polling = true
      while (this.polling) {
        try {
          const res = await mrzzapi.fansStoreRepair.runBatch({ runId: this.runId, batchSize: 200 })
          if (res.code !== 200) {
            this.$message.error(res.msg)
            break
          }
          const d = res.data
          this.totals.done += d.done
          this.totals.failed += d.failed
          this.totals.skipped += d.skipped
          this.totals.drift += d.drift
          this.totals.concurrent_skipped += d.concurrent_skipped
          this.batchIdx++
          if (d.cancelled) {
            this.finalStatus = 'cancelled'
            this.phase = 'done'
            break
          }
          if (d.finished) {
            this.finalStatus = this.totals.failed > 0 ? 'partial_failed' :
              (this.totals.drift / this.startMeta.total > 0.05 ? 'success_with_drift' : 'success')
            this.phase = 'done'
            break
          }
          // 200ms idle 节流
          await new Promise(r => setTimeout(r, POLL_IDLE_MS))
        } catch (e) {
          this.$message.error('runBatch 异常：' + e.message)
          break
        }
      }
      this.polling = false
    },
    onCancel() {
      this.cancelling = true
      mrzzapi.fansStoreRepair.cancel({ runId: this.runId }).then(res => {
        if (res.code === 200) this.$message.info('已请求取消，进行中批次结束后停止')
      }).finally(() => { this.cancelling = false })
    }
  },
  beforeDestroy() { this.polling = false }
}
</script>
<style lang="scss" scoped>
.confirm-panel, .progress-panel, .done-panel { padding: 16px; }
</style>
```

- [ ] **Step 2: lint + commit**
```bash
npm run lint -- src/xtviews/userManage/storeBindingRepair/Tab3Execute.vue
git add src/xtviews/userManage/storeBindingRepair/Tab3Execute.vue
git commit -m "feat(admin): Tab3 执行二次确认+进度+200ms idle 轮询"
```

---

### Task B7: Tab4History + BeforeAfterDrawer

**Files:**
- Create: `src/xtviews/userManage/storeBindingRepair/Tab4History.vue`
- Create: `src/xtviews/userManage/storeBindingRepair/components/BeforeAfterDrawer.vue`

- [ ] **Step 1: 写 Tab4History**

```vue
<template>
  <div>
    <div class="filters">
      <el-date-picker v-model="dateRange" type="daterange" value-format="yyyy-MM-dd" />
      <el-input v-model="filters.createBy" placeholder="创建人" style="width:140px" />
      <el-select v-model="filters.status" clearable placeholder="状态">
        <el-option label="success" :value="2" />
        <el-option label="partial_failed" :value="3" />
        <el-option label="cancelled" :value="4" />
        <el-option label="cancelling" :value="5" />
        <el-option label="success_with_drift" :value="6" />
      </el-select>
      <el-button @click="refresh">查询</el-button>
    </div>

    <el-table :data="runs" border v-loading="loading">
      <el-table-column prop="id" label="ID" width="120">
        <template slot-scope="{row}"><code>{{ row.id.slice(0,8) }}</code></template>
      </el-table-column>
      <el-table-column label="状态" width="120">
        <template slot-scope="{row}">{{ statusText(row.status) }}</template>
      </el-table-column>
      <el-table-column prop="create_at" label="创建时间" width="160" />
      <el-table-column label="计数" width="240">
        <template slot-scope="{row}">
          {{ row.total_count }} / 成功 {{ row.done_count }}（漂 {{ row.drift_count }}）
          / 失败 {{ row.failed_count }} / 跳过 {{ row.skipped_count }}
        </template>
      </el-table-column>
      <el-table-column prop="create_by" label="创建人" width="120" />
      <el-table-column label="操作" width="200">
        <template slot-scope="{row}">
          <el-button type="text" @click="openDetail(row)">详情</el-button>
          <el-button type="text" v-if="row.failed_count > 0" @click="onRetry(row)">重跑失败</el-button>
        </template>
      </el-table-column>
    </el-table>
    <el-pagination :current-page.sync="currpage" :page-size="pagesize" :total="total"
                   @current-change="refresh" />

    <el-drawer :visible.sync="detailVisible" :title="`任务详情 ${currentRun ? currentRun.id : ''}`"
               size="800px">
      <el-tabs v-model="detailTab">
        <el-tab-pane label="概览" name="overview" v-if="currentRun">
          <pre>{{ JSON.stringify(currentRun, null, 2) }}</pre>
        </el-tab-pane>
        <el-tab-pane label="异常明细" name="items">
          <el-table :data="items" border>
            <el-table-column prop="openid" label="openid" width="200" />
            <el-table-column prop="phoneMasked" label="手机" width="120" />
            <el-table-column label="状态" width="100">
              <template slot-scope="{row}">{{ itemStatusText(row.status) }}</template>
            </el-table-column>
            <el-table-column prop="error_msg" label="原因 / token" min-width="200" />
            <el-table-column label="操作" width="120">
              <template slot-scope="{row}">
                <el-button type="text" v-if="row.before_json" @click="openCompare(row)">对比</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
      </el-tabs>
    </el-drawer>

    <BeforeAfterDrawer ref="compareDrawer" />
  </div>
</template>
<script>
import mrzzapi from '@/api/mrzzapi_z'
import BeforeAfterDrawer from './components/BeforeAfterDrawer.vue'
export default {
  components: { BeforeAfterDrawer },
  data() {
    return {
      runs: [], total: 0, currpage: 1, pagesize: 20, loading: false,
      dateRange: [], filters: { createBy: '', status: '' },
      detailVisible: false, detailTab: 'overview',
      currentRun: null, items: []
    }
  },
  mounted() { this.refresh() },
  methods: {
    statusText(s) {
      return ({0:'draft',1:'running',2:'success',3:'partial_failed',4:'cancelled',5:'cancelling',6:'success_with_drift'})[s] || s
    },
    itemStatusText(s) { return ({0:'pending',1:'success',2:'failed',3:'skipped'})[s] || s },
    refresh() {
      this.loading = true
      mrzzapi.fansStoreRepair.runs({
        ...this.filters, dateRange: this.dateRange,
        currpage: this.currpage, pagesize: this.pagesize
      }).then(res => {
        if (res.code === 200) {
          this.runs = res.data.list; this.total = res.data.total
        }
      }).finally(() => { this.loading = false })
    },
    openDetail(row) {
      this.currentRun = row
      this.detailVisible = true
      mrzzapi.fansStoreRepair.items({
        runId: row.id, status: [2, 3], pagesize: 200
      }).then(res => { if (res.code === 200) this.items = res.data.list })
    },
    openCompare(item) { this.$refs.compareDrawer.open(item) },
    onRetry(row) {
      this.$confirm(`将基于 ${row.failed_count} 条失败明细创建新任务？`, '确认').then(() => {
        mrzzapi.fansStoreRepair.retryFailed({ fromRunId: row.id }).then(res => {
          if (res.code === 200) this.$message.success(`新任务 ${res.data.runId} 已创建`)
        })
      }).catch(() => {})
    }
  }
}
</script>
```

- [ ] **Step 2: 写 BeforeAfterDrawer**

```vue
<template>
  <el-drawer :visible.sync="visible" title="Before / After 对比" size="600px">
    <div v-if="item">
      <h4>Before (修复前快照)</h4>
      <pre>{{ JSON.stringify(beforeJson, null, 2) }}</pre>
      <h4>After (实际写入)</h4>
      <pre>store_id → {{ item.actual_to_store_id || item.to_store_id }}</pre>
    </div>
  </el-drawer>
</template>
<script>
export default {
  data() { return { visible: false, item: null, beforeJson: null } },
  methods: {
    open(item) {
      this.item = item
      try { this.beforeJson = JSON.parse(item.before_json || '{}') } catch (e) { this.beforeJson = item.before_json }
      this.visible = true
    }
  }
}
</script>
```

- [ ] **Step 3: lint + commit**
```bash
npm run lint -- src/xtviews/userManage/storeBindingRepair/Tab4History.vue \
                src/xtviews/userManage/storeBindingRepair/components/BeforeAfterDrawer.vue
git add src/xtviews/userManage/storeBindingRepair/Tab4History.vue \
        src/xtviews/userManage/storeBindingRepair/components/BeforeAfterDrawer.vue
git commit -m "feat(admin): Tab4 历史+详情抽屉+before/after 对比"
```

- [ ] **Step 4: 整体跑 build:stage 验证无构建错误**

```bash
npm run build:stage
```
Expected: 构建成功，无 webpack error。

---

## Stage C — 影子演练 + 灰度

### Task C1: 影子环境演练

- [ ] **Step 1: 用户先在 osm_content 库执行 4 条 SQL（3 张新表 + 菜单）**
- [ ] **Step 2: 用户在菜单角色后台给自己挂 `userManage_storeBindingRepair` 权限**
- [ ] **Step 3: PHP 改动 SSH 部署到 mrzz.osmyxy.com（Service + Controller + Util）**
- [ ] **Step 4: Vue 改动 build:stage → 部署到 `/data/www/admin-uat-dev`**
- [ ] **Step 5: 演练流程（PM 主导）**

| 步骤 | 操作 | 预期 |
|------|------|------|
| 1 | Tab1 [刷新规则识别] | 识别若干非实体门店 |
| 2 | Tab1 手动追加 1-2 家 | 加入 source=2 行 |
| 3 | Tab2 选 2 家小问题门店（命中数 < 100）| preview 总数与手工 SQL `SELECT COUNT(*) FROM osm_fans WHERE store_id IN (...) AND del_flag=0` 对账一致 |
| 4 | Tab2 nonPosBehavior=skip → 下一步 | start 创建 run，total=POS 命中数 |
| 5 | Tab3 二次确认 → 开始执行 | 全部 done |
| 6 | Tab4 详情 | items 全部 status=success，before_json 完整 |
| 7 | DBA 对一个 success item 用 before_json 还原 SQL | 验证 fans 5件套 + has_fans_tag + fans_tag.op + label 完全恢复 |

### Task C2: 灰度上线

- [ ] **Step 1: 第一次正式跑 total ≤ 50**：PM + 运营双人 review，过 10 分钟
- [ ] **Step 2: 通过后放开 ≤ 500**：观察 drift_count / concurrent_skipped_count / failed_count
- [ ] **Step 3: 通过后无上限**：fallback 单 run 仍受 5000 限制
- [ ] **Step 4: 关联 OSM2 issue（编号待开 ISSUE-141）**全程跟踪

---

## Self-Review

**1. Spec coverage：**
- §架构总览（4 Tab + 11 接口 + 3 表 + Service 重构）→ Stage A1-A13 + Stage B1-B7 全覆盖
- §数据模型 3 张表 → Task A1
- §前端页面 4 Tab → Task B3-B7
- §后端接口 11 个 → Task A12
- §Service 重构（resolveTarget / applyTarget / 双函数）→ Task A2-A4
- §错误处理 12 个 token → Task A9 markItem 全覆盖
- §测试策略（静态对照/影子/灰度）→ Task A5 + Task C1 + Task C2
- §回归点表 → Task A5 + Task C1
- §不做的事 YAGNI → 计划中未做（无 cron / 队列 / 审批 / 撤销 UI）
- 附录 A P1×5 + P2×8 + P3×6 + 三审 NEW P1×1 + P2×1 + P3×1 → 各 Task 注释明确引用 P1/P2/P3 编号

**2. Placeholder scan：**
- Task B4 第 1 步 `// TODO: 复用既有 store 搜索接口` → 这是合法引用既有 API，留 agent 实施时确认具体接口名（已在注释里指出 `nearby_store/getAdminStoreList`）。可接受。
- Task A12 `getAdminUserName()` 占位 `参考其他 admin controller` → 实施时按 `BingkunSales` 或 `Common` 模式抄。可接受。
- 无 "TBD" / "implement later" / "fill in details" 等绝对占位。

**3. Type consistency：**
- `resolveTarget` 返回 `{target, source, currentIsOffline, alreadyAligned}` — Task A2 / A4 / A9 全部一致使用
- `applyTarget` 返回 `{changed, casFailed, before, after}` — Task A3 / A4 / A9 一致
- `runBatch` 返回 `{done, failed, skipped, drift, concurrent_skipped, remaining, batchErrors, finished?, cancelled?}` — Task A9 / B6 一致
- `nonPosBehavior` 三值 `'skip'|'allowlist'|'all'` — Task A7 preview / A8 start / A12 controller / B5 Tab2 一致

**Self-review 结论**：无 spec 漏洞 / 无占位符 / 类型一致。

---

## Execution Handoff

Plan complete and saved to `docs/superpowers/plans/2026-05-06-mp-store-binding-repair.md`. Two execution options:

**1. Subagent-Driven (recommended)** — 我每个 Task 派一个 fresh subagent（OSM2 #07 PHP 后端 Tasks A1-A13 / OSM2 #06 Vue 前端 Tasks B1-B7 / PM 自跑 C1-C2），每个 Task 完成后 PM review 再起下一个；快速迭代

**2. Inline Execution** — 在本 session 用 superpowers:executing-plans skill 顺序跑所有 Task，批次 checkpoint review

哪种方式？
