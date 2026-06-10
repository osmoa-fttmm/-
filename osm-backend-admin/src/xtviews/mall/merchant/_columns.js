/**
 * Merchant list columns — extracted from index.vue to keep each file ≤ 300 lines.
 * `vm` is the index.vue instance; handlers reference vm.* methods.
 */
import { formatDateTime } from '@/utils/utils.js'

const CHANNEL_LABEL = {
  mock: '模拟支付',
  wxpay_v3: '微信 V3'
}

/** Mask mchid for operator display; keeps first 4 + last 4. */
function maskMchid(mchid) {
  const s = String(mchid || '')
  if (!s) return '-'
  if (s.length <= 8) return s
  return s.slice(0, 4) + '****' + s.slice(-4)
}

export function buildColumns(vm) {
  return [
    { title: 'code', key: 'code', width: 140, align: 'left', fixed: 'left' },
    { title: '名称', key: 'name', minWidth: 140, align: 'left' },
    { title: '简写', key: 'short', width: 80, align: 'center' },
    {
      title: '商户号',
      key: 'mchid',
      width: 150,
      align: 'center',
      formatter(row) { return maskMchid(row.mchid) }
    },
    {
      title: '默认通道',
      key: 'default_pay_channel',
      width: 110,
      align: 'center',
      formatter(row) {
        return CHANNEL_LABEL[row.default_pay_channel] || row.default_pay_channel || '-'
      }
    },
    {
      title: '证书状态',
      key: 'cert_ready',
      width: 180,
      align: 'center',
      render: (h, params) => {
        const row = params.row
        const slots = row.cert_slots || {}
        const badge = (ok, label) => h(
          'span',
          {
            class: ok
              ? 'el-tag el-tag--success el-tag--mini el-tag--dark'
              : 'el-tag el-tag--info el-tag--mini el-tag--plain',
            style: 'margin-right:4px'
          },
          label
        )
        return h('div', [
          badge(slots.apiclient_cert && slots.apiclient_cert.exists, '证'),
          badge(slots.apiclient_key && slots.apiclient_key.exists, '密'),
          badge(slots.platform_cert && slots.platform_cert.exists, '平台')
        ])
      }
    },
    {
      title: '绑定商品',
      key: 'bound_product_count',
      width: 90,
      align: 'right',
      // Skill: vue-number-formatter-nan
      formatter(row) { return Number(row.bound_product_count || 0) }
    },
    {
      title: '状态',
      key: 'status',
      width: 80,
      align: 'center',
      formatter(row) {
        const on = Number(row.status) === 1
        const cls = on ? 'el-tag--success' : 'el-tag--info'
        const text = on ? '启用' : '禁用'
        return `<span class="el-tag ${cls} el-tag--mini el-tag--dark">${text}</span>`
      }
    },
    {
      title: '创建时间',
      key: 'created_at',
      width: 160,
      align: 'center',
      formatter(row) { return row.created_at ? formatDateTime(row.created_at) : '-' }
    },
    {
      title: '操作',
      key: 'handleBtn',
      minWidth: 220,
      align: 'center',
      fixed: 'right',
      render: (h, params) => {
        const row = params.row
        const btn = (text, style, onClick) => h('el-button', {
          props: { size: 'mini', type: 'text' },
          style: style || '',
          on: { click: onClick }
        }, text)
        const on = Number(row.status) === 1
        return h('div', [
          btn('编辑', '', () => vm.openEdit(row)),
          btn(on ? '禁用' : '启用', '', () => vm.toggleStatus(row)),
          btn('证书', '', () => vm.openCert(row)),
          btn('删除', 'color:#F56C6C', () => vm.handleDelete(row))
        ])
      }
    }
  ]
}
