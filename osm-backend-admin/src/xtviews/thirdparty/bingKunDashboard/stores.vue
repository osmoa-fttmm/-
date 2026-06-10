<template>
  <div class="dashboard-main">
    <div class="page-header">
      <el-button size="mini" icon="el-icon-back" @click="$router.push('/thirdparty/bingKunDashboard/index')">
        返回概览
      </el-button>
      <span class="page-title-inline">门店分析</span>
      <el-button type="primary" size="mini" icon="el-icon-download" style="margin-left: auto" @click="onExport">
        导出数据
      </el-button>
    </div>

    <!-- 筛选栏 -->
    <dashboard-filter ref="filter" @filter-change="onFilterChange" />

    <!-- KPI 卡片 -->
    <el-row :gutter="16" class="kpi-row">
      <el-col v-for="(card, idx) in kpiCards" :key="idx" :span="6">
        <kpi-card
          :label="card.label"
          :value="card.value"
          :color="card.color"
          :prefix="card.prefix || ''"
          :suffix="card.suffix || ''"
          :is-count="card.isCount"
          :is-text="card.isText"
          :is-percent="card.isPercent"
          :clickable="false"
        />
      </el-col>
    </el-row>

    <!-- Tabs -->
    <el-card shadow="never" class="tab-card">
      <el-tabs v-model="activeTab" @tab-click="onTabChange">
        <!-- Tab 1: 排名分析 -->
        <el-tab-pane label="排名分析" name="ranking">
          <div v-loading="rankingLoading" class="tab-content">
            <el-table
              :data="rankingData"
              border
              :header-cell-style="{ background: '#f5f7fa' }"
              style="width: 100%"
              :default-sort="{ prop: 'amount', order: 'descending' }"
              class="ranking-table"
              @sort-change="onSortChange"
              @row-click="onRankingRowClick"
            >
              <el-table-column type="index" label="排名" width="60" align="center">
                <template slot-scope="scope">
                  <span :class="['rank-badge', scope.$index < 3 ? 'rank-top' : '']">
                    {{ scope.$index + 1 + (rankingPage - 1) * rankingPageSize }}
                  </span>
                </template>
              </el-table-column>
              <el-table-column prop="storeName" label="门店名称" min-width="160" fixed="left">
                <template slot-scope="scope">
                  <span class="store-name-link">{{ scope.row.storeName || scope.row.counterName }}</span>
                </template>
              </el-table-column>
              <el-table-column prop="counterCode" label="门店编码" width="120" align="center" />
              <el-table-column prop="amount" label="销售额" width="200" align="right" sortable="custom">
                <template slot-scope="scope">
                  <div class="amount-cell">
                    <span class="amount-value">¥{{ Number(scope.row.amount).toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}</span>
                    <el-progress
                      :percentage="getProgressPercent(scope.row.amount)"
                      :stroke-width="8"
                      :show-text="false"
                      :color="'#409EFF'"
                      class="amount-progress"
                    />
                  </div>
                </template>
              </el-table-column>
              <el-table-column prop="orderCount" label="订单数" width="100" align="right" sortable="custom">
                <template slot-scope="scope">
                  {{ Number(scope.row.orderCount).toLocaleString() }}
                </template>
              </el-table-column>
              <el-table-column prop="avgOrderAmount" label="客单价" width="110" align="right" sortable="custom">
                <template slot-scope="scope">
                  ¥{{ Number(scope.row.avgOrderAmount).toFixed(2) }}
                </template>
              </el-table-column>
              <el-table-column prop="memberCount" label="会员数" width="100" align="right" sortable="custom">
                <template slot-scope="scope">
                  {{ Number(scope.row.memberCount).toLocaleString() }}
                </template>
              </el-table-column>
              <el-table-column prop="newMemberCount" label="新增会员" width="100" align="right">
                <template slot-scope="scope">
                  {{ scope.row.newMemberCount != null ? Number(scope.row.newMemberCount).toLocaleString() : '-' }}
                </template>
              </el-table-column>
            </el-table>
            <div class="pagination-wrap">
              <el-pagination
                background
                :current-page="rankingPage"
                :page-sizes="[10, 20, 50]"
                :page-size="rankingPageSize"
                layout="total, sizes, prev, pager, next, jumper"
                :total="rankingTotal"
                @size-change="onRankingSizeChange"
                @current-change="onRankingPageChange"
              />
            </div>
          </div>
        </el-tab-pane>

        <!-- Tab 2: 对比分析 -->
        <el-tab-pane label="对比分析" name="compare">
          <div class="tab-content">
            <store-radar
              :chart-data="radarData"
              :loading="radarLoading"
              :store-options="radarStoreOptions"
            />
          </div>
        </el-tab-pane>

        <!-- Tab 3: 产品结构 -->
        <el-tab-pane label="产品结构" name="productStructure">
          <div v-loading="productStructLoading" class="tab-content">
            <div v-if="productStructData.length === 0 && !productStructLoading" class="empty-state">
              <i class="el-icon-goods" />
              <span>暂无数据</span>
            </div>
            <div v-show="productStructData.length > 0" ref="productStructChart" class="chart-area" />
          </div>
        </el-tab-pane>

        <!-- Tab 4: 区域分析 -->
        <el-tab-pane label="区域分析" name="region">
          <div v-loading="regionLoading" class="tab-content">
            <el-table
              :data="regionData"
              border
              :header-cell-style="{ background: '#f5f7fa' }"
              style="width: 100%"
              row-key="id"
              :tree-props="{ children: 'children', hasChildren: 'hasChildren' }"
              default-expand-all
            >
              <el-table-column prop="name" label="区域名称" min-width="200" />
              <el-table-column prop="storeCount" label="门店数" width="100" align="right">
                <template slot-scope="scope">
                  {{ Number(scope.row.storeCount).toLocaleString() }}
                </template>
              </el-table-column>
              <el-table-column prop="totalAmount" label="销售总额" width="140" align="right">
                <template slot-scope="scope">
                  ¥{{ Number(scope.row.totalAmount).toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}
                </template>
              </el-table-column>
              <el-table-column prop="orderCount" label="订单数" width="100" align="right">
                <template slot-scope="scope">
                  {{ Number(scope.row.orderCount).toLocaleString() }}
                </template>
              </el-table-column>
              <el-table-column prop="avgOrderAmount" label="客单价" width="110" align="right">
                <template slot-scope="scope">
                  ¥{{ Number(scope.row.avgOrderAmount).toFixed(2) }}
                </template>
              </el-table-column>
            </el-table>
          </div>
        </el-tab-pane>

        <!-- Tab 5: 门店趋势 -->
        <el-tab-pane label="门店趋势" name="storeTrend">
          <div class="tab-content">
            <div class="store-trend-filter">
              <span class="filter-label">选择门店：</span>
              <el-select
                v-model="trendStoreId"
                size="mini"
                filterable
                remote
                clearable
                reserve-keyword
                placeholder="输入门店关键字"
                :remote-method="remoteTrendStore"
                :loading="trendStoreSearching"
                style="width: 260px"
                @change="loadStoreTrend"
              >
                <el-option v-for="s in trendStoreOptions" :key="s.id" :label="s.name" :value="s.id" />
              </el-select>
            </div>
            <div v-loading="storeTrendLoading" style="position: relative; min-height: 360px">
              <div v-if="!storeTrendLoading && storeTrendSeries.length === 0" class="empty-state">
                <i class="el-icon-s-data" /><span>请选择门店查看趋势</span>
              </div>
              <div v-show="storeTrendSeries.length > 0" ref="storeTrendChart" class="chart-area" />
            </div>
          </div>
        </el-tab-pane>

        <!-- Tab 6: 地域分布 -->
        <el-tab-pane label="地域分布" name="geo">
          <div v-loading="geoLoading" class="tab-content">
            <div v-if="!geoLoading && geoData.length === 0" class="empty-state">
              <i class="el-icon-location" /><span>暂无地域数据</span>
            </div>
            <div v-show="geoData.length > 0" ref="geoChart" class="chart-area" />
            <el-table
              v-if="geoData.length > 0"
              :data="geoData"
              border
              size="small"
              :header-cell-style="{ background: '#f5f7fa' }"
              style="margin-top: 16px"
            >
              <el-table-column type="index" label="#" width="50" align="center" />
              <el-table-column prop="province" label="省份" min-width="120" />
              <el-table-column prop="memberCount" label="会员数" width="100" align="right">
                <template slot-scope="{ row }">{{ Number(row.memberCount).toLocaleString() }}</template>
              </el-table-column>
              <el-table-column prop="memberRatio" label="会员占比" width="100" align="center">
                <template slot-scope="{ row }">{{ row.memberRatio }}%</template>
              </el-table-column>
              <el-table-column prop="totalSales" label="销售额" width="140" align="right">
                <template slot-scope="{ row }">¥{{ Number(row.totalSales).toLocaleString('zh-CN', { minimumFractionDigits: 2 }) }}</template>
              </el-table-column>
              <el-table-column prop="salesRatio" label="销售占比" width="100" align="center">
                <template slot-scope="{ row }">{{ row.salesRatio }}%</template>
              </el-table-column>
            </el-table>
          </div>
        </el-tab-pane>
      </el-tabs>
    </el-card>
  </div>
</template>

<script>
import mrzzapi from '@/api/mrzzapi'
import echarts from 'echarts'
import subapi from '@/api/subapi'
import DashboardFilter from './components/DashboardFilter'
import KpiCard from './components/KpiCard'
import StoreRadar from './components/StoreRadar'
import { openPage } from '@/utils/utils'

export default {
  name: 'BingKunDashboardStores',
  components: { DashboardFilter, KpiCard, StoreRadar },
  data() {
    return {
      filterParams: {},
      activeTab: 'ranking',
      // 排名
      rankingData: [],
      rankingTotal: 0,
      rankingPage: 1,
      rankingPageSize: 20,
      rankingLoading: false,
      rankingSortBy: 'amount',
      rankingSortOrder: 'desc',
      maxAmount: 1,
      // 对比（雷达图）
      radarData: [],
      radarStoreOptions: [],
      radarLoading: false,
      // 产品结构
      productStructData: [],
      productStructLoading: false,
      productStructChart: null,
      // 区域
      regionData: [],
      regionLoading: false,
      // 门店趋势
      trendStoreId: '',
      trendStoreOptions: [],
      trendStoreSearching: false,
      storeTrendSeries: [],
      storeTrendLoading: false,
      storeTrendChart: null,
      // 地域分布
      geoData: [],
      geoLoading: false,
      geoChart: null
    }
  },
  computed: {
    kpiCards() {
      const list = this.rankingData || []
      const total = this.rankingTotal || list.length
      const amounts = list.map(d => Number(d.amount) || 0)
      const sumAmount = amounts.reduce((a, b) => a + b, 0)
      const avg = total > 0 ? sumAmount / total : 0
      const topStore = list.length > 0 ? (list[0].storeName || list[0].counterName || '-') : '-'
      return [
        { label: '活跃门店数', value: total, color: '#409EFF', isCount: true },
        { label: '门店平均销售额', value: avg, color: '#67C23A', prefix: '¥' },
        { label: '最高销售门店', value: topStore, color: '#E6A23C', isText: true },
        { label: '差异系数', value: this.calcCV(amounts), color: '#F56C6C', isPercent: true }
      ]
    }
  },
  mounted() {
    this.$nextTick(() => {
      const params = this.$refs.filter.getFilterParams()
      this.filterParams = params
      this.onTabChange()
    })
  },
  beforeDestroy() {
    if (this.productStructChart) { this.productStructChart.dispose() }
    if (this.storeTrendChart) { this.storeTrendChart.dispose() }
    if (this.geoChart) { this.geoChart.dispose() }
  },
  methods: {
    onFilterChange(params) {
      this.filterParams = params
      this.onTabChange()
    },
    calcCV(amounts) {
      if (amounts.length < 2) return 0
      const mean = amounts.reduce((a, b) => a + b, 0) / amounts.length
      if (mean === 0) return 0
      const variance = amounts.reduce((sum, v) => sum + Math.pow(v - mean, 2), 0) / amounts.length
      return Number(((Math.sqrt(variance) / mean) * 100).toFixed(1))
    },
    onTabChange() {
      switch (this.activeTab) {
        case 'ranking': this.loadRanking(); break
        case 'compare': this.loadRadarData(); break
        case 'productStructure': this.loadProductStructure(); break
        case 'region': this.loadRegion(); break
        case 'storeTrend': break // triggered by store selection
        case 'geo': this.loadGeo(); break
      }
    },
    // 排名
    loadRanking() {
      this.rankingLoading = true
      mrzzapi.bingkunDashboard.storeRanking({
        ...this.filterParams,
        page: this.rankingPage,
        pageSize: this.rankingPageSize,
        sortBy: this.rankingSortBy,
        sortOrder: this.rankingSortOrder
      }).then(res => {
        if (res.code === 1 || res.err === 0) {
          const data = res.data || {}
          this.rankingData = data.list || data || []
          this.rankingTotal = data.total || this.rankingData.length
          this.maxAmount = Math.max(...this.rankingData.map(d => Number(d.amount) || 0), 1)
        }
      }).catch(err => {
        this.$message.error(err.message || '获取门店排名失败')
      }).finally(() => { this.rankingLoading = false })
    },
    getProgressPercent(amount) {
      return Math.round((Number(amount) / this.maxAmount) * 100)
    },
    onSortChange({ prop, order }) {
      this.rankingSortBy = prop || 'amount'
      this.rankingSortOrder = order === 'ascending' ? 'asc' : 'desc'
      this.rankingPage = 1
      this.loadRanking()
    },
    onRankingPageChange(page) {
      this.rankingPage = page
      this.loadRanking()
    },
    onRankingSizeChange(size) {
      this.rankingPageSize = size
      this.rankingPage = 1
      this.loadRanking()
    },
    onRankingRowClick(row) {
      // 跳转到已有的秉坤销量管理页面
      openPage(this, 'thirdparty_bingKunSales_index', null, {
        departmentList: row.counterCode || row.storeId
      })
    },
    // 雷达图对比
    loadRadarData() {
      this.radarLoading = true
      mrzzapi.bingkunDashboard.storeRanking({
        ...this.filterParams,
        limit: 50,
        pageSize: 50
      }).then(res => {
        if (res.code === 1 || res.err === 0) {
          const data = res.data || {}
          this.radarData = data.list || data || []
          this.radarStoreOptions = this.radarData.map(d => ({
            counterCode: d.counterCode,
            storeName: d.storeName || d.counterName || d.counterCode
          }))
        }
      }).catch(err => {
        this.$message.error(err.message || '获取雷达对比数据失败')
      }).finally(() => { this.radarLoading = false })
    },
    // 产品结构
    loadProductStructure() {
      this.productStructLoading = true
      mrzzapi.bingkunDashboard.storeRanking({
        ...this.filterParams,
        limit: 10,
        includeProductStructure: true
      }).then(res => {
        if (res.code === 1 || res.err === 0) {
          this.productStructData = res.data || []
          if (Array.isArray(this.productStructData) && this.productStructData.length > 0) {
            this.$nextTick(() => { this.renderProductStructChart() })
          } else if (this.productStructData.list) {
            this.productStructData = this.productStructData.list
            this.$nextTick(() => { this.renderProductStructChart() })
          }
        }
      }).catch(err => {
        this.$message.error(err.message || '获取产品结构数据失败')
      }).finally(() => { this.productStructLoading = false })
    },
    renderProductStructChart() {
      if (!this.$refs.productStructChart) return
      const data = Array.isArray(this.productStructData) ? this.productStructData : []
      if (data.length === 0) return
      if (!this.productStructChart) {
        this.productStructChart = echarts.init(this.$refs.productStructChart)
      }
      const storeNames = data.map(d => d.storeName || d.counterName || '')
      const starProducts = data.map(d => Number(d.salesOfStarProducts) || 0)
      const newProducts = data.map(d => Number(d.newProductSalesAmount) || 0)
      const otherProducts = data.map(d => {
        const total = Number(d.amount) || 0
        return Math.max(total - (Number(d.salesOfStarProducts) || 0) - (Number(d.newProductSalesAmount) || 0), 0)
      })

      this.productStructChart.setOption({
        color: ['#409EFF', '#67C23A', '#E6A23C'],
        tooltip: {
          trigger: 'axis',
          axisPointer: { type: 'shadow' },
          formatter: params => {
            let tip = params[0].name + '<br/>'
            params.forEach(p => {
              tip += p.marker + p.seriesName + ': ¥' + Number(p.value).toLocaleString('zh-CN', { minimumFractionDigits: 2 }) + '<br/>'
            })
            return tip
          }
        },
        legend: { data: ['明星品', '新品', '其他'], bottom: 0 },
        grid: { top: 10, right: 20, bottom: 36, left: 20, containLabel: true },
        xAxis: {
          type: 'category',
          data: storeNames,
          axisLabel: { rotate: 30, fontSize: 11 }
        },
        yAxis: {
          type: 'value',
          axisLabel: {
            formatter: val => {
              if (val >= 10000) return (val / 10000).toFixed(0) + '万'
              return val
            }
          },
          splitLine: { lineStyle: { type: 'dashed', color: '#E4E7ED' }}
        },
        series: [
          { name: '明星品', type: 'bar', stack: 'total', data: starProducts, barMaxWidth: 35 },
          { name: '新品', type: 'bar', stack: 'total', data: newProducts },
          { name: '其他', type: 'bar', stack: 'total', data: otherProducts,
            itemStyle: { borderRadius: [3, 3, 0, 0] }}
        ]
      }, true)
    },
    // 区域分析
    loadRegion() {
      this.regionLoading = true
      mrzzapi.bingkunDashboard.storeDetail({
        ...this.filterParams,
        type: 'region'
      }).then(res => {
        if (res.code === 1 || res.err === 0) {
          this.regionData = res.data || []
        }
      }).catch(err => {
        this.$message.error(err.message || '获取区域分析数据失败')
      }).finally(() => { this.regionLoading = false })
    },
    // 门店趋势：搜索门店
    remoteTrendStore(name) {
      if (!name) { this.trendStoreOptions = []; return }
      this.trendStoreSearching = true
      subapi._w.activityManage
        .getStoreList({ currpage: 1, name, pagesize: 50 })
        .then(res => {
          if (res.err === 0) this.trendStoreOptions = res.data.list || []
        })
        .finally(() => { this.trendStoreSearching = false })
    },
    loadStoreTrend() {
      if (!this.trendStoreId) { this.storeTrendSeries = []; return }
      this.storeTrendLoading = true
      mrzzapi.bingkunDashboardV2.storeTrend({ ...this.filterParams, storeId: this.trendStoreId }).then(res => {
        if (res.code === 1) {
          const storeTrend = res.data.storeTrend || []
          const avgTrend = res.data.avgTrend || []
          this.storeTrendSeries = storeTrend.length > 0 || avgTrend.length > 0 ? [storeTrend, avgTrend] : []
          this.$nextTick(() => this.renderStoreTrendChart(res.data.storeName || ''))
        }
      }).finally(() => { this.storeTrendLoading = false })
    },
    renderStoreTrendChart(storeName) {
      if (!this.$refs.storeTrendChart || this.storeTrendSeries.length === 0) return
      if (!this.storeTrendChart) this.storeTrendChart = echarts.init(this.$refs.storeTrendChart)

      const storeTrend = this.storeTrendSeries[0] || []
      const avgTrend = this.storeTrendSeries[1] || []
      const periods = (avgTrend.length > storeTrend.length ? avgTrend : storeTrend).map(d => d.period)
      const storeMap = {}; storeTrend.forEach(d => { storeMap[d.period] = Number(d.amount) || 0 })
      const avgMap = {}; avgTrend.forEach(d => { avgMap[d.period] = Number(d.avgAmount) || 0 })

      this.storeTrendChart.setOption({
        color: ['#409EFF', '#E6A23C'],
        tooltip: { trigger: 'axis' },
        legend: { data: [storeName || '当前门店', '连锁均值'], bottom: 0 },
        grid: { top: 10, right: 20, bottom: 36, left: 20, containLabel: true },
        xAxis: { type: 'category', data: periods },
        yAxis: { type: 'value', splitLine: { lineStyle: { type: 'dashed', color: '#E4E7ED' }},
          axisLabel: { formatter: v => v >= 10000 ? (v / 10000).toFixed(0) + '万' : v }},
        series: [
          { name: storeName || '当前门店', type: 'line', data: periods.map(p => storeMap[p] || 0), smooth: true, lineStyle: { width: 2 }},
          { name: '连锁均值', type: 'line', data: periods.map(p => avgMap[p] || 0), smooth: true, lineStyle: { width: 2, type: 'dashed' }}
        ]
      }, true)
    },
    // 地域分布
    loadGeo() {
      this.geoLoading = true
      mrzzapi.bingkunDashboardV2.geoDistribution(this.filterParams).then(res => {
        if (res.code === 1) {
          this.geoData = res.data.list || []
          this.$nextTick(() => this.renderGeoChart())
        }
      }).catch(err => {
        this.$message.error(err.message || '获取地域分布失败')
      }).finally(() => { this.geoLoading = false })
    },
    renderGeoChart() {
      if (!this.$refs.geoChart || !this.geoData.length) return
      if (!this.geoChart) this.geoChart = echarts.init(this.$refs.geoChart)

      const top15 = this.geoData.slice(0, 15)
      const names = top15.map(d => d.province)
      const sales = top15.map(d => Number(d.totalSales) || 0)
      const members = top15.map(d => d.memberCount || 0)

      this.geoChart.setOption({
        color: ['#409EFF', '#67C23A'],
        tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' }},
        legend: { data: ['销售额', '会员数'], bottom: 0 },
        grid: { top: 10, right: 60, bottom: 36, left: 20, containLabel: true },
        xAxis: { type: 'category', data: names, axisLabel: { rotate: 30, fontSize: 11 }},
        yAxis: [
          { type: 'value', name: '销售额', splitLine: { lineStyle: { type: 'dashed' }},
            axisLabel: { formatter: v => v >= 10000 ? (v / 10000).toFixed(0) + '万' : v }},
          { type: 'value', name: '会员数', splitLine: { show: false }}
        ],
        series: [
          { name: '销售额', type: 'bar', data: sales, barMaxWidth: 30, itemStyle: { borderRadius: [3, 3, 0, 0] }},
          { name: '会员数', type: 'line', data: members, yAxisIndex: 1, smooth: true, lineStyle: { width: 2 }}
        ]
      }, true)
    },
    // 导出
    onExport() {
      mrzzapi.bingkunDashboard.exportStores(this.filterParams).then(blob => {
        const { startTime, endTime } = this.filterParams
        const fileName = '秉坤门店分析_' + (startTime || '') + '_' + (endTime || '') + '.xlsx'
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

  .kpi-row {
    margin-bottom: 16px;
  }

  .tab-card {
    margin-bottom: 16px;
  }

  .tab-content {
    min-height: 400px;
    position: relative;
  }

  .chart-area {
    width: 100%;
    height: 400px;
  }

  .pagination-wrap {
    display: flex;
    justify-content: flex-end;
    margin-top: 16px;
  }

  .ranking-table {
    cursor: pointer;

    .rank-badge {
      display: inline-block;
      width: 24px;
      height: 24px;
      line-height: 24px;
      text-align: center;
      border-radius: 50%;
      font-size: 12px;
      font-weight: 600;
      color: #606266;
      background: #f4f4f5;

      &.rank-top {
        background: #409EFF;
        color: #fff;
      }
    }

    .store-name-link {
      color: #409EFF;
      cursor: pointer;

      &:hover {
        text-decoration: underline;
      }
    }

    .amount-cell {
      display: flex;
      flex-direction: column;
      gap: 4px;

      .amount-value {
        font-weight: 500;
      }

      .amount-progress {
        width: 100%;
      }
    }
  }

  .store-trend-filter {
    display: flex;
    align-items: center;
    margin-bottom: 16px;

    .filter-label {
      font-size: 13px;
      color: #606266;
      white-space: nowrap;
      margin-right: 8px;
    }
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
}
</style>
