<template>
  <div class="sync-log-page">
    <div class="page-title">数据同步</div>

    <!-- KPI 卡片行 -->
    <el-row :gutter="16" class="kpi-row">
      <el-col :span="6">
        <div class="kpi-card" :class="overview.is_running ? 'kpi-card-running' : 'kpi-card-idle'">
          <div class="kpi-header">
            <span class="kpi-label">运行状态</span>
            <el-tag :type="overview.is_running ? '' : 'success'" size="mini" effect="plain">
              {{ overview.is_running ? '运行中' : '空闲' }}
            </el-tag>
          </div>
          <div class="kpi-body">
            <div v-if="overview.is_running" class="kpi-progress">
              <el-progress
                :percentage="overview.running_progress || 0"
                :stroke-width="8"
                color="#409EFF"
              />
              <div class="kpi-progress-text">{{ overview.running_task || '同步进行中...' }}</div>
            </div>
            <div v-else class="kpi-idle">
              <i class="el-icon-circle-check" />
              <span>系统空闲</span>
            </div>
          </div>
        </div>
      </el-col>
      <el-col :span="6">
        <div class="kpi-card" style="border-top: 3px solid #67C23A">
          <div class="kpi-header">
            <span class="kpi-label">今日同步</span>
          </div>
          <div class="kpi-body">
            <div>
              <div class="kpi-value-group">
                <span class="kpi-value">{{ overview.today_sync_count || 0 }}</span>
                <span class="kpi-unit"> 次</span>
              </div>
              <div class="kpi-desc">
                新增 <span class="text-success">{{ overview.today_new || 0 }}</span>
                &nbsp;/&nbsp;取关 <span class="text-danger">{{ overview.today_unsub || 0 }}</span>
              </div>
            </div>
          </div>
        </div>
      </el-col>
      <el-col :span="6">
        <div class="kpi-card" style="border-top: 3px solid #409EFF">
          <div class="kpi-header">
            <span class="kpi-label">微信关注数</span>
          </div>
          <div class="kpi-body">
            <div>
              <div class="kpi-value-group">
                <span class="kpi-value">{{ overview.wechat_total || overview.subscribed_fans || 0 }}</span>
              </div>
              <div class="kpi-desc">
                数据库记录 <span class="text-success">{{ overview.total_fans || 0 }}</span>
              </div>
            </div>
          </div>
        </div>
      </el-col>
      <el-col :span="6">
        <div class="kpi-card" style="border-top: 3px solid #E6A23C">
          <div class="kpi-header">
            <span class="kpi-label">最近同步</span>
            <el-tag
              v-if="overview.last_sync_result"
              :type="overview.last_sync_result === 'success' ? 'success' : 'danger'"
              size="mini"
              effect="plain"
            >
              {{ overview.last_sync_result === 'success' ? '成功' : '失败' }}
            </el-tag>
          </div>
          <div class="kpi-body">
            <div>
              <div class="kpi-time">{{ overview.last_sync_time || '--' }}</div>
              <div class="kpi-desc">
                模式: {{ overview.last_sync_mode === 'full' ? '全量' : '增量' }}
              </div>
            </div>
          </div>
        </div>
      </el-col>
    </el-row>

    <!-- 操作栏 -->
    <div class="toolbar">
      <el-button
        type="primary"
        size="small"
        icon="el-icon-refresh-right"
        :loading="syncing"
        @click="handleSync('incremental')"
      >
        手动增量同步
      </el-button>
      <el-button
        type="warning"
        size="small"
        icon="el-icon-refresh"
        :loading="syncing"
        @click="handleSync('full')"
      >
        手动全量同步
      </el-button>
      <el-button
        size="small"
        icon="el-icon-refresh"
        circle
        style="margin-left: 12px"
        @click="handleRefresh"
      />
    </div>

    <!-- 同步日志表格 -->
    <el-table
      v-loading="tableLoading"
      :data="logList"
      border
      size="small"
      style="width: 100%"
    >
      <el-table-column label="同步时间" prop="start_time" width="170" />
      <el-table-column label="模式" prop="mode" width="80" align="center">
        <template slot-scope="{ row }">
          <el-tag
            :type="row.mode === 'full' ? 'warning' : ''"
            size="mini"
            effect="plain"
          >
            {{ row.mode === 'full' ? '全量' : '增量' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="状态" prop="status" width="90" align="center">
        <template slot-scope="{ row }">
          <el-tag
            :type="statusTagType(row.status)"
            size="mini"
            effect="plain"
          >
            <i v-if="row.status === 'running'" class="el-icon-loading" />
            {{ statusLabel(row.status) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="新增" prop="new_count" width="80" align="center" />
      <el-table-column label="取关" prop="unsub_count" width="80" align="center" />
      <el-table-column label="更新" prop="updated_count" width="80" align="center" />
      <el-table-column label="微信总数" prop="total_wechat" width="100" align="center" />
      <el-table-column label="耗时" prop="duration" width="100" align="center">
        <template slot-scope="{ row }">
          {{ formatDuration(row.duration) }}
        </template>
      </el-table-column>
      <el-table-column label="错误" prop="error_msg" min-width="180" show-overflow-tooltip />
    </el-table>

    <!-- 分页 -->
    <div class="pagination-wrap">
      <el-pagination
        :current-page.sync="currpage"
        :page-size.sync="pagesize"
        :total="total"
        :page-sizes="[20, 50, 100]"
        layout="total, sizes, prev, pager, next, jumper"
        background
        @current-change="loadLogs"
        @size-change="handleSizeChange"
      />
    </div>
  </div>
</template>

<script>
import mrzzapi from '@/api/mrzzapi'

export default {
  name: 'WechatOASyncLog',
  data() {
    return {
      overview: {},
      logList: [],
      total: 0,
      currpage: 1,
      pagesize: 20,
      tableLoading: false,
      syncing: false,
      pollTimer: null
    }
  },
  created() {
    this.loadOverview()
    this.loadLogs()
  },
  beforeDestroy() {
    this.clearPolling()
  },
  methods: {
    loadOverview() {
      mrzzapi._z.wechatOA.getSyncOverview().then(res => {
        if (res.code === 200) {
          this.overview = res.data || {}
        }
      })
    },
    loadLogs() {
      this.tableLoading = true
      mrzzapi._z.wechatOA.getSyncLogs({
        currpage: this.currpage,
        pagesize: this.pagesize
      }).then(res => {
        if (res.code === 200 && res.data) {
          this.logList = res.data.list || []
          this.total = res.data.total || 0
        }
      }).finally(() => {
        this.tableLoading = false
      })
    },
    handleSync(mode) {
      const label = mode === 'full' ? '全量' : '增量'
      this.$confirm(`确定要执行${label}同步吗？`, '确认', { type: 'info' }).then(() => {
        this.syncing = true
        mrzzapi._z.wechatOA.triggerSync({ cron_key: 'osm_wechat_sync_2026', mode }).then(res => {
          if (res.code === 200) {
            this.$message.success(`${label}同步已触发，后台执行中...`)
            this.startPolling()
          } else {
            this.$message.error(res.msg || '触发失败')
            this.syncing = false
          }
        }).catch(() => {
          this.$message.error('请求失败')
          this.syncing = false
        })
      }).catch(() => {})
    },
    startPolling() {
      this.clearPolling()
      this.pollTimer = setInterval(() => {
        mrzzapi._z.wechatOA.getSyncOverview().then(res => {
          if (res.code === 200 && res.data) {
            this.overview = res.data
            if (!res.data.running) {
              this.clearPolling()
              this.syncing = false
              this.$message.success('同步完成')
              this.loadLogs()
            }
          }
        }).catch(() => {})
      }, 3000)
    },
    clearPolling() {
      if (this.pollTimer) {
        clearInterval(this.pollTimer)
        this.pollTimer = null
      }
    },
    handleRefresh() {
      this.loadOverview()
      this.loadLogs()
    },
    handleSizeChange() {
      this.currpage = 1
      this.loadLogs()
    },
    formatDuration(seconds) {
      if (!seconds && seconds !== 0) return '--'
      const s = Number(seconds)
      if (isNaN(s)) return '--'
      if (s < 60) return s + 's'
      return Math.floor(s / 60) + 'm ' + (s % 60) + 's'
    },
    statusTagType(status) {
      const map = {
        success: 'success',
        completed: 'success',
        running: '',
        failed: 'danger'
      }
      return map[status] || 'info'
    },
    statusLabel(status) {
      const map = {
        success: '完成',
        completed: '完成',
        running: '运行中',
        failed: '失败'
      }
      return map[status] || status || ''
    }
  }
}
</script>

<style lang="scss" scoped>
.sync-log-page {
  padding: 0 14px 20px;

  .page-title {
    font-weight: 600;
    font-size: 24px;
    color: #409EFF;
    letter-spacing: 4px;
    margin-bottom: 16px;
  }

  .toolbar {
    display: flex;
    align-items: center;
    margin-bottom: 16px;
  }

  // KPI Cards
  .kpi-row {
    margin-bottom: 16px;
  }

  .kpi-card {
    background: #fff;
    border-radius: 4px;
    padding: 16px 20px;
    min-height: 120px;
    box-sizing: border-box;
    box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.06);
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    transition: box-shadow 0.25s;

    &:hover {
      box-shadow: 0 4px 16px 0 rgba(0, 0, 0, 0.1);
    }
  }

  .kpi-card-running {
    border-top: 3px solid #409EFF;
    animation: pulse-border 2s ease-in-out infinite;
  }

  .kpi-card-idle {
    border-top: 3px solid #67C23A;
  }

  @keyframes pulse-border {
    0%, 100% { box-shadow: 0 2px 12px 0 rgba(64, 158, 255, 0.08); }
    50% { box-shadow: 0 2px 20px 0 rgba(64, 158, 255, 0.2); }
  }

  .kpi-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 8px;
  }

  .kpi-label {
    font-size: 13px;
    color: #909399;
    font-weight: 500;
  }

  .kpi-body {
    flex: 1;
    display: flex;
    align-items: center;
  }

  .kpi-value-group {
    display: flex;
    align-items: baseline;
  }

  .kpi-value {
    font-size: 28px;
    font-weight: 700;
    color: #303133;
  }

  .kpi-unit {
    font-size: 13px;
    color: #909399;
    margin-left: 4px;
  }

  .kpi-desc {
    font-size: 12px;
    color: #909399;
    margin-top: 4px;
  }

  .kpi-time {
    font-size: 16px;
    font-weight: 600;
    color: #303133;
  }

  .kpi-progress {
    width: 100%;
  }

  .kpi-progress-text {
    font-size: 12px;
    color: #909399;
    margin-top: 4px;
  }

  .kpi-idle {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 16px;
    color: #67C23A;

    i {
      font-size: 24px;
    }
  }

  .text-success {
    color: #67C23A;
    font-weight: 600;
  }

  .text-danger {
    color: #F56C6C;
    font-weight: 600;
  }

  // Table & Pagination
  .pagination-wrap {
    margin-top: 16px;
    display: flex;
    justify-content: flex-end;
  }
}
</style>
