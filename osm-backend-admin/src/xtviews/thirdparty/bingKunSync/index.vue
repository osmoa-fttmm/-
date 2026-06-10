<template>
  <div class="sync-overview">
    <div class="page-title">秉坤同步管理</div>

    <!-- 操作栏 -->
    <div class="toolbar">
      <el-button
        type="primary"
        size="small"
        icon="el-icon-refresh"
        :loading="startingSyncFull"
        :disabled="syncRunning"
        @click="handleStartSync('full')"
      >
        发起全量同步
      </el-button>
      <el-button
        size="small"
        icon="el-icon-refresh-right"
        :loading="startingSyncDaily"
        :disabled="syncRunning"
        @click="handleStartSync('daily')"
      >
        发起日常同步
      </el-button>
      <el-button
        size="small"
        icon="el-icon-refresh"
        circle
        style="margin-left: 12px"
        @click="loadAllData"
      />
    </div>

    <!-- KPI 卡片行 -->
    <el-row :gutter="16" class="kpi-row">
      <el-col :span="6">
        <div class="kpi-card" :class="statusCardClass">
          <div class="kpi-header">
            <span class="kpi-label">运行状态</span>
            <el-tag :type="syncRunning ? '' : 'success'" size="mini" effect="plain">
              {{ syncRunning ? '运行中' : '空闲' }}
            </el-tag>
          </div>
          <div class="kpi-body">
            <div v-if="syncRunning" class="kpi-progress">
              <el-progress
                :percentage="overview.running_progress || 0"
                :stroke-width="8"
                :color="'#409EFF'"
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
            <span class="kpi-label">门店覆盖</span>
          </div>
          <div class="kpi-body">
            <div>
              <div class="kpi-value-group">
                <span class="kpi-value">{{ overview.synced_stores || 0 }}</span>
                <span class="kpi-unit"> / {{ overview.total_stores || 0 }}</span>
              </div>
              <div class="kpi-desc">已成功同步过数据的门店</div>
            </div>
          </div>
          <div class="kpi-footer">
            <el-progress
              :percentage="storeCoveragePercent"
              :stroke-width="6"
              :color="storeCoveragePercent >= 80 ? '#67C23A' : '#E6A23C'"
              :show-text="false"
              style="width: 100%"
            />
            <span class="kpi-sub">覆盖率 {{ storeCoveragePercent }}%</span>
            <div v-if="syncRunning && overview.current_batch_total" class="kpi-batch-progress">
              <span>当前批次: </span>
              <span class="text-success">{{ overview.current_batch_success || 0 }}成功</span>
              <span class="progress-sep"> / </span>
              <span class="text-danger">{{ overview.current_batch_fail || 0 }}失败</span>
              <span class="progress-sep"> / </span>
              <span>{{ overview.current_batch_total || 0 }}总计</span>
            </div>
          </div>
        </div>
      </el-col>
      <el-col :span="6">
        <div class="kpi-card" style="border-top: 3px solid #409EFF">
          <div class="kpi-header">
            <span class="kpi-label">最近同步</span>
            <el-tag
              v-if="overview.last_sync_status"
              :type="statusTagType(overview.last_sync_status)"
              size="mini"
              effect="plain"
            >
              {{ statusLabel(overview.last_sync_status) }}
            </el-tag>
          </div>
          <div class="kpi-body">
            <div class="kpi-time">
              {{ overview.last_sync_time ? formatTime(overview.last_sync_time) : '--' }}
            </div>
          </div>
          <div class="kpi-footer">
            <span class="kpi-sub">
              {{ overview.last_sync_duration ? '耗时 ' + formatDuration(overview.last_sync_duration) : '' }}
            </span>
          </div>
        </div>
      </el-col>
      <el-col :span="6">
        <div class="kpi-card" :style="{ borderTop: '3px solid ' + (staleStoreCount > 0 ? '#F56C6C' : '#67C23A') }">
          <div class="kpi-header">
            <span class="kpi-label">数据新鲜度</span>
            <el-tag
              v-if="staleStoreCount > 0"
              type="danger"
              size="mini"
              effect="plain"
            >
              {{ staleStoreCount }} 家超时
            </el-tag>
          </div>
          <div class="kpi-body">
            <div class="kpi-value-group">
              <span class="kpi-value">{{ overview.avg_data_age_hours || 0 }}</span>
              <span class="kpi-unit"> 小时</span>
            </div>
          </div>
          <div class="kpi-footer">
            <span class="kpi-sub">平均数据延迟</span>
          </div>
        </div>
      </el-col>
    </el-row>

    <!-- 第二行：同步趋势 + 成功率环形 -->
    <el-row :gutter="16" class="chart-row">
      <el-col :span="16">
        <div class="chart-wrapper">
          <div class="chart-header">
            <span class="chart-title">同步趋势（近 7 天）</span>
          </div>
          <div v-loading="trendLoading" class="chart-body">
            <div v-if="!trendLoading && (!trendData || trendData.length === 0)" class="empty-state">
              <i class="el-icon-data-line" />
              <span>暂无趋势数据</span>
            </div>
            <div v-show="trendData && trendData.length > 0" ref="trendChart" class="chart" />
          </div>
        </div>
      </el-col>
      <el-col :span="8">
        <div class="chart-wrapper">
          <div class="chart-header">
            <span class="chart-title">同步成功率</span>
          </div>
          <div v-loading="trendLoading" class="chart-body">
            <div v-if="!trendLoading && successRate === null" class="empty-state">
              <i class="el-icon-pie-chart" />
              <span>暂无数据</span>
            </div>
            <div v-show="successRate !== null" ref="successRateChart" class="chart" />
          </div>
        </div>
      </el-col>
    </el-row>

    <!-- 第三行：最近批次列表 -->
    <div class="section-wrapper">
      <div class="section-header">
        <span class="section-title">最近批次</span>
        <el-button type="text" size="small" @click="goHistory">
          查看全部 <i class="el-icon-arrow-right" />
        </el-button>
      </div>
      <el-table
        v-loading="recentLoading"
        :data="recentBatches"
        border
        size="small"
        style="width: 100%"
        :header-cell-style="{ background: '#FAFAFA', color: '#606266', fontWeight: 600 }"
      >
        <el-table-column label="批次 ID" prop="batch_id" width="200" />
        <el-table-column label="模式" width="100" align="center">
          <template slot-scope="{ row }">
            <el-tag :type="modeTagType(row.mode)" size="mini" effect="plain">
              {{ modeLabel(row.mode) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100" align="center">
          <template slot-scope="{ row }">
            <el-tag :type="statusTagType(row.status)" size="mini">
              {{ statusLabel(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="门店进度" min-width="180">
          <template slot-scope="{ row }">
            <div class="progress-cell">
              <el-progress
                :percentage="storeProgressPercent(row)"
                :stroke-width="6"
                :show-text="false"
                :color="progressColor(row)"
              />
              <span class="progress-text">
                <span class="text-success">{{ row.success_stores || 0 }}</span> /
                <span class="text-danger">{{ row.failed_stores || 0 }}</span> /
                <span class="text-info">{{ row.skipped_stores || 0 }}</span> /
                {{ row.total_stores || 0 }}
              </span>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="会员数" width="120" align="right">
          <template slot-scope="{ row }">
            {{ formatNumber(row.member_count || 0) }}
          </template>
        </el-table-column>
        <el-table-column label="耗时" width="100" align="center">
          <template slot-scope="{ row }">
            {{ row.duration ? formatDuration(row.duration) : '--' }}
          </template>
        </el-table-column>
        <el-table-column label="开始时间" width="170" align="center">
          <template slot-scope="{ row }">
            {{ row.start_time ? formatTime(row.start_time) : '--' }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="120" align="center" fixed="right">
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
    </div>

    <!-- 第四行：数据新鲜度预警 -->
    <div class="section-wrapper warning-section">
      <div class="section-header">
        <span class="section-title">
          <i class="el-icon-warning-outline" style="color: #E6A23C" />
          数据新鲜度预警
        </span>
        <span class="section-sub">超过 24 小时未同步的门店</span>
      </div>
      <div v-loading="staleLoading">
        <div v-if="!staleLoading && staleStores.length === 0" class="empty-inline">
          <i class="el-icon-circle-check" style="color: #67C23A" />
          <span>所有门店数据均在 24 小时内，状态正常</span>
        </div>
        <el-table
          v-if="staleStores.length > 0"
          :data="staleStores"
          border
          size="small"
          style="width: 100%"
          :header-cell-style="{ background: '#FFF6F0', color: '#606266', fontWeight: 600 }"
        >
          <el-table-column label="门店名称" prop="store_name" min-width="200" />
          <el-table-column label="门店编号" prop="store_code" width="150" />
          <el-table-column label="最后同步时间" width="170" align="center">
            <template slot-scope="{ row }">
              {{ row.last_sync_time ? formatTime(row.last_sync_time) : '从未同步' }}
            </template>
          </el-table-column>
          <el-table-column label="数据延迟" width="120" align="center">
            <template slot-scope="{ row }">
              <span class="text-danger">{{ row.data_age_hours || 0 }} 小时</span>
            </template>
          </el-table-column>
          <el-table-column label="最后状态" width="100" align="center">
            <template slot-scope="{ row }">
              <el-tag :type="statusTagType(row.last_status)" size="mini">
                {{ statusLabel(row.last_status) || '未知' }}
              </el-tag>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>
  </div>
</template>

<script>
import mrzzapi from '@/api/mrzzapi'
import echarts from 'echarts'
import moment from 'moment'

export default {
  name: 'BingKunSyncIndex',
  data() {
    return {
      // 概览数据
      overview: {},
      overviewLoading: false,
      // 同步操作
      startingSyncFull: false,
      startingSyncDaily: false,
      // 趋势
      trendData: [],
      trendLoading: false,
      successRate: null,
      // 最近批次
      recentBatches: [],
      recentLoading: false,
      // 新鲜度预警
      staleStores: [],
      staleLoading: false,
      // ECharts
      trendChart: null,
      successRateChart: null,
      // polling
      pollTimer: null,
      // resize debounce
      resizeHandler: null
    }
  },
  computed: {
    syncRunning() {
      return this.overview.is_syncing === true || this.overview.is_syncing === 1
    },
    statusCardClass() {
      return this.syncRunning ? 'kpi-card-running' : 'kpi-card-idle'
    },
    storeCoveragePercent() {
      const total = this.overview.total_stores || 0
      const synced = this.overview.synced_stores || 0
      if (total === 0) return 0
      return Math.round((synced / total) * 100)
    },
    staleStoreCount() {
      return this.overview.stale_store_count || this.staleStores.length || 0
    }
  },
  mounted() {
    this.loadAllData()
    this.startPolling()
    this.resizeHandler = this.debounce(() => {
      if (this.trendChart) this.trendChart.resize()
      if (this.successRateChart) this.successRateChart.resize()
    }, 200)
    window.addEventListener('resize', this.resizeHandler)
  },
  beforeDestroy() {
    this.stopPolling()
    window.removeEventListener('resize', this.resizeHandler)
    if (this.trendChart) {
      this.trendChart.dispose()
      this.trendChart = null
    }
    if (this.successRateChart) {
      this.successRateChart.dispose()
      this.successRateChart = null
    }
  },
  methods: {
    // ====== Data Loading ======
    loadAllData() {
      this.loadOverview()
      this.loadStatistics()
      this.loadRecentBatches()
    },

    loadOverview() {
      this.overviewLoading = true
      this.staleLoading = true
      mrzzapi.syncManage.overview().then(res => {
        if (res.code === 1) {
          const d = res.data || {}
          const lb = d.last_batch || d.last_completed_batch || {}
          // 映射后端字段到前端期望的字段
          // 提取当前运行中的批次信息
          const rb = d.running_batch || d.current_batch || {}
          this.overview = {
            ...d,
            is_syncing: d.is_syncing || false,
            total_stores: d.total_stores || 0,
            synced_stores: d.synced_stores || 0,
            last_sync_status: lb.status || null,
            last_sync_time: lb.started_at || lb.completed_at || null,
            last_sync_duration: lb.duration_seconds || null,
            running_progress: lb.total_stores > 0
              ? Math.round(((lb.processed_stores || 0) / lb.total_stores) * 100) : 0,
            running_task: d.running_tasks && d.running_tasks.length > 0
              ? '正在同步 ' + d.running_tasks.length + ' 家门店...' : '同步进行中...',
            // 当前批次进度字段
            current_batch_success: rb.success_stores || d.current_batch_success || 0,
            current_batch_fail: rb.failed_stores || rb.fail_stores || d.current_batch_fail || 0,
            current_batch_total: rb.total_stores || d.current_batch_total || 0,
            avg_data_age_hours: this.calcAvgDataAge(d.freshness),
            stale_store_count: (d.stale_stores || []).length,
            stale_stores: d.stale_stores || []
          }
          this.loadStaleStores()
        } else {
          this.$message.error(res.msg || '获取概览数据失败')
        }
      }).catch(err => {
        this.$message.error('获取概览数据失败：' + (err.message || '网络错误'))
      }).finally(() => {
        this.overviewLoading = false
        this.staleLoading = false
      })
    },

    loadStatistics() {
      this.trendLoading = true
      mrzzapi.syncManage.statistics({ days: 7 }).then(res => {
        if (res.code === 1) {
          const d = res.data || {}
          // 合并三个趋势数组为统一的 trendData
          const batchTrend = d.daily_batch_trend || []
          const durationTrend = d.daily_duration_trend || []
          const memberTrend = d.daily_member_trend || []
          const durationMap = {}
          const memberMap = {}
          durationTrend.forEach(item => { durationMap[item.date] = item })
          memberTrend.forEach(item => { memberMap[item.date] = item })
          this.trendData = batchTrend.map(item => ({
            date: item.date,
            sync_count: Number(item.total_batches) || 0,
            avg_duration: durationMap[item.date] ? Number(durationMap[item.date].avg_duration) || 0 : 0,
            member_count: memberMap[item.date] ? Number(memberMap[item.date].total_processed) || 0 : 0
          }))
          // 提取成功率
          const storeRate = d.daily_store_success_rate || []
          if (storeRate.length > 0) {
            const latestRate = storeRate[storeRate.length - 1]
            this.successRate = Number(latestRate.success_rate) || 0
          } else {
            this.successRate = null
          }
          this.$nextTick(() => {
            this.renderTrendChart()
            this.renderSuccessRateChart()
          })
        } else {
          this.$message.error(res.msg || '获取统计数据失败')
        }
      }).catch(err => {
        this.$message.error('获取统计数据失败：' + (err.message || '网络错误'))
      }).finally(() => {
        this.trendLoading = false
      })
    },

    loadRecentBatches() {
      this.recentLoading = true
      mrzzapi.syncManage.batchList({ page: 1, page_size: 5 }).then(res => {
        if (res.code === 1) {
          const rawList = (res.data && (res.data.items || res.data.list)) || []
          this.recentBatches = rawList.map(item => ({
            ...item,
            failed_stores: item.failed_stores || item.fail_stores || 0,
            skipped_stores: item.skipped_stores || item.skip_stores || 0,
            member_count: item.member_count || item.total_members_processed || 0,
            duration: item.duration || item.duration_seconds || null,
            start_time: item.start_time || item.started_at || null,
            end_time: item.end_time || item.completed_at || null
          }))
        } else {
          this.$message.error(res.msg || '获取批次列表失败')
        }
      }).catch(err => {
        this.$message.error('获取批次列表失败：' + (err.message || '网络错误'))
      }).finally(() => {
        this.recentLoading = false
      })
    },

    loadStaleStores() {
      // stale_stores 已由 overview 接口返回，直接从 overview 数据提取
      this.staleStores = (this.overview && this.overview.stale_stores) || []
      this.staleLoading = false
    },

    // ====== Sync Actions ======
    handleStartSync(mode) {
      const label = mode === 'full' ? '全量同步' : '日常同步'
      this.$confirm(`确定要发起${label}吗？`, '确认操作', {
        type: 'warning',
        confirmButtonText: '确定',
        cancelButtonText: '取消'
      }).then(() => {
        if (mode === 'full') {
          this.startingSyncFull = true
        } else {
          this.startingSyncDaily = true
        }
        mrzzapi.syncTask.start({ mode }).then(res => {
          if (res.code === 1) {
            this.$message.success(`${label}已发起`)
            // CLI 进程刚启动，批次记录可能还未写入，先临时标记为运行中
            this.$set(this.overview, 'is_syncing', true)
            this.$set(this.overview, 'running_task', `${label}启动中...`)
            // 延迟 3 秒后再刷新数据，等 CLI 进程创建批次记录
            setTimeout(() => {
              this.loadAllData()
            }, 3000)
          } else {
            this.$message.error(res.msg || `${label}发起失败`)
          }
        }).catch(err => {
          this.$message.error(`${label}发起失败：` + (err.message || '网络错误'))
        }).finally(() => {
          this.startingSyncFull = false
          this.startingSyncDaily = false
        })
      }).catch(() => {})
    },

    handleCancel(batchId) {
      this.$confirm('确定要取消该同步任务吗？', '确认取消', {
        type: 'warning',
        confirmButtonText: '确定取消',
        cancelButtonText: '返回'
      }).then(() => {
        mrzzapi.syncTask.cancel({ batch_id: batchId }).then(res => {
          if (res.code === 1) {
            this.$message.success('已取消')
            this.loadRecentBatches()
            this.loadOverview()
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
          this.loadAllData()
        } else {
          this.$message.error(res.msg || '恢复失败')
        }
      }).catch(err => {
        this.$message.error('恢复失败：' + (err.message || '网络错误'))
      })
    },

    // ====== Polling ======
    startPolling() {
      this.pollTimer = setInterval(() => {
        // syncRunning 或刚发起同步（startingSyncFull/Daily loading 结束但 is_syncing 手动置 true）时都刷新
        if (this.syncRunning) {
          this.loadOverview()
          this.loadRecentBatches()
        }
      }, 10000)
    },
    stopPolling() {
      if (this.pollTimer) {
        clearInterval(this.pollTimer)
        this.pollTimer = null
      }
    },

    // ====== ECharts ======
    renderTrendChart() {
      if (!this.$refs.trendChart || !this.trendData || this.trendData.length === 0) return
      if (!this.trendChart) {
        this.trendChart = echarts.init(this.$refs.trendChart)
      }
      const dates = this.trendData.map(d => d.date)
      const counts = this.trendData.map(d => d.sync_count || 0)
      const durations = this.trendData.map(d => d.avg_duration || 0)
      const members = this.trendData.map(d => d.member_count || 0)

      this.trendChart.setOption({
        tooltip: {
          trigger: 'axis',
          axisPointer: { type: 'cross' }
        },
        legend: {
          data: ['同步次数', '平均耗时(分)', '会员数'],
          bottom: 0
        },
        grid: { top: 16, right: 60, bottom: 40, left: 60, containLabel: false },
        xAxis: {
          type: 'category',
          data: dates,
          axisLabel: { fontSize: 11 },
          boundaryGap: false
        },
        yAxis: [
          {
            type: 'value',
            name: '次数/会员',
            splitLine: { lineStyle: { type: 'dashed', color: '#E4E7ED' } },
            axisLabel: { fontSize: 11 }
          },
          {
            type: 'value',
            name: '耗时(分)',
            splitLine: { show: false },
            axisLabel: { fontSize: 11 }
          }
        ],
        series: [
          {
            name: '同步次数',
            type: 'bar',
            data: counts,
            barMaxWidth: 24,
            itemStyle: { color: '#409EFF', borderRadius: [3, 3, 0, 0] },
            label: {
              show: true,
              position: 'top',
              fontSize: 10,
              color: '#909399'
            }
          },
          {
            name: '平均耗时(分)',
            type: 'line',
            yAxisIndex: 1,
            data: durations,
            smooth: true,
            symbol: 'circle',
            symbolSize: 6,
            lineStyle: { color: '#E6A23C', width: 2 },
            itemStyle: { color: '#E6A23C' }
          },
          {
            name: '会员数',
            type: 'line',
            data: members,
            smooth: true,
            symbol: 'circle',
            symbolSize: 6,
            lineStyle: { color: '#67C23A', width: 2 },
            itemStyle: { color: '#67C23A' },
            areaStyle: {
              color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 0, color: 'rgba(103, 194, 58, 0.15)' },
                { offset: 1, color: 'rgba(103, 194, 58, 0.02)' }
              ])
            }
          }
        ]
      }, true)
    },

    renderSuccessRateChart() {
      if (!this.$refs.successRateChart || this.successRate === null) return
      if (!this.successRateChart) {
        this.successRateChart = echarts.init(this.$refs.successRateChart)
      }
      const rate = Number(this.successRate) || 0
      const rateColor = rate >= 90 ? '#67C23A' : rate >= 70 ? '#E6A23C' : '#F56C6C'

      this.successRateChart.setOption({
        series: [
          {
            type: 'gauge',
            startAngle: 90,
            endAngle: -270,
            pointer: { show: false },
            progress: {
              show: true,
              overlap: false,
              roundCap: true,
              clip: false,
              itemStyle: { color: rateColor }
            },
            axisLine: {
              lineStyle: {
                width: 14,
                color: [[1, '#F0F2F5']]
              }
            },
            axisTick: { show: false },
            splitLine: { show: false },
            axisLabel: { show: false },
            detail: {
              fontSize: 32,
              fontWeight: 700,
              color: '#303133',
              offsetCenter: [0, 0],
              formatter: '{value}%'
            },
            title: {
              fontSize: 13,
              color: '#909399',
              offsetCenter: [0, '65%']
            },
            data: [
              { value: rate, name: '近 7 天成功率' }
            ]
          }
        ]
      }, true)
    },

    // ====== Navigation ======
    goHistory() {
      this.$router.push('/thirdparty/bingKunSync/history')
    },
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
    },

    // ====== Helpers ======
    calcAvgDataAge(freshness) {
      if (!freshness) return 0
      const w24 = freshness.within_24h || 0
      const w48 = freshness.within_48h || 0
      const w7d = freshness.within_7d || 0
      const o7d = freshness.over_7d || 0
      const total = w24 + w48 + w7d + o7d
      if (total === 0) return 0
      // 粗略估算：24h内≈12h, 48h内≈36h, 7d内≈96h, 7d以上≈240h
      const avgH = (w24 * 12 + w48 * 36 + w7d * 96 + o7d * 240) / total
      return Math.round(avgH * 10) / 10
    },

    // ====== Utilities ======
    debounce(fn, delay) {
      let timer = null
      return function(...args) {
        if (timer) clearTimeout(timer)
        timer = setTimeout(() => fn.apply(this, args), delay)
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.sync-overview {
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
    line-height: 1.2;
  }

  .kpi-unit {
    font-size: 14px;
    color: #909399;
    margin-left: 2px;
  }

  .kpi-footer {
    margin-top: 8px;
  }

  .kpi-sub {
    font-size: 12px;
    color: #909399;
    margin-top: 4px;
    display: inline-block;
  }

  .kpi-desc {
    font-size: 12px;
    color: #909399;
    margin-top: 4px;
  }

  .kpi-batch-progress {
    font-size: 12px;
    color: #606266;
    margin-top: 6px;
    padding-top: 6px;
    border-top: 1px dashed #EBEEF5;
  }

  .kpi-progress {
    width: 100%;
  }

  .kpi-progress-text {
    font-size: 12px;
    color: #606266;
    margin-top: 4px;
  }

  .kpi-idle {
    display: flex;
    align-items: center;
    gap: 6px;
    color: #67C23A;
    font-size: 15px;

    i {
      font-size: 22px;
    }
  }

  .kpi-time {
    font-size: 16px;
    font-weight: 600;
    color: #303133;
  }

  // Chart Wrappers
  .chart-row {
    margin-bottom: 16px;
  }

  .chart-wrapper {
    background: #fff;
    border-radius: 4px;
    box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.06);
    padding: 16px 20px;

    .chart-header {
      margin-bottom: 12px;
    }

    .chart-title {
      font-size: 15px;
      font-weight: 600;
      color: #303133;
    }

    .chart-body {
      position: relative;
      min-height: 300px;
    }

    .chart {
      width: 100%;
      height: 300px;
    }

    .empty-state {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      text-align: center;
      color: #C0C4CC;

      i {
        font-size: 48px;
        display: block;
        margin-bottom: 8px;
      }

      span {
        font-size: 14px;
      }
    }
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

  // Progress cell in table
  .progress-cell {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .progress-text {
    font-size: 12px;
    color: #909399;
  }

  .text-success {
    color: #67C23A;
    font-weight: 500;
  }

  .text-danger {
    color: #F56C6C;
    font-weight: 500;
  }

  .text-info {
    color: #909399;
  }

  .text-danger-btn {
    color: #F56C6C;

    &:hover {
      color: #f78989;
    }
  }

  .empty-inline {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    padding: 24px 0;
    color: #909399;
    font-size: 14px;

    i {
      font-size: 20px;
    }
  }

  .warning-section {
    border-left: 3px solid #E6A23C;
  }
}
</style>
