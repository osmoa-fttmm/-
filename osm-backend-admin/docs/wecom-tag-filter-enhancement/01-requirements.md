# 企微外部联系人 — 客户标签复杂筛选 需求分析报告

> 角色: OSM2 #02 需求分析师
> 日期: 2026-04-15
> 关联页面: `/wecom/external/index?pagesize=10&currpage=1`
> 关联文件: `src/xtviews/wecom/external/index.vue`

---

## 1. 现状调研

### 1.1 前端现状

| 项目 | 现状 |
|------|------|
| 页面文件 | `src/xtviews/wecom/external/index.vue` |
| 路由 name | `wecom_external_index`（在 `src/router/xtmodules/manage_wecom.js`） |
| 标签下拉组件 | `<el-select v-model="filterTagId">` + `<el-option-group>`（按企微标签组分组），**单选**，clearable + filterable |
| 标签数据来源 | `mrzzapi._z.wecom.getCorpTagList()` → `tagGroups`（结构: `[{group_id, group_name, tags:[{id,name}]}]`） |
| 筛选触发 | `@change="onFilterChange"` → 重置到第一页后调用 `getDatas()` 与 `fetchStats(params)` |
| 列表接口 | `GET wechat_official.wecom_manage/getExternalContactList` |
| 统计接口 | `GET wechat_official.wecom_manage/getExternalStats` |
| 当前传参字段 | `tag_id`（单值，string） |
| 导出接口 | `wechat_official.wecom_manage/exportExternalContacts`（同样传 `tag_id` 单值） |

### 1.2 后端现状

文件: `application/api/controller/wechat_official/WecomManage.php`（远程 `root@101.37.182.77:/www/wwwroot/mrzz.osmyxy.com`），DB 连接 `database.osm_content`（库 `osm-content`）。

关键代码（list 与 stats 同型）:

```php
$tagId = $this->request->get('tag_id', '');
if ($tagId) {
    $query->join('osm_wecom_external_tag t', 'c.external_userid = t.external_userid')
          ->where('t.tag_id', $tagId);
}
```

**问题**: 仅支持单 `tag_id`，无多选与逻辑组合能力；list / count / stats / export 4 处都做了**手抄式重复 join**，任何参数变更都要 4 处同步改。

### 1.3 数据模型与体量

| 表 | 行数 | 关键字段 | 备注 |
|----|------|---------|------|
| `osm_wecom_external_contact` | 1 540 | `external_userid` (PK), `name`, `unionid`, `type`, `gender` | 客户主表 |
| `osm_wecom_external_tag` | 5 167 | `(external_userid, userid, tag_id)` 联合唯一，`KEY idx_ext`, `KEY idx_tag` | 客户-标签关系（注意带 `userid` 维度，同一客户被不同跟进人打标各占一行） |
| `osm_wecom_corp_tag` | 79 | `id` (PK, 企微 tag id), `group_id`, `name` | 企微客户标签字典 |

平均每个客户约 3.4 个标签；标签总量 79 个、标签组若干，规模可控。

---

## 2. 用户画像 & 场景

### 2.1 用户画像

**I am**: OSM 总部 / 区域品牌运营人员（典型角色：私域运营、客户成功、品牌活动经理）
- 每天面对 1 500+ 客户的精细化分层运营任务
- 已经在企微给客户打了"地区/会员等级/活动参与/产品偏好/生命周期阶段"等多维标签
- 不写 SQL，但能熟练用 Excel 多条件筛选

**Trying to**: 用现有标签精准圈出"该被某次推送/某场活动/某轮回访"触达的客户子集

**But**: 当前页面只能选一个标签，复杂条件只能"手工导出全量 → Excel 二次过滤"

**Because**: 筛选 UI 是单选 select，后端 `tag_id` 也是单值

**Which makes me feel**: 受限、效率低，导出 + Excel 流程让"有数据等于没数据"

### 2.2 典型场景

| # | 场景 | 业务目的 | 标签表达 |
|---|------|---------|---------|
| 1 | 找出**同时**带"VIP 会员" **AND** "杭州区域" 的客户 | 区域 VIP 专场活动定向邀请 | A AND B |
| 2 | 找出"双 11 参与" **OR** "618 参与"，但**不是** "已退订" 的客户 | 大促复购召回 | (A OR B) AND NOT C |
| 3 | 找出"高消费意向" **AND** ("孕产人群" **OR** "敏感肌人群") **AND NOT** "已成交" | 孕婴/敏感肌新品试用招募 | A AND (B OR C) AND NOT D |

场景 1 单层即可；场景 2、3 需要分组与嵌套。

---

## 3. 功能需求清单

### FR-1 同组内多选标签
- **描述**: 用户可选中 2 个以上的标签作为单一条件项
- **验收标准**:
  - Given 用户在筛选构造器中选择 ≥ 2 个标签
  - When 默认连接符为"任一(OR)"
  - Then 后端按 `WHERE tag_id IN (id1,id2,...)` 执行，且总数、分页、统计均一致

### FR-2 与 / 或 / 非 三种逻辑运算符
- **描述**: 每个"标签组"内支持 AND / OR；每个"标签组"或单个标签前可勾选 NOT
- **验收标准**:
  - Given 表达式 `tagA AND NOT tagB`
  - When 提交筛选
  - Then 返回的客户必须**含 tagA 且不含 tagB**，count、分页 total、统计卡片同步

### FR-3 条件构造器弹窗
- **描述**: 在原标签下拉位旁新增"高级筛选"按钮，弹出 `el-dialog` 内含构造器；构造器以"条件组"为最小单元，组内多标签 + AND/OR/NOT，组与组之间默认 AND（v1 不支持嵌套 group，见开放问题 OQ-1）
- **UI 雏形**:
  ```
  [组 1]  [AND ▼] [tag-multi-select] [✗ 取反]   [+ 添加组]
  [组 2]  [OR  ▼] [tag-multi-select] [✗ 取反]   [- 删除]
  ─────────────────────────────────────
  生效表达式预览: (tagA OR tagB) AND NOT (tagC)
  [取消] [清空] [应用]
  ```
- **验收标准**:
  - 弹窗可保存当前编辑态；点击"应用"后页面顶部"筛选中"标签栏显示人类可读的表达式
  - 关闭弹窗未点应用则放弃修改
  - 条件为空时"应用"等于清除筛选

### FR-4 筛选结果与分页、统计一致
- **描述**: list / count / stats / export 4 个出口必须共用同一套筛选解析与 SQL 构造逻辑
- **验收标准**:
  - 任意复杂表达式下，列表 total 与统计卡片 `taggedCount`、`miniMatched` 等基数对得上
  - 分页翻页保持表达式不变（URL query 中携带）
  - 导出 CSV 行数 == 当前 total

### FR-5 URL & 后端参数升级
- **描述**: 新增 `tag_filter`（JSON 字符串，URL-encoded）参数承载表达式；旧 `tag_id` 单值参数保留 30 天向后兼容
- **JSON Schema 草案**:
  ```json
  {
    "op": "AND",
    "groups": [
      { "op": "OR",  "not": false, "tag_ids": ["TAG_001","TAG_002"] },
      { "op": "AND", "not": true,  "tag_ids": ["TAG_009"] }
    ]
  }
  ```
- **验收标准**: 同时传 `tag_id` 与 `tag_filter` 时，以 `tag_filter` 为准并打 deprecation 日志

---

## 4. 非功能需求

| 编号 | 需求 | 阈值 |
|------|------|------|
| NFR-1 | 表达式复杂度上限 | 最多 5 个条件组，每组最多 20 个标签 ID（前端校验 + 后端二次校验，超限 422） |
| NFR-2 | 列表查询 P95 延迟 | ≤ 800 ms（当前 1 540 客户 / 5 167 关系，规模小，不应回归） |
| NFR-3 | SQL 注入安全 | 所有 tag_id 走参数绑定；运算符走白名单枚举 |
| NFR-4 | 兼容旧链接 | `?tag_id=xxx` 仍可正常筛选 30 天 |
| NFR-5 | 保存常用筛选方案（v1.5） | 用户可命名保存当前表达式（按 admin user_id 维度），下次直接选用。**v1 不做**，留 v1.5 |

---

## 5. 边界与风险

### 5.1 NOT 在 SQL 中的安全表达
- **风险**: 关系表 `osm_wecom_external_tag` 是 1:N，`WHERE tag_id != X` 会把"该客户其他行"误判为命中
- **正确写法**:
  ```sql
  -- "含 A":
  external_userid IN (SELECT external_userid FROM osm_wecom_external_tag WHERE tag_id IN (...))
  -- "不含 B":
  external_userid NOT IN (SELECT external_userid FROM osm_wecom_external_tag WHERE tag_id IN (...))
  ```
- **结论**: 必须用子查询 / EXISTS，禁止直接 join 后写反向条件

### 5.2 性能与 SQL 爆炸
- 当前 5 167 关系行，5 个 IN 子查询完全可承受
- **防爆护栏**:
  - 复杂度白盒限制（NFR-1）
  - 后端给所有子查询走 `idx_tag` 索引
  - 给 `osm_wecom_external_tag` 增加 `(tag_id, external_userid)` 复合索引以加速覆盖（DB-MIGRATION-1）

### 5.3 向后兼容
- 旧入口（外部链接、收藏夹、其他模块跳转传 `?tag_id=`）要保留语义
- 导出接口同步升级，否则导出与列表会不一致

### 5.4 跟进人维度二义性
- `osm_wecom_external_tag` 的唯一键含 `userid`（跟进成员），意味着"同一客户被不同员工打的同一标签"占多行
- **决策**: 标签筛选语义"客户是否拥有标签 X"应**忽略** `userid` 维度，子查询 `DISTINCT external_userid`

---

## 6. 开放问题清单（待业务决策）

| ID | 问题 | 选项 | 建议 |
|----|------|------|------|
| OQ-1 | 是否支持嵌套分组？例如 `A AND (B OR (C AND D))` | (a) v1 只允许一层组；(b) v1 就支持任意嵌套 | **建议 a**：覆盖 90% 场景且 UI 复杂度低 |
| OQ-2 | NOT 作用在"单标签"还是"整组" | (a) 仅整组取反；(b) 单标签可前置 NOT；(c) 两者都支持 | **建议 a**：表达力够、UI 干净 |
| OQ-3 | 组与组之间的连接符固定 AND 还是可选 | (a) 固定 AND；(b) 可选 AND/OR | **建议 a**：与"嵌套不开放"配套；要 OR 可用同组多标签实现 |
| OQ-4 | 是否需要"保存常用筛选方案" | v1 / v1.5 / 不做 | **建议 v1.5**，先验证基础可用再上 |
| OQ-5 | "跟进人 + 标签"组合是否需要按"该跟进人打的标签"过滤 | (a) 标签筛选与跟进人独立；(b) 必须是同一跟进人打的标签 | **建议 a**：与现有语义一致，避免歧义 |
| OQ-6 | 导出是否也升级支持复杂表达式 | (a) 是；(b) 仅列表，导出仍用单值 | **建议 a**：FR-4 一致性要求 |
| OQ-7 | 表达式是否进 URL（可分享） | (a) 进 URL（base64/JSON）；(b) 仅前端 state | **建议 a**：方便分享筛选链接 |
| OQ-8 | 空表达式语义 | (a) 等于不筛选；(b) 等于"无任何标签的客户" | **建议 a** |

---

## 7. 后续协作

- 开放问题需 **#01 项目经理 / 业务方** 在下一次评审会上拍板
- 拍板后由 **#03 产品设计师** 出条件构造器交互稿
- 由 **#06 Web 后台** 与 **#07 远程 PHP** 分别按 FR-1~FR-5 + DB-MIGRATION-1 排期
