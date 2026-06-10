<template>
  <div class="dashboard-main">
    <div class="page-header">
      <el-button size="mini" icon="el-icon-back" @click="$router.push('/thirdparty/bingKunDashboard/index')">
        返回概览
      </el-button>
      <span class="page-title-inline">会员分析</span>
      <el-button type="primary" size="mini" icon="el-icon-download" style="margin-left: auto" @click="onExport">
        导出数据
      </el-button>
    </div>

    <!-- 筛选栏 -->
    <dashboard-filter ref="filter" @filter-change="onFilterChange" />

    <!-- KPI 卡片 -->
    <el-row :gutter="12" class="kpi-row">
      <el-col v-for="(card, idx) in kpiCards" :key="idx" :span="5">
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
        <!-- Tab 1: 增长分析 -->
        <el-tab-pane label="增长分析" name="growth">
          <div v-loading="growthLoading" class="tab-content">
            <div v-if="growthData.length === 0 && !growthLoading" class="empty-state">
              <i class="el-icon-user" />
              <span>暂无数据</span>
            </div>
            <div v-show="growthData.length > 0" ref="growthChart" class="chart-area" />
            <!-- 门店归属 Treemap -->
            <div v-if="treemapData.length > 0" class="treemap-section">
              <div class="section-title">会员门店归属分布</div>
              <div ref="treemapChart" class="chart-area" />
            </div>
          </div>
        </el-tab-pane>

        <!-- Tab 2: 积分分析 -->
        <el-tab-pane label="积分分析" name="points">
          <div v-loading="pointsLoading" class="tab-content">
            <div v-if="pointsData.length === 0 && !pointsLoading" class="empty-state">
              <i class="el-icon-coin" />
              <span>暂无数据</span>
            </div>
            <div v-show="pointsData.length > 0" ref="pointsChart" class="chart-area" />
            <!-- 积分门店分布 -->
            <div v-if="storePointsData.length > 0" class="section-wrap">
              <div class="section-title">积分门店分布 TOP 15</div>
              <div ref="storePointsChart" class="chart-area" />
            </div>
          </div>
        </el-tab-pane>

        <!-- Tab 3: 消费分析 -->
        <el-tab-pane label="消费分析" name="consumption">
          <div class="tab-content">
            <el-row :gutter="16">
              <el-col :span="12">
                <member-funnel
                  :chart-data="funnelData"
                  :loading="funnelLoading"
                  @chart-click="onFunnelClick"
                />
              </el-col>
              <el-col :span="12">
                <div class="chart-wrapper">
                  <div class="chart-header">
                    <span class="chart-title">消费频次分布</span>
                  </div>
                  <div v-loading="freqLoading" class="chart-body-inner">
                    <div v-if="freqData.length === 0 && !freqLoading" class="empty-state">
                      <i class="el-icon-s-data" />
                      <span>暂无数据</span>
                    </div>
                    <div v-show="freqData.length > 0" ref="freqChart" class="chart-inner" />
                  </div>
                </div>
              </el-col>
            </el-row>
          </div>
        </el-tab-pane>

        <!-- Tab 4: RFM 分析 -->
        <el-tab-pane label="RFM 分析" name="rfm">
          <div class="tab-content">
            <rfm-scatter
              :segments="rfmSegments"
              :total="rfmTotal"
              :loading="rfmLoading"
            />
          </div>
        </el-tab-pane>

        <!-- Tab 5: 优惠券分析 -->
        <el-tab-pane label="优惠券分析" name="coupon">
          <div v-loading="couponLoading" class="tab-content">
            <template v-if="couponData.totalCoupons > 0">
              <el-row :gutter="16">
                <el-col :span="8">
                  <div ref="couponPieChart" class="chart-area" style="height: 300px" />
                </el-col>
                <el-col :span="16">
                  <div class="coupon-summary">
                    <div class="summary-item">总优惠券: <b>{{ couponData.totalCoupons }}</b></div>
                    <div class="summary-item">核销率: <b>{{ couponData.verifyRate }}%</b></div>
                    <div class="summary-item">已核销: <b>{{ couponData.verified }}</b></div>
                    <div class="summary-item">已过期: <b>{{ couponData.overdue }}</b></div>
                  </div>
                  <el-table :data="couponData.byType || []" border size="small" :header-cell-style="{ background: '#f5f7fa' }">
                    <el-table-column prop="type" label="类型" width="120">
                      <template slot-scope="{ row }">{{ couponTypeMap[row.type] || row.type }}</template>
                    </el-table-column>
                    <el-table-column prop="total" label="总数" width="80" align="right" />
                    <el-table-column prop="verified" label="已核销" width="80" align="right" />
                    <el-table-column prop="verifyRate" label="核销率" width="90" align="center">
                      <template slot-scope="{ row }">{{ row.verifyRate }}%</template>
                    </el-table-column>
                  </el-table>
                </el-col>
              </el-row>
            </template>
            <div v-else-if="!couponLoading" class="empty-state">
              <i class="el-icon-present" /><span>暂无优惠券数据</span>
            </div>
          </div>
        </el-tab-pane>

        <!-- Tab 6: 消费时段 -->
        <el-tab-pane label="消费时段" name="timePattern">
          <div v-loading="timePatternLoading" class="tab-content">
            <div v-if="!timePatternLoading && timePatternData.length === 0" class="empty-state">
              <i class="el-icon-time" /><span>暂无消费时段数据</span>
            </div>
            <div v-show="timePatternData.length > 0" ref="timePatternChart" class="chart-area" style="height: 380px" />
          </div>
        </el-tab-pane>

        <!-- Tab 7: AI 会员洞察 -->
        <el-tab-pane label="AI 会员洞察" name="ai">
          <ai-insight-card
            title="AI 会员洞察"
            :insights="aiInsights"
            :loading="aiLoading"
            :cached-at="aiCachedAt"
            :from-cache="aiFromCache"
            @refresh="loadAiInsight(true)"
          />
        </el-tab-pane>
      </el-tabs>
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
import MemberFunnel from './components/MemberFunnel'
import DrillDrawer from './components/DrillDrawer'
import RFMScatter from './components/RFMScatter'
import AiInsightCard from './components/AiInsightCard'
import { openPage } from '@/utils/utils'

export default {
  name: 'BingKunDashboardMembers',
  components: { DashboardFilter, KpiCard, MemberFunnel, DrillDrawer, 'rfm-scatter': RFMScatter, AiInsightCard },
  data() {
    return {
      filterParams: {},
      activeTab: 'growth',
      overviewData: {},
      // 增长
      growthData: [],
      growthLoading: false,
      growthChart: null,
      treemapData: [],
      treemapChart: null,
      // 积分
      pointsData: [],
      pointsLoading: false,
      pointsChart: null,
      storePointsData: [],
      storePointsChart: null,
      // 漏斗
      funnelData: [],
      funnelLoading: false,
      // 频次
      freqData: [],
      freqLoading: false,
      freqChart: null,
      // RFM
      rfmSegments: [],
      rfmTotal: 0,
      rfmLoading: false,
      // 优惠券
      couponData: {},
      couponLoading: false,
      couponPieChart: null,
      couponTypeMap: { GIFT: '赠送券', CONSUME: '消费券', NURSE: '护理券' },
      // 消费时段
      timePatternData: [],
      timePatternDayNames: [],
      timePatternHourNames: [],
      timePatternLoading: false,
      timePatternChart: null,
      // AI
      aiInsights: [],
      aiLoading: false,
      aiCachedAt: '',
      aiFromCache: false,
      // Drawer
      drawerVisible: false,
      drawerTitle: '',
      drawerColumns: [],
      drawerData: [],
      drawerTotal: 0,
      drawerLoading: false,
      drawerParams: {}
    }
  },
  computed: {
    kpiCards() {
      const d = this.overviewData || {}
      return [
        { label: '会员总数', value: d.totalMemberCount || 0, color: '#409EFF', isCount: true },
        { label: '期间新增', value: d.newMemberCount || 0, color: '#67C23A', isCount: true, yoy: d.newMemberYoy, mom: d.newMemberMom },
        { label: '活跃会员', value: d.activeMemberCount || 0, color: '#E6A23C', isCount: true },
        { label: '会员消费', value: d.memberSales || 0, color: '#F56C6C', prefix: '¥' },
        { label: '会员均价', value: d.memberAvgPrice || 0, color: '#00C1D4', prefix: '¥' }
      ]
    }
  },
  created() {
    const { tab } = this.$route.query
    if (tab === 'points') {
      this.activeTab = 'points'
    }
  },
  mounted() {
    this.$nextTick(() => {
      const params = this.$refs.filter.getFilterParams()
      this.filterParams = params
      this.loadOverview()
      this.onTabChange()
    })
  },
  beforeDestroy() {
    if (this.growthChart) { this.growthChart.dispose() }
    if (this.treemapChart) { this.treemapChart.dispose() }
    if (this.pointsChart) { this.pointsChart.dispose() }
    if (this.storePointsChart) { this.storePointsChart.dispose() }
    if (this.freqChart) { this.freqChart.dispose() }
    if (this.couponPieChart) { this.couponPieChart.dispose() }
    if (this.timePatternChart) { this.timePatternChart.dispose() }
  },
  methods: {
    onFilterChange(params) {
      this.filterParams = params
      this.loadOverview()
      this.onTabChange()
    },
    loadOverview() {
      mrzzapi.bingkunDashboardV2.memberOverview(this.filterParams).then(res => {
        if (res.code === 1) {
          this.overviewData = res.data || {}
        }
      }).catch(err => {
        this.$message.error(err.message || '获取概览数据失败')
      })
    },
    onTabChange() {
      switch (this.activeTab) {
        case 'growth': this.loadGrowth(); break
        case 'points': this.loadPoints(); break
        case 'consumption': this.loadConsumption(); break
        case 'rfm': this.loadRFM(); break
        case 'coupon': this.loadCoupon(); break
        case 'timePattern': this.loadTimePattern(); break
        case 'ai': if (!this.aiInsights.length) this.loadAiInsight(); break
      }
    },
    // 增长分析
    loadGrowth() {
      this.growthLoading = true
      mrzzapi.bingkunDashboard.memberGrowth(this.filterParams).then(res => {
        if (res.code === 1 || res.err === 0) {
          this.growthData = res.data || []
          this.$nextTick(() => { this.renderGrowthChart() })
        }
      }).catch(err => {
        this.$message.error(err.message || '获取增长数据失败')
      }).finally(() => { this.growthLoading = false })

      // 加载 Treemap
      mrzzapi.bingkunDashboard.storeRanking({ ...this.filterParams, limit: 50 }).then(res => {
        if (res.code === 1 || res.err === 0) {
          this.treemapData = (res.data || []).map(d => ({
            name: d.storeName || d.counterName || '',
            value: Number(d.memberCount) || 0
          })).filter(d => d.value > 0)
          this.$nextTick(() => { this.renderTreemap() })
        }
      }).catch(err => {
        this.$message.error(err.message || '获取门店分布数据失败')
      })
    },
    renderGrowthChart() {
      if (!this.$refs.growthChart || this.growthData.length === 0) return
      if (!this.growthChart) {
        this.growthChart = echarts.init(this.$refs.growthChart)
        this.growthChart.on('click', params => {
          this.openMemberDrawer(this.growthData[params.dataIndex])
        })
      }
      const dates = this.growthData.map(d => d.date)
      const newCounts = this.growthData.map(d => Number(d.newCount) || 0)
      const totalCounts = this.growthData.map(d => Number(d.totalCount) || 0)

      this.growthChart.setOption({
        color: ['#409EFF', '#67C23A'],
        tooltip: { trigger: 'axis' },
        legend: { data: ['新增会员', '累计会员'], bottom: 0 },
        grid: { top: 10, right: 60, bottom: 36, left: 60, containLabel: true },
        xAxis: { type: 'category', data: dates },
        yAxis: [
          { type: 'value', name: '新增', splitLine: { lineStyle: { type: 'dashed', color: '#E4E7ED' }}},
          { type: 'value', name: '累计', splitLine: { show: false }}
        ],
        series: [
          {
            name: '新增会员', type: 'bar', data: newCounts, yAxisIndex: 0,
            itemStyle: { color: '#409EFF', borderRadius: [3, 3, 0, 0] }, barMaxWidth: 30
          },
          {
            name: '累计会员', type: 'line', data: totalCounts, yAxisIndex: 1,
            smooth: true, lineStyle: { width: 2 }
          }
        ]
      }, true)
    },
    renderTreemap() {
      if (!this.$refs.treemapChart || this.treemapData.length === 0) return
      if (!this.treemapChart) {
        this.treemapChart = echarts.init(this.$refs.treemapChart)
        this.treemapChart.on('click', params => {
          // 钻取到会员列表
          openPage(this, 'thirdparty_bingKunMembers_index', null, {
            offlineStoreName: params.name
          })
        })
      }
      this.treemapChart.setOption({
        tooltip: { formatter: params => params.name + ': ' + params.value + ' 人' },
        series: [{
          type: 'treemap',
          data: this.treemapData,
          roam: false,
          breadcrumb: { show: false },
          label: { show: true, formatter: '{b}\n{c}人', fontSize: 11 },
          levels: [{
            itemStyle: { borderColor: '#fff', borderWidth: 2, gapWidth: 2 },
            color: ['#409EFF', '#67C23A', '#E6A23C', '#00C1D4', '#7B61FF', '#F56C6C', '#FF6B6B', '#909399']
          }]
        }]
      }, true)
    },
    // 积分分析
    loadPoints() {
      this.pointsLoading = true
      mrzzapi.bingkunDashboard.pointsFlow(this.filterParams).then(res => {
        if (res.code === 1 || res.err === 0) {
          this.pointsData = res.data || []
          this.$nextTick(() => { this.renderPointsChart() })
        }
      }).catch(err => {
        this.$message.error(err.message || '获取积分数据失败')
      }).finally(() => { this.pointsLoading = false })

      // 门店积分分布
      mrzzapi.bingkunDashboard.storeRanking({ ...this.filterParams, limit: 15, sortBy: 'points' }).then(res => {
        if (res.code === 1 || res.err === 0) {
          this.storePointsData = res.data || []
          this.$nextTick(() => { this.renderStorePointsChart() })
        }
      }).catch(err => {
        this.$message.error(err.message || '获取门店积分分布失败')
      })
    },
    renderPointsChart() {
      if (!this.$refs.pointsChart || this.pointsData.length === 0) return
      if (!this.pointsChart) {
        this.pointsChart = echarts.init(this.$refs.pointsChart)
        this.pointsChart.on('click', params => {
          this.openPointDrawer(this.pointsData[params.dataIndex])
        })
      }
      const dates = this.pointsData.map(d => d.date)
      const issued = this.pointsData.map(d => Number(d.issued) || 0)
      const consumed = this.pointsData.map(d => Number(d.consumed) || 0)

      this.pointsChart.setOption({
        color: ['#409EFF', '#E6A23C'],
        tooltip: { trigger: 'axis' },
        legend: { data: ['积分发放', '积分消耗'], bottom: 0 },
        grid: { top: 10, right: 20, bottom: 36, left: 20, containLabel: true },
        xAxis: { type: 'category', data: dates, boundaryGap: false },
        yAxis: { type: 'value', splitLine: { lineStyle: { type: 'dashed', color: '#E4E7ED' }}},
        series: [
          { name: '积分发放', type: 'line', data: issued, smooth: true, lineStyle: { width: 2 },
            areaStyle: { color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{ offset: 0, color: 'rgba(64,158,255,0.2)' }, { offset: 1, color: 'rgba(64,158,255,0.02)' }]) }},
          { name: '积分消耗', type: 'line', data: consumed, smooth: true, lineStyle: { width: 2 },
            areaStyle: { color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{ offset: 0, color: 'rgba(230,162,60,0.2)' }, { offset: 1, color: 'rgba(230,162,60,0.02)' }]) }}
        ]
      }, true)
    },
    renderStorePointsChart() {
      if (!this.$refs.storePointsChart || this.storePointsData.length === 0) return
      if (!this.storePointsChart) {
        this.storePointsChart = echarts.init(this.$refs.storePointsChart)
      }
      const data = this.storePointsData.slice(0, 15).reverse()
      const names = data.map(d => d.storeName || d.counterName || '')
      const issued = data.map(d => Number(d.pointsIssued) || 0)
      const consumed = data.map(d => -(Number(d.pointsConsumed) || 0))

      this.storePointsChart.setOption({
        color: ['#409EFF', '#E6A23C'],
        tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' }},
        legend: { data: ['发放', '消耗'], bottom: 0 },
        grid: { top: 10, right: 20, bottom: 36, left: 10, containLabel: true },
        xAxis: { type: 'value', splitLine: { lineStyle: { type: 'dashed' }}},
        yAxis: { type: 'category', data: names, axisLabel: { width: 100, overflow: 'truncate', fontSize: 11 }},
        series: [
          { name: '发放', type: 'bar', data: issued, barMaxWidth: 16, itemStyle: { borderRadius: [0, 3, 3, 0] }},
          { name: '消耗', type: 'bar', data: consumed, barMaxWidth: 16, itemStyle: { borderRadius: [3, 0, 0, 3] }}
        ]
      }, true)
    },
    // 消费分析
    loadConsumption() {
      this.funnelLoading = true
      mrzzapi.bingkunDashboard.memberSegment(this.filterParams).then(res => {
        if (res.code === 1 || res.err === 0) {
          this.funnelData = res.data || []
        }
      }).catch(err => {
        this.$message.error(err.message || '获取消费漏斗数据失败')
      }).finally(() => { this.funnelLoading = false })

      // 消费频次分布 (复用 memberSegment 或独立请求)
      this.freqLoading = true
      mrzzapi.bingkunDashboard.memberSegment({ ...this.filterParams, type: 'frequency' }).then(res => {
        if (res.code === 1 || res.err === 0) {
          this.freqData = res.data || []
          this.$nextTick(() => { this.renderFreqChart() })
        }
      }).catch(err => {
        this.$message.error(err.message || '获取消费频次数据失败')
      }).finally(() => { this.freqLoading = false })
    },
    renderFreqChart() {
      if (!this.$refs.freqChart || this.freqData.length === 0) return
      if (!this.freqChart) {
        this.freqChart = echarts.init(this.$refs.freqChart)
        this.freqChart.on('click', params => {
          this.openMemberDrawerBySegment(this.freqData[params.dataIndex])
        })
      }
      const names = this.freqData.map(d => d.segment)
      const values = this.freqData.map(d => Number(d.count) || 0)

      this.freqChart.setOption({
        color: ['#7B61FF'],
        tooltip: { trigger: 'axis', formatter: params => params[0].name + ': ' + params[0].value + ' 人' },
        grid: { top: 10, right: 20, bottom: 30, left: 20, containLabel: true },
        xAxis: { type: 'category', data: names },
        yAxis: { type: 'value', splitLine: { lineStyle: { type: 'dashed', color: '#E4E7ED' }}},
        series: [{
          type: 'bar',
          data: values,
          barMaxWidth: 40,
          label: { show: true, position: 'top', fontSize: 11, color: '#606266' },
          itemStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: '#7B61FF' },
              { offset: 1, color: '#B8A9FF' }
            ]),
            borderRadius: [4, 4, 0, 0]
          }
        }]
      }, true)
    },
    // 漏斗点击
    onFunnelClick({ data }) {
      if (!data) return
      this.openMemberDrawerBySegment(data)
    },
    // Drawer: 会员列表
    openMemberDrawer(dateItem) {
      this.drawerTitle = (dateItem.date || '') + ' 新增会员'
      this.drawerColumns = [
        { key: 'phone', title: '手机号', width: 120 },
        { key: 'memberCode', title: '会员号', width: 120 },
        { key: 'offlineStoreName', title: '所属门店', minWidth: 160 },
        { key: 'offlineJoinDate', title: '入会时间', width: 170 }
      ]
      this.drawerParams = { ...this.filterParams, focusDate: dateItem.date }
      this.loadDrawerMemberData(1, 10)
      this.drawerVisible = true
    },
    openMemberDrawerBySegment(segmentItem) {
      this.drawerTitle = (segmentItem.segment || segmentItem.name || '') + ' 会员列表'
      this.drawerColumns = [
        { key: 'phone', title: '手机号', width: 120 },
        { key: 'memberCode', title: '会员号', width: 120 },
        { key: 'offlineStoreName', title: '所属门店', minWidth: 160 },
        { key: 'totalConsumption', title: '消费总额', width: 120, align: 'right', formatter: row => '¥' + Number(row.totalConsumption || 0).toFixed(2) }
      ]
      this.drawerParams = { ...this.filterParams, segment: segmentItem.segment || segmentItem.name }
      this.loadDrawerMemberData(1, 10)
      this.drawerVisible = true
    },
    openPointDrawer(dateItem) {
      this.drawerTitle = (dateItem.date || '') + ' 积分明细'
      this.drawerColumns = [
        { key: 'memberCode', title: '会员号', width: 120 },
        { key: 'counterName', title: '门店', minWidth: 160 },
        { key: 'point', title: '积分', width: 100, align: 'right' },
        { key: 'orderDate', title: '日期', width: 170 }
      ]
      this.drawerParams = { ...this.filterParams, focusDate: dateItem.date }
      this.loadDrawerPointData(1, 10)
      this.drawerVisible = true
    },
    loadDrawerMemberData(page, pageSize) {
      this.drawerLoading = true
      mrzzapi.bingkunDashboard.memberList({ ...this.drawerParams, page, pageSize }).then(res => {
        if (res.code === 1 || res.err === 0) {
          const data = res.data || {}
          this.drawerData = data.list || []
          this.drawerTotal = data.total || 0
        }
      }).catch(err => {
        this.$message.error(err.message || '获取会员明细失败')
      }).finally(() => { this.drawerLoading = false })
    },
    loadDrawerPointData(page, pageSize) {
      this.drawerLoading = true
      mrzzapi.bingkunDashboard.pointDetail({ ...this.drawerParams, page, pageSize }).then(res => {
        if (res.code === 1 || res.err === 0) {
          const data = res.data || {}
          this.drawerData = data.list || []
          this.drawerTotal = data.total || 0
        }
      }).catch(err => {
        this.$message.error(err.message || '获取积分明细失败')
      }).finally(() => { this.drawerLoading = false })
    },
    onDrawerPageChange({ page, pageSize }) {
      if (this.drawerTitle.includes('积分')) {
        this.loadDrawerPointData(page, pageSize)
      } else {
        this.loadDrawerMemberData(page, pageSize)
      }
    },
    onDrawerRowClick(row) {
      openPage(this, 'thirdparty_bingKunMembers_integral', null, {
        memberCode: row.memberCode,
        openid: row.openid
      })
    },
    // RFM 分析
    loadRFM() {
      this.rfmLoading = true
      mrzzapi.bingkunDashboardV2.memberRFM(this.filterParams).then(res => {
        if (res.code === 1) {
          this.rfmSegments = res.data.segments || []
          this.rfmTotal = res.data.total || 0
        }
      }).catch(err => {
        this.$message.error(err.message || '获取 RFM 数据失败')
      }).finally(() => { this.rfmLoading = false })
    },
    // 优惠券分析
    loadCoupon() {
      this.couponLoading = true
      mrzzapi.bingkunDashboardV2.couponAnalysis(this.filterParams).then(res => {
        if (res.code === 1) {
          this.couponData = res.data || {}
          if (this.couponData.statusDistribution && this.couponData.statusDistribution.length > 0) {
            this.$nextTick(() => this.renderCouponPie())
          }
        }
      }).catch(err => {
        this.$message.error(err.message || '获取优惠券数据失败')
      }).finally(() => { this.couponLoading = false })
    },
    renderCouponPie() {
      if (!this.$refs.couponPieChart) return
      if (!this.couponPieChart) this.couponPieChart = echarts.init(this.$refs.couponPieChart)
      const colors = { '已核销': '#67C23A', '未使用': '#409EFF', '已过期': '#909399', '已取消': '#F56C6C' }
      this.couponPieChart.setOption({
        tooltip: { trigger: 'item', formatter: '{b}: {c} ({d}%)' },
        series: [{
          type: 'pie',
          radius: ['35%', '65%'],
          data: this.couponData.statusDistribution.map(d => ({
            name: d.name, value: d.value,
            itemStyle: { color: colors[d.name] || '#E6A23C' }
          })),
          label: { formatter: '{b}\n{c}', fontSize: 11 }
        }]
      }, true)
    },
    // 消费时段
    loadTimePattern() {
      this.timePatternLoading = true
      mrzzapi.bingkunDashboardV2.consumptionPatterns(this.filterParams).then(res => {
        if (res.code === 1) {
          this.timePatternData = res.data.heatmap || []
          this.timePatternDayNames = res.data.dayNames || []
          this.timePatternHourNames = res.data.hourNames || []
          this.$nextTick(() => this.renderTimePatternChart())
        }
      }).catch(err => {
        this.$message.error(err.message || '获取消费时段数据失败')
      }).finally(() => { this.timePatternLoading = false })
    },
    renderTimePatternChart() {
      if (!this.$refs.timePatternChart || !this.timePatternData.length) return
      if (!this.timePatternChart) this.timePatternChart = echarts.init(this.$refs.timePatternChart)

      const values = this.timePatternData.map(d => d[2])
      const maxVal = Math.max(...values, 1)

      this.timePatternChart.setOption({
        tooltip: {
          position: 'top',
          formatter: params => {
            const day = this.timePatternDayNames[params.value[0]] || ''
            const hour = this.timePatternHourNames[params.value[1]] || ''
            return `${day} ${hour}<br/>消费金额: ¥${Number(params.value[2]).toLocaleString()}`
          }
        },
        grid: { top: 10, right: 20, bottom: 60, left: 80 },
        xAxis: {
          type: 'category',
          data: this.timePatternHourNames,
          position: 'bottom',
          axisLabel: { fontSize: 10, interval: 1 },
          splitArea: { show: true }
        },
        yAxis: {
          type: 'category',
          data: this.timePatternDayNames,
          axisLabel: { fontSize: 11 },
          splitArea: { show: true }
        },
        visualMap: {
          min: 0, max: maxVal, calculable: true,
          orient: 'horizontal', left: 'center', bottom: 0,
          itemWidth: 12, itemHeight: 100,
          inRange: { color: ['#ebedf0', '#c6e48b', '#7bc96f', '#239a3b', '#196127'] },
          formatter: v => '¥' + (v >= 10000 ? (v / 10000).toFixed(0) + '万' : Math.round(v))
        },
        series: [{ type: 'heatmap', data: this.timePatternData, label: { show: false },
          emphasis: { itemStyle: { shadowBlur: 10, shadowColor: 'rgba(0,0,0,0.3)' }}}]
      }, true)
    },
    // AI 洞察
    loadAiInsight(forceRefresh) {
      this.aiLoading = true
      const params = { ...this.filterParams }
      if (forceRefresh) params.force_refresh = 1
      mrzzapi.bingkunDashboardV2.aiMemberInsight(params).then(res => {
        if (res.code === 1) {
          this.aiInsights = res.data.insights || []
          this.aiCachedAt = res.data.cached_at || ''
          this.aiFromCache = res.data.fromCache || false
        }
      }).catch(() => {
        this.$message.error('AI 分析请求失败')
      }).finally(() => { this.aiLoading = false })
    },
    // 导出
    onExport() {
      mrzzapi.bingkunDashboard.exportMembers(this.filterParams).then(blob => {
        const { startTime, endTime } = this.filterParams
        const fileName = '秉坤会员分析_' + (startTime || '') + '_' + (endTime || '') + '.xlsx'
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
    min-height: 360px;
    position: relative;
  }

  .chart-area {
    width: 100%;
    height: 360px;
  }

  .treemap-section,
  .section-wrap {
    margin-top: 24px;
  }

  .section-title {
    font-size: 15px;
    font-weight: 600;
    color: #303133;
    margin-bottom: 12px;
  }

  .chart-wrapper {
    background: #fff;
    border-radius: 4px;
    box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.06);
    padding: 16px 20px;

    .chart-header { margin-bottom: 12px; }
    .chart-title { font-size: 15px; font-weight: 600; color: #303133; }
    .chart-body-inner {
      position: relative;
      min-height: 300px;
    }
    .chart-inner {
      width: 100%;
      height: 300px;
    }
  }

  .coupon-summary {
    display: flex;
    flex-wrap: wrap;
    gap: 16px;
    margin-bottom: 16px;

    .summary-item {
      font-size: 14px;
      color: #606266;
      b { color: #303133; font-size: 16px; }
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
