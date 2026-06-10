<template>
  <div class="dashboard-main">
    <div class="page-header">
      <el-button type="text" icon="el-icon-arrow-left" @click="goBack">返回看板</el-button>
      <span class="page-title">导购 (BA) 业绩分析</span>
    </div>

    <dashboard-filter ref="filter" @filter-change="onFilterChange" />

    <!-- KPI 卡片 -->
    <el-row :gutter="16" class="kpi-row">
      <el-col v-for="(card, idx) in kpiCards" :key="idx" :span="5">
        <kpi-card
          :label="card.label"
          :value="card.value"
          :color="card.color"
          :prefix="card.prefix || ''"
          :suffix="card.suffix || ''"
          :yoy="card.yoy"
          :mom="card.mom"
          :sub-text="card.subText"
          :is-count="card.isCount"
          :is-percent="card.isPercent"
          :is-text="card.isText"
          :clickable="false"
        />
      </el-col>
    </el-row>

    <!-- Tab 页 -->
    <el-tabs v-model="activeTab" type="border-card" @tab-click="onTabChange">
      <!-- BA 排名 -->
      <el-tab-pane label="BA 排名" name="ranking">
        <el-table
          v-loading="rankingLoading"
          :data="rankingList"
          border
          :header-cell-style="{ background: '#f5f7fa' }"
          @sort-change="onRankingSortChange"
        >
          <el-table-column type="index" label="#" width="50" align="center" />
          <el-table-column prop="name" label="姓名" width="120" />
          <el-table-column prop="amount" label="销售额" width="130" align="right" sortable="custom">
            <template slot-scope="{ row }">¥{{ Number(row.amount).toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}</template>
          </el-table-column>
          <el-table-column prop="orderCount" label="订单数" width="100" align="right" sortable="custom" />
          <el-table-column prop="memberCount" label="服务会员数" width="110" align="right" sortable="custom" />
          <el-table-column prop="avgOrderAmount" label="客单价" width="120" align="right" sortable="custom">
            <template slot-scope="{ row }">¥{{ Number(row.avgOrderAmount).toFixed(2) }}</template>
          </el-table-column>
        </el-table>
        <div class="pagination-bar">
          <el-pagination
            background
            :current-page="rankingPage"
            :page-sizes="[10, 20, 50]"
            :page-size="rankingPageSize"
            layout="total, sizes, prev, pager, next"
            :total="rankingTotal"
            @current-change="onRankingPageChange"
            @size-change="onRankingSizeChange"
          />
        </div>
      </el-tab-pane>

      <!-- BA 趋势 -->
      <el-tab-pane label="BA 趋势" name="trend">
        <div class="trend-controls">
          <span class="control-label">选择 BA（最多5个）：</span>
          <el-select
            v-model="selectedBAs"
            multiple
            filterable
            size="mini"
            placeholder="请选择导购"
            :multiple-limit="5"
            style="width: 400px"
            @change="loadTrend"
          >
            <el-option
              v-for="ba in baOptions"
              :key="ba.code"
              :label="ba.name"
              :value="ba.code"
            />
          </el-select>
          <el-radio-group v-model="trendGranularity" size="mini" style="margin-left: 12px" @change="loadTrend">
            <el-radio-button label="day">日</el-radio-button>
            <el-radio-button label="week">周</el-radio-button>
            <el-radio-button label="month">月</el-radio-button>
          </el-radio-group>
        </div>
        <div v-loading="trendLoading" class="chart-container">
          <div v-if="!trendLoading && trendSeries.length === 0" class="empty-state">
            <i class="el-icon-s-data" /><span>请选择导购查看趋势</span>
          </div>
          <div v-show="trendSeries.length > 0" ref="trendChart" class="chart" />
        </div>
      </el-tab-pane>

      <!-- BA-门店矩阵 -->
      <el-tab-pane label="BA-门店矩阵" name="matrix">
        <heatmap-matrix
          title="导购 × 门店 销售额热力图"
          :x-labels="matrixStores"
          :y-labels="matrixBAs"
          :data="matrixData"
          :loading="matrixLoading"
        />
      </el-tab-pane>

      <!-- BA 会员归因 -->
      <el-tab-pane label="BA 会员归因" name="attribution">
        <el-table
          v-loading="attrLoading"
          :data="attrList"
          border
          :header-cell-style="{ background: '#f5f7fa' }"
        >
          <el-table-column type="index" label="#" width="50" align="center" />
          <el-table-column prop="name" label="导购姓名" width="120" />
          <el-table-column prop="memberCount" label="服务会员数" width="120" align="right" />
          <el-table-column prop="memberSales" label="会员总消费" width="130" align="right">
            <template slot-scope="{ row }">¥{{ Number(row.memberSales).toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}</template>
          </el-table-column>
          <el-table-column prop="avgMemberSales" label="人均消费" width="120" align="right">
            <template slot-scope="{ row }">¥{{ Number(row.avgMemberSales).toFixed(2) }}</template>
          </el-table-column>
        </el-table>
        <div class="pagination-bar">
          <el-pagination
            background
            :current-page="attrPage"
            :page-sizes="[10, 20, 50]"
            :page-size="attrPageSize"
            layout="total, sizes, prev, pager, next"
            :total="attrTotal"
            @current-change="onAttrPageChange"
            @size-change="onAttrSizeChange"
          />
        </div>
      </el-tab-pane>

      <!-- AI 导购洞察 -->
      <el-tab-pane label="AI 导购洞察" name="ai">
        <ai-insight-card
          title="AI 导购洞察"
          :insights="aiInsights"
          :loading="aiLoading"
          :cached-at="aiCachedAt"
          :from-cache="aiFromCache"
          @refresh="loadAiInsight(true)"
        />
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script>
import mrzzapi from '@/api/mrzzapi'
import DashboardFilter from './components/DashboardFilter'
import KpiCard from './components/KpiCard'
import HeatmapMatrix from './components/HeatmapMatrix'
import AiInsightCard from './components/AiInsightCard'
import echarts from 'echarts'

export default {
  name: 'BingKunDashboardBA',
  components: { DashboardFilter, KpiCard, HeatmapMatrix, AiInsightCard },
  data() {
    return {
      filterParams: {},
      activeTab: 'ranking',
      overviewData: {},
      // BA 排名
      rankingList: [],
      rankingTotal: 0,
      rankingPage: 1,
      rankingPageSize: 10,
      rankingSortBy: 'amount',
      rankingSortOrder: 'desc',
      rankingLoading: false,
      // BA 趋势
      baOptions: [],
      selectedBAs: [],
      trendGranularity: 'month',
      trendDates: [],
      trendSeries: [],
      trendLoading: false,
      trendChart: null,
      // BA-门店矩阵
      matrixBAs: [],
      matrixStores: [],
      matrixData: [],
      matrixLoading: false,
      // 会员归因
      attrList: [],
      attrTotal: 0,
      attrPage: 1,
      attrPageSize: 10,
      attrLoading: false,
      // AI
      aiInsights: [],
      aiLoading: false,
      aiCachedAt: '',
      aiFromCache: false
    }
  },
  computed: {
    kpiCards() {
      const d = this.overviewData
      return [
        { label: '活跃 BA 数', value: d.baCount || 0, color: '#409EFF', isCount: true },
        { label: 'BA 总销售', value: d.baSales || 0, color: '#67C23A', prefix: '¥', yoy: d.salesYoy, mom: d.salesMom },
        { label: 'BA 均销售', value: d.baAvgSales || 0, color: '#E6A23C', prefix: '¥' },
        { label: 'TOP BA', value: d.topBaName || '-', color: '#F56C6C', isText: true, subText: d.topBaAmount ? '¥' + Number(d.topBaAmount).toLocaleString() : '' },
        { label: 'BA 贡献率', value: d.baContribution || 0, color: '#909399', suffix: '%', isPercent: true }
      ]
    }
  },
  mounted() {
    this.$nextTick(() => {
      this.filterParams = this.$refs.filter.getFilterParams()
      this.loadOverview()
      this.loadRanking()
    })
  },
  beforeDestroy() {
    if (this.trendChart) { this.trendChart.dispose(); this.trendChart = null }
  },
  methods: {
    goBack() { this.$router.push({ path: '/thirdparty/bingKunDashboard/index', query: this.filterParams }) },
    onFilterChange(params) {
      this.filterParams = params
      this.loadOverview()
      this.loadTabData()
    },
    onTabChange() { this.loadTabData() },
    loadTabData() {
      switch (this.activeTab) {
        case 'ranking': this.loadRanking(); break
        case 'trend': if (!this.baOptions.length) this.loadBaOptions(); break
        case 'matrix': this.loadMatrix(); break
        case 'attribution': this.loadAttribution(); break
        case 'ai': if (!this.aiInsights.length) this.loadAiInsight(); break
      }
    },
    loadOverview() {
      mrzzapi.bingkunDashboardV2.baOverview(this.filterParams).then(res => {
        if (res.code === 1) this.overviewData = res.data || {}
      })
    },
    // BA 排名
    loadRanking() {
      this.rankingLoading = true
      mrzzapi.bingkunDashboardV2.baRanking({
        ...this.filterParams,
        page: this.rankingPage,
        pageSize: this.rankingPageSize,
        sortBy: this.rankingSortBy,
        sortOrder: this.rankingSortOrder
      }).then(res => {
        if (res.code === 1) {
          this.rankingList = res.data.list || []
          this.rankingTotal = res.data.total || 0
        }
      }).finally(() => { this.rankingLoading = false })
    },
    onRankingSortChange({ prop, order }) {
      this.rankingSortBy = prop || 'amount'
      this.rankingSortOrder = order === 'ascending' ? 'asc' : 'desc'
      this.rankingPage = 1
      this.loadRanking()
    },
    onRankingPageChange(page) { this.rankingPage = page; this.loadRanking() },
    onRankingSizeChange(size) { this.rankingPageSize = size; this.rankingPage = 1; this.loadRanking() },
    // BA 趋势
    loadBaOptions() {
      mrzzapi.bingkunDashboardV2.baRanking({ ...this.filterParams, page: 1, pageSize: 50, sortBy: 'amount', sortOrder: 'desc' }).then(res => {
        if (res.code === 1) this.baOptions = res.data.list || []
      })
    },
    loadTrend() {
      if (!this.selectedBAs.length) { this.trendSeries = []; return }
      this.trendLoading = true
      mrzzapi.bingkunDashboardV2.baTrend({
        ...this.filterParams,
        employeeCodes: this.selectedBAs.join(','),
        granularity: this.trendGranularity
      }).then(res => {
        if (res.code === 1) {
          this.trendDates = res.data.dates || []
          this.trendSeries = res.data.series || []
          this.$nextTick(() => this.renderTrendChart())
        }
      }).finally(() => { this.trendLoading = false })
    },
    renderTrendChart() {
      if (!this.$refs.trendChart || !this.trendSeries.length) return
      if (!this.trendChart) this.trendChart = echarts.init(this.$refs.trendChart)

      const colors = ['#409EFF', '#67C23A', '#E6A23C', '#F56C6C', '#909399']
      const series = this.trendSeries.map((s, i) => {
        const dataMap = {}
        s.data.forEach(d => { dataMap[d.date] = d.amount })
        return {
          name: s.name,
          type: 'line',
          smooth: true,
          data: this.trendDates.map(d => dataMap[d] || 0),
          itemStyle: { color: colors[i] },
          lineStyle: { width: 2 }
        }
      })

      this.trendChart.setOption({
        tooltip: {
          trigger: 'axis',
          formatter: params => {
            let html = params[0].name + '<br/>'
            params.forEach(p => { html += `${p.marker} ${p.seriesName}: ¥${Number(p.value).toLocaleString()}<br/>` })
            return html
          }
        },
        legend: { bottom: 0 },
        grid: { top: 20, right: 20, bottom: 40, left: 20, containLabel: true },
        xAxis: { type: 'category', data: this.trendDates },
        yAxis: { type: 'value', axisLabel: { formatter: v => v >= 10000 ? (v / 10000).toFixed(0) + '万' : v }},
        series
      }, true)
    },
    // BA-门店矩阵
    loadMatrix() {
      this.matrixLoading = true
      mrzzapi.bingkunDashboardV2.baStoreMatrix(this.filterParams).then(res => {
        if (res.code === 1) {
          this.matrixBAs = res.data.bas || []
          this.matrixStores = res.data.stores || []
          this.matrixData = res.data.data || []
        }
      }).finally(() => { this.matrixLoading = false })
    },
    // 会员归因
    loadAttribution() {
      this.attrLoading = true
      mrzzapi.bingkunDashboardV2.baMemberAttribution({
        ...this.filterParams,
        page: this.attrPage,
        pageSize: this.attrPageSize
      }).then(res => {
        if (res.code === 1) {
          this.attrList = res.data.list || []
          this.attrTotal = res.data.total || 0
        }
      }).finally(() => { this.attrLoading = false })
    },
    onAttrPageChange(page) { this.attrPage = page; this.loadAttribution() },
    onAttrSizeChange(size) { this.attrPageSize = size; this.attrPage = 1; this.loadAttribution() },
    // AI
    loadAiInsight(forceRefresh) {
      this.aiLoading = true
      const params = { ...this.filterParams }
      if (forceRefresh) params.force_refresh = 1
      mrzzapi.bingkunDashboardV2.aiBaInsight(params).then(res => {
        if (res.code === 1) {
          this.aiInsights = res.data.insights || []
          this.aiCachedAt = res.data.cached_at || ''
          this.aiFromCache = res.data.fromCache || false
        }
      }).catch(() => {
        this.$message.error('AI 分析请求失败')
      }).finally(() => { this.aiLoading = false })
    }
  }
}
</script>

<style lang="scss" scoped>
.dashboard-main {
  padding: 0 14px 20px;

  .page-header {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 16px;

    .page-title { font-size: 20px; font-weight: 600; color: #303133; }
  }

  .kpi-row { margin-bottom: 16px; }

  .pagination-bar {
    display: flex;
    justify-content: flex-end;
    margin-top: 16px;
  }

  .trend-controls {
    display: flex;
    align-items: center;
    margin-bottom: 16px;

    .control-label { font-size: 13px; color: #606266; }
  }

  .chart-container {
    position: relative;
    min-height: 350px;

    .chart { width: 100%; height: 400px; }
  }

  .empty-state {
    position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%);
    text-align: center; color: #C0C4CC;
    i { font-size: 36px; display: block; margin-bottom: 8px; }
    span { font-size: 13px; }
  }
}
</style>
