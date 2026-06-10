// ISSUE-155 · 一次性 export element-china-area-data v5.0.2 → 扁平 JSON
// 用法：node scripts/export-area-data.js
// 产物：dist/area-from-element-china-area-data-v5.0.2.json
// 注：element-china-area-data v5.0.2 默认入口 dist/app.js 是 webpack UMD（含 window 引用），
// Node 环境会失败。改用同包的 dist/app.commonjs.js（同结构同数据，纯 CommonJS）。
const { regionData } = require('element-china-area-data/dist/app.commonjs.js')
const fs = require('fs')
const path = require('path')

const rows = []
const seen = new Map() // code -> first row 用于去重（v5.0.2 台湾基隆/台中存在 code 撞库）
const dups = []

function flatten(nodes, parentCode = '0', level = 1) {
  for (const node of nodes) {
    if (seen.has(node.value)) {
      // 上游 v5.0.2 数据 bug：710301~710307 在基隆市/台中市子节点重复出现
      // 策略：保留首次出现，丢弃后续重复，输出诊断日志（不阻断 export）
      dups.push({
        code: node.value,
        kept: seen.get(node.value),
        dropped: { name: node.label, level, parent_code: parentCode },
      })
      // 仍递归子节点是无意义的（保留首份就够了），跳过
      continue
    }
    const row = {
      code: node.value,
      name: node.label,
      parent_code: parentCode,
      level,
      pinyin: '',
      short_code: '',
      sort: rows.length + 1,
      status: 1,
    }
    rows.push(row)
    seen.set(node.value, { name: node.label, level, parent_code: parentCode })
    if (node.children && node.children.length > 0) {
      flatten(node.children, node.value, level + 1)
    }
  }
}
flatten(regionData)

const out = path.join(__dirname, '../dist/area-from-element-china-area-data-v5.0.2.json')
fs.mkdirSync(path.dirname(out), { recursive: true })
fs.writeFileSync(out, JSON.stringify({
  source: 'element-china-area-data',
  version: '5.0.2',
  exported_at: new Date().toISOString(),
  total: rows.length,
  duplicates_skipped: dups.length,
  duplicates: dups,
  rows,
}, null, 2))

console.log(`exported ${rows.length} rows · skipped ${dups.length} duplicates → ${out}`)
if (dups.length > 0) {
  console.log('duplicates dropped (kept first occurrence):')
  for (const d of dups) console.log(`  ${d.code} kept=${d.kept.name}@L${d.kept.level}@p${d.kept.parent_code} dropped=${d.dropped.name}@L${d.dropped.level}@p${d.dropped.parent_code}`)
}
