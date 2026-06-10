<template>
  <div class="wecom-welcome">
    <div class="title">欢迎语配置</div>

    <!-- ISSUE-150 v2: 5 段式 health alert-bar (替代旧版单段 alertWarn) -->
    <div v-if="apiContractOk" class="alert-bar" :class="`alert-bar--${healthStatus}`">
      <!-- Segment 1: material -->
      <el-tooltip :content="materialTooltip" placement="bottom" :disabled="!materialTooltip">
        <span class="health-segment" :class="`health-segment--${segmentClass(materialState)}`">
          素材：<b>{{ materialDisplay }}</b>
        </span>
      </el-tooltip>

      <!-- Segment 2: 上次素材刷新 (信息只读，不参与告警) -->
      <span class="health-segment health-segment--info">
        上次刷新：<b>{{ lastRefresh || '-' }}</b>
      </span>

      <!-- Segment 3: cron heartbeat -->
      <el-tooltip :content="cronTooltip" placement="bottom">
        <span class="health-segment" :class="`health-segment--${segmentClass(cronState)}`">
          心跳：<b>{{ cronDisplay }}</b>
        </span>
      </el-tooltip>

      <!-- Segment 4: 24h 失败 + breakdown tooltip -->
      <el-tooltip :content="failBreakdownTooltip" placement="bottom">
        <span class="health-segment" :class="`health-segment--${failSegmentClass}`">
          24h 失败：<b>{{ fail24h }}</b>
        </span>
      </el-tooltip>

      <!-- Segment 5: 总告警 (danger 才显) -->
      <span v-if="healthStatus === 'danger' && healthReasons.length" class="health-segment health-segment--danger">
        ⚠️ {{ healthReasonsText }}
      </span>

      <!-- Backlog 信息行 (ISSUE-149 38h 历史欠款 v2 C9; backlog.count > 0 才显) -->
      <span v-if="backlog.count > 0" class="health-segment health-segment--info backlog-info">
        历史欠款：{{ backlog.count }} 客户
        <span class="backlog-window">（{{ backlog.since }} ~ {{ backlog.until }}）</span>
      </span>
    </div>

    <!-- 后端未升级（接口缺新字段）降级展示 (v2 E14) -->
    <div v-else class="alert-bar alert-bar--legacy">
      <span>24h 失败：<b>{{ fail24h }}</b> 条</span>
      <span style="margin-left: 24px;">上次保活：<b>{{ lastRefresh || '-' }}</b></span>
      <span style="margin-left: 24px; color: #909399;">⚠️ 后端未升级，看板降级模式</span>
    </div>

    <el-tabs v-model="activeTab">
      <el-tab-pane label="配置" name="config">
        <config-editor
          :config="config"
          :loading="loading"
          @save="onSave"
          @delete="onDelete"
        />
      </el-tab-pane>
      <el-tab-pane label="发送日志" name="log">
        <send-log-table />
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script>
import ConfigEditor from './components/ConfigEditor.vue'
import SendLogTable from './components/SendLogTable.vue'
import { getConfig, saveConfig, deleteConfig } from '@/api/wecom_welcome'

/**
 * @response WelcomeBoardConfig (PHP Welcome.php getConfig 返回结构 SSOT 镜像)
 *   config: {id, text_content, attachments[], is_active, scope},
 *   last_refresh: string,
 *   fail_24h: int,                          // count(status IN (0,2)) 含 41051
 *   material_expire_at: string,
 *   material_remain_hours: int|null,        // clamp >= 0
 *   material_state: 'valid'|'expiring_warn'|'expired_danger'|'text_only'|'no_material',
 *   cron_last_run: string,
 *   cron_state: 'fresh'|'late_warn'|'dead_danger'|'no_log',
 *   fail_breakdown: {errcode_41050,errcode_41051,errcode_41096,errcode_other,errcode_neg999},
 *   health_status: 'healthy'|'warn'|'danger',
 *   health_reasons: string[],
 *   thresholds: {material_warn,material_danger,cron_warn,cron_danger,fail_warn,fail_danger},
 *   backlog: {count, since, until}
 *   注意：本注释为接口契约 SSOT，与 Welcome.php 顶部 @response 同步；改一边必须 grep 另一边
 */
export default {
  name: 'WecomWelcome',
  components: { ConfigEditor, SendLogTable },
  data() {
    return {
      activeTab: 'config',
      config: { text_content: '', attachments: [], is_active: 0 },
      lastRefresh: '',
      fail24h: 0,
      // === ISSUE-150 v2 新增 ===
      materialExpireAt: '',
      materialRemainHours: null,
      materialState: 'valid',
      cronLastRun: '',
      cronState: 'fresh',
      failBreakdown: { errcode_41050: 0, errcode_41051: 0, errcode_41096: 0, errcode_other: 0, errcode_neg999: 0 },
      healthStatus: 'healthy',
      healthReasons: [],
      thresholds: null,
      backlog: { count: 0, since: '', until: '' },
      loading: false
    }
  },
  computed: {
    // 后端是否已升级（thresholds 是否为非空对象）
    apiContractOk() {
      return this.thresholds && typeof this.thresholds.material_warn === 'number'
    },
    // === material 段 ===
    materialDisplay() {
      if (this.materialState === 'text_only') return '纯文本'
      if (this.materialState === 'no_material') return '无素材'
      if (this.materialRemainHours === null) return '-'
      // 防御兜底：PHP 已 max(0, ...) clamp，前端再确认一次防 PHP 改动后渲染负数
      const h = Math.max(0, this.materialRemainHours)
      if (h === 0) return '已过期'
      // ISSUE-160: 原显示 'Nh' 用户读为"过期了 Nh / 还是 Nh 后过期？"歧义，改成 '剩 Nh' 明确剩余时长语义
      return '剩 ' + h + 'h'
    },
    materialTooltip() {
      const map = {
        valid: '所有附件素材有效，无即将过期项',
        expiring_warn: '素材剩余时间进入警告区间（cron 应在下次跑时续期）',
        expired_danger: '素材已过期或即将过期，欢迎语可能发送失败',
        text_only: '纯文本配置，不依赖临时素材',
        no_material: '已激活配置但无素材记录，请检查 osm_wecom_welcome_material 表'
      }
      return map[this.materialState] || ''
    },
    // === cron 段 ===
    cronDisplay() {
      if (this.cronState === 'no_log') return '无日志'
      if (!this.cronLastRun) return '-'
      const diffH = Math.floor((Date.now() - new Date(this.cronLastRun.replace(/-/g, '/')).getTime()) / 3600000)
      return diffH + 'h前'
    },
    cronTooltip() {
      const map = {
        fresh: `上次心跳 ${this.cronLastRun}，状态正常`,
        late_warn: `上次心跳 ${this.cronLastRun}，超过 ${this.thresholds && this.thresholds.cron_warn}h 警告阈值`,
        dead_danger: `上次心跳 ${this.cronLastRun}，超过 ${this.thresholds && this.thresholds.cron_danger}h 危险阈值，cron 可能死了`,
        no_log: 'welcome_cron.log 文件不存在或无可解析时间戳'
      }
      return map[this.cronState] || ''
    },
    // === fail 段 ===
    failSegmentClass() {
      if (!this.thresholds) return 'info'
      if (this.fail24h >= this.thresholds.fail_danger) return 'danger'
      if (this.fail24h >= this.thresholds.fail_warn) return 'warning'
      return 'success'
    },
    failBreakdownTooltip() {
      const b = this.failBreakdown
      return [
        `41050 可重试：${b.errcode_41050}`,
        `41051 永久阻断：${b.errcode_41051}`,
        `41096 token 失效：${b.errcode_41096}`,
        `其他企微错误：${b.errcode_other}`,
        `内部兜底：${b.errcode_neg999}`
      ].join('\n')
    },
    // === 总告警 ===
    healthReasonsText() {
      const map = {
        cron_heartbeat_lost: 'cron 心跳缺失',
        material_expired: '素材即将/已过期',
        fail_threshold_exceeded: '24h 失败超阈值'
      }
      return this.healthReasons.map(r => map[r] || r).join(' · ')
    }
  },
  mounted() { this.fetchConfig() },
  methods: {
    // 工具：state 字符串 → segment class
    segmentClass(state) {
      const map = {
        // material_state
        valid: 'success', expiring_warn: 'warning', expired_danger: 'danger',
        text_only: 'info', no_material: 'danger',
        // cron_state
        fresh: 'success', late_warn: 'warning', dead_danger: 'danger', no_log: 'danger'
      }
      return map[state] || 'info'
    },
    async fetchConfig() {
      this.loading = true
      try {
        const res = await getConfig()
        if (res && res.data) {
          const d = res.data
          this.config = d.config || { text_content: '', attachments: [], is_active: 0 }
          this.lastRefresh = d.last_refresh || ''
          this.fail24h = d.fail_24h || 0
          // === ISSUE-150 v2 新字段（后端未升级时全部 fallback 默认值，apiContractOk=false 触发降级 UI） ===
          this.materialExpireAt = d.material_expire_at || ''
          this.materialRemainHours = (typeof d.material_remain_hours === 'number') ? d.material_remain_hours : null
          this.materialState = d.material_state || 'valid'
          this.cronLastRun = d.cron_last_run || ''
          this.cronState = d.cron_state || 'fresh'
          this.failBreakdown = d.fail_breakdown || { errcode_41050: 0, errcode_41051: 0, errcode_41096: 0, errcode_other: 0, errcode_neg999: 0 }
          this.healthStatus = d.health_status || 'healthy'
          this.healthReasons = Array.isArray(d.health_reasons) ? d.health_reasons : []
          this.thresholds = d.thresholds || null
          this.backlog = d.backlog || { count: 0, since: '', until: '' }
        }
      } catch (e) {
        // PHP endpoint 还没实现时静默，不阻塞页面渲染
        console.warn('[wecom_welcome] getConfig failed (likely backend not ready):', e)
      } finally {
        this.loading = false
      }
    },
    async onSave(payload) {
      this.loading = true
      try {
        await saveConfig(payload)
        this.$message.success('保存成功')
        this.fetchConfig()
      } catch (e) {
        this.$message.error((e && e.msg) || '保存失败')
      } finally {
        this.loading = false
      }
    },
    async onDelete() {
      const ok = await this.$confirm('删除后新客户将不再收到欢迎语，确定吗？', '确认', { type: 'warning' }).catch(() => false)
      if (!ok) return
      try {
        await deleteConfig()
        this.$message.success('已清空')
        this.fetchConfig()
      } catch (e) {
        this.$message.error((e && e.msg) || '删除失败')
      }
    }
  }
}
</script>

<style scoped>
.wecom-welcome { padding: 16px; }
.title { font-size: 18px; font-weight: 600; margin-bottom: 12px; }

/* ISSUE-150 v2: 5 段式 alert-bar */
.alert-bar {
  background: #f5f7fa;
  padding: 10px 16px;
  border-radius: 4px;
  margin-bottom: 16px;
  font-size: 13px;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
}
.alert-bar--healthy { background: #f0f9eb; }
.alert-bar--warn    { background: #fdf6ec; }
.alert-bar--danger  { background: #fef0f0; }
.alert-bar--legacy  { background: #f4f4f5; color: #606266; }

.health-segment {
  display: inline-flex;
  align-items: center;
  padding: 3px 10px;
  border-radius: 3px;
  background: #fff;
  border: 1px solid #ebeef5;
  white-space: nowrap;
}
.health-segment b { margin-left: 4px; font-weight: 600; }
.health-segment--success { color: #67c23a; border-color: #c2e7b0; background: #f0f9eb; }
.health-segment--warning { color: #e6a23c; border-color: #f5dab1; background: #fdf6ec; }
.health-segment--danger  { color: #f56c6c; border-color: #fbc4c4; background: #fef0f0; font-weight: 600; }
.health-segment--info    { color: #909399; border-color: #e9e9eb; background: #f4f4f5; }

.backlog-info { font-size: 12px; }
.backlog-window { color: #909399; font-size: 11px; margin-left: 4px; }
</style>
