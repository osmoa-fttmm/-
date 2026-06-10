<template>
  <div class="dashboard-main">
    <div class="page-header">
      <el-button type="text" icon="el-icon-arrow-left" @click="goBack">返回看板</el-button>
      <span class="page-title">退货分析</span>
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
      <!-- 退货趋势 -->
      <el-tab-pane label="退货趋势" name="trend">
        <div v-loading="trendLoading" class="tab-content">
          <div v-if="!trendLoading && trendData.length === 0" class="empty-state">
            <i class="el-icon-data-analysis" /><span>暂无数据</span>
          </div>
          <div v-show="trendData.length > 0" ref="trendChart" class="chart" />
        </div>
      </el-tab-pane>

      <!-- 按产品 -->
      <el-tab-pane label="按产品" name="product">
        <el-table
          v-loading="productLoading"
          :data="productList"
          border
          :header-cell-style="{ background: '#f5f7fa' }"
          @sort-change="onProductSortChange"
        >
          <el-table-column type="index" label="#" width="50" align="center" />
          <el-table-column prop="name" label="产品名称" min-width="200" show-overflow-tooltip />
          <el-table-column prop="barCode" label="条码" width="140" />
          <el-table-column prop="returnCount" label="退货数" width="90" align="right" sortable="custom" />
          <el-table-column prop="returnAmount" label="退货金额" width="120" align="right" sortable="custom">
            <template slot-scope="{ row }">¥{{ Number(row.returnAmount).toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}</template>
          </el-table-column>
          <el-table-column prop="salesAmount" label="销售金额" width="120" align="right">
            <template slot-scope="{ row }">¥{{ Number(row.salesAmount).toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}</template>
          </el-table-column>
          <el-table-column prop="returnRate" label="退货率" width="100" align="center">
            <template slot-scope="{ row }">
              <span :class="row.returnRate > 10 ? 'rate-warn' : ''">{{ row.returnRate }}%</span>
            </template>
          </el-table-column>
        </el-table>
        <div class="pagination-bar">
          <el-pagination
            background
            :current-page="productPage"
            :page-sizes="[10, 20, 50]"
            :page-size="productPageSize"
            layout="total, sizes, prev, pager, next"
            :total="productTotal"
            @current-change="onProductPageChange"
            @size-change="onProductSizeChange"
          />
        </div>
      </el-tab-pane>

      <!-- 按门店 -->
      <el-tab-pane label="按门店" name="store">
        <div v-loading="storeLoading" class="tab-content">
          <div v-if="!storeLoading && storeList.length === 0" class="empty-state">
            <i class="el-icon-s-shop" /><span>暂无数据</span>
          </div>
          <div v-show="storeList.length > 0" ref="storeChart" class="chart" />
          <el-table
            v-if="storeList.length > 0"
            :data="storeList"
            border
            size="small"
            :header-cell-style="{ background: '#f5f7fa' }"
            class="store-table"
          >
            <el-table-column type="index" label="#" width="50" align="center" />
            <el-table-column prop="name" label="门店名称" min-width="180" show-overflow-tooltip />
            <el-table-column prop="counterCode" label="编码" width="120" />
            <el-table-column prop="returnCount" label="退货数" width="80" align="right" />
            <el-table-column prop="returnAmount" label="退货金额" width="120" align="right">
              <template slot-scope="{ row }">¥{{ Number(row.returnAmount).toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}</template>
            </el-table-column>
            <el-table-column prop="returnRate" label="退货率" width="100" align="center">
              <template slot-scope="{ row }">
                <span :class="row.returnRate > avgReturnRate ? 'rate-warn' : 'rate-ok'">{{ row.returnRate }}%</span>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </el-tab-pane>

      <!-- 按导购 -->
      <el-tab-pane label="按导购" name="ba">
        <el-table
          v-loading="baLoading"
          :data="baList"
          border
          :header-cell-style="{ background: '#f5f7fa' }"
        >
          <el-table-column type="index" label="#" width="50" align="center" />
          <el-table-column prop="name" label="导购姓名" min-width="120" />
          <el-table-column prop="employeeCode" label="工号" width="120" />
          <el-table-column prop="returnCount" label="退货数" width="90" align="right" />
          <el-table-column prop="returnAmount" label="退货金额" width="120" align="right">
            <template slot-scope="{ row }">¥{{ Number(row.returnAmount).toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}</template>
          </el-table-column>
          <el-table-column prop="salesAmount" label="销售金额" width="120" align="right">
            <template slot-scope="{ row }">¥{{ Number(row.salesAmount).toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}</template>
          </el-table-column>
          <el-table-column prop="returnRate" label="退货率" width="100" align="center">
            <template slot-scope="{ row }">
              <span :class="row.returnRate > 10 ? 'rate-warn' : ''">{{ row.returnRate }}%</span>
            </template>
          </el-table-column>
        </el-table>
        <div class="pagination-bar">
          <el-pagination
            background
            :current-page="baPage"
            :page-sizes="[10, 20, 50]"
            :page-size="baPageSize"
            layout="total, sizes, prev, pager, next"
            :total="baTotal"
            @current-change="onBaPageChange"
            @size-change="onBaSizeChange"
          />
        </div>
      </el-tab-pane>

      <!-- AI 退货洞察 -->
      <el-tab-pane label="AI 退货洞察" name="ai">
        <ai-insight-card
          title="AI 退货洞察"
          :insights="aiInsights"
          :loading="aiLoading"
          :cached-at="aiCachedAt"
          :from-cache="aiFromCache"
          @refresh="loadAiInsight(true)"
        />
      </el-tab-pane>
    </el-tabs>

    <!-- 退货明细（折叠） -->
    <el-card shadow="never" class="detail-card">
      <div class="detail-header" @click="showDetail = !showDetail">
        <i :class="showDetail ? 'el-icon-arrow-down' : 'el-icon-arrow-right'" />
        <span>查看退货明细</span>
      </div>
      <div v-show="showDetail">
        <el-table
          v-loading="detailLoading"
          :data="detailList"
          border
          :header-cell-style="{ background: '#f5f7fa' }"
        >
          <el-table-column prop="orderNo" label="退货单号" min-width="160" show-overflow-tooltip />
          <el-table-column prop="referenceOrderNo" label="原单号" min-width="160" show-overflow-tooltip />
          <el-table-column prop="businessTime" label="退货时间" width="170" />
          <el-table-column prop="amount" label="金额" width="100" align="right">
            <template slot-scope="{ row }">¥{{ Number(row.amount).toFixed(2) }}</template>
          </el-table-column>
          <el-table-column prop="quantity" label="数量" width="80" align="right" />
          <el-table-column prop="salesEmpName" label="导购" width="100" />
          <el-table-column prop="memberName" label="会员" width="100" />
          <el-table-column prop="refundReasonText" label="退货原因" min-width="120" show-overflow-tooltip />
          <el-table-column prop="refundStatus" label="退款状态" width="100" align="center">
            <template slot-scope="{ row }">
              <el-tag :type="row.refundStatus === 'SUCCESS' ? 'success' : 'warning'" size="mini">
                {{ refundStatusMap[row.refundStatus] || row.refundStatus }}
              </el-tag>
            </template>
          </el-table-column>
        </el-table>
        <div class="pagination-bar">
          <el-pagination
            background
            :current-page="detailPage"
            :page-sizes="[10, 20, 50]"
            :page-size="detailPageSize"
            layout="total, sizes, prev, pager, next"
            :total="detailTotal"
            @current-change="onDetailPageChange"
            @size-change="onDetailSizeChange"
          />
        </div>
      </div>
    </el-card>
  </div>
</template>

<script>
import mrzzapi from '@/api/mrzzapi'
import DashboardFilter from './components/DashboardFilter'
import KpiCard from './components/KpiCard'
import AiInsightCard from './components/AiInsightCard'
import echarts from 'echarts'

export default {
  name: 'BingKunDashboardReturns',
  components: { DashboardFilter, KpiCard, AiInsightCard },
  data() {
    return {
      filterParams: {},
      activeTab: 'trend',
      overviewData: {},
      // 趋势
      trendData: [],
      trendLoading: false,
      trendChart: null,
      // 按产品
      productList: [],
      productTotal: 0,
      productPage: 1,
      productPageSize: 10,
      productSortBy: 'returnAmount',
      productSortOrder: 'desc',
      productLoading: false,
      // 按门店
      storeList: [],
      storeLoading: false,
      avgReturnRate: 0,
      storeChart: null,
      // 按导购
      baList: [],
      baTotal: 0,
      baPage: 1,
      baPageSize: 10,
      baLoading: false,
      // AI
      aiInsights: [],
      aiLoading: false,
      aiCachedAt: '',
      aiFromCache: false,
      // 明细
      showDetail: false,
      detailList: [],
      detailTotal: 0,
      detailPage: 1,
      detailPageSize: 10,
      detailLoading: false,
      // Map
      refundStatusMap: {
        SUCCESS: '退款成功',
        PROCESSING: '处理中',
        FAILED: '退款失败',
        SELLERS_RECEIVE: '已收货'
      }
    }
  },
  computed: {
    kpiCards() {
      const d = this.overviewData
      return [
        { label: '退货数量', value: d.returnCount || 0, color: '#F56C6C', isCount: true },
        { label: '退货金额', value: d.returnAmount || 0, color: '#E6A23C', prefix: '¥', yoy: d.amountYoy, mom: d.amountMom },
        { label: '退货率(数量)', value: d.returnRateQty || 0, color: '#909399', isPercent: true },
        { label: '退货率(金额)', value: d.returnRateAmt || 0, color: '#409EFF', isPercent: true },
        { label: '主要原因', value: d.topReason || '-', color: '#7B61FF', isText: true, subText: d.topReasonCount ? d.topReasonCount + '次' : '' }
      ]
    }
  },
  watch: {
    showDetail(val) {
      if (val && this.detailList.length === 0) this.loadDetail()
    }
  },
  mounted() {
    this.$nextTick(() => {
      this.filterParams = this.$refs.filter.getFilterParams()
      this.loadOverview()
      this.loadTrend()
    })
  },
  beforeDestroy() {
    if (this.trendChart) { this.trendChart.dispose(); this.trendChart = null }
    if (this.storeChart) { this.storeChart.dispose(); this.storeChart = null }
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
        case 'trend': this.loadTrend(); break
        case 'product': this.loadByProduct(); break
        case 'store': this.loadByStore(); break
        case 'ba': this.loadByBA(); break
        case 'ai': if (!this.aiInsights.length) this.loadAiInsight(); break
      }
    },
    loadOverview() {
      mrzzapi.bingkunDashboardV2.returnOverview(this.filterParams).then(res => {
        if (res.code === 1) this.overviewData = res.data || {}
      })
    },
    // 趋势
    loadTrend() {
      this.trendLoading = true
      mrzzapi.bingkunDashboardV2.returnTrend(this.filterParams).then(res => {
        if (res.code === 1) {
          this.trendData = res.data || []
          this.$nextTick(() => this.renderTrendChart())
        }
      }).finally(() => { this.trendLoading = false })
    },
    renderTrendChart() {
      if (!this.$refs.trendChart || !this.trendData.length) return
      if (!this.trendChart) this.trendChart = echarts.init(this.$refs.trendChart)

      const periods = this.trendData.map(d => d.period)
      const counts = this.trendData.map(d => d.returnCount)
      const amounts = this.trendData.map(d => d.returnAmount)
      const rates = this.trendData.map(d => d.returnRate)

      this.trendChart.setOption({
        color: ['#F56C6C', '#E6A23C', '#409EFF'],
        tooltip: { trigger: 'axis', axisPointer: { type: 'cross' }},
        legend: { data: ['退货数', '退货金额', '退货率'], bottom: 0 },
        grid: { top: 10, right: 60, bottom: 36, left: 60, containLabel: true },
        xAxis: { type: 'category', data: periods },
        yAxis: [
          { type: 'value', name: '金额', splitLine: { lineStyle: { type: 'dashed', color: '#E4E7ED' }}},
          { type: 'value', name: '退货率(%)', splitLine: { show: false }}
        ],
        series: [
          { name: '退货数', type: 'bar', data: counts, barMaxWidth: 30, itemStyle: { color: '#F56C6C', borderRadius: [3, 3, 0, 0] }},
          { name: '退货金额', type: 'bar', data: amounts, barMaxWidth: 30, itemStyle: { color: '#E6A23C', borderRadius: [3, 3, 0, 0] }},
          { name: '退货率', type: 'line', data: rates, yAxisIndex: 1, smooth: true, lineStyle: { width: 2 }}
        ]
      }, true)
    },
    // 按产品
    loadByProduct() {
      this.productLoading = true
      mrzzapi.bingkunDashboardV2.returnByProduct({
        ...this.filterParams,
        page: this.productPage,
        pageSize: this.productPageSize,
        sortBy: this.productSortBy,
        sortOrder: this.productSortOrder
      }).then(res => {
        if (res.code === 1) {
          this.productList = res.data.list || []
          this.productTotal = res.data.total || 0
        }
      }).finally(() => { this.productLoading = false })
    },
    onProductSortChange({ prop, order }) {
      this.productSortBy = prop || 'returnAmount'
      this.productSortOrder = order === 'ascending' ? 'asc' : 'desc'
      this.productPage = 1
      this.loadByProduct()
    },
    onProductPageChange(page) { this.productPage = page; this.loadByProduct() },
    onProductSizeChange(size) { this.productPageSize = size; this.productPage = 1; this.loadByProduct() },
    // 按门店
    loadByStore() {
      this.storeLoading = true
      mrzzapi.bingkunDashboardV2.returnByStore(this.filterParams).then(res => {
        if (res.code === 1) {
          this.storeList = res.data.list || []
          this.avgReturnRate = res.data.avgRate || 0
          this.$nextTick(() => this.renderStoreChart())
        }
      }).finally(() => { this.storeLoading = false })
    },
    renderStoreChart() {
      if (!this.$refs.storeChart || !this.storeList.length) return
      if (!this.storeChart) this.storeChart = echarts.init(this.$refs.storeChart)

      const top20 = this.storeList.slice(0, 20)
      const names = top20.map(d => d.name)
      const rates = top20.map(d => d.returnRate)
      const avg = this.avgReturnRate

      this.storeChart.setOption({
        tooltip: { trigger: 'axis', formatter: params => params[0].name + '<br/>退货率: ' + params[0].value + '%' },
        grid: { top: 10, right: 20, bottom: 10, left: 20, containLabel: true },
        xAxis: { type: 'value', name: '退货率(%)', splitLine: { lineStyle: { type: 'dashed' }}},
        yAxis: { type: 'category', data: names, inverse: true, axisLabel: { fontSize: 11, formatter: v => v.length > 8 ? v.slice(0, 8) + '..' : v }},
        series: [
          {
            type: 'bar',
            data: rates.map(r => ({
              value: r,
              itemStyle: { color: r > avg ? '#F56C6C' : '#67C23A', borderRadius: [0, 4, 4, 0] }
            })),
            barMaxWidth: 20,
            markLine: {
              silent: true,
              data: [{ xAxis: avg, label: { formatter: '均值 ' + avg + '%', fontSize: 11 }, lineStyle: { type: 'dashed', color: '#E6A23C' }}]
            }
          }
        ]
      }, true)
    },
    // 按导购
    loadByBA() {
      this.baLoading = true
      mrzzapi.bingkunDashboardV2.returnByBA({
        ...this.filterParams,
        page: this.baPage,
        pageSize: this.baPageSize
      }).then(res => {
        if (res.code === 1) {
          this.baList = res.data.list || []
          this.baTotal = res.data.total || 0
        }
      }).finally(() => { this.baLoading = false })
    },
    onBaPageChange(page) { this.baPage = page; this.loadByBA() },
    onBaSizeChange(size) { this.baPageSize = size; this.baPage = 1; this.loadByBA() },
    // AI
    loadAiInsight(forceRefresh) {
      this.aiLoading = true
      const params = { ...this.filterParams }
      if (forceRefresh) params.force_refresh = 1
      mrzzapi.bingkunDashboardV2.aiReturnInsight(params).then(res => {
        if (res.code === 1) {
          this.aiInsights = res.data.insights || []
          this.aiCachedAt = res.data.cached_at || ''
          this.aiFromCache = res.data.fromCache || false
        }
      }).catch(() => {
        this.$message.error('AI 分析请求失败')
      }).finally(() => { this.aiLoading = false })
    },
    // 明细
    loadDetail() {
      this.detailLoading = true
      mrzzapi.bingkunDashboardV2.returnDetail({
        ...this.filterParams,
        page: this.detailPage,
        pageSize: this.detailPageSize
      }).then(res => {
        if (res.code === 1) {
          this.detailList = res.data.list || []
          this.detailTotal = res.data.total || 0
        }
      }).finally(() => { this.detailLoading = false })
    },
    onDetailPageChange(page) { this.detailPage = page; this.loadDetail() },
    onDetailSizeChange(size) { this.detailPageSize = size; this.detailPage = 1; this.loadDetail() }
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

  .tab-content {
    position: relative;
    min-height: 350px;

    .chart { width: 100%; height: 400px; }
  }

  .pagination-bar {
    display: flex;
    justify-content: flex-end;
    margin-top: 16px;
  }

  .store-table { margin-top: 16px; }

  .rate-warn { color: #F56C6C; font-weight: 600; }
  .rate-ok { color: #67C23A; }

  .detail-card {
    margin-top: 16px;

    .detail-header {
      cursor: pointer;
      padding: 8px 0;
      font-size: 14px;
      font-weight: 600;
      color: #409EFF;
      display: flex;
      align-items: center;
      gap: 6px;
      user-select: none;

      &:hover { opacity: 0.8; }
    }
  }

  .empty-state {
    position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%);
    text-align: center; color: #C0C4CC;
    i { font-size: 36px; display: block; margin-bottom: 8px; }
    span { font-size: 13px; }
  }
}
</style>
