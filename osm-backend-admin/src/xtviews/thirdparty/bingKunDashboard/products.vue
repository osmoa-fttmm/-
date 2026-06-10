<template>
  <div class="dashboard-main">
    <div class="page-header">
      <el-button type="text" icon="el-icon-arrow-left" @click="goBack">返回看板</el-button>
      <span class="page-title">产品 / SKU 分析</span>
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
          :is-text="card.isText"
          :clickable="false"
        />
      </el-col>
    </el-row>

    <!-- Tab 页 -->
    <el-tabs v-model="activeTab" type="border-card" @tab-click="onTabChange">
      <!-- 产品排名 -->
      <el-tab-pane label="产品排名" name="ranking">
        <el-table
          v-loading="rankingLoading"
          :data="rankingList"
          border
          :header-cell-style="{ background: '#f5f7fa' }"
          @sort-change="onRankingSortChange"
        >
          <el-table-column type="index" label="#" width="50" align="center" />
          <el-table-column prop="name" label="产品名称" min-width="200" show-overflow-tooltip />
          <el-table-column prop="type" label="品类" width="120" show-overflow-tooltip />
          <el-table-column prop="barCode" label="条码" width="140" />
          <el-table-column prop="qty" label="数量" width="90" align="right" sortable="custom" />
          <el-table-column prop="orderCount" label="订单数" width="90" align="right" sortable="custom" />
          <el-table-column prop="amount" label="金额" width="120" align="right" sortable="custom">
            <template slot-scope="{ row }">¥{{ Number(row.amount).toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}</template>
          </el-table-column>
          <el-table-column prop="ratio" label="占比" width="120" align="center">
            <template slot-scope="{ row }">
              <el-progress :percentage="row.ratio" :stroke-width="10" :show-text="true" :format="() => row.ratio + '%'" />
            </template>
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

      <!-- ABC 分析 -->
      <el-tab-pane label="ABC 分析" name="abc">
        <pareto-chart :items="abcItems" :summary="abcSummary" :loading="abcLoading" />
      </el-tab-pane>

      <!-- 门店产品结构 -->
      <el-tab-pane label="门店产品结构" name="storeMix">
        <div v-loading="storeMixLoading" class="chart-container">
          <div v-if="!storeMixLoading && storeMixMatrix.length === 0" class="empty-state">
            <i class="el-icon-s-data" /><span>暂无品类数据</span>
          </div>
          <div v-show="storeMixMatrix.length > 0" ref="storeMixChart" class="chart" />
        </div>
      </el-tab-pane>

      <!-- AI 产品洞察 -->
      <el-tab-pane label="AI 产品洞察" name="ai">
        <ai-insight-card
          title="AI 产品洞察"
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
import ParetoChart from './components/ParetoChart'
import AiInsightCard from './components/AiInsightCard'
import echarts from 'echarts'

export default {
  name: 'BingKunDashboardProducts',
  components: { DashboardFilter, KpiCard, ParetoChart, AiInsightCard },
  data() {
    return {
      filterParams: {},
      activeTab: 'ranking',
      // KPI
      overviewData: {},
      // 排名
      rankingList: [],
      rankingTotal: 0,
      rankingPage: 1,
      rankingPageSize: 10,
      rankingSortBy: 'amount',
      rankingSortOrder: 'desc',
      rankingLoading: false,
      // ABC
      abcItems: [],
      abcSummary: {},
      abcLoading: false,
      // 门店产品结构
      storeMixMatrix: [],
      storeMixStores: [],
      storeMixCategories: [],
      storeMixLoading: false,
      storeMixChart: null,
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
        { label: 'SKU 数', value: d.skuCount || 0, color: '#409EFF', isCount: true },
        { label: 'TOP 产品', value: d.topProductName || '-', color: '#67C23A', isText: true, subText: d.topProductAmount ? '¥' + Number(d.topProductAmount).toLocaleString() : '' },
        { label: '总销售额', value: d.totalAmount || 0, color: '#E6A23C', prefix: '¥', yoy: d.salesYoy, mom: d.salesMom },
        { label: '平均单价', value: d.avgPrice || 0, color: '#F56C6C', prefix: '¥' },
        { label: '产品总数', value: this.rankingTotal || 0, color: '#909399', isCount: true }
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
    if (this.storeMixChart) { this.storeMixChart.dispose(); this.storeMixChart = null }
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
        case 'abc': this.loadABC(); break
        case 'storeMix': this.loadStoreMix(); break
        case 'ai': if (!this.aiInsights.length) this.loadAiInsight(); break
      }
    },
    loadOverview() {
      mrzzapi.bingkunDashboardV2.productOverview(this.filterParams).then(res => {
        if (res.code === 1) this.overviewData = res.data || {}
      })
    },
    loadRanking() {
      this.rankingLoading = true
      const params = {
        ...this.filterParams,
        page: this.rankingPage,
        pageSize: this.rankingPageSize,
        sortBy: this.rankingSortBy,
        sortOrder: this.rankingSortOrder
      }
      mrzzapi.bingkunDashboardV2.productRanking(params).then(res => {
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
    loadABC() {
      this.abcLoading = true
      mrzzapi.bingkunDashboardV2.productABC(this.filterParams).then(res => {
        if (res.code === 1) {
          this.abcItems = res.data.items || []
          this.abcSummary = res.data.summary || {}
        }
      }).finally(() => { this.abcLoading = false })
    },
    loadStoreMix() {
      this.storeMixLoading = true
      mrzzapi.bingkunDashboardV2.productMixByStore({ ...this.filterParams, limit: 10 }).then(res => {
        if (res.code === 1) {
          this.storeMixStores = res.data.stores || []
          this.storeMixCategories = res.data.categories || []
          this.storeMixMatrix = res.data.matrix || []
          this.$nextTick(() => this.renderStoreMixChart())
        }
      }).finally(() => { this.storeMixLoading = false })
    },
    renderStoreMixChart() {
      if (!this.$refs.storeMixChart || !this.storeMixMatrix.length || !this.storeMixCategories.length) return
      if (!this.storeMixChart) this.storeMixChart = echarts.init(this.$refs.storeMixChart)

      const storeNames = this.storeMixStores.map(s => s.name)
      const series = this.storeMixCategories.map(cat => ({
        name: cat,
        type: 'bar',
        stack: 'total',
        data: this.storeMixMatrix.map(row => row.breakdown[cat] || 0),
        barMaxWidth: 30
      }))

      this.storeMixChart.setOption({
        tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' }},
        legend: { bottom: 0, type: 'scroll' },
        grid: { top: 20, right: 20, bottom: 40, left: 20, containLabel: true },
        xAxis: { type: 'category', data: storeNames, axisLabel: { rotate: 30, fontSize: 11 }},
        yAxis: { type: 'value', axisLabel: { formatter: v => v >= 10000 ? (v / 10000).toFixed(0) + '万' : v }},
        series
      }, true)
    },
    loadAiInsight(forceRefresh) {
      this.aiLoading = true
      const params = { ...this.filterParams }
      if (forceRefresh) params.force_refresh = 1
      mrzzapi.bingkunDashboardV2.aiProductInsight(params).then(res => {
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
