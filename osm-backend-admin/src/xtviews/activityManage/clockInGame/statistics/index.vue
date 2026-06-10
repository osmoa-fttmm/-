/**
 * 敲蚌活动 - 数据统计
 */
<template>
  <div class="statistics-main">
    <div class="title">数据统计</div>

    <!-- 顶部筛选栏 -->
    <div class="filter-bar">
      <el-select
        v-model="selectedActivityId"
        placeholder="请选择活动"
        size="medium"
        class="activity-select"
        @change="onActivityChange"
      >
        <el-option
          v-for="item in activityList"
          :key="item.id"
          :label="item.title"
          :value="item.id"
        />
      </el-select>
      <el-date-picker
        v-model="dateRange"
        type="daterange"
        range-separator="至"
        start-placeholder="开始日期"
        end-placeholder="结束日期"
        value-format="yyyy-MM-dd"
        size="medium"
        class="date-picker"
        @change="onDateChange"
      />
      <span v-if="currentActivity" class="mode-tag" :class="currentActivity.mode === 1 ? 'mode-card' : 'mode-pearl'">
        {{ currentActivity.mode === 1 ? '集卡模式' : '珍珠模式' }}
      </span>
      <el-button
        type="primary"
        size="medium"
        icon="el-icon-refresh"
        :loading="loading"
        class="ml-12"
        @click="refreshAll"
      >刷新</el-button>
    </div>

    <template v-if="selectedActivityId">
      <!-- 区域A: KPI 卡片 -->
      <el-row :gutter="16" class="kpi-row">
        <el-col :span="4" v-for="kpi in kpiList" :key="kpi.key">
          <div class="kpi-card">
            <div class="kpi-label">{{ kpi.label }}</div>
            <div class="kpi-value">{{ kpi.value }}</div>
          </div>
        </el-col>
      </el-row>

      <!-- 区域B: 图表区域 -->
      <div class="chart-row">
        <div class="chart-box">
          <div class="chart-title">DAU + 敲击趋势</div>
          <div ref="trendChart" class="chart chart-wide"></div>
        </div>
      </div>
      <div class="chart-row">
        <div class="chart-box">
          <div class="chart-title">奖品发放趋势</div>
          <div ref="prizeChart" class="chart chart-wide"></div>
        </div>
      </div>
      <el-row :gutter="16" class="chart-row">
        <el-col :span="12">
          <div class="chart-box">
            <div class="chart-title">用户行为漏斗</div>
            <div class="funnel-container">
              <div
                v-for="(step, idx) in funnelData"
                :key="idx"
                class="funnel-bar-row"
              >
                <div class="funnel-label">{{ step.label }}</div>
                <div class="funnel-bar-bg">
                  <div
                    class="funnel-bar-fill"
                    :style="{ width: step.percent + '%' }"
                  >
                    <span class="funnel-bar-text">{{ step.count }} ({{ step.percent }}%)</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </el-col>
        <el-col :span="12" v-if="isPearlMode">
          <div class="chart-box">
            <div class="chart-title">库存状态</div>
            <div class="stock-container">
              <div
                v-for="(item, idx) in stockData"
                :key="idx"
                class="stock-item"
              >
                <div class="stock-header">
                  <span class="stock-name">{{ item.prize_name }}</span>
                  <span class="stock-ratio">{{ item.sent }} / {{ item.total }}</span>
                </div>
                <el-progress
                  :percentage="item.percent"
                  :color="item.percent > 90 ? '#F56C6C' : item.percent > 70 ? '#E6A23C' : '#409EFF'"
                  :stroke-width="16"
                  :show-text="false"
                />
                <div class="stock-footer">
                  剩余 {{ item.remaining }} 件
                  <span v-if="item.percent >= 90" class="stock-warn">库存紧张</span>
                </div>
              </div>
              <div v-if="stockData.length === 0" class="empty-text">暂无库存数据</div>
            </div>
          </div>
        </el-col>
      </el-row>

      <!-- 区域C: 用户分群分析 -->
      <div class="section-box">
        <div class="chart-title">用户分群分析</div>
        <el-tabs v-model="groupTab" @tab-click="onGroupTabClick">
          <el-tab-pane label="按粉丝等级" name="fansLevel">
            <el-table :data="groupFansData" border stripe size="small" class="full-width">
              <el-table-column prop="fans_level" label="粉丝等级" align="center" />
              <el-table-column prop="user_count" label="用户数" align="center" />
              <el-table-column prop="total_beats" label="总敲击次数" align="center" />
              <el-table-column prop="avg_beats" label="人均敲击" align="center" />
              <el-table-column v-if="isCardMode" prop="total_cards" label="总获卡数" align="center" />
              <el-table-column v-if="isPearlMode" prop="total_pearls" label="总珍珠" align="center" />
            </el-table>
          </el-tab-pane>
          <el-tab-pane label="按门店" name="store">
            <el-table :data="groupStoreData" border stripe size="small" class="full-width">
              <el-table-column prop="store_name" label="门店" align="center" min-width="150" />
              <el-table-column prop="sort_region" label="大区" align="center" />
              <el-table-column prop="sort_city_group" label="代理商" align="center" />
              <el-table-column prop="counter_no" label="专柜号" align="center" />
              <el-table-column prop="user_count" label="用户数" align="center" />
              <el-table-column prop="total_beats" label="总敲击次数" align="center" />
              <el-table-column prop="avg_beats" label="人均敲击" align="center" />
              <el-table-column v-if="isCardMode" prop="total_cards" label="总获卡数" align="center" />
              <el-table-column v-if="isPearlMode" prop="total_pearls" label="总珍珠" align="center" />
            </el-table>
          </el-tab-pane>
          <el-tab-pane label="按会员状态" name="member">
            <el-table :data="groupMemberData" border stripe size="small" class="full-width">
              <el-table-column prop="member_status" label="会员状态" align="center" />
              <el-table-column prop="user_count" label="用户数" align="center" />
              <el-table-column prop="total_beats" label="总敲击次数" align="center" />
              <el-table-column prop="avg_beats" label="人均敲击" align="center" />
              <el-table-column v-if="isCardMode" prop="total_cards" label="总获卡数" align="center" />
              <el-table-column v-if="isPearlMode" prop="total_pearls" label="总珍珠" align="center" />
            </el-table>
          </el-tab-pane>
        </el-tabs>
      </div>

      <!-- 区域D: 排行榜 -->
      <el-row :gutter="16" class="ranking-row">
        <el-col :span="isCardMode ? 12 : 24">
          <div class="section-box">
            <div class="chart-title">敲击排行榜</div>
            <el-table :data="beatRankingData" border stripe size="small" class="full-width" max-height="500">
              <el-table-column type="index" label="排名" width="60" align="center" />
              <template v-for="col in userProfileColumns">
                <el-table-column
                  v-if="col.prop === 'is_counter_member'"
                  :key="col.prop"
                  :prop="col.prop"
                  :label="col.label"
                  :width="col.width"
                  :min-width="col.minWidth"
                  align="center"
                >
                  <template slot-scope="{ row }">{{ row.is_counter_member ? '是' : '否' }}</template>
                </el-table-column>
                <el-table-column
                  v-else
                  :key="col.prop"
                  :prop="col.prop"
                  :label="col.label"
                  :width="col.width"
                  :min-width="col.minWidth"
                  align="center"
                />
              </template>
              <el-table-column
                v-for="col in beatRankingExtraColumns"
                :key="col.prop"
                :prop="col.prop"
                :label="col.label"
                :width="col.width"
                align="center"
              />
            </el-table>
          </div>
        </el-col>
        <el-col v-if="isCardMode" :span="12">
          <div class="section-box">
            <div class="chart-title">赠卡排行榜</div>
            <el-table :data="sendCardRankingData" border stripe size="small" class="full-width" max-height="500">
              <el-table-column type="index" label="排名" width="60" align="center" />
              <template v-for="col in userProfileColumns">
                <el-table-column
                  v-if="col.prop === 'is_counter_member'"
                  :key="col.prop"
                  :prop="col.prop"
                  :label="col.label"
                  :width="col.width"
                  :min-width="col.minWidth"
                  align="center"
                >
                  <template slot-scope="{ row }">{{ row.is_counter_member ? '是' : '否' }}</template>
                </el-table-column>
                <el-table-column
                  v-else
                  :key="col.prop"
                  :prop="col.prop"
                  :label="col.label"
                  :width="col.width"
                  :min-width="col.minWidth"
                  align="center"
                />
              </template>
              <el-table-column
                v-for="col in sendCardRankingExtraColumns"
                :key="col.prop"
                :prop="col.prop"
                :label="col.label"
                :width="col.width"
                align="center"
              />
            </el-table>
          </div>
        </el-col>
      </el-row>

      <!-- 底部: 导出按钮组 -->
      <div class="export-bar">
        <el-button
          v-for="item in exportButtons"
          :key="item.type"
          type="warning"
          size="medium"
          icon="el-icon-download"
          :loading="exportLoading[item.type]"
          @click="handleExport(item.type, item.name)"
        >{{ item.label }}</el-button>
      </div>
    </template>

    <!-- 未选择活动提示 -->
    <div v-else class="empty-tip">
      <i class="el-icon-pie-chart empty-icon"></i>
      <p v-if="activityList.length === 0">暂无活动数据</p>
      <p v-else>请选择活动查看统计数据</p>
    </div>
  </div>
</template>

<script>
import subapi from '@/api/subapi'
import echarts from 'echarts/lib/echarts'
import 'echarts/lib/chart/line'
import 'echarts/lib/chart/bar'
import 'echarts/lib/component/tooltip'
import 'echarts/lib/component/legend'
import 'echarts/lib/component/grid'

export default {
  name: 'ClockInGameStatistics',
  data() {
    return {
      routeData: { name: 'activityManage_clockInGame_statistics_index' },
      loading: false,
      activityList: [],
      selectedActivityId: '',
      currentActivity: null,
      dateRange: [],
      // KPI
      overview: {},
      // 图表
      trendData: [],
      funnelData: [],
      stockData: [],
      // 用户分群
      groupTab: 'fansLevel',
      groupFansData: [],
      groupStoreData: [],
      groupMemberData: [],
      // 排行榜
      beatRankingData: [],
      sendCardRankingData: [],
      // 图表实例
      trendChartInstance: null,
      prizeChartInstance: null,
      // 导出
      exportLoading: {
        overview: false,
        beat_ranking: false,
        send_card_ranking: false,
        user_group: false,
        prize_stock: false
      }
    }
  },
  computed: {
    isCardMode() {
      return this.currentActivity && this.currentActivity.mode === 1
    },
    isPearlMode() {
      return this.currentActivity && this.currentActivity.mode === 2
    },
    kpiList() {
      const o = this.overview
      const list = [
        { key: 'total_users', label: '参与用户数', value: o.total_users || 0 },
        { key: 'total_beats', label: '总敲击次数', value: o.total_beats || 0 }
      ]
      if (this.isCardMode) {
        list.push({ key: 'total_cards', label: '总获卡数', value: o.total_cards || 0 })
      }
      if (this.isPearlMode) {
        list.push({ key: 'total_pearls', label: '总珍珠', value: o.total_pearls || 0 })
        list.push({ key: 'total_prizes', label: '奖品发放数', value: o.total_prizes || 0 })
      }
      list.push({ key: 'avg_beats_per_user', label: '人均敲击', value: o.avg_beats_per_user || 0 })
      return list
    },
    // 公共用户画像列配置
    userProfileColumns() {
      return [
        { prop: 'nickname', label: '微信昵称', minWidth: 100 },
        { prop: 'user_role', label: '用户角色', width: 90 },
        { prop: 'phone', label: '手机号', width: 120 },
        { prop: 'is_counter_member', label: '专柜会员', width: 80 },
        { prop: 'member_code', label: '会员号', width: 120 },
        { prop: 'member_level', label: '会员等级', width: 80 },
        { prop: 'member_points', label: '会员积分', width: 80 },
        { prop: 'region', label: '大区', width: 80 },
        { prop: 'agent_city', label: '代理商/城市组', minWidth: 100 },
        { prop: 'store_name', label: '门店', minWidth: 100 },
        { prop: 'counter_no', label: '专柜号', width: 90 }
      ]
    },
    // 敲击排行专属列（按模式）
    beatRankingExtraColumns() {
      const cols = [{ prop: 'beat_count', label: '敲击次数', width: 90 }]
      if (this.isCardMode) {
        cols.push({ prop: 'card_count', label: '获卡数', width: 80 })
      }
      if (this.isPearlMode) {
        cols.push({ prop: 'pearl_coins', label: '珍珠数', width: 80 })
      }
      return cols
    },
    // 赠卡排行专属列
    sendCardRankingExtraColumns() {
      return [
        { prop: 'send_count', label: '赠卡次数', width: 90 },
        { prop: 'receive_count', label: '被赠次数', width: 90 },
        { prop: 'revoke_count', label: '撤回次数', width: 90 }
      ]
    },
    exportButtons() {
      const btns = [
        { type: 'overview', label: '导出概览', name: '活动概览数据' },
        { type: 'beat_ranking', label: '导出敲击排行', name: '敲击排行榜' }
      ]
      if (this.isCardMode) {
        btns.push({ type: 'send_card_ranking', label: '导出赠卡排行', name: '赠卡排行榜' })
      }
      btns.push({ type: 'user_group', label: '导出用户分群', name: '用户分群分析' })
      if (this.isPearlMode) {
        btns.push({ type: 'prize_stock', label: '导出库存', name: '奖品库存状态' })
      }
      return btns
    }
  },
  created() {
    this.getActivityList().then(() => {
      const queryId = this.$route.query.activityId
      if (queryId) {
        this.selectedActivityId = queryId
        this.onActivityChange(queryId)
      }
    })
  },
  mounted() {
    this._handleResize = () => {
      if (this.trendChartInstance) this.trendChartInstance.resize()
      if (this.prizeChartInstance) this.prizeChartInstance.resize()
    }
    window.addEventListener('resize', this._handleResize)
  },
  beforeDestroy() {
    window.removeEventListener('resize', this._handleResize)
    if (this.trendChartInstance) this.trendChartInstance.dispose()
    if (this.prizeChartInstance) this.prizeChartInstance.dispose()
  },
  methods: {
    // 获取活动列表
    getActivityList() {
      return subapi._w.muyuActivity.getActivityList({ page: 1, limit: 100 }).then(res => {
        if (res.code === 1) {
          this.activityList = res.data.list || []
        }
      })
    },

    // 切换活动
    onActivityChange(id) {
      this.currentActivity = this.activityList.find(a => String(a.id) === String(id)) || null
      // 设置默认日期为活动起止时间
      if (this.currentActivity) {
        const start = (this.currentActivity.start_time || '').substring(0, 10)
        const end = (this.currentActivity.end_time || '').substring(0, 10)
        if (start && end) {
          this.dateRange = [start, end]
        }
      }
      this.refreshAll()
    },

    // 日期变更
    onDateChange() {
      if (this.selectedActivityId) {
        this.refreshAll()
      }
    },

    // 构建请求参数
    buildParams() {
      const params = { activityId: this.selectedActivityId }
      if (this.dateRange && this.dateRange.length === 2) {
        params.startDate = this.dateRange[0]
        params.endDate = this.dateRange[1]
      }
      return params
    },

    // 刷新全部数据
    refreshAll() {
      if (!this.selectedActivityId) return
      this.loading = true
      const params = this.buildParams()
      const funnelParams = { ...params, mode: this.currentActivity ? this.currentActivity.mode : 1 }
      let doneCount = 0
      const totalRequests = 6
      const checkDone = () => {
        doneCount++
        if (doneCount >= totalRequests) this.loading = false
      }

      subapi._w.muyuActivity.getStatisticsOverview(params).then(res => {
        if (res && res.code === 1) this.overview = res.data || {}
      }).catch(() => {}).finally(checkDone)

      subapi._w.muyuActivity.getDailyTrend(params).then(res => {
        if (res && res.code === 1) {
          this.trendData = res.data || []
          this.$nextTick(() => {
            this.renderTrendChart()
            this.renderPrizeChart()
          })
        }
      }).catch(() => {}).finally(checkDone)

      subapi._w.muyuActivity.getFunnel(funnelParams).then(res => {
        if (res && res.code === 1) this.processFunnel(res.data || [])
      }).catch(() => {}).finally(checkDone)

      if (this.isPearlMode) {
        subapi._w.muyuActivity.getStockStatus(params).then(res => {
          if (res && res.code === 1) this.processStock(res.data || [])
        }).catch(() => {}).finally(checkDone)
      } else {
        this.stockData = []
        checkDone()
      }

      subapi._w.muyuActivity.getBeatRanking(params).then(res => {
        if (res && res.code === 1) this.beatRankingData = res.data || []
      }).catch(() => {}).finally(checkDone)

      if (this.isCardMode) {
        subapi._w.muyuActivity.getSendCardRanking(params).then(res => {
          if (res && res.code === 1) this.sendCardRankingData = res.data || []
        }).catch(() => {}).finally(checkDone)
      } else {
        this.sendCardRankingData = []
        checkDone()
      }

      // 加载默认分群
      this.loadGroupData('fansLevel')
    },

    // 处理漏斗数据
    processFunnel(data) {
      if (!data || data.length === 0) {
        this.funnelData = []
        return
      }
      const maxCount = Math.max(...data.map(d => d.count || 0), 1)
      this.funnelData = data.map(d => ({
        label: d.label || d.step,
        count: d.count || 0,
        percent: Math.round(((d.count || 0) / maxCount) * 100)
      }))
    },

    // 处理库存数据
    processStock(data) {
      this.stockData = (data || []).map(d => {
        const total = d.total || 0
        const sent = d.sent || 0
        const remaining = total - sent
        return {
          prize_name: d.prize_name,
          total,
          sent,
          remaining: remaining > 0 ? remaining : 0,
          percent: total > 0 ? Math.round((sent / total) * 100) : 0
        }
      })
    },

    // 渲染 DAU + 敲击趋势图
    renderTrendChart() {
      if (!this.$refs.trendChart) return
      if (this.trendChartInstance) this.trendChartInstance.dispose()
      this.trendChartInstance = echarts.init(this.$refs.trendChart)
      const data = this.trendData
      this.trendChartInstance.setOption({
        tooltip: { trigger: 'axis' },
        legend: { data: ['DAU', '敲击次数'], bottom: 0 },
        grid: { left: '3%', right: '4%', bottom: '15%', containLabel: true },
        xAxis: {
          type: 'category',
          data: data.map(d => (d.date || '').substring(5)),
          axisLabel: { rotate: 45 }
        },
        yAxis: [
          { type: 'value', name: 'DAU', minInterval: 1 },
          { type: 'value', name: '敲击次数', minInterval: 1 }
        ],
        series: [
          {
            name: 'DAU',
            type: 'bar',
            data: data.map(d => d.dau || 0),
            itemStyle: { color: '#409EFF' },
            barGap: '20%'
          },
          {
            name: '敲击次数',
            type: 'bar',
            yAxisIndex: 1,
            data: data.map(d => d.beat_count || 0),
            itemStyle: { color: '#67C23A' }
          }
        ]
      })
    },

    // 渲染奖品发放趋势图
    renderPrizeChart() {
      if (!this.$refs.prizeChart) return
      if (this.prizeChartInstance) this.prizeChartInstance.dispose()
      this.prizeChartInstance = echarts.init(this.$refs.prizeChart)
      const data = this.trendData
      const series = []
      const legendData = []
      if (this.isCardMode) {
        legendData.push('获卡数')
        series.push({
          name: '获卡数',
          type: 'bar',
          data: data.map(d => d.card_count || 0),
          itemStyle: { color: '#E6A23C' },
          barGap: '20%'
        })
      }
      if (this.isPearlMode) {
        legendData.push('珍珠数')
        series.push({
          name: '珍珠数',
          type: 'bar',
          data: data.map(d => d.pearl_count || 0),
          itemStyle: { color: '#909399' },
          barGap: '20%'
        })
        legendData.push('奖品发放')
        series.push({
          name: '奖品发放',
          type: 'bar',
          data: data.map(d => d.prize_count || 0),
          itemStyle: { color: '#F56C6C' }
        })
      }
      this.prizeChartInstance.setOption({
        tooltip: { trigger: 'axis' },
        legend: { data: legendData, bottom: 0 },
        grid: { left: '3%', right: '4%', bottom: '15%', containLabel: true },
        xAxis: {
          type: 'category',
          data: data.map(d => (d.date || '').substring(5)),
          axisLabel: { rotate: 45 }
        },
        yAxis: { type: 'value', minInterval: 1 },
        series: series
      })
    },

    // 用户分群 tab 切换
    onGroupTabClick() {
      this.loadGroupData(this.groupTab)
    },

    // 加载分群数据
    loadGroupData(tab) {
      const params = this.buildParams()
      if (tab === 'fansLevel') {
        subapi._w.muyuActivity.getUserGroupByFansLevel(params).then(res => {
          if (res.code === 1) this.groupFansData = res.data || []
        })
      } else if (tab === 'store') {
        subapi._w.muyuActivity.getUserGroupByStore(params).then(res => {
          if (res.code === 1) this.groupStoreData = res.data || []
        })
      } else if (tab === 'member') {
        subapi._w.muyuActivity.getUserGroupByMember(params).then(res => {
          if (res.code === 1) this.groupMemberData = res.data || []
        })
      }
    },

    // 导出
    handleExport(exportType, exportName) {
      const activityItem = this.activityList.find(a => a.id === this.selectedActivityId)
      const activityTitle = activityItem ? activityItem.title : '敲蚌活动'
      let fileName = activityTitle + '-' + exportName
      if (this.dateRange && this.dateRange.length === 2) {
        fileName += '-' + this.dateRange[0] + '至' + this.dateRange[1]
      }

      this.$confirm('确定导出' + exportName + '?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.$set(this.exportLoading, exportType, true)
        const params = this.buildParams()
        params.exportType = exportType

        subapi._w.muyuActivity.exportStatistics(params).then(res => {
          const link = document.createElement('a')
          const blob = new Blob([res], {
            type: 'application/vnd.ms-excel'
          })
          link.style.display = 'none'
          link.href = URL.createObjectURL(blob)
          link.download = fileName + '.xlsx'
          document.body.appendChild(link)
          link.click()
          document.body.removeChild(link)
          this.$message.success('导出成功')
        }).catch(() => {
          this.$message.error('导出失败，请重试')
        }).finally(() => {
          this.$set(this.exportLoading, exportType, false)
        })
      }).catch(() => {})
    }
  }
}
</script>

<style lang="scss" scoped>
.statistics-main {
  padding: 0 14px 20px;

  .title {
    padding-top: 10px;
    padding-bottom: 10px;
    font-size: 16px;
    font-weight: 500;
  }

  .filter-bar {
    display: flex;
    align-items: center;
    margin-bottom: 16px;

    .activity-select {
      width: 320px;
    }

    .date-picker {
      margin-left: 12px;
      width: 320px;
    }

    .mode-tag {
      display: inline-block;
      padding: 4px 12px;
      border-radius: 4px;
      font-size: 13px;
      font-weight: 500;
      margin-left: 12px;

      &.mode-card {
        background: #e6f7ff;
        color: #1890ff;
      }

      &.mode-pearl {
        background: #fff7e6;
        color: #fa8c16;
      }
    }
  }

  .kpi-row {
    margin-bottom: 16px;
  }

  .kpi-card {
    background: #fff;
    border-radius: 4px;
    padding: 16px;
    box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.06);
    text-align: center;
    border-left: 3px solid #4e6ef2;

    .kpi-label {
      font-size: 13px;
      color: #909399;
      margin-bottom: 8px;
    }

    .kpi-value {
      font-size: 26px;
      font-weight: 600;
      color: #303133;
    }
  }

  .chart-row {
    margin-bottom: 16px;

    &.el-row {
      display: flex;
      flex-wrap: wrap;
    }

    ::v-deep > .el-col {
      display: flex;
    }
  }

  .chart-box {
    background: #fff;
    border-radius: 4px;
    padding: 16px;
    box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.06);
    width: 100%;
    display: flex;
    flex-direction: column;

    .chart-title {
      font-size: 15px;
      font-weight: 600;
      color: #303133;
      margin-bottom: 12px;
      padding-left: 8px;
      border-left: 3px solid #4e6ef2;
    }

    .chart {
      width: 100%;
      height: 300px;
    }

    .chart-wide {
      height: 360px;
    }
  }

  // 漏斗
  .funnel-container {
    padding: 8px 0;

    .funnel-bar-row {
      display: flex;
      align-items: center;
      margin-bottom: 12px;

      .funnel-label {
        width: 100px;
        text-align: right;
        font-size: 13px;
        color: #606266;
        padding-right: 12px;
        flex-shrink: 0;
      }

      .funnel-bar-bg {
        flex: 1;
        background: #f5f7fa;
        border-radius: 4px;
        height: 28px;
        overflow: hidden;

        .funnel-bar-fill {
          height: 100%;
          background: linear-gradient(90deg, #4e6ef2, #7b9cf7);
          border-radius: 4px;
          display: flex;
          align-items: center;
          justify-content: flex-end;
          padding-right: 8px;
          min-width: 60px;
          transition: width 0.6s ease;

          .funnel-bar-text {
            font-size: 12px;
            color: #fff;
            white-space: nowrap;
          }
        }
      }
    }
  }

  // 库存
  .stock-container {
    padding: 8px 0;
    max-height: 280px;
    overflow-y: auto;

    .stock-item {
      margin-bottom: 16px;

      .stock-header {
        display: flex;
        justify-content: space-between;
        margin-bottom: 4px;

        .stock-name {
          font-size: 13px;
          color: #303133;
        }

        .stock-ratio {
          font-size: 12px;
          color: #909399;
        }
      }

      .stock-footer {
        font-size: 12px;
        color: #909399;
        margin-top: 4px;

        .stock-warn {
          color: #F56C6C;
          margin-left: 8px;
          font-weight: 500;
        }
      }
    }

    .empty-text {
      text-align: center;
      padding: 40px 0;
      color: #c0c4cc;
      font-size: 13px;
    }
  }

  .section-box {
    background: #fff;
    border-radius: 4px;
    padding: 16px;
    box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.06);
    margin-bottom: 16px;

    .chart-title {
      font-size: 15px;
      font-weight: 600;
      color: #303133;
      margin-bottom: 12px;
      padding-left: 8px;
      border-left: 3px solid #4e6ef2;
    }
  }

  .ranking-row {
    margin-bottom: 16px;
  }

  .export-bar {
    background: #fff;
    border-radius: 4px;
    padding: 16px;
    box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.06);
    display: flex;
    gap: 12px;
    flex-wrap: wrap;
  }

  .ml-12 {
    margin-left: 12px;
  }

  .full-width {
    width: 100%;
  }

  .empty-tip {
    text-align: center;
    padding: 100px 0;
    color: #909399;

    .empty-icon {
      font-size: 48px;
      color: #c0c4cc;
    }

    p {
      margin-top: 16px;
      font-size: 14px;
    }
  }
}
</style>
