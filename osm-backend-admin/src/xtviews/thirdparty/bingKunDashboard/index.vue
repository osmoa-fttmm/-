<template>
  <div class="dashboard-main">
    <div class="page-title">秉坤数据看板</div>

    <!-- 全局筛选栏 -->
    <dashboard-filter ref="filter" @filter-change="onFilterChange">
      <template #action-buttons>
        <el-button type="success" size="mini" icon="el-icon-download" @click="onExportOverview">
          导出数据
        </el-button>
      </template>
    </dashboard-filter>

    <!-- Row 1: KPI 卡片 × 6 -->
    <el-row :gutter="16" class="kpi-row row-entrance row-entrance-1">
      <!-- 骨架屏占位 -->
      <template v-if="overviewLoading">
        <el-col v-for="n in 6" :key="'skel-' + n" :span="4">
          <div class="kpi-skeleton">
            <div class="skel-label" />
            <div class="skel-value" />
            <div class="skel-trend" />
            <div class="skel-footer">
              <div class="skel-tag" />
              <div class="skel-tag" />
            </div>
          </div>
        </el-col>
      </template>
      <!-- 实际卡片 -->
      <template v-else>
        <el-col v-for="(card, idx) in kpiCards" :key="'kpi-' + idx" :span="4">
          <kpi-card
            :label="card.label"
            :value="card.value"
            :color="card.color"
            :yoy="card.yoy"
            :mom="card.mom"
            :sub-text="card.subText"
            :mini-chart="true"
            :mini-chart-data="card.miniTrend || []"
            :is-count="card.isCount"
            :is-percent="card.isPercent"
            :prefix="card.prefix || ''"
            :suffix="card.suffix || ''"
            @click="onKpiClick(card.link)"
          />
        </el-col>
      </template>
    </el-row>

    <!-- Row 2: 销售趋势 + 单据分布 -->
    <el-row :gutter="16" class="chart-row row-entrance row-entrance-2">
      <el-col :span="16">
        <sales-trend-chart
          :chart-data="salesTrendData"
          :loading="salesTrendLoading"
          @granularity-change="onGranularityChange"
          @chart-click="onSalesTrendClick"
        />
      </el-col>
      <el-col :span="8">
        <doc-type-pie
          :chart-data="docTypeData"
          :loading="docTypeLoading"
          @chart-click="onDocTypeClick"
        />
      </el-col>
    </el-row>

    <!-- Row 3: TOP5 产品 + TOP5 导购 + TOP5 门店 -->
    <div v-if="topRankingsUpdatedAt" class="data-update-hint">
      <i class="el-icon-time" /> 数据更新至 {{ topRankingsUpdatedAt }}（每日凌晨 2:00 自动刷新）
    </div>
    <el-row :gutter="16" class="chart-row row-entrance row-entrance-3">
      <el-col :span="8">
        <top-mini-bar
          title="TOP5 产品"
          :list="topProducts"
          :loading="topRankingsLoading"
          link-to="products"
          @view-more="onKpiClick('/thirdparty/bingKunDashboard/products')"
          @item-click="onKpiClick('/thirdparty/bingKunDashboard/products')"
        />
      </el-col>
      <el-col :span="8">
        <top-mini-bar
          title="TOP5 导购"
          :list="topBAs"
          :loading="topRankingsLoading"
          link-to="ba"
          @view-more="onKpiClick('/thirdparty/bingKunDashboard/ba')"
          @item-click="onKpiClick('/thirdparty/bingKunDashboard/ba')"
        />
      </el-col>
      <el-col :span="8">
        <top-mini-bar
          title="TOP5 门店"
          :list="topStores"
          :loading="topRankingsLoading"
          link-to="stores"
          @view-more="onKpiClick('/thirdparty/bingKunDashboard/stores')"
          @item-click="onStoreClick"
        />
      </el-col>
    </el-row>

    <!-- Row 4: 会员增长 + 积分收支 -->
    <el-row :gutter="16" class="chart-row row-entrance row-entrance-4">
      <el-col :span="12">
        <member-growth
          :chart-data="memberGrowthData"
          :loading="memberGrowthLoading"
          @chart-click="onMemberGrowthClick"
        />
      </el-col>
      <el-col :span="12">
        <points-flow
          :chart-data="pointsFlowData"
          :loading="pointsFlowLoading"
          @chart-click="onPointsClick"
        />
      </el-col>
    </el-row>

    <!-- Row 5: AI 经营洞察 -->
    <div class="row-entrance row-entrance-5">
      <ai-insight-card
        title="AI 经营洞察"
        :insights="aiInsights"
        :loading="aiLoading"
        :cached-at="aiCachedAt"
        :from-cache="aiFromCache"
        @refresh="loadAiInsight(true)"
      />
    </div>
  </div>
</template>

<script>
import mrzzapi from '@/api/mrzzapi'
import DashboardFilter from './components/DashboardFilter'
import KpiCard from './components/KpiCard'
import SalesTrendChart from './components/SalesTrendChart'
import DocTypePie from './components/DocTypePie'
import TopMiniBar from './components/TopMiniBar'
import MemberGrowth from './components/MemberGrowth'
import PointsFlow from './components/PointsFlow'
import AiInsightCard from './components/AiInsightCard'

export default {
  name: 'BingKunDashboardIndex',
  components: {
    DashboardFilter,
    KpiCard,
    SalesTrendChart,
    DocTypePie,
    TopMiniBar,
    MemberGrowth,
    PointsFlow,
    AiInsightCard
  },
  data() {
    return {
      filterParams: {},
      // KPI (V2)
      overviewLoading: false,
      kpiCards: [],
      // 销售趋势
      salesTrendData: [],
      salesTrendLoading: false,
      // 单据类型
      docTypeData: [],
      docTypeLoading: false,
      // TOP5 排名 (V2)
      topProducts: [],
      topBAs: [],
      topStores: [],
      topRankingsLoading: false,
      topRankingsUpdatedAt: '',
      // 会员增长
      memberGrowthData: [],
      memberGrowthLoading: false,
      // 积分流转
      pointsFlowData: [],
      pointsFlowLoading: false,
      // AI 洞察 (V2)
      aiInsights: [],
      aiLoading: false,
      aiCachedAt: '',
      aiFromCache: false
    }
  },
  mounted() {
    this.$nextTick(() => {
      const params = this.$refs.filter.getFilterParams()
      this.filterParams = params
      this.loadAllData()
    })
  },
  methods: {
    onFilterChange(params) {
      this.filterParams = params
      this.loadAllData()
    },
    loadAllData() {
      this.loadOverview()
      this.loadSalesTrend()
      this.loadDocType()
      this.loadTopRankings()
      this.loadMemberGrowth()
      this.loadPointsFlow()
      this.loadAiInsight(false)
    },
    // V2 概览 KPI
    loadOverview() {
      this.overviewLoading = true
      mrzzapi.bingkunDashboardV2.overview(this.filterParams).then(res => {
        if (res.code === 1) {
          const kpis = res.data.kpis || []
          const colors = ['#409EFF', '#67C23A', '#E6A23C', '#F56C6C', '#909399', '#8E44AD']
          this.kpiCards = kpis.map((k, i) => ({
            ...k,
            color: k.color || colors[i] || '#409EFF'
          }))
        }
      }).finally(() => { this.overviewLoading = false })
    },
    // V2 TOP5 排名
    loadTopRankings() {
      this.topRankingsLoading = true
      mrzzapi.bingkunDashboardV2.topRankings(this.filterParams).then(res => {
        if (res.code === 1) {
          this.topProducts = res.data.topProducts || []
          this.topBAs = res.data.topBAs || []
          this.topStores = res.data.topStores || []
          this.topRankingsUpdatedAt = res.data.dataUpdatedAt || ''
        }
      }).finally(() => { this.topRankingsLoading = false })
    },
    // 销售趋势 (V1 保留)
    loadSalesTrend(granularity) {
      this.salesTrendLoading = true
      const params = { ...this.filterParams }
      if (granularity) params.granularity = granularity
      mrzzapi.bingkunDashboard.salesTrend(params).then(res => {
        if (res.code === 1 || res.err === 0) {
          this.salesTrendData = res.data || []
        }
      }).finally(() => { this.salesTrendLoading = false })
    },
    // 单据类型分布 (V2 优化版)
    loadDocType() {
      this.docTypeLoading = true
      mrzzapi.bingkunDashboardV2.docTypeDistribution(this.filterParams).then(res => {
        if (res.code === 1) {
          this.docTypeData = res.data || []
        }
      }).finally(() => { this.docTypeLoading = false })
    },
    // 会员增长 (V1 保留)
    loadMemberGrowth() {
      this.memberGrowthLoading = true
      mrzzapi.bingkunDashboard.memberGrowth(this.filterParams).then(res => {
        if (res.code === 1 || res.err === 0) {
          this.memberGrowthData = res.data || []
        }
      }).finally(() => { this.memberGrowthLoading = false })
    },
    // 积分流转 (V1 保留)
    loadPointsFlow() {
      this.pointsFlowLoading = true
      mrzzapi.bingkunDashboard.pointsFlow(this.filterParams).then(res => {
        if (res.code === 1 || res.err === 0) {
          this.pointsFlowData = res.data || []
        }
      }).finally(() => { this.pointsFlowLoading = false })
    },
    // V2 AI 洞察
    loadAiInsight(forceRefresh) {
      this.aiLoading = true
      const params = { ...this.filterParams }
      if (forceRefresh) params.force_refresh = 1
      mrzzapi.bingkunDashboardV2.aiOverviewInsight(params).then(res => {
        if (res.code === 1) {
          this.aiInsights = res.data.insights || []
          this.aiCachedAt = res.data.cached_at || ''
          this.aiFromCache = res.data.fromCache || false
        }
      }).catch(() => {
        this.$message.error('AI 分析请求失败')
      }).finally(() => { this.aiLoading = false })
    },
    onGranularityChange(granularity) {
      this.loadSalesTrend(granularity)
    },
    onKpiClick(target) {
      if (!target) return
      const path = target.startsWith('/') ? target : '/thirdparty/bingKunDashboard/' + target
      this.$router.push({ path, query: { ...this.filterParams } })
    },
    onSalesTrendClick({ data }) {
      if (!data) return
      this.$router.push({
        path: '/thirdparty/bingKunDashboard/sales',
        query: { ...this.filterParams, focusDate: data.date }
      })
    },
    onDocTypeClick({ docType }) {
      this.$router.push({
        path: '/thirdparty/bingKunDashboard/sales',
        query: { ...this.filterParams, docType }
      })
    },
    onStoreClick(item) {
      this.$router.push({
        path: '/thirdparty/bingKunDashboard/stores',
        query: { ...this.filterParams }
      })
    },
    onMemberGrowthClick({ data }) {
      if (!data) return
      this.$router.push({
        path: '/thirdparty/bingKunDashboard/members',
        query: { ...this.filterParams, focusDate: data.date }
      })
    },
    onPointsClick() {
      this.$router.push({
        path: '/thirdparty/bingKunDashboard/members',
        query: { ...this.filterParams, tab: 'points' }
      })
    },
    onExportOverview() {
      mrzzapi.bingkunDashboard.exportOverview(this.filterParams).then(blob => {
        const { startTime, endTime } = this.filterParams
        const fileName = '秉坤数据看板_' + (startTime || '') + '_' + (endTime || '') + '.xlsx'
        this.downloadBlob(blob, fileName)
      }).catch(() => {
        this.$message.error('导出失败，请稍后重试')
      })
    },
    downloadBlob(blob, fileName) {
      const url = window.URL.createObjectURL(new Blob([blob]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', fileName)
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(url)
    }
  }
}
</script>

<style lang="scss" scoped>
.data-update-hint {
  font-size: 12px;
  color: #909399;
  margin-bottom: 8px;
  i { margin-right: 4px; }
}
.dashboard-main {
  padding: 0 14px 20px;

  .page-title {
    font-weight: 600;
    font-size: 24px;
    color: #409EFF;
    letter-spacing: 4px;
    margin-bottom: 16px;
  }

  .kpi-row {
    margin-bottom: 16px;
    overflow: hidden;
  }

  .chart-row {
    margin-bottom: 16px;
  }

  // ============================
  // 1. KPI 骨架屏
  // ============================
  .kpi-skeleton {
    background: #fff;
    border-radius: 4px;
    padding: 14px 16px;
    height: 120px;
    box-sizing: border-box;
    box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.06);
    border-top: 3px solid #e4e7ed;
    display: flex;
    flex-direction: column;
    justify-content: space-between;

    .skel-label {
      width: 60%;
      height: 13px;
      border-radius: 3px;
      background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
      background-size: 200% 100%;
      animation: skeleton-pulse 1.5s ease-in-out infinite;
    }

    .skel-value {
      width: 50%;
      height: 28px;
      border-radius: 4px;
      background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
      background-size: 200% 100%;
      animation: skeleton-pulse 1.5s ease-in-out infinite;
      animation-delay: 0.15s;
    }

    .skel-trend {
      width: 80px;
      height: 40px;
      border-radius: 4px;
      background: linear-gradient(90deg, #f0f0f0 25%, #e8e8e8 50%, #f0f0f0 75%);
      background-size: 200% 100%;
      animation: skeleton-pulse 1.5s ease-in-out infinite;
      animation-delay: 0.3s;
      align-self: flex-end;
      margin-top: -40px;
    }

    .skel-footer {
      display: flex;
      gap: 12px;
    }

    .skel-tag {
      width: 64px;
      height: 12px;
      border-radius: 2px;
      background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
      background-size: 200% 100%;
      animation: skeleton-pulse 1.5s ease-in-out infinite;
      animation-delay: 0.45s;
    }
  }

  @keyframes skeleton-pulse {
    0% {
      background-position: 200% 0;
    }
    100% {
      background-position: -200% 0;
    }
  }

  // ============================
  // 2. KPI 卡片交错入场动画
  // ============================
  .kpi-transition-wrap {
    display: flex;
    flex-wrap: wrap;
    width: calc(100% + 16px);
    margin: 0 -8px;
  }

  .kpi-stagger-item {
    animation: kpi-fade-in-up 0.4s ease-out both;
  }

  // transition-group enter 动画
  .kpi-stagger-enter-active {
    animation: kpi-fade-in-up 0.4s ease-out both;
  }

  .kpi-stagger-enter {
    opacity: 0;
    transform: translateY(20px);
  }

  @keyframes kpi-fade-in-up {
    from {
      opacity: 0;
      transform: translateY(20px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  // ============================
  // 3. 图表区域渐显过渡
  //    子组件内部 v-loading 保持不变，
  //    通过 ::v-deep 为图表内容添加渐显效果
  // ============================
  .chart-row ::v-deep .chart-wrapper {
    .chart-body {
      transition: opacity 0.3s ease;
    }

    .chart {
      animation: chart-fade-in 0.4s ease-out both;
    }
  }

  @keyframes chart-fade-in {
    from {
      opacity: 0;
      transform: translateY(8px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }

  // ============================
  // 4. 整行入场动画
  // ============================
  .row-entrance {
    animation: row-fade-in-up 0.5s ease-out both;
  }

  .row-entrance-1 { animation-delay: 0ms; }
  .row-entrance-2 { animation-delay: 100ms; }
  .row-entrance-3 { animation-delay: 200ms; }
  .row-entrance-4 { animation-delay: 300ms; }
  .row-entrance-5 { animation-delay: 400ms; }

  @keyframes row-fade-in-up {
    from {
      opacity: 0;
      transform: translateY(24px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
}
</style>
