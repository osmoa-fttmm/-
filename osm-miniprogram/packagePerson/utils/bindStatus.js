/**
 * 绑定状态枚举单一源（ISSUE-066）
 *
 * 业务语义：门店管理员视角的"导购能做什么"，不是"绑了哪张表"。
 * 文案已从"技术事实"翻译为"业务能力"，helpText 是给管理员的引导动作。
 *
 * 注意：WXS 不能 require .js，所以 LABEL_MAP / CLASS_MAP 在 bindStatus.wxs
 * 也存在一份（同步修改）。HELP_MAP 仅此一份，由 .js 调用（onBindTagTap）。
 */

const LABEL_MAP = {
  fully_bound: '全渠道',
  wecom_only: '企微可用',
  mp_only: '小程序可用',
  phone_only: '待激活',
  no_phone: '信息不全',
  disabled: '已停用',
  no_pos: '无工号',
}

const CLASS_MAP = {
  fully_bound: 'bind-tag bind-tag--green',  // 深绿，最正面
  wecom_only: 'bind-tag bind-tag--green-soft', // 绿色
  mp_only: 'bind-tag bind-tag--blue',       // 蓝色（可用状态，正面）
  phone_only: 'bind-tag bind-tag--yellow',  // 黄色（提示动作）
  no_phone: 'bind-tag bind-tag--gray',      // 灰色（信息不全）
  disabled: 'bind-tag bind-tag--red',       // 红色（停用）
  no_pos: 'bind-tag bind-tag--gray',
}

const HELP_MAP = {
  fully_bound: '导购已绑定小程序 + 企业微信，可同时服务两类客户。',
  wecom_only: '仅绑定企业微信，请引导其扫码注册门店小程序。',
  mp_only: '仅注册小程序，请引导其添加到企业微信通讯录。',
  phone_only: '仅登记了手机号，请发送小程序注册邀请 + 企微邀请。',
  no_phone: '档案缺手机号，请至后台补录。',
  disabled: '已停用，如需恢复请联系管理员。',
  no_pos: '暂无数据源（预留）。',
}

function label(status) {
  if (!status) return '未知'
  return LABEL_MAP[status] || '未知'
}

function colorClass(status) {
  if (!status) return 'bind-tag bind-tag--gray'
  return CLASS_MAP[status] || 'bind-tag bind-tag--gray'
}

function helpText(status) {
  if (!status) return ''
  return HELP_MAP[status] || ''
}

/**
 * ISSUE-068 返工：改为对齐 customerDetail "渠道覆盖"卡片的 3 列维度
 *   mp    —— 小程序渠道可用
 *   oa    —— 公众号渠道可用（注：后端 bind_status 暂无独立判定，先与 mp 同值，
 *            等 ISSUE-065 后续扩展独立字段再拆开；业务语义上"能接小程序客户"
 *            通常等同于"能接公众号客户"）
 *   wecom —— 企业微信渠道可用
 *   overall —— 'green' | 'gray' | 'red' | 'yellow'
 *              整体色调（gray=点全灰 / red=停用 / yellow=无工号占位）
 * 参考 customerDetail.wxml:337-363 + .wxss:1516-1557（channel-status-row / channel-item / channel-dot）
 * 不改 bind_status 契约，仅把语义投影到 3 列点+label。
 */
const CHANNEL_MAP = {
  fully_bound: { mp: 1, oa: 1, wecom: 1, overall: 'green'  },
  wecom_only:  { mp: 0, oa: 0, wecom: 1, overall: 'green'  },
  mp_only:     { mp: 1, oa: 1, wecom: 0, overall: 'green'  }, // oa 同 mp
  phone_only:  { mp: 0, oa: 0, wecom: 0, overall: 'gray'   },
  no_phone:    { mp: 0, oa: 0, wecom: 0, overall: 'gray'   },
  disabled:    { mp: 0, oa: 0, wecom: 0, overall: 'red'    },
  no_pos:      { mp: 1, oa: 1, wecom: 1, overall: 'yellow' },
}

const EMPTY_CHANNEL = { mp: 0, oa: 0, wecom: 0, overall: 'gray' }

function channelMap(status) {
  if (!status) return EMPTY_CHANNEL
  return CHANNEL_MAP[status] || EMPTY_CHANNEL
}

module.exports = {
  LABEL_MAP: LABEL_MAP,
  CLASS_MAP: CLASS_MAP,
  HELP_MAP: HELP_MAP,
  CHANNEL_MAP: CHANNEL_MAP,
  label: label,
  colorClass: colorClass,
  helpText: helpText,
  channelMap: channelMap,
}
