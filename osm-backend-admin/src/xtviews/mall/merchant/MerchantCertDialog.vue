<template>
  <!-- ISSUE-105 Merchant cert management dialog.
       3 upload slots: apiclient_cert.pem / apiclient_key.pem / platform_cert.pem
       Writes directly to application/api/controller/wechatpay/{code}/ on the
       server, matching the path convention consumed by WxpayV3Driver. -->
  <el-dialog
    :visible.sync="visible"
    :title="title"
    width="640px"
    :close-on-click-modal="false"
    custom-class="mall-merchant-cert"
    @close="onClose"
  >
    <div v-loading="loading" class="mall-merchant-cert__body">
      <div class="mall-merchant-cert__subject">
        <div class="mall-merchant-cert__subject-name">
          {{ merchant ? merchant.name : '' }}
          <span class="mall-merchant-cert__subject-code">[{{ merchant ? merchant.code : '' }}]</span>
        </div>
        <div class="mall-merchant-cert__subject-hint">
          证书文件将被写入
          <code>application/api/controller/wechatpay/{{ merchant ? merchant.code : '' }}/</code>
        </div>
      </div>

      <cert-slot-row
        v-for="slot in slots"
        :key="slot.type"
        :label="slot.label"
        :filename="slot.filename"
        :state="slotStates[slot.type] || {}"
        :uploading="uploadingType === slot.type"
        @upload="(file) => handleUpload(slot.type, file)"
      />

      <div class="mall-merchant-cert__tips">
        仅接受 <code>.pem</code> 文件，大小 ≤100KB，内容必须以 <code>-----BEGIN</code> 开头。
      </div>
    </div>

    <span slot="footer" class="dialog-footer">
      <el-button @click="visible = false">关 闭</el-button>
    </span>
  </el-dialog>
</template>

<script>
import mall from '@/api/mall'

const SLOT_DEF = [
  { type: 'apiclient_cert', label: '商户证书 (cert)', filename: 'apiclient_cert.pem' },
  { type: 'apiclient_key', label: '商户私钥 (key)', filename: 'apiclient_key.pem' },
  { type: 'platform_cert', label: '平台证书 (可选)', filename: 'platform_cert.pem' }
]

const CertSlotRow = {
  name: 'CertSlotRow',
  props: {
    label: { type: String, required: true },
    filename: { type: String, required: true },
    state: { type: Object, default: () => ({}) },
    uploading: { type: Boolean, default: false }
  },
  methods: {
    onPick(e) {
      const f = e.target.files && e.target.files[0]
      if (f) {
        this.$emit('upload', f)
        // Reset input so user can re-pick the same file name later.
        e.target.value = ''
      }
    },
    triggerPicker() {
      this.$refs.picker && this.$refs.picker.click()
    }
  },
  render(h) {
    const exists = !!this.state.exists
    const path = this.state.path || ''
    const size = Number(this.state.size) || 0
    const sizeText = size > 0 ? (size >= 1024 ? (size / 1024).toFixed(2) + ' KB' : size + ' B') : ''
    return h('div', { class: 'mall-merchant-cert__slot' }, [
      h('div', { class: 'mall-merchant-cert__slot-head' }, [
        h('span', { class: 'mall-merchant-cert__slot-label' }, this.label),
        h('span', {
          class: 'el-tag el-tag--mini ' + (exists ? 'el-tag--success el-tag--dark' : 'el-tag--info el-tag--plain')
        }, exists ? '已上传' : '未上传')
      ]),
      h('div', { class: 'mall-merchant-cert__slot-meta' }, [
        exists
          ? h('span', {}, [
            h('code', { class: 'mall-merchant-cert__slot-path' }, path),
            sizeText ? h('span', { class: 'mall-merchant-cert__slot-size' }, sizeText) : ''
          ])
          : h('span', { class: 'mall-merchant-cert__slot-path' }, '目标文件: ' + this.filename)
      ]),
      h('div', { class: 'mall-merchant-cert__slot-actions' }, [
        h('input', {
          ref: 'picker',
          attrs: { type: 'file', accept: '.pem', hidden: true },
          on: { change: this.onPick }
        }),
        h('el-button', {
          props: { size: 'mini', type: exists ? 'default' : 'primary', loading: this.uploading },
          on: { click: this.triggerPicker }
        }, exists ? '替换' : '上传')
      ])
    ])
  }
}

export default {
  name: 'MerchantCertDialog',
  components: { CertSlotRow },
  data() {
    return {
      visible: false,
      loading: false,
      merchant: null,
      slotStates: {},
      slots: SLOT_DEF,
      uploadingType: ''
    }
  },
  computed: {
    title() {
      return this.merchant ? `证书管理 - ${this.merchant.name}` : '证书管理'
    }
  },
  methods: {
    open(row) {
      this.merchant = row
      this.slotStates = row && row.cert_slots ? Object.assign({}, row.cert_slots) : {}
      this.visible = true
    },
    refreshState() {
      if (!this.merchant || !this.merchant.id) return
      this.loading = true
      mall.merchant
        .detail({ id: this.merchant.id })
        .then((res) => {
          this.loading = false
          if (res && Number(res.code) === 1) {
            this.slotStates = res.data.cert_slots || {}
            this.merchant = Object.assign({}, this.merchant, {
              cert_slots: this.slotStates,
              cert_ready: res.data.cert_ready
            })
          }
        })
        .catch(() => { this.loading = false })
    },
    handleUpload(type, file) {
      if (!this.merchant) return
      if (!file) return
      const fd = new FormData()
      fd.append('id', this.merchant.id)
      fd.append('type', type)
      fd.append('file', file)
      this.uploadingType = type
      mall.merchant
        .uploadCert(fd)
        .then((res) => {
          this.uploadingType = ''
          if (res && Number(res.code) === 1) {
            this.$message.success('上传成功')
            this.refreshState()
            this.$emit('uploaded')
          } else {
            this.$message.error((res && res.msg) || '上传失败')
          }
        })
        .catch(() => {
          this.uploadingType = ''
          this.$message.error('上传失败，请稍后重试')
        })
    },
    onClose() {
      this.merchant = null
      this.slotStates = {}
      this.uploadingType = ''
    }
  }
}
</script>

<style lang="scss" scoped>
.mall-merchant-cert__body {
  padding: 4px 8px 16px;
}
.mall-merchant-cert__subject {
  padding-bottom: 12px;
  border-bottom: 1px solid #ebeef5;
  margin-bottom: 12px;
}
.mall-merchant-cert__subject-name {
  font-size: 14px;
  font-weight: 500;
  color: #303133;
}
.mall-merchant-cert__subject-code {
  font-family: Menlo, Consolas, monospace;
  color: #909399;
  font-weight: normal;
  font-size: 12px;
  margin-left: 6px;
}
.mall-merchant-cert__subject-hint {
  font-size: 12px;
  color: #909399;
  margin-top: 4px;
  code {
    background: #f4f4f5;
    color: #606266;
    padding: 1px 6px;
    border-radius: 3px;
    font-size: 11px;
  }
}
.mall-merchant-cert__slot {
  padding: 12px 0;
  border-bottom: 1px dashed #ebeef5;
  display: flex;
  flex-direction: column;
  gap: 4px;
  &:last-of-type {
    border-bottom: none;
  }
}
.mall-merchant-cert__slot-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.mall-merchant-cert__slot-label {
  font-size: 13px;
  font-weight: 500;
  color: #303133;
}
.mall-merchant-cert__slot-meta code,
.mall-merchant-cert__slot-path {
  font-family: Menlo, Consolas, monospace;
  font-size: 11px;
  color: #606266;
}
.mall-merchant-cert__slot-size {
  color: #909399;
  margin-left: 8px;
  font-size: 11px;
}
.mall-merchant-cert__slot-actions {
  margin-top: 4px;
}
.mall-merchant-cert__tips {
  margin-top: 12px;
  font-size: 12px;
  color: #909399;
  code {
    background: #f4f4f5;
    color: #606266;
    padding: 1px 6px;
    border-radius: 3px;
    font-family: Menlo, Consolas, monospace;
    font-size: 11px;
  }
}
</style>
