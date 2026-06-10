<template>
  <div class="sync-detail">
    <!-- 返回按钮 + 标题 -->
    <div class="detail-header">
      <el-button type="text" icon="el-icon-arrow-left" @click="goBack">返回</el-button>
      <span class="page-title">批次 #{{ batchId }} 详情</span>
      <el-tag v-if="batchInfo.status" :type="statusTagType(batchInfo.status)" size="small" style="margin-left: 12px">
        {{ statusLabel(batchInfo.status) }}
      </el-tag>
    </div>

    <!-- 批次元信息卡片 -->
    <div v-loading="loading" class="meta-card">
      <el-row :gutter="24">
        <el-col :span="4">
          <div class="meta-item">
            <div class="meta-label">同步模式</div>
            <div class="meta-value">
              <el-tag :type="modeTagType(batchInfo.mode)" size="small" effect="plain">
                {{ modeLabel(batchInfo.mode) }}
              </el-tag>
            </div>
          </div>
        </el-col>
        <el-col :span="4">
          <div class="meta-item">
            <div class="meta-label">状态</div>
            <div class="meta-value">
              <el-tag :type="statusTagType(batchInfo.status)" size="small">
                {{ statusLabel(batchInfo.status) }}
              </el-tag>
            </div>
          </div>
        </el-col>
        <el-col :span="4">
          <div class="meta-item">
            <div class="meta-label">开始时间</div>
            <div class="meta-value">{{ formatTime(batchInfo.start_time) }}</div>
          </div>
        </el-col>
        <el-col :span="4">
          <div class="meta-item">
            <div class="meta-label">完成时间</div>
            <div class="meta-value">{{ formatTime(batchInfo.end_time) }}</div>
          </div>
        </el-col>
        <el-col :span="4">
          <div class="meta-item">
            <div class="meta-label">耗时</div>
            <div class="meta-value">{{ batchInfo.duration ? formatDuration(batchInfo.duration) : '--' }}</div>
          </div>
        </el-col>
        <el-col :span="4">
          <div class="meta-item">
            <div class="meta-label">触发方式</div>
            <div class="meta-value">{{ batchInfo.trigger_type || '手动' }}</div>
          </div>
        </el-col>
      </el-row>

      <el-divider />

      <el-row :gutter="24">
        <el-col :span="6">
          <div class="stat-block">
            <div class="stat-label">门店统计</div>
            <div class="stat-row">
              <span class="stat-item text-success">
                <i class="el-icon-success" /> 成功 {{ batchInfo.success_stores || 0 }}
              </span>
              <span class="stat-item text-danger">
                <i class="el-icon-error" /> 失败 {{ batchInfo.failed_stores || 0 }}
              </span>
              <span class="stat-item text-info">
                <i class="el-icon-remove" /> 跳过 {{ batchInfo.skipped_stores || 0 }}
              </span>
              <span class="stat-item">
                总计 {{ batchInfo.total_stores || 0 }}
              </span>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-block">
            <div class="stat-label">会员统计</div>
            <div class="stat-row">
              <span class="stat-item">处理 {{ formatNumber(batchInfo.member_processed || 0) }}</span>
              <span class="stat-item text-primary">变更 {{ formatNumber(batchInfo.member_changed || 0) }}</span>
            </div>
            <div class="stat-row sub">
              <span class="stat-item text-success">成功 {{ formatNumber(batchInfo.member_success || 0) }}</span>
              <span class="stat-item text-danger">失败 {{ formatNumber(batchInfo.member_failed || 0) }}</span>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-block">
            <div class="stat-label">API 调用</div>
            <div class="stat-row">
              <span class="stat-item">总计 {{ formatNumber(batchInfo.total_api_calls || 0) }}</span>
              <span class="stat-item text-danger">错误 {{ formatNumber(batchInfo.api_errors || 0) }}</span>
            </div>
          </div>
        </el-col>
        <el-col :span="6">
          <div class="stat-block">
            <div class="stat-label">门店进度</div>
            <el-progress
              :percentage="storeProgressPercent"
              :stroke-width="10"
              :color="progressColors"
              style="margin-top: 4px"
            />
          </div>
        </el-col>
      </el-row>
    </div>

    <!-- 门店任务表格 -->
    <div class="section-wrapper">
      <div class="section-header">
        <span class="section-title">门店任务列表</span>
        <el-input
          v-model="storeSearch"
          placeholder="搜索门店名称"
          prefix-icon="el-icon-search"
          size="small"
          clearable
          style="width: 220px"
        />
      </div>
      <el-table
        v-loading="loading"
        :data="filteredStoreTasks"
        border
        size="small"
        style="width: 100%"
        :header-cell-style="{ background: '#FAFAFA', color: '#606266', fontWeight: 600 }"
        :default-sort="{ prop: 'status', order: 'ascending' }"
      >
        <el-table-column label="门店名称" prop="store_name" min-width="160" fixed="left" />
        <el-table-column label="门店编号" prop="store_code" width="130" />
        <el-table-column label="状态" prop="status" width="90" align="center" sortable>
          <template slot-scope="{ row }">
            <el-tag :type="statusTagType(row.status)" size="mini">
              {{ statusLabel(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="会员处理" width="100" align="right" sortable prop="member_processed">
          <template slot-scope="{ row }">
            {{ formatNumber(row.member_processed || 0) }}
          </template>
        </el-table-column>
        <el-table-column label="会员变更" width="100" align="right">
          <template slot-scope="{ row }">
            <span :class="{ 'text-primary': row.member_changed > 0 }">
              {{ formatNumber(row.member_changed || 0) }}
            </span>
          </template>
        </el-table-column>
        <el-table-column label="会员成功" width="100" align="right">
          <template slot-scope="{ row }">
            <span class="text-success">{{ formatNumber(row.member_success || 0) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="会员失败" width="100" align="right">
          <template slot-scope="{ row }">
            <span :class="{ 'text-danger': row.member_failed > 0 }">
              {{ formatNumber(row.member_failed || 0) }}
            </span>
          </template>
        </el-table-column>
        <el-table-column label="页进度" width="100" align="center">
          <template slot-scope="{ row }">
            {{ row.page_current || 0 }} / {{ row.page_total || 0 }}
          </template>
        </el-table-column>
        <el-table-column label="耗时" width="90" align="center">
          <template slot-scope="{ row }">
            {{ row.duration ? formatDuration(row.duration) : '--' }}
          </template>
        </el-table-column>
        <el-table-column label="API 调用" width="90" align="right">
          <template slot-scope="{ row }">
            {{ row.api_calls || 0 }}
          </template>
        </el-table-column>
        <el-table-column label="错误信息" min-width="220" show-overflow-tooltip>
          <template slot-scope="{ row }">
            <span v-if="row.error" class="text-danger">{{ row.error }}</span>
            <span v-else class="text-muted">--</span>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <!-- 错误日志区 -->
    <div v-if="errorLogs.length > 0" class="section-wrapper error-section">
      <div class="section-header">
        <span class="section-title">
          <i class="el-icon-warning-outline" style="color: #F56C6C" />
          错误日志
        </span>
        <span class="section-sub">共 {{ errorLogs.length }} 条错误</span>
      </div>
      <div class="error-log-list">
        <div v-for="(log, idx) in errorLogs" :key="idx" class="error-log-item">
          <div class="error-log-header">
            <span class="error-store">{{ log.store_name || log.store_code || '未知门店' }}</span>
            <span class="error-time">{{ formatTime(log.error_time) }}</span>
          </div>
          <div class="error-log-body">
            <code>{{ log.error_message || log.error }}</code>
          </div>
          <div v-if="log.error_context" class="error-log-context">
            <el-collapse>
              <el-collapse-item title="详细上下文">
                <pre class="error-context-pre">{{ formatJSON(log.error_context) }}</pre>
              </el-collapse-item>
            </el-collapse>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import mrzzapi from '@/api/mrzzapi'
import moment from 'moment'

export default {
  name: 'BingKunSyncDetail',
  data() {
    return {
      batchId: '',
      batchInfo: {},
      storeTasks: [],
      errorLogs: [],
      loading: false,
      storeSearch: ''
    }
  },
  computed: {
    filteredStoreTasks() {
      if (!this.storeSearch) return this.storeTasks
      const kw = this.storeSearch.toLowerCase()
      return this.storeTasks.filter(t =>
        (t.store_name && t.store_name.toLowerCase().includes(kw)) ||
        (t.store_code && t.store_code.toLowerCase().includes(kw))
      )
    },
    storeProgressPercent() {
      const total = this.batchInfo.total_stores || 0
      if (total === 0) return 0
      const done = (this.batchInfo.success_stores || 0) +
        (this.batchInfo.failed_stores || 0) +
        (this.batchInfo.skipped_stores || 0)
      return Math.round((done / total) * 100)
    },
    progressColors() {
      return [
        { color: '#F56C6C', percentage: 30 },
        { color: '#E6A23C', percentage: 70 },
        { color: '#67C23A', percentage: 100 }
      ]
    }
  },
  created() {
    this.batchId = this.$route.params.batchId
    if (this.batchId) {
      this.loadDetail()
      this.loadErrorLogs()
    }
  },
  methods: {
    loadDetail() {
      this.loading = true
      mrzzapi.syncManage.batchDetail({ batch_id: this.batchId }).then(res => {
        if (res.code === 1) {
          const raw = (res.data && res.data.batch) || res.data || {}
          // 映射后端字段名到前端期望的字段名
          this.batchInfo = {
            ...raw,
            start_time: raw.start_time || raw.started_at || null,
            end_time: raw.end_time || raw.completed_at || null,
            duration: raw.duration || raw.duration_seconds || null,
            failed_stores: raw.failed_stores || raw.fail_stores || 0,
            skipped_stores: raw.skipped_stores || raw.skip_stores || 0,
            member_processed: raw.member_processed || raw.total_members_processed || 0,
            member_changed: raw.member_changed || raw.total_members_changed || 0,
            member_success: raw.member_success || raw.total_members_success || 0,
            member_failed: raw.member_failed || raw.total_members_fail || 0
          }
          // 映射门店任务字段
          const rawTasks = (res.data && (res.data.store_tasks || res.data.tasks)) || []
          this.storeTasks = rawTasks.map(t => ({
            ...t,
            store_name: t.store_name || t.counter_code || '',
            store_code: t.store_code || t.counter_code || '',
            member_processed: t.member_processed || t.processed_count || 0,
            member_changed: t.member_changed || t.changed_count || 0,
            member_success: t.member_success || t.success_count || 0,
            member_failed: t.member_failed || t.fail_count || 0,
            duration: t.duration || t.duration_seconds || null,
            api_calls: t.api_calls || t.api_call_count || 0,
            page_current: t.page_current || t.current_page || 0,
            page_total: t.page_total || t.total_pages || 0,
            error: t.error || t.error_message || null
          }))
        } else {
          this.$message.error(res.msg || '获取批次详情失败')
        }
      }).catch(err => {
        this.$message.error('获取批次详情失败：' + (err.message || '网络错误'))
      }).finally(() => {
        this.loading = false
      })
    },

    loadErrorLogs() {
      mrzzapi.syncManage.errorLogs({ batch_id: this.batchId }).then(res => {
        if (res.code === 1) {
          this.errorLogs = (res.data && (res.data.items || res.data.list)) || []
        }
      }).catch(() => {
        // 错误日志非关键，静默处理
      })
    },

    goBack() {
      this.$router.push('/thirdparty/bingKunSync/history')
    },

    // ====== Formatters ======
    formatTime(time) {
      if (!time) return '--'
      return moment(time).format('YYYY-MM-DD HH:mm:ss')
    },
    formatDuration(seconds) {
      if (!seconds && seconds !== 0) return '--'
      const s = Number(seconds)
      if (s < 60) return s + 's'
      if (s < 3600) return Math.floor(s / 60) + 'm ' + (s % 60) + 's'
      const h = Math.floor(s / 3600)
      const m = Math.floor((s % 3600) / 60)
      const sec = s % 60
      return h + 'h ' + m + 'm ' + sec + 's'
    },
    formatNumber(val) {
      const num = Number(val)
      if (isNaN(num)) return '0'
      return num.toLocaleString('zh-CN')
    },
    formatJSON(data) {
      if (!data) return ''
      if (typeof data === 'string') {
        try {
          return JSON.stringify(JSON.parse(data), null, 2)
        } catch (e) {
          return data
        }
      }
      return JSON.stringify(data, null, 2)
    },
    statusTagType(status) {
      const map = {
        running: '',
        completed: 'success',
        failed: 'danger',
        cancelled: 'info',
        timeout: 'warning'
      }
      return map[status] || 'info'
    },
    statusLabel(status) {
      const map = {
        running: '运行中',
        completed: '已完成',
        failed: '失败',
        cancelled: '已取消',
        timeout: '超时',
        skipped: '跳过',
        pending: '等待中'
      }
      return map[status] || status || ''
    },
    modeTagType(mode) {
      const map = { daily: '', full: 'warning', single: 'success' }
      return map[mode] || 'info'
    },
    modeLabel(mode) {
      const map = { daily: '日常', full: '全量', single: '单店' }
      return map[mode] || mode || ''
    }
  }
}
</script>

<style lang="scss" scoped>
.sync-detail {
  padding: 0 14px 20px;

  .detail-header {
    display: flex;
    align-items: center;
    margin-bottom: 16px;
  }

  .page-title {
    font-weight: 600;
    font-size: 20px;
    color: #303133;
    margin-left: 8px;
  }

  // Meta Card
  .meta-card {
    background: #fff;
    border-radius: 4px;
    box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.06);
    padding: 20px 24px;
    margin-bottom: 16px;
  }

  .meta-item {
    .meta-label {
      font-size: 12px;
      color: #909399;
      margin-bottom: 6px;
    }

    .meta-value {
      font-size: 14px;
      color: #303133;
      font-weight: 500;
    }
  }

  .stat-block {
    .stat-label {
      font-size: 13px;
      color: #909399;
      font-weight: 500;
      margin-bottom: 8px;
    }
  }

  .stat-row {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    font-size: 13px;
    color: #606266;
    line-height: 1.6;

    &.sub {
      font-size: 12px;
      margin-top: 2px;
    }
  }

  .stat-item {
    display: inline-flex;
    align-items: center;
    gap: 2px;
  }

  // Section Wrappers
  .section-wrapper {
    background: #fff;
    border-radius: 4px;
    box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.06);
    padding: 16px 20px;
    margin-bottom: 16px;
  }

  .section-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px;
  }

  .section-title {
    font-size: 15px;
    font-weight: 600;
    color: #303133;
  }

  .section-sub {
    font-size: 12px;
    color: #909399;
  }

  // Colors
  .text-success {
    color: #67C23A;
  }

  .text-danger {
    color: #F56C6C;
  }

  .text-info {
    color: #909399;
  }

  .text-primary {
    color: #409EFF;
    font-weight: 500;
  }

  .text-muted {
    color: #C0C4CC;
  }

  // Error Section
  .error-section {
    border-left: 3px solid #F56C6C;
  }

  .error-log-list {
    max-height: 500px;
    overflow-y: auto;
  }

  .error-log-item {
    border: 1px solid #FDE2E2;
    border-radius: 4px;
    padding: 12px 16px;
    margin-bottom: 8px;
    background: #FEF0F0;

    &:last-child {
      margin-bottom: 0;
    }
  }

  .error-log-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 6px;
  }

  .error-store {
    font-size: 13px;
    font-weight: 600;
    color: #303133;
  }

  .error-time {
    font-size: 12px;
    color: #909399;
  }

  .error-log-body {
    code {
      font-size: 12px;
      color: #F56C6C;
      background: rgba(245, 108, 108, 0.06);
      padding: 2px 6px;
      border-radius: 3px;
      word-break: break-all;
    }
  }

  .error-log-context {
    margin-top: 8px;

    ::v-deep .el-collapse-item__header {
      font-size: 12px;
      color: #909399;
      height: 28px;
      line-height: 28px;
      background: transparent;
      border: none;
    }

    ::v-deep .el-collapse-item__wrap {
      border: none;
      background: transparent;
    }
  }

  .error-context-pre {
    font-size: 11px;
    color: #606266;
    background: #fff;
    border: 1px solid #EBEEF5;
    border-radius: 3px;
    padding: 8px 12px;
    max-height: 200px;
    overflow: auto;
    white-space: pre-wrap;
    word-break: break-all;
    margin: 0;
  }

  ::v-deep .el-divider--horizontal {
    margin: 16px 0;
  }
}
</style>
