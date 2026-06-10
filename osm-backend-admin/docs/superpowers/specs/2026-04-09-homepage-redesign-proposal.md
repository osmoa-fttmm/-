# Web 后台首页重构方案（v2）

## 背景

当前首页以「用户投稿」为核心指标（总投稿数、待审核、已发布），辅以小程序 PV/UV 数据和便捷链接。但项目核心已转向**会员运营**，首页未能反映以下关键数据：

- 会员体系（POS 会员）的整体状态
- 小程序用户增长与活跃
- 公众号粉丝状态
- 企业微信客户覆盖
- 跨渠道用户重合与转化

## 数据质量评估

| 项目 | 数值 | 说明 |
|------|------|------|
| 小程序用户 | 292,692 | `osm_fans` del_flag=0 |
| 其中有 unionid | 240,256 (82%) | 覆盖率高，渠道重合统计可靠 |
| 公众号关注中 | 529,026 | `osm_wechat_fans` subscribe=1 |
| 公众号取关 | 531 | subscribe=0 |
| 企微外部联系人 | 1,066 | `osm_wecom_external_contact` |
| 索引状态 | 全部就绪 | `create_at`、`unionid`、`subscribe_time` 均有索引 |

## 设计原则

1. **一屏看全局**：打开首页即掌握业务健康度
2. **数据驱动**：所有指标标注统计口径
3. **可操作**：每个数据块点击可跳转对应管理页面
4. **性能优先**：渠道重合等重查询加缓存

---

## 首页布局

### 第一行：核心 KPI 卡片（4 个）

| 卡片 | 主指标 | 副指标 | 数据来源 | 口径说明 | 点击跳转 |
|------|--------|--------|----------|----------|----------|
| POS 会员 | 总量 | 今日新增 | `bingkunDashV2.memberOverview` | 秉坤系统注册会员 | `/thirdparty/memberData` |
| 小程序用户 | 总量 | 今日新增 | 新接口 `getHomeSummary` | `osm_fans` del_flag=0 | `/users/miniapp` |
| 公众号粉丝 | 关注中总量 | 今日新关注 | 新接口 `getHomeSummary` | subscribe=1，不含已取关 | `/wechatOA/fans` |
| 企微客户 | 外部联系人总量 | 配置客户联系的员工数 | `wecom.getUserStats` | 当前同步数据 | `/wecom/external` |

每个卡片展示：主数字 + 副指标 + Tooltip 标注统计口径

### 第二行：渠道重合 + 今日活跃（左右分栏）

**左侧：渠道用户重合（表格形式）**

| 渠道组合 | 说明 |
|----------|------|
| 小程序用户（有 unionid） | 240,256 |
| 小程序 ∩ 公众号 | unionid 交集，subscribe=1 |
| 小程序 ∩ 企微 | unionid 交集 |
| 三端重合 | 三个渠道 unionid 都存在 |

- 统计基于 unionid 匹配，明确标注「基于 unionid 关联，覆盖 82% 小程序用户」
- 数据来源：新接口 `getChannelOverlap`，服务端缓存 1 小时
- 展示为简洁表格，不用韦恩图（避免引入新图表库）

**右侧：今日小程序活跃**

| 指标 | 说明 |
|------|------|
| PV | 页面访问次数 |
| UV | 独立访客数 |
| 新注册 | 今日新注册用户数 |
| 访问来源 TOP3 | 按 scene 百分比列表（不用柱状图） |

- 数据来源：`subapi._w.home.getUVAndPV`（已有）
- 标注数据截止时间：「截至今日 HH:MM」

### 第三行：用户增长趋势（折线图）

- 折线图：近 30 天每日新增（三条线：小程序 / 公众号 / 企微）
- 时间范围固定 30 天，不提供更长范围（避免全表扫描）
- 数据来源：新接口 `getUserGrowthTrend`
- SQL 已有索引保障：
  - `osm_fans.create_at` — idx_create_at
  - `osm_wechat_fans.subscribe_time` — idx_subscribe_time
  - `osm_wecom_external_contact.synced_at` — 数据量小（1066 条）无需优化

### 第四行：运营快览（三列卡片）

| 模块 | 内容 | 数据来源 | 统计周期 |
|------|------|----------|----------|
| 门店 TOP5 | 近 30 天销售额 | `bingkunDashV2.topRankings` | 标题标注「近 30 天」 |
| BA 排行 TOP5 | 近 30 天销售额 | `bingkunDashV2.baRanking` | 标题标注「近 30 天」 |
| 热门产品 TOP5 | 近 30 天销量 | `bingkunDashV2.productRanking` | 标题标注「近 30 天」 |

### 第五行：便捷链接

保留现有 6 组外部链接。展开/收起状态存 `localStorage`，记住用户偏好。

---

## 新增后端接口

### 1. `getHomeSummary` — 首页汇总数据

合并多个简单统计为一个接口，减少前端请求数。

```
POST api/wechat_official/wecom_manage/getHomeSummary
返回：
{
  "mini_total": 292692,           // 小程序用户总数（del_flag=0）
  "mini_today": 15,              // 今日新增小程序用户
  "official_total": 529026,       // 公众号关注中（subscribe=1）
  "official_today": 30,           // 今日新关注
  "wecom_contact_total": 1066,    // 企微外部联系人
  "wecom_follow_user_count": 175, // 配置了客户联系的企微员工数
  "data_time": "2026-04-09 14:30" // 数据截止时间
}
```

### 2. `getChannelOverlap` — 渠道重合统计

```
POST api/wechat_official/wecom_manage/getChannelOverlap
返回：
{
  "mini_with_unionid": 240256,    // 有 unionid 的小程序用户数
  "mini_and_official": 180000,    // 小程序 ∩ 公众号（unionid + subscribe=1）
  "mini_and_wecom": 500,          // 小程序 ∩ 企微
  "official_and_wecom": 300,      // 公众号 ∩ 企微
  "all_three": 200,               // 三端重合
  "unionid_coverage": "82%",      // unionid 覆盖率
  "cached_at": "2026-04-09 14:00" // 缓存时间
}
```

- 服务端缓存 1 小时（Redis 或文件缓存）
- SQL 基于 unionid 做 EXISTS 子查询，所有字段有索引

### 3. `getUserGrowthTrend` — 近 N 天各渠道每日新增

```
POST api/wechat_official/wecom_manage/getUserGrowthTrend
入参：days (默认 30，最大 90)
返回：
{
  "dates": ["2026-03-10", "2026-03-11", ...],
  "miniprogram": [5, 12, 8, ...],
  "official_account": [20, 15, 30, ...],
  "wecom": [2, 0, 3, ...]
}
```

SQL 示例：
```sql
-- 小程序（有索引 idx_create_at）
SELECT DATE(create_at) as d, COUNT(*) as c
FROM osm_fans WHERE del_flag=0 AND create_at >= '2026-03-10'
GROUP BY DATE(create_at);

-- 公众号（有索引 idx_subscribe_time，注意是 unix timestamp）
SELECT DATE(FROM_UNIXTIME(subscribe_time)) as d, COUNT(*) as c
FROM osm_wechat_fans WHERE subscribe=1 AND subscribe_time >= UNIX_TIMESTAMP('2026-03-10')
GROUP BY DATE(FROM_UNIXTIME(subscribe_time));

-- 企微（数据量小，全表扫描也快）
SELECT DATE(synced_at) as d, COUNT(*) as c
FROM osm_wecom_external_contact WHERE synced_at >= '2026-03-10'
GROUP BY DATE(synced_at);
```

---

## 现有接口复用

| 数据需求 | 接口 | 状态 |
|----------|------|------|
| 小程序 PV/UV/新增 | `subapi._w.home.getUVAndPV` | 已有 |
| 企微成员/客户统计 | `mrzzapi._z.wecom.getUserStats` | 已有 |
| 销售趋势 | `mrzzapi._z.bingkunDashV2.salesTrend` | 已有（第三行备选 Tab） |
| 会员概览 | `mrzzapi._z.bingkunDashV2.memberOverview` | 已有 |
| 门店/BA/产品排行 | `mrzzapi._z.bingkunDashV2.topRankings` | 已有 |

---

## 去掉的内容

| 现有模块 | 处理方式 |
|----------|----------|
| 用户投稿统计（4 个 KPI） | 移除，投稿审核入口保留在侧边栏 `/content` |
| 最近投稿列表 | 移除 |
| 小程序访问方式横向柱状图 | 精简为 TOP3 百分比列表，归入今日活跃卡片 |

---

## 实施步骤

| 步骤 | 内容 | 涉及 |
|------|------|------|
| 1 | 后端新增 3 个接口 | TP5 WecomManage.php |
| 2 | 前端重构首页：KPI 卡片 + 渠道重合 + 今日活跃 | Vue2 index.vue |
| 3 | 前端添加用户增长趋势折线图 | Vue2 index.vue + ECharts |
| 4 | 前端添加运营快览三列 | Vue2 index.vue |
| 5 | 便捷链接保留 + localStorage 记忆展开状态 | Vue2 index.vue |
| 6 | 联调验证 | 全链路 |

---

## 技术要点

- **图表库**：复用已有 ECharts，按需引入折线图模块
- **加载态**：每个区块独立 `v-loading`，先到先显
- **缓存策略**：`getChannelOverlap` 服务端缓存 1 小时；其余接口不缓存（数据量小，查询快）
- **便捷链接**：展开/收起状态存 `localStorage`
- **口径标注**：所有 KPI 卡片有 Tooltip 说明统计口径；渠道重合标注 unionid 覆盖率；TOP5 标题带时间范围
