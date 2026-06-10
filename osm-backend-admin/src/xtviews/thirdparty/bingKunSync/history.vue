<template>
  <div class="sync-history">
    <div class="page-title">批次历史</div>

    <!-- 筛选栏 -->
    <div class="filter-bar">
      <el-form :inline="true" size="small">
        <el-form-item label="状态">
          <el-select v-model="filters.status" placeholder="全部状态" clearable style="width: 130px">
            <el-option label="运行中" value="running" />
            <el-option label="已完成" value="completed" />
            <el-option label="失败" value="failed" />
            <el-option label="已取消" value="cancelled" />
            <el-option label="超时" value="timeout" />
          </el-select>
        </el-form-item>
        <el-form-item label="模式">
          <el-select v-model="filters.mode" placeholder="全部模式" clearable style="width: 120px">
            <el-option label="日常" value="daily" />
            <el-option label="全量" value="full" />
            <el-option label="单店" value="single" />
          </el-select>
        </el-form-item>
        <el-form-item label="日期范围">
          <el-date-picker
            v-model="filters.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="yyyy-MM-dd"
            style="width: 260px"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="el-icon-search" @click="handleSearch">查询</el-button>
          <el-button icon="el-icon-refresh-left" @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </div>

    <!-- 批次表格 -->
    <el-table
      v-loading="loading"
      :data="batchList"
      border
      size="small"
      style="width: 100%"
      row-key="batch_id"
      :header-cell-style="{ background: '#FAFAFA', color: '#606266', fontWeight: 600 }"
      @expand-change="handleExpandChange"
    >
      <el-table-column type="expand">
        <template slot-scope="{ row }">
          <div class="expand-content" v-loading="row._storeLoading">
            <div v-if="row._storeList && row._storeList.length > 0">
              <el-table
                :data="row._storeList"
                size="mini"
                border
                style="width: 100%"
                :header-cell-style="{ background: '#F5F7FA', color: '#606266' }"
              >
                <el-table-column label="门店名称" prop="store_name" min-width="160" />
                <el-table-column label="状态" width="90" align="center">
                  <template slot-scope="scope">
                    <el-tag :type="statusTagType(scope.row.status)" size="mini">
                      {{ statusLabel(scope.row.status) }}
                    </el-tag>
                  </template>
                </el-table-column>
                <el-table-column label="会员处理" width="120" align="right">
                  <template slot-scope="scope">
                    {{ formatNumber(scope.row.member_processed || 0) }}
                  </template>
                </el-table-column>
                <el-table-column label="会员变更" width="100" align="right">
                  <template slot-scope="scope">
                    <span :class="{ 'text-primary': scope.row.member_changed > 0 }">
                      {{ formatNumber(scope.row.member_changed || 0) }}
                    </span>
                  </template>
                </el-table-column>
                <el-table-column label="页进度" width="100" align="center">
                  <template slot-scope="scope">
                    {{ scope.row.page_current || 0 }} / {{ scope.row.page_total || 0 }}
                  </template>
                </el-table-column>
                <el-table-column label="API 调用" width="90" align="right">
                  <template slot-scope="scope">
                    {{ scope.row.api_calls || 0 }}
                  </template>
                </el-table-column>
                <el-table-column label="耗时" width="90" align="center">
                  <template slot-scope="scope">
                    {{ scope.row.duration ? formatDuration(scope.row.duration) : '--' }}
                  </template>
                </el-table-column>
                <el-table-column label="错误" min-width="200">
                  <template slot-scope="scope">
                    <span v-if="scope.row.error" class="text-danger">{{ scope.row.error }}</span>
                    <span v-else class="text-muted">--</span>
                  </template>
                </el-table-column>
              </el-table>
            </div>
            <div v-else-if="!row._storeLoading" class="expand-empty">
              <i class="el-icon-document" />
              <span>暂无门店任务数据</span>
            </div>
          </div>
        </template>
      </el-table-column>

      <el-table-column label="批次 ID" prop="batch_id" width="200" fixed="left">
        <template slot-scope="{ row }">
          <el-button type="text" size="mini" @click="goDetail(row.batch_id)">
            {{ row.batch_id }}
          </el-button>
        </template>
      </el-table-column>

      <el-table-column label="模式" width="80" align="center">
        <template slot-scope="{ row }">
          <el-tag :type="modeTagType(row.mode)" size="mini" effect="plain">
            {{ modeLabel(row.mode) }}
          </el-tag>
        </template>
      </el-table-column>

      <el-table-column label="状态" width="90" align="center">
        <template slot-scope="{ row }">
          <el-tag :type="statusTagType(row.status)" size="mini">
            {{ statusLabel(row.status) }}
          </el-tag>
        </template>
      </el-table-column>

      <el-table-column label="门店进度" min-width="220">
        <template slot-scope="{ row }">
          <div class="progress-cell">
            <el-progress
              :percentage="storeProgressPercent(row)"
              :stroke-width="6"
              :show-text="false"
              :color="progressColor(row)"
            />
            <div class="progress-detail">
              <span class="text-success">{{ row.success_stores || 0 }} 成功</span>
              <span class="progress-sep">/</span>
              <span class="text-danger">{{ row.failed_stores || 0 }} 失败</span>
              <span class="progress-sep">/</span>
              <span class="text-info">{{ row.skipped_stores || 0 }} 跳过</span>
              <span class="progress-sep">/</span>
              <span>{{ row.total_stores || 0 }} 总计</span>
              <el-tag v-if="row.status === 'running'" type="warning" size="mini" effect="plain" style="margin-left: 4px">
                处理中
              </el-tag>
            </div>
            <div v-if="row.status === 'failed' && row.error_summary" class="error-summary">
              <i class="el-icon-warning" />
              <span>{{ row.error_summary }}</span>
            </div>
          </div>
        </template>
      </el-table-column>

      <el-table-column label="会员统计" width="220">
        <template slot-scope="{ row }">
          <div class="member-stats">
            <span title="处理">处理 {{ formatNumber(row.member_processed || 0) }}</span>
            <span class="stat-sep">|</span>
            <span title="变更">变更 {{ formatNumber(row.member_changed || 0) }}</span>
          </div>
          <div class="member-stats sub">
            <span title="成功" class="text-success">成功 {{ formatNumber(row.member_success || 0) }}</span>
            <span class="stat-sep">|</span>
            <span title="失败" class="text-danger">失败 {{ formatNumber(row.member_failed || 0) }}</span>
          </div>
        </template>
      </el-table-column>

      <el-table-column label="耗时" width="100" align="center">
        <template slot-scope="{ row }">
          {{ row.duration ? formatDuration(row.duration) : '--' }}
        </template>
      </el-table-column>

      <el-table-column label="开始时间" width="160" align="center">
        <template slot-scope="{ row }">
          {{ row.start_time ? formatTime(row.start_time) : '--' }}
        </template>
      </el-table-column>

      <el-table-column label="完成时间" width="160" align="center">
        <template slot-scope="{ row }">
          {{ row.end_time ? formatTime(row.end_time) : '--' }}
        </template>
      </el-table-column>

      <el-table-column label="操作" width="140" align="center" fixed="right">
        <template slot-scope="{ row }">
          <el-button type="text" size="mini" @click="goDetail(row.batch_id)">
            详情
          </el-button>
          <el-button
            v-if="row.status === 'running'"
            type="text"
            size="mini"
            class="text-danger-btn"
            @click="handleCancel(row.batch_id)"
          >
            取消
          </el-button>
          <el-button
            v-if="row.status === 'failed' || row.status === 'cancelled'"
            type="text"
            size="mini"
            @click="handleResume(row.batch_id)"
          >
            恢复
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 分页 -->
    <div class="pagination-bar">
      <el-pagination
        :current-page.sync="pagination.page"
        :page-sizes="[10, 20, 50]"
        :page-size="pagination.page_size"
        :total="pagination.total"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handleSizeChange"
        @current-change="handlePageChange"
      />
    </div>
  </div>
</template>

<script>
import mrzzapi from '@/api/mrzzapi'
import moment from 'moment'

export default {
  name: 'BingKunSyncHistory',
  data() {
    return {
      loading: false,
      batchList: [],
      filters: {
        status: '',
        mode: '',
        dateRange: []
      },
      pagination: {
        page: 1,
        page_size: 10,
        total: 0
      }
    }
  },
  created() {
    this.loadBatchList()
  },
  methods: {
    // ====== Data Loading ======
    loadBatchList() {
      this.loading = true
      const params = {
        page: this.pagination.page,
        page_size: this.pagination.page_size
      }
      if (this.filters.status) params.status = this.filters.status
      if (this.filters.mode) params.mode = this.filters.mode
      if (this.filters.dateRange && this.filters.dateRange.length === 2) {
        params.start_date = this.filters.dateRange[0]
        params.end_date = this.filters.dateRange[1]
      }

      mrzzapi.syncManage.batchList(params).then(res => {
        if (res.code === 1) {
          const rawList = (res.data && (res.data.items || res.data.list)) || []
          // 映射后端字段 → 前端字段 + 展开行预置属性
          this.batchList = rawList.map(item => ({
            ...item,
            // 门店统计字段映射
            failed_stores: item.failed_stores || item.fail_stores || 0,
            skipped_stores: item.skipped_stores || item.skip_stores || 0,
            // 会员统计字段映射
            member_processed: item.member_processed || item.total_members_processed || 0,
            member_changed: item.member_changed || item.total_members_changed || 0,
            member_success: item.member_success || item.total_members_success || 0,
            member_failed: item.member_failed || item.total_members_fail || 0,
            // 时间和耗时映射
            duration: item.duration || item.duration_seconds || null,
            start_time: item.start_time || item.started_at || null,
            end_time: item.end_time || item.completed_at || null,
            // 错误摘要
            error_summary: item.error_summary || item.error_msg || null,
            // 展开行状态
            _storeList: null,
            _storeLoading: false,
            _expanded: false
          }))
          this.pagination.total = (res.data && res.data.total) || 0
        } else {
          this.$message.error(res.msg || '获取批次列表失败')
        }
      }).catch(err => {
        this.$message.error('获取批次列表失败：' + (err.message || '网络错误'))
      }).finally(() => {
        this.loading = false
      })
    },

    handleExpandChange(row, expandedRows) {
      const isExpanding = expandedRows.some(r => r.batch_id === row.batch_id)
      if (isExpanding && !row._storeList) {
        this.loadStoreDetail(row)
      }
    },

    loadStoreDetail(row) {
      this.$set(row, '_storeLoading', true)
      mrzzapi.syncManage.batchDetail({ batch_id: row.batch_id }).then(res => {
        if (res.code === 1) {
          const rawTasks = (res.data && (res.data.store_tasks || res.data.tasks)) || []
          const mappedTasks = rawTasks.map(t => ({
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
          this.$set(row, '_storeList', mappedTasks)
        } else {
          this.$message.error(res.msg || '获取门店任务失败')
          this.$set(row, '_storeList', [])
        }
      }).catch(err => {
        this.$message.error('获取门店任务失败：' + (err.message || '网络错误'))
        this.$set(row, '_storeList', [])
      }).finally(() => {
        this.$set(row, '_storeLoading', false)
      })
    },

    // ====== Actions ======
    handleCancel(batchId) {
      this.$confirm('确定要取消该同步任务吗？', '确认取消', {
        type: 'warning',
        confirmButtonText: '确定取消',
        cancelButtonText: '返回'
      }).then(() => {
        mrzzapi.syncTask.cancel({ batch_id: batchId }).then(res => {
          if (res.code === 1) {
            this.$message.success('已取消')
            this.loadBatchList()
          } else {
            this.$message.error(res.msg || '取消失败')
          }
        }).catch(err => {
          this.$message.error('取消失败：' + (err.message || '网络错误'))
        })
      }).catch(() => {})
    },

    handleResume(batchId) {
      mrzzapi.syncTask.resume({ batch_id: batchId }).then(res => {
        if (res.code === 1) {
          this.$message.success('已恢复同步')
          this.loadBatchList()
        } else {
          this.$message.error(res.msg || '恢复失败')
        }
      }).catch(err => {
        this.$message.error('恢复失败：' + (err.message || '网络错误'))
      })
    },

    // ====== Filters & Pagination ======
    handleSearch() {
      this.pagination.page = 1
      this.loadBatchList()
    },

    handleReset() {
      this.filters = { status: '', mode: '', dateRange: [] }
      this.pagination.page = 1
      this.loadBatchList()
    },

    handleSizeChange(size) {
      this.pagination.page_size = size
      this.pagination.page = 1
      this.loadBatchList()
    },

    handlePageChange(page) {
      this.pagination.page = page
      this.loadBatchList()
    },

    // ====== Navigation ======
    goDetail(batchId) {
      this.$router.push('/thirdparty/bingKunSync/detail/' + batchId)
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
        timeout: '超时'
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
    },
    storeProgressPercent(row) {
      const total = row.total_stores || 0
      if (total === 0) return 0
      const done = (row.success_stores || 0) + (row.failed_stores || 0) + (row.skipped_stores || 0)
      return Math.round((done / total) * 100)
    },
    progressColor(row) {
      if (row.failed_stores > 0) return '#E6A23C'
      return '#67C23A'
    }
  }
}
</script>

<style lang="scss" scoped>
.sync-history {
  padding: 0 14px 20px;

  .page-title {
    font-weight: 600;
    font-size: 24px;
    color: #409EFF;
    letter-spacing: 4px;
    margin-bottom: 16px;
  }

  .filter-bar {
    background: #fff;
    border-radius: 4px;
    box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.06);
    padding: 16px 20px 0;
    margin-bottom: 16px;
  }

  .progress-cell {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .progress-detail {
    font-size: 12px;
    color: #909399;
    display: flex;
    align-items: center;
    gap: 2px;
    flex-wrap: wrap;
  }

  .progress-sep {
    color: #DCDFE6;
    margin: 0 2px;
  }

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

  .text-danger-btn {
    color: #F56C6C;

    &:hover {
      color: #f78989;
    }
  }

  .error-summary {
    font-size: 12px;
    color: #F56C6C;
    margin-top: 4px;
    line-height: 1.4;

    i {
      margin-right: 2px;
    }
  }

  .member-stats {
    font-size: 13px;
    color: #606266;
    line-height: 1.6;

    &.sub {
      font-size: 12px;
    }
  }

  .stat-sep {
    color: #DCDFE6;
    margin: 0 4px;
  }

  .pagination-bar {
    display: flex;
    justify-content: flex-end;
    padding: 16px 0 0;
  }

  // Expand row
  .expand-content {
    padding: 8px 16px;
  }

  .expand-empty {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding: 24px 0;
    color: #C0C4CC;
    font-size: 14px;

    i {
      font-size: 20px;
    }
  }
}
</style>
