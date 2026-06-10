<template>
  <div class="wechatoa-config">
    <div class="title">基础配置</div>

    <el-card class="config-card card-accent card-accent--primary" v-loading="loading">
      <div slot="header" class="card-header">
        <i class="el-icon-setting" aria-hidden="true"></i>
        <span>微信公众号配置</span>
      </div>
      <el-form
        ref="configForm"
        :model="form"
        :rules="rules"
        label-width="140px"
        size="small"
        class="config-form"
        autocomplete="off"
      >
        <el-form-item label="AppID" prop="app_id">
          <el-input
            v-model="form.app_id"
            placeholder="请输入微信公众号 AppID"
            style="max-width: 480px"
          />
        </el-form-item>

        <el-form-item label="AppSecret" prop="app_secret">
          <el-input
            v-model="form.app_secret"
            :type="showSecret ? 'text' : 'password'"
            placeholder="请输入微信公众号 AppSecret"
            style="max-width: 480px"
            autocomplete="new-password"
          >
            <el-button
              slot="append"
              :icon="showSecret ? 'el-icon-view' : 'el-icon-hide'"
              :aria-label="showSecret ? '隐藏密码' : '显示密码'"
              @click="showSecret = !showSecret"
            />
          </el-input>
        </el-form-item>

        <el-form-item label="Token" prop="token">
          <el-input
            v-model="form.token"
            placeholder="请输入服务器验证 Token"
            style="max-width: 480px"
          />
        </el-form-item>

        <el-form-item label="EncodingAESKey">
          <el-input
            v-model="form.encoding_aes_key"
            placeholder="消息加解密密钥（可选）"
            style="max-width: 480px"
          />
        </el-form-item>

        <el-form-item v-if="form.update_time" label="最后更新">
          <span class="update-time">{{ form.update_time }}</span>
        </el-form-item>

        <el-form-item>
          <el-button
            type="primary"
            :loading="saving"
            @click="handleSave"
          >
            保存配置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script>
import mrzzapi from '@/api/mrzzapi'

export default {
  name: 'wechatOA_config_index',
  data() {
    return {
      loading: false,
      saving: false,
      showSecret: false,
      originalSecret: '',
      form: {
        app_id: '',
        app_secret: '',
        token: '',
        encoding_aes_key: '',
        update_time: ''
      },
      rules: {
        app_id: [
          { required: true, message: '请输入 AppID', trigger: 'blur' }
        ],
        app_secret: [
          { required: true, message: '请输入 AppSecret', trigger: 'blur' }
        ],
        token: [
          { required: true, message: '请输入 Token', trigger: 'blur' }
        ]
      }
    }
  },
  created() {
    this.loadConfig()
  },
  methods: {
    loadConfig() {
      this.loading = true
      mrzzapi._z.wechatOA.getConfig().then(res => {
        if (res.code === 200 && res.data) {
          this.form.app_id = res.data.app_id || ''
          this.form.app_secret = res.data.app_secret || ''
          this.form.token = res.data.wechat_token || ''
          this.form.encoding_aes_key = res.data.encoding_aes_key || ''
          this.form.update_time = res.data.update_time || ''
          this.originalSecret = res.data.app_secret || ''
        }
      }).catch(() => {
        this.$message.error('获取配置失败')
      }).finally(() => {
        this.loading = false
      })
    },
    handleSave() {
      this.$refs.configForm.validate(valid => {
        if (!valid) return
        this.saving = true
        const params = {
          app_id: this.form.app_id,
          app_secret: this.form.app_secret,
          wechat_token: this.form.token,
          encoding_aes_key: this.form.encoding_aes_key
        }
        // FM2: 如果 AppSecret 未修改（仍是脱敏值），不传此字段避免覆盖真实值
        if (params.app_secret === this.originalSecret && params.app_secret.includes('*')) {
          delete params.app_secret
        }
        mrzzapi._z.wechatOA.saveConfig(params).then(res => {
          if (res.code === 200) {
            this.$message.success('保存成功')
            this.loadConfig()
          } else {
            this.$message.error(res.msg || '保存失败')
          }
        }).catch(() => {
          this.$message.error('保存失败')
        }).finally(() => {
          this.saving = false
        })
      })
    }
  }
}
</script>

<style lang="scss" scoped>
@import "~@/styles/variables.scss";

.wechatoa-config {
  padding: 0 14px 20px;

  .title {
    font-weight: 600;
    font-size: 18px;
    color: $slate-800;
    margin-bottom: 16px;
  }

  .config-card {
    max-width: 800px;

    .card-header {
      display: flex;
      align-items: center;
      gap: 6px;
      font-weight: 500;

      i {
        color: $indigo-500;
      }
    }

    .config-form {
      padding-top: 10px;
      animation: fadeIn var(--anim-duration-normal, 350ms) var(--anim-ease-out, ease);
    }

    .update-time {
      color: $slate-500;
      font-size: 13px;
    }
  }
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: translateY(0); }
}
</style>
