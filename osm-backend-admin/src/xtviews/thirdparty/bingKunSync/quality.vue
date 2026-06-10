<template>
  <div class="sync-quality">
    <div class="page-title">数据质量报告</div>

    <!-- 数据覆盖率卡片 -->
    <el-row :gutter="16" class="kpi-row">
      <el-col :span="6" v-for="(card, idx) in coverageCards" :key="idx">
        <div class="coverage-card" :style="{ borderTop: '3px solid ' + card.color }">
          <div class="coverage-header">
            <span class="coverage-label">{{ card.label }}</span>
            <el-tag v-if="card.level" :type="card.levelType" size="mini" effect="plain">
              {{ card.level }}
            </el-tag>
          </div>
          <div class="coverage-body">
            <div class="coverage-value">{{ card.value }}</div>
            <div class="coverage-desc">{{ card.desc }}</div>
          </div>
          <div class="coverage-footer">
            <el-progress
              :percentage="card.percentage"
              :stroke-width="6"
              :show-text="false"
              :color="card.color"
              style="width: 100%"
            />
            <span class="coverage-percent">{{ card.percentage }}%</span>
          </div>
        </div>
      </el-col>
    </el-row>

    <!-- 数据质量指标 -->
    <el-row :gutter="16" class="chart-row">
      <el-col :span="12">
        <div class="section-wrapper">
          <div class="section-header">
            <span class="section-title">空值率统计</span>
          </div>
          <div v-loading="qualityLoading" class="chart-body">
            <div v-if="!qualityLoading && (!nullRateData || nullRateData.length === 0)" class="empty-state">
              <i class="el-icon-s-data" />
              <span>暂无空值率数据</span>
            </div>
            <div v-show="nullRateData && nullRateData.length > 0" ref="nullRateChart" class="chart" />
          </div>
        </div>
      </el-col>
      <el-col :span="12">
        <div class="section-wrapper">
          <div class="section-header">
            <span class="section-title">osm_fans 关联率</span>
          </div>
          <div v-loading="qualityLoading" class="chart-body">
            <div v-if="!qualityLoading && fansLinkRate === null" class="empty-state">
              <i class="el-icon-connection" />
              <span>暂无关联率数据</span>
            </div>
            <div v-show="fansLinkRate !== null" class="link-rate-display">
              <div ref="linkRateChart" class="chart-small" />
              <div class="link-rate-info">
                <div class="link-rate-detail">
                  <div class="detail-item">
                    <span class="detail-label">已关联会员</span>
                    <span class="detail-value text-success">{{ formatNumber(qualityData.linked_count || 0) }}</span>
                  </div>
                  <div class="detail-item">
                    <span class="detail-label">未关联会员</span>
                    <span class="detail-value text-danger">{{ formatNumber(qualityData.unlinked_count || 0) }}</span>
                  </div>
                  <div class="detail-item">
                    <span class="detail-label">总秉坤会员</span>
                    <span class="detail-value">{{ formatNumber(qualityData.total_bk_members || 0) }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </el-col>
    </el-row>

    <!-- 门店数据分布 -->
    <div class="section-wrapper">
      <div class="section-header">
        <span class="section-title">门店会员数分布</span>
        <el-radio-group v-model="distributionSort" size="mini" @change="renderDistributionChart">
          <el-radio-button label="desc">降序</el-radio-button>
          <el-radio-button label="asc">升序</el-radio-button>
        </el-radio-group>
      </div>
      <div v-loading="qualityLoading" class="chart-body chart-body-tall">
        <div v-if="!qualityLoading && (!storeDistribution || storeDistribution.length === 0)" class="empty-state">
          <i class="el-icon-s-shop" />
          <span>暂无门店分布数据</span>
        </div>
        <div v-show="storeDistribution && storeDistribution.length > 0" ref="distributionChart" class="chart-tall" />
      </div>
    </div>
  </div>
</template>

<script>
import mrzzapi from '@/api/mrzzapi'
import echarts from 'echarts'

export default {
  name: 'BingKunSyncQuality',
  data() {
    return {
      qualityData: {},
      qualityLoading: false,
      fansLinkRate: null,
      nullRateData: [],
      storeDistribution: [],
      distributionSort: 'desc',
      // ECharts
      nullRateChart: null,
      linkRateChart: null,
      distributionChart: null,
      // resize
      resizeHandler: null
    }
  },
  computed: {
    coverageCards() {
      const d = this.qualityData
      return [
        {
          label: '会员覆盖',
          value: this.formatNumber(d.member_coverage_count || 0),
          desc: '秉坤会员总数',
          percentage: d.member_coverage_rate || 0,
          color: '#409EFF',
          level: this.coverageLevel(d.member_coverage_rate),
          levelType: this.coverageLevelType(d.member_coverage_rate)
        },
        {
          label: '消费记录',
          value: this.formatNumber(d.consumption_count || 0),
          desc: '同步的消费记录数',
          percentage: d.consumption_coverage_rate || 0,
          color: '#67C23A',
          level: this.coverageLevel(d.consumption_coverage_rate),
          levelType: this.coverageLevelType(d.consumption_coverage_rate)
        },
        {
          label: '积分数据',
          value: this.formatNumber(d.points_count || 0),
          desc: '同步的积分记录数',
          percentage: d.points_coverage_rate || 0,
          color: '#E6A23C',
          level: this.coverageLevel(d.points_coverage_rate),
          levelType: this.coverageLevelType(d.points_coverage_rate)
        },
        {
          label: '优惠券数据',
          value: this.formatNumber(d.coupon_count || 0),
          desc: '同步的优惠券数',
          percentage: d.coupon_coverage_rate || 0,
          color: '#F56C6C',
          level: this.coverageLevel(d.coupon_coverage_rate),
          levelType: this.coverageLevelType(d.coupon_coverage_rate)
        }
      ]
    }
  },
  mounted() {
    this.loadQualityData()
    this.resizeHandler = this.debounce(() => {
      if (this.nullRateChart) this.nullRateChart.resize()
      if (this.linkRateChart) this.linkRateChart.resize()
      if (this.distributionChart) this.distributionChart.resize()
    }, 200)
    window.addEventListener('resize', this.resizeHandler)
  },
  beforeDestroy() {
    window.removeEventListener('resize', this.resizeHandler)
    if (this.nullRateChart) {
      this.nullRateChart.dispose()
      this.nullRateChart = null
    }
    if (this.linkRateChart) {
      this.linkRateChart.dispose()
      this.linkRateChart = null
    }
    if (this.distributionChart) {
      this.distributionChart.dispose()
      this.distributionChart = null
    }
  },
  methods: {
    loadQualityData() {
      this.qualityLoading = true
      mrzzapi.syncManage.dataQuality().then(res => {
        if (res.code === 1) {
          const d = res.data || {}
          const pm = d.pos_members || {}
          const sr = d.sync_records || {}

          // 映射后端数据到前端字段
          this.qualityData = {
            member_coverage_count: pm.total || 0,
            member_coverage_rate: 100, // POS会员总数无上限基准，显示100%
            consumption_count: sr.purchase_records || 0,
            consumption_coverage_rate: 100,
            points_count: sr.point_records || 0,
            points_coverage_rate: 100,
            coupon_count: sr.coupon_records || 0,
            coupon_coverage_rate: 100,
            // fans 关联数据
            linked_count: pm.fans_with_member || 0,
            unlinked_count: (pm.total || 0) - (pm.fans_with_member || 0),
            total_bk_members: pm.total || 0
          }

          // fans 关联率
          this.fansLinkRate = pm.association_rate !== undefined ? pm.association_rate : null

          // null_rates: 后端返回对象 { phone: { null_count, rate }, ... } → 转为数组
          const nullRatesObj = d.null_rates || {}
          const fieldLabels = { phone: '手机号', name: '姓名', gender: '性别', counter_code: '门店编码', level_name: '等级' }
          this.nullRateData = Object.keys(nullRatesObj).map(key => ({
            field_name: fieldLabels[key] || key,
            field: key,
            null_rate: nullRatesObj[key].rate || 0,
            null_count: nullRatesObj[key].null_count || 0
          }))

          // store_coverage → store_distribution（counter_code 作为 store_code）
          this.storeDistribution = (d.store_coverage || []).map(item => ({
            store_name: item.store_name || item.counter_code,
            store_code: item.counter_code,
            member_count: item.member_count || 0
          }))

          this.$nextTick(() => {
            this.renderNullRateChart()
            this.renderLinkRateChart()
            this.renderDistributionChart()
          })
        } else {
          this.$message.error(res.msg || '获取数据质量报告失败')
        }
      }).catch(err => {
        this.$message.error('获取数据质量报告失败：' + (err.message || '网络错误'))
      }).finally(() => {
        this.qualityLoading = false
      })
    },

    // ====== ECharts ======
    renderNullRateChart() {
      if (!this.$refs.nullRateChart || !this.nullRateData || this.nullRateData.length === 0) return
      if (!this.nullRateChart) {
        this.nullRateChart = echarts.init(this.$refs.nullRateChart)
      }
      const fields = this.nullRateData.map(d => d.field_name || d.field)
      const rates = this.nullRateData.map(d => Number(d.null_rate || 0).toFixed(1))

      this.nullRateChart.setOption({
        tooltip: {
          trigger: 'axis',
          axisPointer: { type: 'shadow' },
          formatter: params => {
            return params[0].name + '<br/>空值率: ' + params[0].value + '%'
          }
        },
        grid: { top: 10, right: 30, bottom: 30, left: 20, containLabel: true },
        xAxis: {
          type: 'category',
          data: fields,
          axisLabel: { fontSize: 11, rotate: fields.length > 8 ? 30 : 0 }
        },
        yAxis: {
          type: 'value',
          max: 100,
          axisLabel: { formatter: '{value}%', fontSize: 11 },
          splitLine: { lineStyle: { type: 'dashed', color: '#E4E7ED' } }
        },
        series: [{
          type: 'bar',
          data: rates.map(v => ({
            value: v,
            itemStyle: {
              color: Number(v) > 50 ? '#F56C6C' : Number(v) > 20 ? '#E6A23C' : '#67C23A',
              borderRadius: [3, 3, 0, 0]
            }
          })),
          barMaxWidth: 32,
          label: {
            show: true,
            position: 'top',
            formatter: '{c}%',
            fontSize: 10,
            color: '#909399'
          }
        }]
      }, true)
    },

    renderLinkRateChart() {
      if (!this.$refs.linkRateChart || this.fansLinkRate === null) return
      if (!this.linkRateChart) {
        this.linkRateChart = echarts.init(this.$refs.linkRateChart)
      }
      const rate = Number(this.fansLinkRate) || 0
      const rateColor = rate >= 80 ? '#67C23A' : rate >= 50 ? '#E6A23C' : '#F56C6C'

      this.linkRateChart.setOption({
        series: [{
          type: 'pie',
          radius: ['55%', '75%'],
          center: ['50%', '50%'],
          avoidLabelOverlap: false,
          label: {
            show: true,
            position: 'center',
            fontSize: 24,
            fontWeight: 700,
            color: '#303133',
            formatter: rate.toFixed(1) + '%'
          },
          labelLine: { show: false },
          data: [
            {
              value: rate,
              name: '已关联',
              itemStyle: { color: rateColor }
            },
            {
              value: 100 - rate,
              name: '未关联',
              itemStyle: { color: '#F0F2F5' }
            }
          ],
          emphasis: {
            scale: false
          }
        }]
      }, true)
    },

    renderDistributionChart() {
      if (!this.$refs.distributionChart || !this.storeDistribution || this.storeDistribution.length === 0) return
      if (!this.distributionChart) {
        this.distributionChart = echarts.init(this.$refs.distributionChart)
      }
      let data = [...this.storeDistribution]
      if (this.distributionSort === 'desc') {
        data.sort((a, b) => (b.member_count || 0) - (a.member_count || 0))
      } else {
        data.sort((a, b) => (a.member_count || 0) - (b.member_count || 0))
      }

      const names = data.map(d => d.store_name || d.store_code || '未知')
      const counts = data.map(d => d.member_count || 0)

      this.distributionChart.setOption({
        tooltip: {
          trigger: 'axis',
          axisPointer: { type: 'shadow' },
          formatter: params => {
            return params[0].name + '<br/>会员数: ' + Number(params[0].value).toLocaleString()
          }
        },
        grid: { top: 10, right: 30, bottom: 60, left: 20, containLabel: true },
        xAxis: {
          type: 'category',
          data: names,
          axisLabel: {
            fontSize: 10,
            rotate: 45,
            interval: 0
          }
        },
        yAxis: {
          type: 'value',
          axisLabel: { fontSize: 11 },
          splitLine: { lineStyle: { type: 'dashed', color: '#E4E7ED' } }
        },
        series: [{
          type: 'bar',
          data: counts,
          barMaxWidth: 28,
          itemStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: '#409EFF' },
              { offset: 1, color: '#79bbff' }
            ]),
            borderRadius: [3, 3, 0, 0]
          },
          label: {
            show: data.length <= 20,
            position: 'top',
            fontSize: 10,
            color: '#909399',
            formatter: params => {
              const v = Number(params.value)
              return v >= 10000 ? (v / 10000).toFixed(1) + '万' : v.toLocaleString()
            }
          }
        }]
      }, true)
    },

    // ====== Helpers ======
    coverageLevel(rate) {
      if (rate === undefined || rate === null) return ''
      if (rate >= 90) return '优秀'
      if (rate >= 70) return '良好'
      if (rate >= 50) return '一般'
      return '待改善'
    },
    coverageLevelType(rate) {
      if (rate === undefined || rate === null) return 'info'
      if (rate >= 90) return 'success'
      if (rate >= 70) return ''
      if (rate >= 50) return 'warning'
      return 'danger'
    },
    formatNumber(val) {
      const num = Number(val)
      if (isNaN(num)) return '0'
      return num.toLocaleString('zh-CN')
    },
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
.sync-quality {
  padding: 0 14px 20px;

  .page-title {
    font-weight: 600;
    font-size: 24px;
    color: #409EFF;
    letter-spacing: 4px;
    margin-bottom: 16px;
  }

  // KPI / Coverage Cards
  .kpi-row {
    margin-bottom: 16px;
  }

  .coverage-card {
    background: #fff;
    border-radius: 4px;
    padding: 16px 20px;
    min-height: 130px;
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

  .coverage-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 8px;
  }

  .coverage-label {
    font-size: 13px;
    color: #909399;
    font-weight: 500;
  }

  .coverage-body {
    flex: 1;
    margin-bottom: 8px;
  }

  .coverage-value {
    font-size: 24px;
    font-weight: 700;
    color: #303133;
    line-height: 1.3;
  }

  .coverage-desc {
    font-size: 12px;
    color: #C0C4CC;
    margin-top: 2px;
  }

  .coverage-footer {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .coverage-percent {
    font-size: 12px;
    color: #909399;
    white-space: nowrap;
  }

  // Chart Row
  .chart-row {
    margin-bottom: 16px;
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

  .chart-body {
    position: relative;
    min-height: 280px;
  }

  .chart-body-tall {
    min-height: 400px;
  }

  .chart {
    width: 100%;
    height: 280px;
  }

  .chart-small {
    width: 180px;
    height: 180px;
    flex-shrink: 0;
  }

  .chart-tall {
    width: 100%;
    height: 400px;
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

  // Link Rate Display
  .link-rate-display {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 24px;
    padding: 20px 0;
  }

  .link-rate-info {
    flex: 1;
  }

  .link-rate-detail {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .detail-item {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 8px 12px;
    background: #F5F7FA;
    border-radius: 4px;
  }

  .detail-label {
    font-size: 13px;
    color: #909399;
  }

  .detail-value {
    font-size: 15px;
    font-weight: 600;
    color: #303133;
  }

  .text-success {
    color: #67C23A;
  }

  .text-danger {
    color: #F56C6C;
  }
}
</style>
