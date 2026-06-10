# E2E 测试脚本 — 客户标签复杂筛选

## 前置条件

1. `pip3 install --user --break-system-packages playwright && python3 -m playwright install chromium`
2. 前端 dev server 跑在 `http://localhost:9601`
3. 已拿到 Mrzz UAT 测试账号（见 `05-functional-test.md` § P0-001）
4. 已修复 `src/settings.js mrzzUrl` 支持环境变量（见 § P1-002）

## 使用

```bash
export TEST_HOST=http://localhost:9601
export TEST_USER=tester_e2e
export TEST_PASS=<password>
export TEST_TAG_ID_A=TAG_001   # 用 OR 选
export TEST_TAG_ID_B=TAG_002
export TEST_TAG_ID_C=TAG_005
export TEST_TAG_ID_D=TAG_010   # 用 NOT 选
export SCREENSHOT_DIR=/tmp/osm2-tag-filter-screenshots

# 单跑某个场景
python3 06_max_groups_disabled.py

# 一键全跑
python3 run_all.py
```

## 脚本清单

| 文件 | 场景编号 | 是否需要登录 | 是否需要真实数据 |
|------|---------|-----------|---------------|
| `00_recon.py` | ENV 侦查 | ❌ | ❌ |
| `_common.py` | 登录 helper / 截图命名 / 断言 | — | — |
| `06_max_groups_disabled.py` | S-06 | ✅ | ❌ |
| `07_max_tags_limit.py` | S-07 | ✅ | ❌ |
| `A1_invalid_json.py` | S-A1 | ✅ | ❌ |
| `A2_six_groups_422.py` | S-A2 | ✅ | ✅（UAT 后端） |
| `A3_and_not_combo_422.py` | S-A3 | ✅ | ✅ |
| `01_tag_id_compat.py` 等 S-01~S-09 | S-01~S-09 | ✅ | ✅ |
| `run_all.py` | 全部 | ✅ | ✅ |

## 状态

本次仅实际产出：
- `00_recon.py`（已跑通）
- `_common.py`（登录 / 截图 helper 骨架）
- `06_max_groups_disabled.py` / `07_max_tags_limit.py` / `A1_invalid_json.py`（离线可跑的 3 个，最体现 PRD 护栏）
- `run_all.py` 骨架（按脚本目录批量执行 + 汇总 pass/fail）

S-01~S-05 / S-08 / S-09 / A2 / A3 等**依赖真实数据**的场景，骨架留了 TODO —— 在 P0-001 解决后由 #11 或 #12 接手。理由：没凭据 / UAT 前贸然写"期望 total=N"会是幻觉。
