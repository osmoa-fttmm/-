# 秉坤 POS 数据可视化仪表盘 PRD

> **版本**: v1.0
> **作者**: OSM 产品经理
> **日期**: 2026-03-11
> **状态**: 待评审

---

## 1. 产品概述（Executive Summary）

我们正在为 OSM 管理后台的「第三方数据管理 - 秉坤」模块构建一个**数据可视化仪表盘**，面向运营人员和管理层，将目前分散在四个表格页面（会员列表、积分明细、消费记录、门店销售）中的 POS 数据，转化为直观的图表和 KPI 卡片。仪表盘支持**三级钻取**（概览 -> 维度分析 -> 明细数据），使决策者能在 30 秒内掌握销售趋势、会员健康度和门店绩效，无需手动翻阅多页表格。

---

## 2. 问题陈述（Problem Statement）

### 问题框架叙事

**我是：** 一位负责线下渠道运营的运营经理/品牌管理层
- 每天需要跟踪 50+ 线下门店的 POS 销售表现
- 需要定期向上级汇报会员增长和门店绩效
- 缺乏数据分析专业背景，依赖直观的视觉呈现

**试图：** 快速了解整体销售趋势、识别高绩效/低绩效门店、判断会员运营策略是否有效

**但是：**
- 当前所有数据以纯表格形式展示，无法一眼看出趋势变化
- 查看不同维度数据需要在 4 个页面之间来回切换
- 门店销售数据页仅支持单次查询，无法做多时段对比
- 没有汇总概览，每次都要手动计算 KPI

**因为：** 现有模块设计初衷是"数据管理"（增删改查），而非"数据分析"（趋势洞察与决策支持）

**这让我感到：** 低效且不确定 -- 花费大量时间拼凑数据，仍不确定是否抓住了关键信号

### 最终问题陈述

运营人员和管理层需要一种方式，能在单一页面内直观地掌握秉坤 POS 的销售趋势、会员健康度和门店绩效对比，因为当前纯表格展示方式无法呈现时间趋势和维度对比，导致决策效率低下且容易遗漏关键数据信号。

---

## 3. 目标用户与画像

### 主画像：运营经理（日常使用者）

| 维度 | 描述 |
|------|------|
| **角色** | 线下渠道运营经理 |
| **使用频率** | 每天 1-3 次 |
| **核心目标** | 发现异常数据、跟踪日/周/月 KPI、准备运营汇报 |
| **痛点** | 数据散落多页、无法快速对比、无趋势图 |
| **典型行为** | 早上打开后台看昨日销售，发现异常门店后点进明细排查 |

### 次画像：品牌管理层（周期性使用者）

| 维度 | 描述 |
|------|------|
| **角色** | 品牌总监 / VP |
| **使用频率** | 每周 1-2 次 |
| **核心目标** | 全局概览、同环比分析、决定资源分配 |
| **痛点** | 需要他人整理数据后才能做决策 |
| **典型行为** | 周一查看上周整体数据，月末看月度同环比 |

---

## 4. 战略背景

### 业务目标

- **提升运营效率**：将数据分析时间从 30 分钟/次降低到 5 分钟/次
- **数据驱动决策**：让管理层能自主查看数据，减少对中间人传递数据的依赖
- **强化秉坤模块价值**：从"数据管理工具"升级为"数据分析平台"

### 为什么是现在？

1. 秉坤数据同步已稳定运行，4 张核心表数据量充足，具备分析基础
2. 运营团队多次反馈"数据看不懂趋势"、"做汇报要手动算"
3. 项目已有 ECharts 封装组件（`EchartsLine`、`EchartsBar`、`EchartsPie`）和数据报表页面（`dataReport/`），技术成本低

---

## 5. 解决方案总览

### 5.1 页面结构与路由设计

在现有 `/thirdparty/` 路由下新增 `bingKunDashboard` 模块：

```
第三方数据管理
├── 秉坤门店管理
├── 秉坤会员管理
├── 秉坤销量管理
├── 秉坤产品管理
├── 秉坤数据看板 ← 新增
│   ├── index        — 综合概览仪表盘（默认页）
│   ├── sales        — 销售分析（钻取页）
│   ├── members      — 会员分析（钻取页）
│   └── stores       — 门店分析（钻取页）
├── 企微成员管理
├── ...
```

#### 路由配置

```javascript
{
  path: '/thirdparty/bingKunDashboard',
  name: 'thirdparty_bingKunDashboard',
  component: emptyRouterView,
  meta: {
    title: '秉坤数据看板',
    roles: ['thirdparty_bingKunDashboard']
  },
  redirect: '/thirdparty/bingKunDashboard/index',
  children: [
    makeSubPage('thirdparty/bingKunDashboard/index', '秉坤数据看板', false),
    makeSubPage('thirdparty/bingKunDashboard/sales', '销售分析', true),
    makeSubPage('thirdparty/bingKunDashboard/members', '会员分析', true),
    makeSubPage('thirdparty/bingKunDashboard/stores', '门店分析', true)
  ]
}
```

### 5.2 钻取层级架构

```
L0 综合概览（index）
 │  KPI 卡片 + 趋势缩略图 + 分布概览
 │
 ├─ 点击"销售"卡片/图表 ──→ L1 销售分析（sales）
 │   │  销售趋势、单据类型分布、产品销售 TOP
 │   │
 │   └─ 点击数据点/表格行 ──→ L2 消费记录明细（已有页面 consumption）
 │
 ├─ 点击"会员"卡片/图表 ──→ L1 会员分析（members）
 │   │  入会趋势、会员层级分布、积分流转、门店归属
 │   │
 │   └─ 点击数据点/表格行 ──→ L2 会员明细（已有页面 bingKunMembers/index）
 │                            └─ L3 积分明细 / 消费记录（已有页面）
 │
 └─ 点击"门店"卡片/图表 ──→ L1 门店分析（stores）
     │  门店排名、门店对比、门店销售构成
     │
     └─ 点击门店行 ──→ L2 门店销售数据（已有页面 bingKunSales/index，自动带入门店筛选条件）
```

---

## 6. 详细页面设计

### 6.1 L0 综合概览仪表盘（index）

> 入口页面，一屏展示全局 KPI 和关键趋势。

#### 6.1.1 全局筛选栏

| 筛选项 | 控件类型 | 说明 |
|--------|---------|------|
| 时间范围 | DateRangePicker + 快捷按钮（今日/本周/本月/上月/近30天/近90天/自定义） | 默认「本月」 |
| 门店 | 远程搜索 Select（复用已有 `getStoreList` 接口） | 可选单店或全部 |
| 组织架构 | 级联下拉（品牌→渠道→大区→省份→城市组→城市→门店组） | 复用已有级联逻辑 |

筛选条件变化后，页面内所有图表联动刷新。

#### 6.1.2 KPI 统计卡片区（第一行，4 列）

| 卡片 | 主数值 | 副信息 | 数据来源 | 点击钻取 |
|------|--------|--------|---------|---------|
| **销售总额** | SUM(payment_amount) | 同比/环比百分比 + 趋势迷你折线图 | `osm_bing_kun_member_purchase_records` WHERE docType='NS' | -> L1 销售分析 |
| **订单总数** | COUNT(DISTINCT docNo) WHERE docType='NS' | 同比/环比 + 退货单数占比 | `osm_bing_kun_member_purchase_records` | -> L1 销售分析 |
| **会员总数** | COUNT(*) 按筛选时间范围内活跃会员 | 新增会员数 + 新增占比 | `osm_bing_kun_user_info` | -> L1 会员分析 |
| **客单价** | 销售总额 / 订单总数 | 同比/环比 | 计算字段 | -> L1 销售分析 |

**设计规格：**
- 每张卡片高度 120px，使用 `el-card` + 内部布局
- 主数值字号 28px，加粗，颜色 `#303133`
- 同环比：上升绿色 `#67C23A` + 上箭头，下降红色 `#F56C6C` + 下箭头
- 趋势迷你折线图高度 40px，使用 ECharts mini 模式，无坐标轴

#### 6.1.3 销售趋势图（第二行，左侧 2/3 宽）

| 属性 | 说明 |
|------|------|
| **图表类型** | 双轴折线图（左 Y 轴：销售额；右 Y 轴：订单数） |
| **X 轴** | 时间粒度自适应：选择范围 <=7 天按日，<=90 天按周，>90 天按月 |
| **数据来源** | `osm_bing_kun_member_purchase_records` 按 docDate 聚合 |
| **交互** | Hover 显示 tooltip（日期、销售额、订单数）；点击数据点钻取到 L1 销售分析并锁定该时间段 |
| **附加功能** | 图表右上角切换按钮：日/周/月粒度手动切换 |

#### 6.1.4 单据类型分布（第二行，右侧 1/3 宽）

| 属性 | 说明 |
|------|------|
| **图表类型** | 环形饼图 |
| **数据维度** | docType 分布：NS（销售）、SR（退货）、PX（积分兑换）、PR（积分兑换退货） |
| **数据来源** | `osm_bing_kun_member_purchase_records` 按 docType 分组 COUNT |
| **显示** | 中心显示总单据数，扇区显示类型名+数量+占比 |
| **交互** | 点击扇区 -> 钻取到 L1 销售分析并筛选该单据类型 |

#### 6.1.5 门店销售 TOP 10（第三行，左侧 1/2 宽）

| 属性 | 说明 |
|------|------|
| **图表类型** | 横向柱状图 |
| **数据维度** | 按 counterName 分组，SUM(payment_amount) 降序取 TOP 10 |
| **数据来源** | `osm_bing_kun_member_purchase_records` WHERE docType='NS' |
| **显示** | 门店名称（Y 轴）+ 销售额（X 轴），柱状图内显示金额数值 |
| **交互** | 点击柱条 -> 钻取到 L1 门店分析并锁定该门店 |

#### 6.1.6 会员增长趋势（第三行，右侧 1/2 宽）

| 属性 | 说明 |
|------|------|
| **图表类型** | 面积折线图 |
| **数据维度** | 按 offlineJoinDate 月份聚合，展示新增会员数 |
| **数据来源** | `osm_bing_kun_user_info` 按 offlineJoinDate 分组 COUNT |
| **显示** | X 轴时间，Y 轴新增数量，面积填充渐变色 |
| **交互** | 点击数据点 -> 钻取到 L1 会员分析并锁定该月份 |

#### 6.1.7 积分概览（第四行，左侧 1/2 宽）

| 属性 | 说明 |
|------|------|
| **图表类型** | 折线图（双线：积分发放 vs 积分消耗） |
| **数据维度** | 按 orderDate 月份聚合，正积分为发放，负积分为消耗 |
| **数据来源** | `osm_bing_kun_memberpoint_info` |
| **显示** | 发放线（蓝色）和消耗线（橙色），填充区域 |
| **交互** | 点击 -> 钻取到 L1 会员分析的积分 Tab |

#### 6.1.8 会员类型客单价对比（第四行，右侧 1/2 宽）

| 属性 | 说明 |
|------|------|
| **图表类型** | 分组柱状图 |
| **数据维度** | 新会员 / 老会员 / 非会员 的客单价对比 |
| **数据来源** | `bingKunSales` 接口已有 newMemberCustomerUnitPrice / oldMemberCustomerUnitPrice / nonMemberCustomerUnitPrice |
| **显示** | 三组柱状，按时间周期分组（月度） |
| **交互** | 点击 -> 钻取到 L1 销售分析的会员维度 Tab |

---

### 6.2 L1 销售分析页面（sales）

> 钻取自 L0 的销售相关卡片/图表，深入分析销售维度。

#### 6.2.1 局部筛选栏

继承 L0 全局筛选 + 额外筛选：

| 筛选项 | 控件类型 | 说明 |
|--------|---------|------|
| 单据类型 | 多选 Checkbox（NS/SR/PX/PR） | 默认全选 |
| 门店 | 远程搜索 Select | 可多选 |

#### 6.2.2 销售 KPI 卡片（第一行，6 列）

| 卡片 | 计算方式 | 说明 |
|------|---------|------|
| 销售总额 | SUM(payment_amount) WHERE docType='NS' | 实付金额合计 |
| 退货总额 | SUM(payment_amount) WHERE docType='SR' | 取绝对值 |
| 净销售额 | 销售总额 - 退货总额 | 核心指标 |
| 销售单数 | COUNT(DISTINCT docNo) WHERE docType='NS' | |
| 退货率 | 退货单数 / 销售单数 * 100% | |
| 平均客单价 | 净销售额 / 销售单数 | |

#### 6.2.3 销售趋势详细图（Tab 1: 趋势分析）

| 属性 | 说明 |
|------|------|
| **图表类型** | 组合图：柱状（销售额）+ 折线（客单价） |
| **X 轴** | 时间（支持日/周/月切换） |
| **数据来源** | `osm_bing_kun_member_purchase_records` |
| **附加功能** | 支持叠加"上期同比"虚线 |
| **交互** | 点击柱状 -> L2 弹出该时间段的消费记录明细表（Drawer 抽屉） |

#### 6.2.4 产品销售排行（Tab 2: 产品分析）

| 属性 | 说明 |
|------|------|
| **图表类型** | 表格 + 横向柱状图混合 |
| **数据维度** | orderDetailList 中的 productName 聚合，按销售额降序 |
| **字段** | 排名、产品名称、销售数量、销售金额、销售占比（含进度条） |
| **交互** | 点击产品行 -> 展开该产品在各门店的销售分布（子表格） |

#### 6.2.5 单据类型趋势（Tab 3: 单据分析）

| 属性 | 说明 |
|------|------|
| **图表类型** | 堆叠面积图 |
| **数据维度** | 按 docType 分组，展示各类型单据数量随时间变化 |
| **颜色编码** | NS=蓝色，SR=红色，PX=绿色，PR=橙色 |
| **交互** | 点击面积区域 -> L2 筛选该类型+时间段的消费记录明细 |

#### 6.2.6 销售明细表格（页面底部，折叠态）

| 属性 | 说明 |
|------|------|
| **默认状态** | 折叠，点击"查看明细"展开 |
| **表格列** | 消费门店、单据编号、单据类型、消费金额(payment_amount)、消费时间、会员编码 |
| **分页** | 支持分页和排序 |
| **导出** | 支持导出当前筛选条件下的数据为 Excel |
| **行操作** | 点击行可展开商品明细（复用 consumption 页面的展开行逻辑） |

---

### 6.3 L1 会员分析页面（members）

> 钻取自 L0 的会员相关卡片/图表，深入分析会员维度。

#### 6.3.1 会员 KPI 卡片（第一行，5 列）

| 卡片 | 计算方式 |
|------|---------|
| 会员总数 | COUNT(*) FROM osm_bing_kun_user_info |
| 期间新增 | COUNT(*) WHERE offlineJoinDate 在筛选时间范围内 |
| 活跃会员数 | 期间内有消费记录的 DISTINCT memberCode 数 |
| 活跃率 | 活跃会员数 / 会员总数 * 100% |
| 会员平均消费 | 期间销售总额 / 活跃会员数 |

#### 6.3.2 会员增长趋势（Tab 1: 增长分析）

| 属性 | 说明 |
|------|------|
| **图表类型** | 组合图：柱状（新增会员数）+ 折线（累计会员数） |
| **X 轴** | 时间（月/周） |
| **数据来源** | `osm_bing_kun_user_info` 按 offlineJoinDate 聚合 |
| **交互** | 点击柱状 -> L2 弹出 Drawer 显示该月新入会的会员列表 |

#### 6.3.3 会员门店归属分布（Tab 1 下方）

| 属性 | 说明 |
|------|------|
| **图表类型** | 树形地图（Treemap） |
| **数据维度** | 按 offlineStoreName 分组，面积 = 会员数 |
| **数据来源** | `osm_bing_kun_user_info` GROUP BY offlineStoreName |
| **交互** | 点击区块 -> L2 跳转到会员列表并筛选该门店 |

#### 6.3.4 积分流转分析（Tab 2: 积分分析）

| 属性 | 说明 |
|------|------|
| **图表类型** | 双轴折线图（发放积分 vs 消耗积分） |
| **X 轴** | 时间（月份） |
| **数据来源** | `osm_bing_kun_memberpoint_info`，正积分 = 发放，负积分 = 消耗 |
| **交互** | 点击数据点 -> L2 Drawer 显示该月积分明细列表 |

#### 6.3.5 积分门店分布（Tab 2 下方）

| 属性 | 说明 |
|------|------|
| **图表类型** | 水平柱状图 |
| **数据维度** | 按 counterName 分组，SUM(point) |
| **数据来源** | `osm_bing_kun_memberpoint_info` |
| **显示** | TOP 15 门店，正负分开（双向柱状图） |
| **交互** | 点击 -> L2 筛选该门店的积分明细 |

#### 6.3.6 会员消费分层（Tab 3: 消费分析）

| 属性 | 说明 |
|------|------|
| **图表类型** | 漏斗图 |
| **数据维度** | 按消费金额区间分层：0元 / 1-100元 / 100-500元 / 500-1000元 / 1000-5000元 / 5000元以上 |
| **数据来源** | `osm_bing_kun_member_purchase_records` 按 memberCode 聚合 SUM(payment_amount) |
| **交互** | 点击漏斗层 -> L2 Drawer 显示该消费区间的会员列表 |

#### 6.3.7 会员消费频次分布（Tab 3 下方）

| 属性 | 说明 |
|------|------|
| **图表类型** | 柱状图 |
| **数据维度** | 按消费次数区间分组：1次 / 2-3次 / 4-5次 / 6-10次 / 10次以上 |
| **数据来源** | `osm_bing_kun_member_purchase_records` 按 memberCode COUNT(DISTINCT docNo) |
| **交互** | 点击柱状 -> L2 Drawer 显示该频次区间的会员列表 |

---

### 6.4 L1 门店分析页面（stores）

> 钻取自 L0 的门店相关图表，深入分析门店绩效。

#### 6.4.1 门店 KPI 卡片（第一行，4 列）

| 卡片 | 计算方式 |
|------|---------|
| 活跃门店数 | 期间内有销售记录的 DISTINCT counterCode 数 |
| 门店平均销售额 | 销售总额 / 活跃门店数 |
| 最高销售门店 | MAX(SUM(payment_amount) GROUP BY counterCode) 的门店名 |
| 门店间差异系数 | 各门店销售额的标准差 / 平均值（衡量不均衡度） |

#### 6.4.2 门店销售排名（Tab 1: 排名分析）

| 属性 | 说明 |
|------|------|
| **图表类型** | 表格 + 内嵌条形图 |
| **数据列** | 排名、门店名称、门店编码、销售额（含进度条占比）、订单数、客单价、会员数、新增会员数 |
| **数据来源** | `osm_bing_kun_member_purchase_records` + `osm_bing_kun_user_info` 按 counterCode 聚合 |
| **排序** | 默认按销售额降序，支持点击表头切换排序 |
| **分页** | 支持分页，每页 20 条 |
| **交互** | 点击门店行 -> L2 跳转到已有的「秉坤销量管理」页面，自动带入该门店筛选条件 |

#### 6.4.3 门店销售对比（Tab 2: 对比分析）

| 属性 | 说明 |
|------|------|
| **图表类型** | 雷达图 |
| **数据维度** | 可选择 2-5 个门店进行多维度对比 |
| **对比维度** | 销售额、订单数、客单价、会员数、退货率 |
| **交互** | 左侧门店多选框 + 右侧雷达图联动更新 |

#### 6.4.4 门店产品结构（Tab 3: 产品结构）

| 属性 | 说明 |
|------|------|
| **图表类型** | 堆叠柱状图 |
| **数据维度** | 各门店的明星品 / 新品 / 其他品销售额占比 |
| **数据来源** | `bingKunSales` 接口的 salesOfStarProducts / newProductSalesAmount 字段 |
| **显示** | 门店名称（X 轴），每根柱子内部按产品类型堆叠 |
| **交互** | 点击门店柱状 -> L2 跳转门店销售数据明细 |

#### 6.4.5 门店地理分布（Tab 4: 区域分析，可选）

| 属性 | 说明 |
|------|------|
| **图表类型** | 表格（按组织架构层级聚合） |
| **数据维度** | 品牌→渠道→大区→省份→城市 层级汇总 |
| **数据列** | 区域名称、门店数、销售总额、订单数、客单价 |
| **交互** | 支持行展开（树形表格），点击叶子节点跳转门店明细 |

---

## 7. 数据指标定义

### 7.1 核心指标

| 指标名称 | 英文标识 | 计算公式 | 数据来源 | 说明 |
|---------|---------|---------|---------|------|
| 销售总额 | totalSalesAmount | SUM(payment_amount) WHERE docType='NS' | purchase_records | 实付金额，非票面金额 |
| 退货总额 | totalRefundAmount | SUM(payment_amount) WHERE docType='SR' | purchase_records | 取绝对值 |
| 净销售额 | netSalesAmount | totalSalesAmount - totalRefundAmount | 计算字段 | |
| 订单总数 | totalOrderCount | COUNT(DISTINCT docNo) WHERE docType='NS' | purchase_records | 去重单据号 |
| 退货单数 | refundOrderCount | COUNT(DISTINCT docNo) WHERE docType='SR' | purchase_records | |
| 退货率 | refundRate | refundOrderCount / totalOrderCount * 100% | 计算字段 | |
| 客单价 | avgOrderAmount | netSalesAmount / totalOrderCount | 计算字段 | |
| 会员总数 | totalMemberCount | COUNT(*) | user_info | 筛选范围内 |
| 新增会员数 | newMemberCount | COUNT(*) WHERE offlineJoinDate IN range | user_info | |
| 活跃会员数 | activeMemberCount | COUNT(DISTINCT memberCode) 有消费记录 | purchase_records | |
| 活跃率 | activeRate | activeMemberCount / totalMemberCount * 100% | 计算字段 | |
| 积分发放量 | pointsIssued | SUM(point) WHERE point > 0 | memberpoint_info | |
| 积分消耗量 | pointsConsumed | SUM(ABS(point)) WHERE point < 0 | memberpoint_info | |
| 积分消耗率 | pointsConsumptionRate | pointsConsumed / pointsIssued * 100% | 计算字段 | |

### 7.2 同环比计算

| 对比类型 | 计算方式 | 示例 |
|---------|---------|------|
| 环比 | (本期值 - 上期值) / 上期值 * 100% | 本月 vs 上月 |
| 同比 | (本期值 - 去年同期值) / 去年同期值 * 100% | 本月 vs 去年同月 |

环比/同比的"期"跟随时间筛选粒度自动适配：
- 选"本月" -> 环比=上月，同比=去年同月
- 选"本周" -> 环比=上周，同比=去年同周
- 选自定义范围 -> 环比=等长度的上一时段

### 7.3 重要字段约定

| 字段 | 前端展示名 | 实际取值 | 注意事项 |
|------|-----------|---------|---------|
| payment_amount | 消费金额/销售额 | SUM(payment_amount) | 非 total_amount，后者是票面金额 |
| total_amount | 订单原价/票面金额 | 原始字段 | 仅在需要展示折扣率时使用 |
| docType | 单据类型 | NS/SR/PX/PR | NS=销售，SR=退货，PX=积分兑换，PR=积分兑换退货 |

---

## 8. 筛选与交互设计

### 8.1 全局筛选逻辑

```
筛选条件变更
  │
  ├─ 时间范围变化 → 所有图表联动刷新
  ├─ 门店选择变化 → 所有图表联动刷新
  ├─ 组织架构变化 → 所有图表联动刷新
  │
  └─ URL 参数同步（支持书签、分享链接）
     - ?startTime=2026-01-01&endTime=2026-03-11&storeId=xxx
```

### 8.2 钻取交互规范

| 交互方式 | 场景 | 行为 |
|---------|------|------|
| 卡片点击 | L0 KPI 卡片 | 路由跳转到对应 L1 页面，携带当前筛选条件 |
| 图表点击 | 折线图/柱状图数据点 | 路由跳转到 L1 + 锁定时间/维度 |
| 饼图扇区点击 | L0 单据分布 | 路由跳转到 L1 + 预选单据类型筛选 |
| 表格行点击 | L1 排名表格 | 路由跳转到 L2 已有明细页，query 带入筛选参数 |
| Drawer 钻取 | L1 图表数据点 | 右侧弹出抽屉显示明细表格，不离开当前页面 |

### 8.3 钻取参数传递

使用 Vue Router query 参数传递筛选条件：

```javascript
// L0 -> L1 示例
this.$router.push({
  name: 'thirdparty_bingKunDashboard_sales',
  query: {
    startTime: this.filterForm.startTime,
    endTime: this.filterForm.endTime,
    storeId: this.filterForm.storeId,
    docType: 'NS'  // 可选，来自特定图表点击
  }
})

// L1 -> L2（已有页面）示例
openPage(this, 'thirdparty_bingKunMembers_consumption', null, {
  memberCode: row.memberCode,
  openid: row.openid
})
```

### 8.4 数据加载策略

| 策略 | 说明 |
|------|------|
| **按需加载** | Tab 切换时才加载该 Tab 的数据，避免一次请求全部 |
| **Loading 状态** | 每个图表独立 loading，使用 ECharts 的 `showLoading()` |
| **空状态** | 无数据时显示占位图 + 文案（"暂无数据，请调整筛选条件"） |
| **错误处理** | 接口异常时图表显示错误提示，不影响其他图表 |
| **缓存** | 同一筛选条件 5 分钟内不重复请求（前端内存缓存） |

### 8.5 数据导出功能

| 导出位置 | 导出内容 | 格式 |
|---------|---------|------|
| L0 概览页右上角 | 全部 KPI 汇总数据 + 各图表数据 | Excel（多 Sheet） |
| L1 各分析页右上角 | 当前页的图表数据 + 筛选条件信息 | Excel |
| L1 明细表格 | 当前筛选条件下的完整明细数据 | Excel |

导出按钮统一样式：`<el-button type="primary" size="mini" icon="el-icon-download">导出数据</el-button>`

---

## 9. 用户故事与验收标准

### Epic Hypothesis

我们相信，为运营人员和管理层提供秉坤 POS 数据可视化仪表盘，将数据分析时间从 30 分钟降低到 5 分钟，因为目前分散的表格展示方式无法提供趋势洞察，迫使用户手动拼凑数据。我们将通过用户访谈和页面停留时间来衡量成功。

### Story 1: 查看综合概览仪表盘

**作为**运营经理，**我想**打开数据看板就能看到销售、会员、门店的关键 KPI 和趋势图，**以便**快速判断今日/本周/本月的业务表现。

**验收标准：**
- [ ] 默认加载本月数据，显示 4 个 KPI 卡片（销售总额、订单总数、会员总数、客单价）
- [ ] 每个 KPI 显示同比/环比变化百分比和涨跌箭头
- [ ] 页面展示销售趋势折线图、单据类型饼图、门店 TOP 10 柱状图、会员增长面积图
- [ ] 所有图表在 3 秒内完成加载并渲染

### Story 2: 使用全局筛选条件

**作为**运营经理，**我想**通过时间范围、门店、组织架构筛选数据，**以便**聚焦到我关心的维度。

**验收标准：**
- [ ] 时间快捷按钮（今日/本周/本月/上月/近30天/近90天）点击后所有图表联动刷新
- [ ] 自定义时间范围支持日期范围选择器
- [ ] 门店筛选支持远程搜索，输入关键字异步加载
- [ ] 组织架构级联选择器层级联动（品牌→渠道→大区→省份→城市组→城市→门店组）
- [ ] 筛选条件同步到 URL query 参数

### Story 3: 从概览钻取到销售分析

**作为**运营经理，**我想**点击销售总额卡片或趋势图上的数据点，进入销售分析详情页，**以便**深入分析异常数据的原因。

**验收标准：**
- [ ] 点击 L0 销售相关卡片/图表，跳转到 L1 销售分析页面
- [ ] L1 页面自动继承 L0 的筛选条件
- [ ] L1 销售分析展示 6 个 KPI 卡片 + 3 个 Tab（趋势/产品/单据）
- [ ] 点击 L1 趋势图数据点，右侧弹出 Drawer 显示该时段消费记录明细

### Story 4: 从概览钻取到会员分析

**作为**运营经理，**我想**点击会员卡片进入会员分析详情页，**以便**了解会员增长、活跃度和消费分层。

**验收标准：**
- [ ] L1 会员分析展示 5 个 KPI 卡片 + 3 个 Tab（增长/积分/消费）
- [ ] 会员消费漏斗图正确按金额区间分层
- [ ] 点击漏斗层弹出该消费区间的会员列表
- [ ] 会员列表可点击跳转到已有的积分明细/消费记录页面

### Story 5: 从概览钻取到门店分析

**作为**管理层，**我想**点击门店排名图表进入门店分析页面，对比各门店表现，**以便**决定资源分配和运营策略调整。

**验收标准：**
- [ ] L1 门店分析展示门店排名表格（含内嵌进度条）
- [ ] 支持选择 2-5 个门店进行雷达图多维度对比
- [ ] 点击门店排名行跳转到已有的「秉坤销量管理」页面，自动带入门店条件
- [ ] 门店产品结构堆叠图正确展示明星品/新品/其他品占比

### Story 6: 导出数据

**作为**运营经理，**我想**将当前仪表盘的数据导出为 Excel，**以便**制作运营汇报材料。

**验收标准：**
- [ ] L0 概览页支持一键导出全部汇总数据（多 Sheet Excel）
- [ ] L1 各分析页支持导出当前 Tab 数据
- [ ] L1 明细表格支持独立导出
- [ ] 导出文件命名包含筛选条件和日期（如"秉坤数据看板_2026-03-01_2026-03-11.xlsx"）

---

## 10. 成功指标

### 主指标

**数据分析效率**：运营人员完成一次完整的销售表现分析所需时间
- **当前值**：约 30 分钟（需要切换多个页面，手动对比数据）
- **目标值**：5 分钟以内
- **衡量方式**：用户访谈 + 页面操作路径分析

### 次指标

| 指标 | 当前值 | 目标值 | 衡量时间 |
|------|--------|--------|---------|
| 仪表盘页面日均 PV | 0（新页面） | 50+ | 上线后 30 天 |
| 用户平均停留时长 | N/A | > 3 分钟 | 上线后 30 天 |
| 数据导出次数 | 现有页面约 5 次/天 | 15+ 次/天 | 上线后 30 天 |
| 已有明细页面访问来源占比 | 100% 直接访问 | 60%+ 从仪表盘钻取 | 上线后 30 天 |

### 护栏指标

- 已有秉坤管理页面的功能不受影响
- 页面加载时间 < 3 秒（首屏）
- 不增加后端接口超时风险（大数据量场景需分页或缓存）

---

## 11. 范围外（Out of Scope）

**本期不包含的功能：**

| 排除项 | 原因 |
|--------|------|
| **实时数据流**（WebSocket 推送） | 秉坤数据为定期同步，非实时场景，定时刷新即可 |
| **预测分析**（AI 趋势预测） | 数据量和维度不足以支撑可靠预测，且增加复杂度 |
| **自定义报表构建器** | 开发成本高，先验证固定报表的价值 |
| **优惠券数据可视化** | `osm_bing_kun_member_coupon` 表数据维度单一，优先级低，可后续迭代 |
| **移动端适配** | 管理后台主要在 PC 使用，移动端需求低 |
| **跨系统数据关联**（POS 数据 vs 中台数据） | 数据口径不同，关联逻辑复杂，需单独调研 |

**未来可迭代方向：**
- 添加优惠券分析维度（发放/核销/过期转化率）
- 门店地图可视化（需接入高德/百度地图 API）
- 自定义仪表盘布局（拖拽配置）
- 数据异常自动告警（销售额骤降等）

---

## 12. 依赖与风险

### 依赖项

| 依赖 | 说明 | 负责方 | 预计 ETA |
|------|------|-------|---------|
| **PHP 后端聚合接口** | 仪表盘所有接口均走 PHP 后端（ThinkPHP 5 + FastAdmin），不使用 Java 后端 | OSM #6（后端 PHP） | 需同步评估 |
| ECharts 组件 | 项目已有 EchartsLine/Bar/Pie 封装，需扩展 Treemap/Radar/Funnel | OSM #3（Web 前端） | 开发期间 |
| 组织架构级联 API | 已有接口可复用 | 已有 | 无 |
| 门店搜索 API | 已有接口可复用 | 已有 | 无 |

### 接口架构说明

> **重要**：本仪表盘所有 API 接口（包括图表聚合、钻取明细、分页列表、数据导出）全部走 **PHP 后端**（`mrzzUrl`），不走 Java 后端。
>
> 前端通过 `src/api/mrzzapiCommon.js` + `src/api/mrzzapi.js` 调用，Token 使用 `Mrzz-Token`。
>
> PHP 后端路径：`ssh root@101.37.182.77` → `/www/wwwroot/mrzz.osmyxy.com`（ThinkPHP 5 + FastAdmin）
>
> 新接口统一放在 `application/api/controller/BingkunDashboard.php` 控制器中。

### 需要 PHP 后端新增的接口

| 接口路径 | 用途 | 入参 | 出参 |
|---------|------|------|------|
| `POST bingkunDashboard/overview` | L0 概览 KPI + 同环比 | startTime, endTime, storeId, departmentList | KPI 数值 + 同环比 |
| `POST bingkunDashboard/salesTrend` | 销售趋势（按日/周/月聚合） | startTime, endTime, storeId, granularity(day/week/month) | [{date, amount, orderCount}] |
| `POST bingkunDashboard/docTypeDistribution` | 单据类型分布 | startTime, endTime, storeId | [{docType, count, amount}] |
| `POST bingkunDashboard/storeRanking` | 门店销售排名（支持分页） | startTime, endTime, limit, sortBy, page, pageSize | [{storeName, amount, orderCount, ...}] |
| `POST bingkunDashboard/memberGrowth` | 会员增长趋势 | startTime, endTime, granularity | [{date, newCount, totalCount}] |
| `POST bingkunDashboard/memberSegment` | 会员消费分层 | startTime, endTime | [{segment, count}] |
| `POST bingkunDashboard/pointsFlow` | 积分流转 | startTime, endTime, granularity | [{date, issued, consumed}] |
| `POST bingkunDashboard/productRanking` | 产品销售排行（支持分页） | startTime, endTime, storeId, limit, page, pageSize | [{productName, quantity, amount}] |
| `POST bingkunDashboard/salesDetail` | L1 销售钻取明细（分页） | startTime, endTime, storeId, docType, page, pageSize | {list: [{docNo, docDate, ...}], total} |
| `POST bingkunDashboard/memberList` | L1 会员钻取列表（分页） | startTime, endTime, storeName, segment, page, pageSize | {list: [{memberCode, phone, ...}], total} |
| `POST bingkunDashboard/pointDetail` | L1 积分钻取明细（分页） | startTime, endTime, counterCode, memberCode, page, pageSize | {list: [{point, orderDate, ...}], total} |
| `POST bingkunDashboard/storeDetail` | L1 门店钻取明细 | startTime, endTime, counterCode | {storeInfo, salesData, memberData} |
| `POST bingkunDashboard/exportOverview` | 导出 L0 概览数据 | startTime, endTime, storeId | Excel blob |
| `POST bingkunDashboard/exportSales` | 导出销售分析数据 | startTime, endTime, storeId, docType | Excel blob |
| `POST bingkunDashboard/exportMembers` | 导出会员分析数据 | startTime, endTime | Excel blob |
| `POST bingkunDashboard/exportStores` | 导出门店分析数据 | startTime, endTime | Excel blob |

### 风险与缓解措施

| 风险 | 影响 | 可能性 | 缓解措施 |
|------|------|--------|---------|
| 大数据量聚合查询慢 | 页面加载超时 | 高 | 后端建立聚合缓存表或物化视图；前端分步加载 |
| payment_amount 字段为 varchar 类型 | 聚合计算可能存在精度问题 | 中 | 后端 CAST 为 DECIMAL 后聚合，验证计算结果 |
| 多维筛选条件组合爆炸 | 接口参数复杂，边界情况多 | 中 | 统一封装筛选参数对象，后端做参数校验 |
| 历史数据缺失 | 部分时间段无数据导致图表断线 | 低 | 前端补零处理，空数据点用虚线连接 |

---

## 13. 开放问题

| 问题 | 状态 | 决策 |
|------|------|------|
| 仪表盘是否需要独立的权限角色？ | 待确认 | 建议新增 `thirdparty_bingKunDashboard` 角色，与现有权限体系一致 |
| 数据刷新频率应该是多少？ | 待确认 | 建议页面手动刷新 + 自动缓存 5 分钟，与秉坤数据同步周期保持一致 |
| 是否需要支持图表截图/分享？ | 待评估 | 优先级低，建议 V2 迭代；V1 先支持 Excel 导出 |
| 门店对比雷达图最多支持几个门店？ | 建议 5 个 | 超过 5 个雷达图可读性下降 |
| 是否需要「收藏」常用筛选条件？ | 待评估 | 建议 V2 迭代 |

---

## 14. 技术方案要点

### 14.1 前端技术栈

| 项目 | 选型 | 说明 |
|------|------|------|
| 图表库 | ECharts 4.x（项目已引入） | 扩展现有封装组件 |
| 布局 | Element UI `el-row` + `el-col` + Tailwind CSS | 响应式栅格 |
| 数据缓存 | Vuex module `bingkunDashboard` | 筛选条件 + 缓存数据 |
| 状态管理 | 筛选条件 -> URL query -> Vuex 三向同步 | 支持书签和刷新 |
| **API 层** | `mrzzapiCommon.js` + `mrzzapi.js`（PHP 后端） | 所有接口走 `mrzzUrl`，Token 用 `Mrzz-Token` |

> **重要**: 本仪表盘所有 API 调用使用 PHP 后端（`mrzzapi`），不走 Java 后端（`subapi`）。前端新增 API 定义统一放在 `src/api/mrzzapi.js` 的 `bingkunDashboard` 模块中。

### 14.2 组件规划

```
src/xtviews/thirdparty/bingKunDashboard/
├── index.vue               — L0 综合概览
├── sales.vue               — L1 销售分析
├── members.vue             — L1 会员分析
├── stores.vue              — L1 门店分析
└── components/
    ├── KpiCard.vue          — KPI 统计卡片（含迷你趋势图）
    ├── SalesTrendChart.vue  — 销售趋势图
    ├── DocTypePie.vue       — 单据类型饼图
    ├── StoreTopBar.vue      — 门店 TOP N 柱状图
    ├── MemberGrowth.vue     — 会员增长趋势图
    ├── PointsFlow.vue       — 积分流转图
    ├── MemberFunnel.vue     — 会员消费漏斗图
    ├── StoreRadar.vue       — 门店对比雷达图
    ├── DrillDrawer.vue      — 钻取明细抽屉组件
    └── DashboardFilter.vue  — 全局筛选栏组件
```

### 14.3 ECharts 图表类型清单

| 图表 | ECharts 类型 | 使用场景 |
|------|-------------|---------|
| 折线图 | `line` | 销售趋势、会员增长、积分流转 |
| 面积图 | `line` + `areaStyle` | 会员增长、单据类型趋势 |
| 柱状图 | `bar` | 门店排名、产品排行、消费频次 |
| 分组柱状图 | `bar` (多 series) | 客单价对比 |
| 堆叠柱状图 | `bar` + `stack` | 门店产品结构 |
| 环形饼图 | `pie` + `radius` | 单据类型分布 |
| 雷达图 | `radar` | 门店多维对比 |
| 漏斗图 | `funnel` | 会员消费分层 |
| 树形图 | `treemap` | 会员门店归属分布 |
| 迷你折线图 | `line` (mini) | KPI 卡片内趋势 |
| 组合图 | `bar` + `line` | 销售额+客单价、新增+累计 |

---

## 15. 里程碑规划（建议）

| 阶段 | 内容 | 预估工期 | 参与方 |
|------|------|---------|-------|
| **M1: 基础框架** | 页面骨架、路由配置、筛选组件、KPI 卡片组件 | 2 天 | OSM #3（前端） |
| **M2: L0 概览页** | 4 个 KPI 卡片 + 4 个核心图表 + 全局筛选联动 | 3 天 | OSM #3 + #6（接口） |
| **M3: L1 销售分析** | 销售 KPI + 3 个 Tab + Drawer 钻取 | 2 天 | OSM #3 + #6 |
| **M4: L1 会员分析** | 会员 KPI + 3 个 Tab + 漏斗图 + Drawer | 2 天 | OSM #3 + #6 |
| **M5: L1 门店分析** | 门店排名表格 + 雷达图对比 + 产品结构 | 2 天 | OSM #3 + #6 |
| **M6: 导出 + 联调** | 数据导出功能 + 端到端联调测试 | 2 天 | OSM #3 + #6 |
| **M7: 验收优化** | 用户验收 + 性能优化 + Bug 修复 | 2 天 | 全员 |

**总预估工期：15 个工作日（3 周）**

---

## 附录 A: 现有页面复用映射

| 仪表盘钻取目标 | 复用的已有页面 | 路由名称 | 传参方式 |
|---------------|--------------|---------|---------|
| 会员明细列表 | bingKunMembers/index | `thirdparty_bingKunMembers_index` | query: offlineStoreName |
| 积分明细 | bingKunMembers/integral | `thirdparty_bingKunMembers_integral` | query: memberCode, openid |
| 消费记录 | bingKunMembers/consumption | `thirdparty_bingKunMembers_consumption` | query: memberCode, openid |
| 兑换记录 | bingKunMembers/record | `thirdparty_bingKunMembers_record` | query: memberCode, openid |
| 门店销售数据 | bingKunSales/index | `thirdparty_bingKunSales_index` | 自动填充门店筛选条件 |

## 附录 B: 设计参考

- **色彩方案**：遵循 OSM 管理后台主题色（主色 `#409EFF`，成功 `#67C23A`，警告 `#E6A23C`，危险 `#F56C6C`）
- **图表色板**：`['#409EFF', '#67C23A', '#E6A23C', '#F56C6C', '#909399', '#00C1D4', '#7B61FF', '#FF6B6B']`
- **卡片样式**：圆角 4px，阴影 `0 2px 12px 0 rgba(0, 0, 0, 0.1)`，内边距 20px
- **字号规范**：KPI 主数值 28px，标题 16px，正文 14px，辅助信息 12px
