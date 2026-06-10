<template>
  <div class="wecom-config">
    <div class="title">基础配置</div>
    <el-form label-width="180px" style="max-width: 600px; margin-top: 16px;" size="small">
      <el-form-item label="企业ID (CorpID)">
        <span class="config-value">{{ configForm.corpid || '-' }}</span>
      </el-form-item>
      <el-form-item label="AgentId">
        <span class="config-value">{{ configForm.agent_id || '-' }}</span>
      </el-form-item>
      <el-form-item label="通讯录回调 URL">
        <span class="config-value" style="color: #409EFF;">https://mrzz.osmyxy.com/api/wechat_official/wecom_manage/callback</span>
      </el-form-item>
      <el-form-item label="客户联系回调 URL">
        <span class="config-value" style="color: #409EFF;">https://mrzz.osmyxy.com/api/wechat_official/wecom_manage/externalCallback</span>
      </el-form-item>
      <el-form-item label="OAuth2 授权入口">
        <span class="config-value" style="color: #409EFF;">https://mrzz.osmyxy.com/api/wechat_official/wecom_manage/authEntry</span>
      </el-form-item>
      <el-divider />
      <el-alert type="info" :closable="false" show-icon style="margin-bottom: 16px;">
        <template slot="title">
          <b>手机号等敏感字段获取说明</b>
        </template>
        <div style="line-height: 1.8; color: #606266;">
          企业微信 2022 年安全升级后，自建应用无法通过 API 批量获取手机号、头像、邮箱等敏感字段。<br>
          需通过 <b>OAuth2 授权</b>获取：员工在企业微信打开应用时自动授权，服务端用 code 换取敏感信息。<br>
          <span style="color: #909399;">
            实现方式：配置应用主页为 OAuth2 授权入口 → 员工点开应用 → 回调获取 code → 调用 user/getuserdetail 获取手机号 → 存入数据库
          </span>
        </div>
      </el-alert>
    </el-form>
  </div>
</template>

<script>
import mrzzapi from '@/api/mrzzapi'
export default {
  name: 'wecom_config_index',
  data() {
    return {
      configForm: { corpid: '', agent_id: '', secret: '', callback_token: '', callback_encoding_aes_key: '' }
    }
  },
  mounted() {
    mrzzapi._z.wecom.getWecomConfig().then(res => {
      if (res.code == 200 && res.data) this.configForm = { ...this.configForm, ...res.data }
    })
  }
}
</script>

<style lang="scss" scoped>
.wecom-config {
  padding: 20px;
  .title { font-size: 16px; font-weight: 600; margin-bottom: 16px; }
  .config-value {
    font-size: 13px;
    color: #606266;
    word-break: break-all;
  }
}
</style>
