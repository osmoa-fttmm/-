/* eslint-disable */
/**
 * 通用 xlsx 多 sheet 导出工具
 *
 * 用法:
 *   import { exportToXlsx } from '@/utils/xlsx-export'
 *   exportToXlsx('文件名.xlsx', [
 *     {
 *       name: 'Sheet名',
 *       data: [{ field: value }, ...],
 *       columns: [{ key: 'field', title: '中文表头' }, ...],
 *       merges: [{ s: { r: 1, c: 0 }, e: { r: 3, c: 0 } }, ...] // 可选，SheetJS !merges 格式
 *     }
 *   ])
 *
 * ISSUE-164 round11 2026-05-15: 新增 merges 字段透传给 SheetJS ws['!merges']
 *   - s/e 坐标 0-based，r=0 是表头行，r=1 起为数据首行
 *   - 调用方负责保证 data 已按合并维度排序、且 merges 范围内值一致（SheetJS 不校验）
 *   - 留空/缺省 → 无合并，行为与之前一致
 * refs ISSUE-164
 *
 * 安全说明:
 *   xlsx 库 writeFile 输出 .xlsx (binary OOXML), 单元格不会被 Excel 当公式解析,
 *   不存在 CSV-injection 风险, 故无需对 = + - @ 做前缀守护
 *   (skill: csv-export-security-pattern - 此场景豁免)
 */
import XLSX from 'xlsx'

/**
 * @param {string} filename       导出文件名 (含 .xlsx 后缀)
 * @param {Array<{name:string,data:Array<Object>,columns:Array<{key:string,title:string}>,merges?:Array<{s:{r:number,c:number},e:{r:number,c:number}}>}>} sheets
 */
export function exportToXlsx(filename, sheets) {
  if (!filename) throw new Error('exportToXlsx: filename required')
  if (!Array.isArray(sheets) || sheets.length === 0) {
    throw new Error('exportToXlsx: sheets must be a non-empty array')
  }

  const wb = XLSX.utils.book_new()

  sheets.forEach((sheet, idx) => {
    const sheetName = sheet.name || `Sheet${idx + 1}`
    const cols = Array.isArray(sheet.columns) ? sheet.columns : []
    const rows = Array.isArray(sheet.data) ? sheet.data : []

    const headerRow = cols.map(c => c.title)
    const dataRows = rows.map(row => cols.map(c => {
      const v = row[c.key]
      // null/undefined → 空字符串, 防止 xlsx 写出 "undefined"
      if (v === null || v === undefined) return ''
      return v
    }))

    const aoa = [headerRow, ...dataRows]
    const ws = XLSX.utils.aoa_to_sheet(aoa)

    // 自动列宽 (按表头中文宽度估算)
    ws['!cols'] = cols.map(c => ({
      wch: Math.max(10, (c.title || '').length * 2 + 2)
    }))

    // ISSUE-164 round11 2026-05-15: 合并单元格透传 SheetJS ws['!merges']
    // refs ISSUE-164
    if (Array.isArray(sheet.merges) && sheet.merges.length) {
      ws['!merges'] = sheet.merges
    }

    // sheet 名长度限制 31, 含特殊字符需替换
    const safeName = sheetName.replace(/[\\/?*\[\]:]/g, '_').substring(0, 31)
    XLSX.utils.book_append_sheet(wb, ws, safeName)
  })

  XLSX.writeFile(wb, filename)
}
