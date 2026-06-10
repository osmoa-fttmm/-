/**
 * Merchant form shape + validation rules + payload builder.
 * Extracted from MerchantForm.vue to keep the SFC ≤ 300 lines.
 */

export const buildInitialForm = () => ({
  id: '',
  code: '',
  name: '',
  short: '',
  mchid: '',
  app_id: '',
  api_v3_key: '',
  cert_serial_no: '',
  default_pay_channel: 'mock',
  status: 1,
  sort: 100,
  remark: ''
})

export const validationRules = () => ({
  code: [
    { required: true, message: '请输入 code', trigger: 'blur' },
    {
      pattern: /^[a-z][a-z0-9_-]{1,31}$/i,
      message: '只允许字母数字下划线，首位字母，1-32 位',
      trigger: 'blur'
    }
  ],
  name: [
    { required: true, message: '请输入名称', trigger: 'blur' }
  ],
  short: [
    { required: true, message: '请输入简写', trigger: 'blur' },
    { pattern: /^[A-Z]{2,8}$/, message: '必须 2-8 位大写字母', trigger: 'blur' }
  ],
  default_pay_channel: [
    { required: true, message: '请选择默认通道', trigger: 'change' }
  ]
})

/**
 * Project backend detail into the form shape.
 * api_v3_key is intentionally blanked — backend returns a MASKED display value,
 * empty submission means "keep existing ciphertext" on update.
 */
export const projectDetailToForm = (d) => ({
  id: d.id || '',
  code: d.code || '',
  name: d.name || '',
  short: d.short || '',
  mchid: d.mchid || '',
  app_id: d.app_id || '',
  api_v3_key: '',
  cert_serial_no: d.cert_serial_no || '',
  default_pay_channel: d.default_pay_channel || 'mock',
  status: Number(d.status) === 0 ? 0 : 1,
  sort: Number(d.sort) || 100,
  remark: d.remark || ''
})

export const buildPayload = (form) => {
  const p = {
    code: form.code,
    name: form.name,
    short: form.short,
    mchid: form.mchid || '',
    app_id: form.app_id || '',
    // api_v3_key: empty string means "keep existing" to backend.
    api_v3_key: form.api_v3_key || '',
    cert_serial_no: form.cert_serial_no || '',
    default_pay_channel: form.default_pay_channel || 'mock',
    status: Number(form.status) === 1 ? 1 : 0,
    sort: Number(form.sort) || 0,
    remark: form.remark || ''
  }
  if (form.id) p.id = form.id
  return p
}
