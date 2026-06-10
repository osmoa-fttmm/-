<template>
  <div class="chart-wrapper">
    <div class="chart-header">
      <span class="chart-title">门店多维对比</span>
      <el-select
        v-model="selectedStores"
        multiple
        filterable
        size="mini"
        placeholder="选择门店(2-5个)"
        style="width: 320px"
        :multiple-limit="5"
        @change="renderChart"
      >
        <el-option
          v-for="store in storeOptions"
          :key="store.counterCode"
          :label="store.storeName"
          :value="store.counterCode"
        />
      </el-select>
    </div>
    <div v-loading="loading" class="chart-body">
      <div v-if="!loading && selectedStores.length < 2" class="empty-state">
        <i class="el-icon-s-data" />
        <span>请选择 2-5 个门店进行对比</span>
      </div>
      <div v-show="selectedStores.length >= 2" ref="chart" class="chart" />
    </div>
  </div>
</template>

<script>
import echarts from 'echarts'

const COLORS = ['#409EFF', '#67C23A', '#E6A23C', '#F56C6C', '#7B61FF']
const INDICATORS = [
  { name: '销售额', max: 0 },
  { name: '订单数', max: 0 },
  { name: '客单价', max: 0 },
  { name: '会员数', max: 0 },
  { name: '退货率', max: 100 }
]

export default {
  name: 'StoreRadar',
  props: {
    chartData: { type: Array, default: () => [] },
    loading: { type: Boolean, default: false },
    storeOptions: { type: Array, default: () => [] }
  },
  data() {
    return {
      chart: null,
      selectedStores: []
    }
  },
  watch: {
    chartData: {
      deep: true,
      handler() {
        this.$nextTick(() => { this.renderChart() })
      }
    }
  },
  mounted() {
    window.addEventListener('resize', this.handleResize)
  },
  beforeDestroy() {
    window.removeEventListener('resize', this.handleResize)
    if (this.chart) { this.chart.dispose(); this.chart = null }
  },
  methods: {
    renderChart() {
      if (!this.$refs.chart || this.selectedStores.length < 2) return
      if (!this.chart) {
        this.chart = echarts.init(this.$refs.chart)
      }
      const selected = this.chartData.filter(d => this.selectedStores.includes(d.counterCode))
      if (selected.length < 2) return

      // 计算各维度最大值
      const indicators = INDICATORS.map(ind => {
        const key = this.getDataKey(ind.name)
        const max = Math.max(...selected.map(d => Number(d[key]) || 0), 1) * 1.2
        return { name: ind.name, max: ind.name === '退货率' ? 100 : max }
      })

      const seriesData = selected.map((store, i) => ({
        name: store.storeName || store.counterCode,
        value: INDICATORS.map(ind => {
          const key = this.getDataKey(ind.name)
          return Number(store[key]) || 0
        }),
        lineStyle: { width: 2 },
        areaStyle: { opacity: 0.1 }
      }))

      this.chart.setOption({
        color: COLORS,
        tooltip: { trigger: 'item' },
        legend: {
          data: seriesData.map(d => d.name),
          bottom: 10,
          textStyle: { fontSize: 12 }
        },
        radar: {
          indicator: indicators,
          center: ['50%', '48%'],
          radius: '60%',
          splitArea: {
            areaStyle: {
              color: ['#fff', '#f9fafb', '#fff', '#f9fafb']
            }
          }
        },
        series: [{
          type: 'radar',
          data: seriesData,
          emphasis: {
            lineStyle: { width: 3 }
          }
        }]
      }, true)
    },
    getDataKey(name) {
      const map = {
        '销售额': 'amount',
        '订单数': 'orderCount',
        '客单价': 'avgOrderAmount',
        '会员数': 'memberCount',
        '退货率': 'refundRate'
      }
      return map[name] || name
    },
    handleResize() {
      if (this.chart) this.chart.resize()
    }
  }
}
</script>

<style lang="scss" scoped>
.chart-wrapper {
  background: #fff;
  border-radius: 4px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.06);
  padding: 16px 20px;

  .chart-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px;
  }
  .chart-title {
    font-size: 15px;
    font-weight: 600;
    color: #303133;
  }
  .chart-body {
    position: relative;
    min-height: 380px;
  }
  .chart {
    width: 100%;
    height: 380px;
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
