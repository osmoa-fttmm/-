# scripts/

OSM Admin 项目维护脚本目录。

## export-area-data.js (ISSUE-155)

把 `element-china-area-data` v5.0.2 的省市区树扁平化导出为 JSON，供 mrzz PHP 后端 CLI `php think area:init` 灌入 `osm-content.osm_area_data`。

### 用法

```bash
node scripts/export-area-data.js
```

产物：`dist/area-from-element-china-area-data-v5.0.2.json`

JSON 结构：

```json
{
  "source": "element-china-area-data",
  "version": "5.0.2",
  "exported_at": "ISO 时间",
  "total": 行数,
  "rows": [{ code, name, parent_code, level, pinyin, short_code, sort, status }]
}
```

`pinyin` / `short_code` 占位空串，由 PHP CLI 用 `overtrue/pinyin` 计算后写库。

### 关联

- ISSUE-155: 省市区维护菜单 + 接口
- 后端 CLI: `mrzz.osmyxy.com:/www/wwwroot/.../application/command/AreaInit.php`
