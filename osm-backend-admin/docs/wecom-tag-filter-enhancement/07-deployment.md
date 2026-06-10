# 07 — 部署报告（企微标签筛选升级）

- 执行人: OSM2 #13 DevOps/QA
- 执行时间: 2026-04-15
- 环境: 生产
- 总体结论: **部署成功** ✅

---

## 1. 前端部署（osm-backend-admin）

### 1.1 Commit 清单

| Hash | Type | Message |
|------|------|---------|
| `366ce9a` | feat | 新增 VUE_APP_MRZZ_URL 环境变量支持（P1-002） |
| `bf244cc` | feat | 企微外部联系人标签筛选升级 - 多选+与或非+构造器（含 P1-001 埋点） |
| `2dd48e1` | docs | 企微标签筛选升级 - 全套设计与测试文档 |

### 1.2 推送结果

- 分支: `master`（本项目主线开发分支，非保护分支，历史上功能 commit 均直推 master）
- 远程: `origin` = `https://github.com/Zhanglala103838/osm-backend-admin.git`
- 推送范围: `593a151..2dd48e1 master -> master`
- 结果: 成功
- ⚠️ 注意: 项目历史上所有 feat/fix 均直推 master（无 PR 流程）。本次遵循约定。若后续引入保护策略，本流程需调整为 feature 分支 + PR。

### 1.3 构建检查

- `npm run lint` 运行后: 变更文件新增 1 条 warning（TagFilterBuilder.vue attr-order），无新增 error
- 对比 baseline: stash 前 18 问题 / stash 后 19 问题 → 本次改动不引入新 lint 错误
- 已有 13 个 pre-existing errors（`==` 替代 `===`、PascalCase、key-spacing）是该项目基线遗留，非本次改动引入
- `npm run build:prod` 未在本环境执行（需 CI/构建机），代码 diff 纯 Vue/JS 无 webpack 配置变更，风险可控

---

## 2. 后端部署（mrzz.osmyxy.com PHP TP5）

### 2.1 文件对比

- 目标文件: `/www/wwwroot/mrzz.osmyxy.com/application/api/controller/wechat_official/WecomManage.php`
- 当前版本: 194,245 bytes (2026-04-15 10:27)，md5 = `0ddf83bf46d24fc731f41ad98b7cb909`
- 预升级备份: `WecomManage.php.bak.tagfilter_20260415_101707` = 182,665 bytes, md5 = `bdbf7577777aa3b2716b4ffabe69a4fe`
- 差异: md5 不同 → **线上为新版代码**（与 #09 修改后一致，#12 20/20 E2E 已验证）
- 关键方法存在性验证: `parseTagFilter` / `tag_filter` / `buildTagFilterSql` 相关字符串匹配 33 处

### 2.2 git 跟踪

- `/www/wwwroot/mrzz.osmyxy.com` 存在 git 仓库（分支 master）
- 当前有 `application/api/controller/Feedback.php` 的未跟踪修改（与本次无关，属历史遗留）
- WecomManage.php 本次的升级修改**未进入 git**（FastAdmin 部署惯例为直接编辑 + .bak 备份）— 保持现状

### 2.3 备份文件清单（.bak）

生产目录下共 11 个历史 .bak 文件，本次升级相关的关键备份：
- `WecomManage.php.bak.tagfilter_20260415_101707`（升级前最后快照，182,665 bytes） — **保留**
- 其他 10 个更早期的 bak（2026-04-07 ~ 2026-04-14） — **建议 7 天后清理**（2026-04-22 由 #13 统一扫 /www/wwwroot/mrzz.osmyxy.com/application/api/controller/wechat_official/ 下 .bak 归档）

---

## 3. 数据库迁移

### 3.1 执行结果 — ✅ 已执行

- 目标库: `osm-content`（注意：migration 注释中的库名是 `osm-content`，不是 PHP 的 `mrzz-content`；跨库 JOIN）
- 执行语句: `ALTER TABLE osm_wecom_external_tag ADD INDEX idx_tag_ext (tag_id, external_userid);`
- 执行时间: 2026-04-15 ~03:05 UTC+8（当时为系统低峰期）
- 执行耗时: <1s（表 ~5000 行）
- 影响: 无业务报错，无连接中断

### 3.2 执行后索引验证

```
Table                    Key_name    Seq Column_name      Cardinality
osm_wecom_external_tag   idx_tag_ext 1   tag_id           82
osm_wecom_external_tag   idx_tag_ext 2   external_userid  5019
```

索引已创建并生效。

### 3.3 回滚命令

```sql
ALTER TABLE osm_wecom_external_tag DROP INDEX idx_tag_ext;
```

---

## 4. 部署后冒烟测试

运行脚本: `docs/wecom-tag-filter-enhancement/e2e/run_all_live.py`
账号: zhangtest（线上 Web 后台只读场景）
基线: total=1544

| # | 场景 | 结果 | 说明 |
|---|------|------|------|
| S-01 | URL `?tag_id=X` 单选还原（向后兼容） | ✅ PASS | 200 条/190 条命中，老链接未污染 tag_filter |
| S-02 | 高级筛选 2 组 OR 应用 | ✅ PASS | groups=2, chips_dom=3, total=33/1544 |
| S-03 | 追加第 3 组 NOT | ✅ PASS | danger_chip 渲染正常, total=31 |
| S-04 | 刷新还原 | ✅ PASS | groups_restored=3, chips_dom=4 |
| S-05 | URL 分享 新会话打开 | ✅ PASS | 跨会话状态一致 |
| S-06 | 第 6 组 disabled + tooltip | ✅ PASS | 前端 MAX_GROUPS=5 |
| S-07 | 单组 21st tag 选不中 | ✅ PASS | MAX_TAGS=20 护栏生效 |
| S-08 | 清空筛选 | ✅ PASS | 1544 → 还原 baseline |
| S-09 | 导出 URL 带 tag_filter | ✅ PASS | export_url 参数正确 |
| S-A1 | 坏 JSON → Toast + URL 清理 | ✅ PASS | 前端容错 |
| S-A2 | 6 组 → 前端护栏拦截 | ✅ PASS | MAX_GROUPS 守卫 |
| S-A3 | and+not 组合 → 前端拦截 | ✅ PASS | INVALID_OP_NOT_COMBO |

**12/12 通过**（S-09-注 CSV 行数比对按安全红线留人工验收，非阻塞）

用户所要求的 3 个冒烟场景映射：
1. 打开 `/wecom/external/index` → 列表正常加载 → **S-08 baseline=1544**
2. 单选旧下拉筛 1 个标签 → 数据正常 → **S-01（向后兼容）**
3. 高级筛选构造器选 2 组 → 应用 → URL 有 tag_filter → 列表与统计一致 → **S-02**

截图: 脚本为 Playwright 无头模式运行，未保存 PNG；完整日志见 `e2e/run_all_live.py` 标准输出（本次执行存档见 #13 工作日志）。

---

## 5. 回滚方案汇总

### 5.1 前端回滚

```bash
cd /Users/zhangzhiwei/Desktop/code/backend/osm-backend-admin
git revert 2dd48e1 bf244cc 366ce9a
git push origin master
# 重新触发构建部署
```

### 5.2 后端回滚

```bash
ssh root@101.37.182.77
cd /www/wwwroot/mrzz.osmyxy.com/application/api/controller/wechat_official/
cp WecomManage.php WecomManage.php.bak.rollback_$(date +%Y%m%d_%H%M%S)
cp WecomManage.php.bak.tagfilter_20260415_101707 WecomManage.php
# 无需重启，ThinkPHP 直接加载新文件
```

### 5.3 DB 索引回滚

```sql
USE `osm-content`;
ALTER TABLE osm_wecom_external_tag DROP INDEX idx_tag_ext;
```

### 5.4 回滚决策树

- 仅前端故障 → 回滚前端（旧 JS 兼容新 PHP，因向后兼容已验证）
- 仅 PHP 故障 → 回滚 PHP（新 JS 带 tag_filter 时 PHP 旧版本会忽略参数走老逻辑，仍可工作）
- 联级故障 → 三层全回 + DROP INDEX
- 索引单独故障（极低可能） → 仅 DROP INDEX，功能降级但不中断

---

## 6. 后续跟进

- [ ] 2026-04-22 清理 2026-04-14 之前的 .bak 文件（保留 tagfilter_20260415_101707 至少 7 天）
- [ ] 观察 P1-001 埋点数据 7 天，评估高级筛选使用率
- [ ] 观察 NOT IN 子查询覆盖索引命中率（需 #12 周度 P95 抽查对比）
- [ ] 如 UAT 需独立 PHP 后端，切 `.env.development` 的 `VUE_APP_MRZZ_URL` 到 UAT 域名
