/**
  小程序用户 - 手机号变更
  双列对比抽屉：左=当前态  右=变更后预览
  流程：openDialog(row) → 输入目标手机号 → doPreview() → 二次确认 → doSubmit()
  refs ISSUE-XXX 关键业务边界：POS 字段（member_code / offline_*）变更后会被覆盖；duplicate 命中 409 阻断
 */
<template>
  <el-dialog
    title="手机号变更"
    :visible.sync="dialogVisible"
    width="760px"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    custom-class="phone-change-dialog"
    @closed="onDialogClosed"
  >
    <div class="phone-change-grid">
      <!-- 左：当前 -->
      <section class="col current">
        <h3 class="col-title">当前</h3>
        <dl class="kv-list">
          <div class="kv-row">
            <dt>手机号</dt>
            <dd class="strong">{{ current.phone || '—' }}</dd>
          </div>
          <div class="kv-row">
            <dt>是否线下数据</dt>
            <dd>{{ current.is_offline_data === '1' || current.is_offline_data === 1 ? '是' : '否' }}</dd>
          </div>
          <div class="kv-row">
            <dt>POS会员号</dt>
            <dd>{{ current.member_code || '—' }}</dd>
          </div>
          <div class="kv-row">
            <dt>会员姓名</dt>
            <dd>{{ current.offline_member_name || '—' }}</dd>
          </div>
          <div class="kv-row">
            <dt>等级</dt>
            <dd>{{ current.offline_level_name || '—' }}</dd>
          </div>
          <div class="kv-row">
            <dt>门店</dt>
            <dd>{{ current.offline_store_name || '—' }}</dd>
          </div>
          <div class="kv-row">
            <dt>积分</dt>
            <dd>{{ formatPoint(current.offline_current_point) }}</dd>
          </div>
          <div class="kv-row">
            <dt>入会日期</dt>
            <dd>{{ formatJoinDate(current.offline_join_date) }}</dd>
          </div>
        </dl>
      </section>

      <!-- 右：变更后 -->
      <section class="col target">
        <h3 class="col-title">变更后</h3>

        <div class="phone-input-row">
          <el-input
            v-model="form.target_phone"
            placeholder="请输入目标手机号"
            maxlength="11"
            clearable
            @input="onPhoneInput"
          />
          <el-button
            type="primary"
            size="small"
            :loading="previewLoading"
            @click="doPreview"
          >
            预览
          </el-button>
        </div>

        <!-- 预览结果 -->
        <div v-if="previewed" class="preview-result">
          <template v-if="targetPos && targetPos.found">
            <dl class="kv-list">
              <div class="kv-row">
                <dt>POS会员号</dt>
                <dd>{{ targetPos.member_code || '—' }}</dd>
              </div>
              <div class="kv-row">
                <dt>会员姓名</dt>
                <dd>{{ targetPos.offline_member_name || '—' }}</dd>
              </div>
              <div class="kv-row">
                <dt>等级</dt>
                <dd>{{ targetPos.offline_level_name || '—' }}</dd>
              </div>
              <div class="kv-row">
                <dt>门店</dt>
                <dd>{{ targetPos.offline_store_name || '—' }}</dd>
              </div>
              <div class="kv-row">
                <dt>积分</dt>
                <dd>{{ formatPoint(targetPos.offline_current_point) }}</dd>
              </div>
              <div class="kv-row">
                <dt>入会日期</dt>
                <dd>{{ formatJoinDate(targetPos.offline_join_date) }}</dd>
              </div>
            </dl>
          </template>
          <p v-else class="warn-tip">
            未找到 POS 会员信息，变更后 POS 相关字段（会员号 / 等级 / 门店 / 积分 / 入会日期）将被清空
          </p>
        </div>
        <div v-else class="placeholder-tip">
          输入手机号后点击「预览」查看变更后状态
        </div>
      </section>
    </div>

    <div class="remark-row">
      <el-input
        v-model="form.remark"
        type="textarea"
        placeholder="备注（选填，将记入审计日志）"
        :rows="2"
        maxlength="200"
        show-word-limit
      />
    </div>

    <span slot="footer" class="dialog-footer">
      <el-button @click="dialogVisible = false">取消</el-button>
      <el-button
        type="primary"
        :loading="submitting"
        :disabled="!previewed"
        @click="doSubmit"
      >
        确认变更
      </el-button>
    </span>
  </el-dialog>
</template>

<script>
import mrzzapi from '@/api/mrzzapi'

// refs ISSUE-XXX 手机号格式校验：11 位大陆手机号
const PHONE_REGEX = /^1[3-9]\d{9}$/

export default {
  name: 'PhoneChangeDialog',
  data() {
    // refs ISSUE-XXX 显式初始化所有 v-model 字段，避免 element-ui-cascader-vmodel-key-missing-on-reset-trap
    return {
      dialogVisible: false,
      previewLoading: false,
      submitting: false,
      previewed: false,
      fansId: '',
      current: {
        phone: '',
        is_offline_data: '',
        member_code: '',
        offline_member_name: '',
        offline_level_name: '',
        offline_store_name: '',
        offline_store_id: '',
        offline_current_point: '',
        offline_join_date: ''
      },
      targetPos: {
        found: false,
        member_code: '',
        offline_member_name: '',
        offline_level_name: '',
        offline_store_name: '',
        offline_store_id: '',
        offline_current_point: '',
        offline_join_date: ''
      },
      form: {
        target_phone: '',
        remark: ''
      }
    }
  },
  methods: {
    openDialog(row) {
      if (!row) return
      this.fansId = row.id || ''
      // refs ISSUE-XXX 初始打开时用 row 现有字段填充左列，预览后端会回传 current 覆盖以保证一致
      this.current = {
        phone: row.phone || '',
        is_offline_data: row.isOfflineData || '',
        member_code: row.memberCode || '',
        offline_member_name: row.offlineMemberName || '',
        offline_level_name: row.offlineLevelName || '',
        offline_store_name: row.offlineStoreName || '',
        offline_store_id: row.offlineStoreId || '',
        offline_current_point: row.offlineCurrentPoint || '',
        offline_join_date: row.offlineJoinDate || ''
      }
      this.resetTarget()
      this.form.target_phone = ''
      this.form.remark = ''
      this.previewed = false
      this.dialogVisible = true
    },
    resetTarget() {
      this.targetPos = {
        found: false,
        member_code: '',
        offline_member_name: '',
        offline_level_name: '',
        offline_store_name: '',
        offline_store_id: '',
        offline_current_point: '',
        offline_join_date: ''
      }
    },
    onPhoneInput() {
      // 手机号一旦改动，必须重新预览
      this.previewed = false
      this.resetTarget()
    },
    validatePhone() {
      const phone = (this.form.target_phone || '').trim()
      if (!phone) {
        this.$message.warning('请输入目标手机号')
        return false
      }
      if (!PHONE_REGEX.test(phone)) {
        this.$message.warning('手机号格式不正确（11 位大陆手机号）')
        return false
      }
      if (phone === (this.current.phone || '').trim()) {
        this.$message.warning('目标手机号与当前手机号相同')
        return false
      }
      return true
    },
    async doPreview() {
      if (!this.validatePhone()) return
      if (!this.fansId) {
        this.$message.error('缺少 fans_id，请重新打开弹窗')
        return
      }
      this.previewLoading = true
      try {
        const res = await mrzzapi._z.fansPhoneChange.preview({
          fans_id: this.fansId,
          target_phone: this.form.target_phone.trim()
        })
        if (res && (res.code === 200 || res.code === 0)) {
          const data = res.data || {}
          // refs ISSUE-XXX 后端返回的 current 覆盖左列，避免列表数据与最新 DB 不一致
          if (data.current && typeof data.current === 'object') {
            this.current = Object.assign({}, this.current, data.current)
          }
          // 409 占用语义：duplicate.hit=true 时后端应直接返 409；这里再做一层防御
          if (data.duplicate && data.duplicate.hit) {
            this.$message.error('该手机号已被其他会员占用')
            this.previewed = false
            this.resetTarget()
            return
          }
          this.targetPos = Object.assign(
            { found: false },
            data.target_pos || {}
          )
          this.previewed = true
        } else {
          // 后端业务异常（含 409 占用）
          this.$message.error((res && res.msg) || '预览失败')
          this.previewed = false
          this.resetTarget()
        }
      } catch (e) {
        // HTTP 层异常（400 / 409 / 500）— 优先取 response.data.msg
        const msg =
          (e && e.response && e.response.data && e.response.data.msg) ||
          (e && e.message) ||
          '预览失败'
        this.$message.error(msg)
        this.previewed = false
        this.resetTarget()
      } finally {
        this.previewLoading = false
      }
    },
    doSubmit() {
      if (!this.previewed) {
        this.$message.warning('请先预览')
        return
      }
      if (!this.validatePhone()) return

      const oldPhone = this.current.phone || '（空）'
      const newPhone = this.form.target_phone.trim()
      this.$confirm(
        `将手机号 ${oldPhone} 变更为 ${newPhone}，POS 相关信息将同步更新。是否继续？`,
        '确认变更',
        {
          confirmButtonText: '确认变更',
          cancelButtonText: '取消',
          type: 'warning',
          center: true
        }
      )
        .then(async() => {
          this.submitting = true
          try {
            const res = await mrzzapi._z.fansPhoneChange.submit({
              fans_id: this.fansId,
              target_phone: newPhone,
              remark: this.form.remark || ''
            })
            if (res && (res.code === 200 || res.code === 0)) {
              this.$message.success('手机号变更成功')
              this.dialogVisible = false
              this.$emit('refresh')
            } else {
              this.$message.error((res && res.msg) || '变更失败')
            }
          } catch (e) {
            const msg =
              (e && e.response && e.response.data && e.response.data.msg) ||
              (e && e.message) ||
              '变更失败'
            this.$message.error(msg)
          } finally {
            this.submitting = false
          }
        })
        .catch(() => {
          // 用户取消，无需处理
        })
    },
    onDialogClosed() {
      // 关闭后重置内部状态，避免下次打开残留
      this.previewed = false
      this.resetTarget()
      this.form.target_phone = ''
      this.form.remark = ''
    },
    formatPoint(v) {
      if (v === null || v === undefined || v === '') return '—'
      const n = Number(v)
      if (isNaN(n)) return '—'
      return n.toLocaleString('zh-CN')
    },
    formatJoinDate(v) {
      if (!v) return '—'
      const s = String(v)
      return s.length >= 10 ? s.substring(0, 10) : s
    }
  }
}
</script>

<style lang="scss" scoped>
.phone-change-grid {
  display: flex;
  gap: 16px;
  margin-bottom: 16px;

  .col {
    flex: 1;
    min-width: 0;
    padding: 16px;
    background: #fafafa;
    border-radius: 4px;
    border: 1px solid #ebeef5;

    &.target {
      background: #f5f9ff;
      border-color: #d9ecff;
    }
  }

  .col-title {
    margin: 0 0 12px 0;
    font-size: 14px;
    font-weight: 600;
    color: #303133;
    padding-bottom: 8px;
    border-bottom: 1px solid #ebeef5;
  }
}

.kv-list {
  margin: 0;
  padding: 0;

  .kv-row {
    display: flex;
    align-items: flex-start;
    padding: 6px 0;
    font-size: 13px;
    line-height: 1.5;

    dt {
      flex: 0 0 92px;
      color: #909399;
      margin: 0;
    }

    dd {
      flex: 1;
      margin: 0;
      color: #303133;
      word-break: break-all;

      &.strong {
        font-weight: 600;
      }
    }
  }
}

.phone-input-row {
  display: flex;
  gap: 8px;
  margin-bottom: 12px;

  .el-input {
    flex: 1;
  }
}

.preview-result {
  margin-top: 8px;
}

.warn-tip {
  margin: 8px 0 0 0;
  padding: 8px 12px;
  background: #fdf6ec;
  border: 1px solid #faecd8;
  border-radius: 4px;
  color: #e6a23c;
  font-size: 13px;
  line-height: 1.5;
}

.placeholder-tip {
  margin-top: 8px;
  padding: 16px;
  background: #fff;
  border: 1px dashed #dcdfe6;
  border-radius: 4px;
  color: #909399;
  font-size: 13px;
  text-align: center;
}

.remark-row {
  margin-top: 8px;
}

.dialog-footer {
  display: inline-flex;
  gap: 8px;
}
</style>
