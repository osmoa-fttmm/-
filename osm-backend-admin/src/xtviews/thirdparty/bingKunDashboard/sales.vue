<template>
  <div class="dashboard-main">
    <div class="page-header">
      <el-button size="mini" icon="el-icon-back" @click="$router.push('/thirdparty/bingKunDashboard/index')">
        返回概览
      </el-button>
      <span class="page-title-inline">销售分析</span>
      <el-button type="primary" size="mini" icon="el-icon-download" style="margin-left: auto" @click="onExport">
        导出数据
      </el-button>
    </div>

    <!-- 筛选栏 -->
    <dashboard-filter ref="filter" @filter-change="onFilterChange" />

    <!-- 附加筛选：单据类型 -->
    <div class="extra-filter">
      <span class="filter-label">单据类型：</span>
      <el-checkbox-group v-model="docTypes" size="mini" @change="onDocTypeChange">
        <el-checkbox-button label="NS">销售(NS)</el-checkbox-button>
        <el-checkbox-button label="SR">退货(SR)</el-checkbox-button>
        <el-checkbox-button label="PX">积分兑换(PX)</el-checkbox-button>
        <el-checkbox-button label="PR">积分兑换退货(PR)</el-checkbox-button>
      </el-checkbox-group>
    </div>

    <!-- KPI 卡片 -->
    <el-row :gutter="12" class="kpi-row">
      <el-col v-for="(card, idx) in kpiCards" :key="idx" :span="4">
        <kpi-card
          :label="card.label"
          :value="card.value"
          :color="card.color"
          :prefix="card.prefix || ''"
          :is-count="card.isCount"
          :is-percent="card.isPercent"
          :clickable="false"
        />
      </el-col>
    </el-row>

    <!-- Tabs -->
    <el-card shadow="never" class="tab-card">
      <el-tabs v-model="activeTab" @tab-click="onTabChange">
        <!-- Tab 1: 趋势分析 -->
        <el-tab-pane label="趋势分析" name="trend">
          <div v-loading="trendLoading" class="tab-content">
            <div class="chart-controls">
              <el-radio-group v-model="trendGranularity" size="mini" @change="loadTrend">
                <el-radio-button label="day">日</el-radio-button>
                <el-radio-button label="week">周</el-radio-button>
                <el-radio-button label="month">月</el-radio-button>
              </el-radio-group>
            </div>
            <div v-if="trendData.length === 0 && !trendLoading" class="empty-state">
              <i class="el-icon-data-analysis" />
              <span>暂无数据，请调整筛选条件</span>
            </div>
            <div v-show="trendData.length > 0" ref="trendChart" class="chart-area" />
          </div>
        </el-tab-pane>

        <!-- Tab 2: 产品分析 -->
        <el-tab-pane label="产品分析" name="product">
          <div v-loading="productLoading" class="tab-content">
            <el-table
              :data="productData"
              border
              :header-cell-style="{ background: '#f5f7fa' }"
              style="width: 100%"
            >
              <el-table-column type="index" label="排名" width="60" align="center" />
              <el-table-column prop="productName" label="产品名称" min-width="180" />
              <el-table-column prop="quantity" label="销售数量" width="100" align="right">
                <template slot-scope="scope">
                  {{ Number(scope.row.quantity).toLocaleString() }}
                </template>
              </el-table-column>
              <el-table-column prop="amount" label="销售金额" width="130" align="right">
                <template slot-scope="scope">
                  ¥{{ Number(scope.row.amount).toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}
                </template>
              </el-table-column>
              <el-table-column label="销售占比" width="200" align="center">
                <template slot-scope="scope">
                  <div class="progress-cell">
                    <el-progress
                      :percentage="scope.row.percentage || 0"
                      :stroke-width="14"
                      :text-inside="true"
                      :color="'#409EFF'"
                    />
                  </div>
                </template>
              </el-table-column>
            </el-table>
            <div v-if="productTotal > productData.length" class="pagination-wrap">
              <el-pagination
                background
                layout="total, prev, pager, next"
                :total="productTotal"
                :page-size="productPageSize"
                :current-page="productPage"
                @current-change="onProductPageChange"
              />
            </div>
          </div>
        </el-tab-pane>

        <!-- Tab 3: 单据分析 -->
        <el-tab-pane label="单据分析" name="docType">
          <div v-loading="docAnalysisLoading" class="tab-content">
            <div v-if="docAnalysisData.length === 0 && !docAnalysisLoading" class="empty-state">
              <i class="el-icon-document" />
              <span>暂无数据</span>
            </div>
            <div v-show="docAnalysisData.length > 0" ref="docAnalysisChart" class="chart-area" />
          </div>
        </el-tab-pane>
        <!-- Tab 4: 同期对比 -->
        <el-tab-pane label="同期对比" name="compare">
          <div v-loading="compareLoading" class="tab-content">
            <div v-if="!compareLoading && compareData.length === 0" class="empty-state">
              <i class="el-icon-data-analysis" /><span>暂无对比数据</span>
            </div>
            <div v-show="compareData.length > 0" ref="compareChart" class="chart-area" />
          </div>
        </el-tab-pane>

        <!-- Tab 5: 客单价分析 -->
        <el-tab-pane label="客单价分析" name="unitPrice">
          <div v-loading="unitPriceLoading" class="tab-content">
            <div v-if="!unitPriceLoading && unitPriceData.length === 0" class="empty-state">
              <i class="el-icon-s-data" /><span>暂无数据</span>
            </div>
            <div v-show="unitPriceData.length > 0" ref="unitPriceChart" class="chart-area" />
          </div>
        </el-tab-pane>
      </el-tabs>
    </el-card>

    <!-- 底部明细表格（折叠态） -->
    <el-card shadow="never" class="detail-card">
      <div class="detail-header" @click="showDetail = !showDetail">
        <i :class="showDetail ? 'el-icon-arrow-down' : 'el-icon-arrow-right'" />
        <span>查看销售明细</span>
      </div>
      <div v-show="showDetail">
        <el-table
          v-loading="detailLoading"
          :data="detailData"
          border
          :header-cell-style="{ background: '#f5f7fa' }"
          style="width: 100%"
          @row-click="onDetailRowClick"
        >
          <el-table-column prop="counterName" label="消费门店" min-width="160" />
          <el-table-column prop="docNo" label="单据编号" min-width="160" />
          <el-table-column prop="docType" label="单据类型" width="100" align="center">
            <template slot-scope="scope">
              <el-tag :type="docTypeTagMap[scope.row.docType]" size="small">
                {{ docTypeMap[scope.row.docType] || scope.row.docType }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="paymentAmount" label="消费金额" width="120" align="right">
            <template slot-scope="scope">
              ¥{{ Number(scope.row.paymentAmount || scope.row.totalAmount).toFixed(2) }}
            </template>
          </el-table-column>
          <el-table-column prop="docDate" label="消费时间" width="170" align="center" />
          <el-table-column prop="memberCode" label="会员编码" width="120" align="center" />
        </el-table>
        <div class="pagination-wrap">
          <el-pagination
            background
            :current-page="detailPage"
            :page-sizes="[10, 20, 50, 100]"
            :page-size="detailPageSize"
            layout="total, sizes, prev, pager, next, jumper"
            :total="detailTotal"
            @size-change="onDetailSizeChange"
            @current-change="onDetailPageChange"
          />
        </div>
      </div>
    </el-card>

    <!-- 钻取 Drawer -->
    <drill-drawer
      :visible.sync="drawerVisible"
      :title="drawerTitle"
      :columns="drawerColumns"
      :table-data="drawerData"
      :total="drawerTotal"
      :loading="drawerLoading"
      @page-change="onDrawerPageChange"
      @row-click="onDrawerRowClick"
    />
  </div>
</template>

<script>
import mrzzapi from '@/api/mrzzapi'
import echarts from 'echarts'
import DashboardFilter from './components/DashboardFilter'
import KpiCard from './components/KpiCard'
import DrillDrawer from './components/DrillDrawer'
import { openPage } from '@/utils/utils'

const DOC_TYPE_MAP = { NS: '销售', SR: '退货', PX: '积分兑换', PR: '积分兑换退货' }
const DOC_TYPE_TAG = { NS: '', SR: 'danger', PX: 'success', PR: 'warning' }

export default {
  name: 'BingKunDashboardSales',
  components: { DashboardFilter, KpiCard, DrillDrawer },
  data() {
    return {
      filterParams: {},
      docTypes: ['NS', 'SR', 'PX', 'PR'],
      activeTab: 'trend',
      // KPI
      overviewData: {},
      // 趋势
      trendGranularity: 'day',
      trendData: [],
      trendLoading: false,
      trendChart: null,
      // 产品
      productData: [],
      productTotal: 0,
      productPage: 1,
      productPageSize: 20,
      productLoading: false,
      // 单据分析
      docAnalysisData: [],
      docAnalysisLoading: false,
      docAnalysisChart: null,
      // 同期对比
      compareData: [],
      comparePriorData: [],
      compareLoading: false,
      compareChart: null,
      // 客单价分析
      unitPriceData: [],
      unitPriceLoading: false,
      unitPriceChart: null,
      // 明细
      showDetail: false,
      detailData: [],
      detailTotal: 0,
      detailPage: 1,
      detailPageSize: 10,
      detailLoading: false,
      // Drawer
      drawerVisible: false,
      drawerTitle: '',
      drawerColumns: [],
      drawerData: [],
      drawerTotal: 0,
      drawerLoading: false,
      drawerParams: {},
      // Map
      docTypeMap: DOC_TYPE_MAP,
      docTypeTagMap: DOC_TYPE_TAG
    }
  },
  computed: {
    kpiCards() {
      const d = this.overviewData || {}
      return [
        { label: '销售总额', value: d.totalSalesAmount || 0, color: '#409EFF', prefix: '¥' },
        { label: '退货总额', value: d.totalRefundAmount || 0, color: '#F56C6C', prefix: '¥' },
        { label: '净销售额', value: d.netSalesAmount || 0, color: '#67C23A', prefix: '¥' },
        { label: '销售单数', value: d.totalOrderCount || 0, color: '#E6A23C', isCount: true },
        { label: '退货率', value: d.refundRate || 0, color: '#909399', isPercent: true },
        { label: '平均客单价', value: d.avgOrderAmount || 0, color: '#00C1D4', prefix: '¥' }
      ]
    }
  },
  watch: {
    showDetail(val) {
      if (val && this.detailData.length === 0) {
        this.loadDetail()
      }
    }
  },
  created() {
    // 从 URL query 初始化单据类型
    const { docType } = this.$route.query
    if (docType) {
      this.docTypes = [docType]
    }
  },
  mounted() {
    this.$nextTick(() => {
      const params = this.$refs.filter.getFilterParams()
      this.filterParams = params
      this.loadOverview()
      this.loadTrend()
    })
  },
  beforeDestroy() {
    if (this.trendChart) { this.trendChart.dispose(); this.trendChart = null }
    if (this.docAnalysisChart) { this.docAnalysisChart.dispose(); this.docAnalysisChart = null }
    if (this.compareChart) { this.compareChart.dispose(); this.compareChart = null }
    if (this.unitPriceChart) { this.unitPriceChart.dispose(); this.unitPriceChart = null }
  },
  methods: {
    onFilterChange(params) {
      this.filterParams = params
      this.loadOverview()
      this.onTabChange()
    },
    onDocTypeChange() {
      this.loadOverview()
      this.onTabChange()
      if (this.showDetail) {
        this.detailPage = 1
        this.loadDetail()
      }
    },
    getParams(extra = {}) {
      return {
        ...this.filterParams,
        docType: this.docTypes.join(','),
        ...extra
      }
    },
    loadOverview() {
      mrzzapi.bingkunDashboard.overview(this.getParams()).then(res => {
        if (res.code === 1 || res.err === 0) {
          this.overviewData = res.data || {}
        }
      }).catch(err => {
        this.$message.error(err.message || '获取概览数据失败')
      })
    },
    onTabChange() {
      switch (this.activeTab) {
        case 'trend': this.loadTrend(); break
        case 'product': this.loadProducts(); break
        case 'docType': this.loadDocAnalysis(); break
        case 'compare': this.loadCompare(); break
        case 'unitPrice': this.loadUnitPrice(); break
      }
    },
    // 趋势
    loadTrend() {
      this.trendLoading = true
      mrzzapi.bingkunDashboard.salesTrend(this.getParams({ granularity: this.trendGranularity })).then(res => {
        if (res.code === 1 || res.err === 0) {
          this.trendData = res.data || []
          this.$nextTick(() => { this.renderTrendChart() })
        }
      }).catch(err => {
        this.$message.error(err.message || '获取销售趋势失败')
      }).finally(() => { this.trendLoading = false })
    },
    renderTrendChart() {
      if (!this.$refs.trendChart || this.trendData.length === 0) return
      if (!this.trendChart) {
        this.trendChart = echarts.init(this.$refs.trendChart)
        this.trendChart.on('click', params => {
          this.openDrawerForDate(this.trendData[params.dataIndex])
        })
      }
      const dates = this.trendData.map(d => d.date)
      const amounts = this.trendData.map(d => Number(d.amount) || 0)
      const avgPrices = this.trendData.map(d => Number(d.avgOrderAmount) || 0)

      this.trendChart.setOption({
        color: ['#409EFF', '#E6A23C'],
        tooltip: { trigger: 'axis', axisPointer: { type: 'cross' }},
        legend: { data: ['销售额', '客单价'], bottom: 0 },
        grid: { top: 10, right: 60, bottom: 36, left: 60, containLabel: true },
        xAxis: { type: 'category', data: dates },
        yAxis: [
          { type: 'value', name: '销售额(元)', splitLine: { lineStyle: { type: 'dashed', color: '#E4E7ED' }}},
          { type: 'value', name: '客单价(元)', splitLine: { show: false }}
        ],
        series: [
          {
            name: '销售额', type: 'bar', data: amounts, yAxisIndex: 0,
            itemStyle: { color: '#409EFF', borderRadius: [3, 3, 0, 0] }, barMaxWidth: 30
          },
          {
            name: '客单价', type: 'line', data: avgPrices, yAxisIndex: 1,
            smooth: true, lineStyle: { width: 2 }
          }
        ]
      }, true)
    },
    // 产品
    loadProducts() {
      this.productLoading = true
      mrzzapi.bingkunDashboard.productRanking(this.getParams({
        page: this.productPage,
        pageSize: this.productPageSize
      })).then(res => {
        if (res.code === 1 || res.err === 0) {
          const data = res.data || {}
          this.productData = data.list || data || []
          this.productTotal = data.total || this.productData.length
          // 计算百分比
          const maxAmount = Math.max(...this.productData.map(d => Number(d.amount) || 0), 1)
          this.productData.forEach(d => {
            d.percentage = Math.round((Number(d.amount) || 0) / maxAmount * 100)
          })
        }
      }).catch(err => {
        this.$message.error(err.message || '获取产品排名失败')
      }).finally(() => { this.productLoading = false })
    },
    onProductPageChange(page) {
      this.productPage = page
      this.loadProducts()
    },
    // 单据分析
    loadDocAnalysis() {
      this.docAnalysisLoading = true
      mrzzapi.bingkunDashboard.docTypeDistribution(this.getParams()).then(res => {
        if (res.code === 1 || res.err === 0) {
          this.docAnalysisData = res.data || []
          this.$nextTick(() => { this.renderDocAnalysisChart() })
        }
      }).catch(err => {
        this.$message.error(err.message || '获取单据分析失败')
      }).finally(() => { this.docAnalysisLoading = false })
    },
    renderDocAnalysisChart() {
      if (!this.$refs.docAnalysisChart || this.docAnalysisData.length === 0) return
      if (!this.docAnalysisChart) {
        this.docAnalysisChart = echarts.init(this.$refs.docAnalysisChart)
      }
      const colors = { NS: '#409EFF', SR: '#F56C6C', PX: '#67C23A', PR: '#E6A23C' }
      const seriesData = this.docAnalysisData.map(d => ({
        name: DOC_TYPE_MAP[d.docType] || d.docType,
        value: Number(d.count) || 0,
        itemStyle: { color: colors[d.docType] || '#909399' }
      }))

      this.docAnalysisChart.setOption({
        tooltip: { trigger: 'item', formatter: '{b}: {c} ({d}%)' },
        legend: { bottom: 10, textStyle: { fontSize: 12 }},
        series: [{
          type: 'pie',
          radius: ['30%', '60%'],
          center: ['50%', '45%'],
          data: seriesData,
          label: { formatter: '{b}\n{c} ({d}%)', fontSize: 12 }
        }]
      }, true)
    },
    // 明细
    loadDetail() {
      this.detailLoading = true
      mrzzapi.bingkunDashboard.salesDetail(this.getParams({
        page: this.detailPage,
        pageSize: this.detailPageSize
      })).then(res => {
        if (res.code === 1 || res.err === 0) {
          const data = res.data || {}
          this.detailData = data.list || []
          this.detailTotal = data.total || 0
        }
      }).catch(err => {
        this.$message.error(err.message || '获取销售明细失败')
      }).finally(() => { this.detailLoading = false })
    },
    onDetailPageChange(page) {
      this.detailPage = page
      this.loadDetail()
    },
    onDetailSizeChange(size) {
      this.detailPageSize = size
      this.detailPage = 1
      this.loadDetail()
    },
    onDetailRowClick(row) {
      openPage(this, 'thirdparty_bingKunMembers_consumption', null, {
        memberCode: row.memberCode,
        openid: row.openid
      })
    },
    // Drawer
    openDrawerForDate(dateItem) {
      this.drawerTitle = (dateItem.date || '') + ' 销售明细'
      this.drawerColumns = [
        { key: 'counterName', title: '消费门店', minWidth: 160 },
        { key: 'docNo', title: '单据编号', minWidth: 160 },
        { key: 'docType', title: '单据类型', width: 100, formatter: row => DOC_TYPE_MAP[row.docType] || row.docType },
        { key: 'paymentAmount', title: '消费金额', width: 120, align: 'right', formatter: row => '¥' + Number(row.paymentAmount || row.totalAmount).toFixed(2) },
        { key: 'docDate', title: '消费时间', width: 170 },
        { key: 'memberCode', title: '会员编码', width: 120 }
      ]
      this.drawerParams = { ...this.getParams(), focusDate: dateItem.date }
      this.loadDrawerData(1, 10)
      this.drawerVisible = true
    },
    loadDrawerData(page, pageSize) {
      this.drawerLoading = true
      mrzzapi.bingkunDashboard.salesDetail({
        ...this.drawerParams,
        page,
        pageSize
      }).then(res => {
        if (res.code === 1 || res.err === 0) {
          const data = res.data || {}
          this.drawerData = data.list || []
          this.drawerTotal = data.total || 0
        }
      }).catch(err => {
        this.$message.error(err.message || '获取钻取明细失败')
      }).finally(() => { this.drawerLoading = false })
    },
    onDrawerPageChange({ page, pageSize }) {
      this.loadDrawerData(page, pageSize)
    },
    onDrawerRowClick(row) {
      openPage(this, 'thirdparty_bingKunMembers_consumption', null, {
        memberCode: row.memberCode,
        openid: row.openid
      })
    },
    // 同期对比
    loadCompare() {
      this.compareLoading = true
      mrzzapi.bingkunDashboardV2.salesTrend({
        ...this.getParams({ granularity: 'month' }),
        comparePrior: 1
      }).then(res => {
        if (res.code === 1) {
          this.compareData = res.data.current || res.data || []
          this.comparePriorData = res.data.prior || []
          this.$nextTick(() => this.renderCompareChart())
        }
      }).finally(() => { this.compareLoading = false })
    },
    renderCompareChart() {
      if (!this.$refs.compareChart) return
      if (!this.compareChart) this.compareChart = echarts.init(this.$refs.compareChart)

      const current = this.compareData
      const prior = this.comparePriorData
      const labels = current.map(d => d.date || d.period)

      this.compareChart.setOption({
        color: ['#409EFF', '#E6A23C'],
        tooltip: { trigger: 'axis' },
        legend: { data: ['当期', '上期'], bottom: 0 },
        grid: { top: 10, right: 20, bottom: 36, left: 60, containLabel: true },
        xAxis: { type: 'category', data: labels },
        yAxis: { type: 'value', name: '销售额',
          splitLine: { lineStyle: { type: 'dashed', color: '#E4E7ED' }},
          axisLabel: { formatter: v => v >= 10000 ? (v / 10000).toFixed(0) + '万' : v }
        },
        series: [
          { name: '当期', type: 'bar', data: current.map(d => Number(d.amount) || 0), barMaxWidth: 30,
            itemStyle: { borderRadius: [3, 3, 0, 0] }},
          { name: '上期', type: 'line', data: prior.map(d => Number(d.amount) || 0), smooth: true,
            lineStyle: { width: 2, type: 'dashed' }, symbolSize: 6 }
        ]
      }, true)
    },
    // 客单价分析
    loadUnitPrice() {
      this.unitPriceLoading = true
      mrzzapi.bingkunDashboardV2.unitPriceAnalysis(this.getParams()).then(res => {
        if (res.code === 1) {
          this.unitPriceData = res.data || []
          this.$nextTick(() => this.renderUnitPriceChart())
        }
      }).finally(() => { this.unitPriceLoading = false })
    },
    renderUnitPriceChart() {
      if (!this.$refs.unitPriceChart || !this.unitPriceData.length) return
      if (!this.unitPriceChart) this.unitPriceChart = echarts.init(this.$refs.unitPriceChart)

      const data = this.unitPriceData
      // 检测是按时间维度还是按门店/会员维度
      const isTimeDimension = data[0] && (data[0].date || data[0].period)
      const labels = data.map(d => d.date || d.period || d.name || d.storeName || '')
      const avgPrices = data.map(d => Number(d.avgPrice || d.avgOrderAmount) || 0)
      const orderCounts = data.map(d => Number(d.orderCount) || 0)

      this.unitPriceChart.setOption({
        color: ['#409EFF', '#67C23A'],
        tooltip: { trigger: 'axis', axisPointer: { type: 'cross' }},
        legend: { data: ['客单价', '订单数'], bottom: 0 },
        grid: { top: 10, right: 60, bottom: 36, left: 60, containLabel: true },
        xAxis: { type: 'category', data: labels,
          axisLabel: isTimeDimension ? {} : { rotate: 30, fontSize: 11 }},
        yAxis: [
          { type: 'value', name: '客单价(元)', splitLine: { lineStyle: { type: 'dashed', color: '#E4E7ED' }}},
          { type: 'value', name: '订单数', splitLine: { show: false }}
        ],
        series: [
          { name: '客单价', type: 'line', data: avgPrices, smooth: true, lineStyle: { width: 2 },
            areaStyle: { color: new echarts.graphic.LinearGradient(0, 0, 0, 1,
              [{ offset: 0, color: 'rgba(64,158,255,0.15)' }, { offset: 1, color: 'rgba(64,158,255,0.01)' }]) }},
          { name: '订单数', type: 'bar', data: orderCounts, yAxisIndex: 1, barMaxWidth: 25,
            itemStyle: { color: '#67C23A', borderRadius: [3, 3, 0, 0] }}
        ]
      }, true)
    },
    // 导出
    onExport() {
      mrzzapi.bingkunDashboard.exportSales(this.getParams()).then(blob => {
        const { startTime, endTime } = this.filterParams
        const fileName = '秉坤销售分析_' + (startTime || '') + '_' + (endTime || '') + '.xlsx'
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
.dashboard-main {
  padding: 0 14px 20px;

  .page-header {
    display: flex;
    align-items: center;
    margin-bottom: 16px;
    gap: 12px;
  }

  .page-title-inline {
    font-weight: 600;
    font-size: 20px;
    color: #303133;
  }

  .extra-filter {
    display: flex;
    align-items: center;
    margin-bottom: 12px;
    padding: 8px 16px;
    background: #fff;
    border-radius: 4px;
    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.04);

    .filter-label {
      font-size: 13px;
      color: #606266;
      margin-right: 8px;
      white-space: nowrap;
    }
  }

  .kpi-row {
    margin-bottom: 16px;
  }

  .tab-card {
    margin-bottom: 16px;
  }

  .tab-content {
    min-height: 360px;
    position: relative;
  }

  .chart-controls {
    display: flex;
    justify-content: flex-end;
    margin-bottom: 12px;
  }

  .chart-area {
    width: 100%;
    height: 360px;
  }

  .empty-state {
    position: absolute;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    text-align: center;
    color: #C0C4CC;

    i { font-size: 48px; display: block; margin-bottom: 8px; }
    span { font-size: 14px; }
  }

  .progress-cell {
    padding: 0 8px;
  }

  .pagination-wrap {
    display: flex;
    justify-content: flex-end;
    margin-top: 16px;
  }

  .detail-card {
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

      &:hover {
        opacity: 0.8;
      }
    }
  }
}
</style>
