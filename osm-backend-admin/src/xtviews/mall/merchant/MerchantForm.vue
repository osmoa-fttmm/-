<template>
  <!-- ISSUE-105 Merchant edit drawer.
       Create / update a single merchant row. api_v3_key is a password input
       whose empty value on update means "keep existing ciphertext" — backend
       only writes on non-empty submissions. -->
  <el-drawer
    :visible.sync="visible"
    direction="rtl"
    size="580px"
    :title="dialogTitle"
    :wrapper-closable="false"
    :destroy-on-close="true"
    custom-class="mall-merchant-form__drawer"
    @close="handleClose"
  >
    <div v-loading="loading" class="mall-merchant-form">
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="130px"
        class="mall-merchant-form__body"
      >
        <el-divider content-position="left">基础信息</el-divider>

        <el-form-item label="code" prop="code">
          <el-input
            v-model.trim="form.code"
            :disabled="isEdit"
            maxlength="32"
            placeholder="字母数字下划线，如 chengdu"
          />
          <div class="mall-merchant-form__hint">
            商户唯一标识，与 wechatpay/{code}/ 目录名对齐。创建后不可修改。
          </div>
        </el-form-item>

        <el-form-item label="名称" prop="name">
          <el-input
            v-model.trim="form.name"
            maxlength="100"
            show-word-limit
            placeholder="如 成都 / 德州青年家"
          />
        </el-form-item>

        <el-form-item label="简写" prop="short">
          <el-input
            v-model.trim="form.short"
            maxlength="8"
            placeholder="2-8 位大写字母，如 CD / DZ"
            style="width: 200px"
            @input="uppercaseShort"
          />
          <div class="mall-merchant-form__hint">用于订单号前缀</div>
        </el-form-item>

        <el-form-item label="默认支付通道" prop="default_pay_channel">
          <el-radio-group v-model="form.default_pay_channel">
            <el-radio label="mock">模拟支付</el-radio>
            <el-radio label="wxpay_v3">微信 V3</el-radio>
          </el-radio-group>
        </el-form-item>

        <el-divider content-position="left">微信支付参数</el-divider>

        <el-form-item label="商户号 mchid">
          <el-input v-model.trim="form.mchid" maxlength="64" placeholder="选填，微信支付商户号" />
        </el-form-item>

        <el-form-item label="小程序 appid">
          <el-input v-model.trim="form.app_id" maxlength="64" placeholder="选填，关联小程序 appid" />
        </el-form-item>

        <el-form-item label="api_v3_key">
          <el-input
            v-model.trim="form.api_v3_key"
            show-password
            maxlength="128"
            :placeholder="keyPlaceholder"
            autocomplete="new-password"
          />
          <div class="mall-merchant-form__hint">
            <template v-if="isEdit && maskedKey">
              当前存储值（脱敏）: <code>{{ maskedKey }}</code>
            </template>
            <template v-else>
              加密存储，后端 AES-256-CBC。未配置的商户请留空。
            </template>
          </div>
        </el-form-item>

        <el-form-item label="商户证书序列号">
          <el-input v-model.trim="form.cert_serial_no" maxlength="64" placeholder="选填，APIv3 签名需要" />
        </el-form-item>

        <el-divider content-position="left">其他</el-divider>

        <el-form-item label="排序">
          <el-input-number
            v-model="form.sort"
            :min="0"
            :step="10"
            :precision="0"
            controls-position="right"
            style="width: 200px"
          />
          <span class="mall-merchant-form__hint">数字越小越靠前</span>
        </el-form-item>

        <el-form-item label="备注">
          <el-input
            v-model.trim="form.remark"
            type="textarea"
            :rows="2"
            maxlength="500"
            show-word-limit
            placeholder="选填"
          />
        </el-form-item>

        <el-form-item label="状态" prop="status">
          <el-switch
            v-model="form.status"
            :active-value="1"
            :inactive-value="0"
            active-text="启用"
            inactive-text="禁用"
          />
        </el-form-item>
      </el-form>

      <div class="mall-merchant-form__footer">
        <el-button @click="visible = false">取 消</el-button>
        <el-button type="primary" :loading="saving" @click="handleSave">保 存</el-button>
      </div>
    </div>
  </el-drawer>
</template>

<script>
import mall from '@/api/mall'
import {
  buildInitialForm,
  validationRules,
  projectDetailToForm,
  buildPayload
} from './_form'

export default {
  name: 'MerchantForm',
  data() {
    return {
      visible: false,
      loading: false,
      saving: false,
      form: buildInitialForm(),
      maskedKey: '',  // current stored api_v3_key (masked) — display only
      rules: validationRules()
    }
  },
  computed: {
    isEdit() { return !!this.form.id },
    dialogTitle() { return this.isEdit ? '编辑商户' : '新增商户' },
    keyPlaceholder() {
      if (this.isEdit && this.maskedKey) {
        return '留空则保留原值，如需更新请输入新值'
      }
      return '请输入 APIv3 密钥'
    }
  },
  methods: {
    open(id) {
      this.form = buildInitialForm()
      this.maskedKey = ''
      this.visible = true
      if (id) this.fetchDetail(id)
    },
    uppercaseShort() {
      if (this.form.short) this.form.short = this.form.short.toUpperCase()
    },
    fetchDetail(id) {
      this.loading = true
      mall.merchant
        .detail({ id })
        .then((res) => {
          this.loading = false
          if (res && Number(res.code) === 1) {
            this.maskedKey = String((res.data && res.data.api_v3_key) || '')
            this.form = projectDetailToForm(res.data || {})
          } else {
            this.$message.error((res && res.msg) || '获取商户详情失败')
            this.visible = false
          }
        })
        .catch(() => {
          this.loading = false
          this.$message.error('获取商户详情失败')
          this.visible = false
        })
    },
    handleSave() {
      this.$refs.formRef.validate((ok) => {
        if (!ok) {
          this.$message.warning('请完成必填项')
          return
        }
        const payload = buildPayload(this.form)
        this.saving = true
        mall.merchant
          .save(payload)
          .then((res) => {
            this.saving = false
            if (res && Number(res.code) === 1) {
              this.$message.success('保存成功')
              this.visible = false
              this.$emit('saved')
            } else {
              this.$message.error((res && res.msg) || '保存失败')
            }
          })
          .catch(() => {
            this.saving = false
            this.$message.error('保存失败，请稍后重试')
          })
      })
    },
    handleClose() {
      if (this.$refs.formRef) this.$refs.formRef.clearValidate()
      this.form = buildInitialForm()
      this.maskedKey = ''
    }
  }
}
</script>

<style lang="scss" scoped>
.mall-merchant-form {
  padding: 0 24px 80px;
  .mall-merchant-form__body {
    padding-bottom: 24px;
  }
  .mall-merchant-form__hint {
    font-size: 12px;
    color: #909399;
    line-height: 1.6;
    margin-top: 2px;
    code {
      background: #f4f4f5;
      color: #606266;
      padding: 1px 6px;
      border-radius: 3px;
      font-family: Menlo, Consolas, monospace;
      font-size: 11px;
    }
  }
  .mall-merchant-form__footer {
    position: fixed;
    bottom: 0;
    right: 0;
    width: 580px;
    background: #fff;
    border-top: 1px solid #ebeef5;
    padding: 12px 24px;
    display: flex;
    justify-content: flex-end;
    gap: 12px;
    z-index: 10;
  }
}

::v-deep .mall-merchant-form__drawer {
  .el-drawer__body { overflow: auto; }
  .el-divider--horizontal { margin: 16px 0 20px; }
  .el-divider__text { color: #606266; font-weight: 500; }
}
</style>
