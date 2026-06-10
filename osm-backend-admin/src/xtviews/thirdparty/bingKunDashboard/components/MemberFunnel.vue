<template>
  <div class="chart-wrapper">
    <div class="chart-header">
      <span class="chart-title">会员消费分层</span>
    </div>
    <div v-loading="loading" class="chart-body">
      <div v-if="!loading && (!chartData || chartData.length === 0)" class="empty-state">
        <i class="el-icon-s-data" />
        <span>暂无数据</span>
      </div>
      <div v-show="chartData && chartData.length > 0" ref="chart" class="chart" />
    </div>
  </div>
</template>

<script>
import echarts from 'echarts'

const COLORS = ['#409EFF', '#67C23A', '#E6A23C', '#F56C6C', '#7B61FF', '#00C1D4']

export default {
  name: 'MemberFunnel',
  props: {
    chartData: { type: Array, default: () => [] },
    loading: { type: Boolean, default: false }
  },
  data() {
    return { chart: null }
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
    this.$nextTick(() => { this.renderChart() })
    window.addEventListener('resize', this.handleResize)
  },
  beforeDestroy() {
    window.removeEventListener('resize', this.handleResize)
    if (this.chart) { this.chart.dispose(); this.chart = null }
  },
  methods: {
    renderChart() {
      if (!this.$refs.chart || !this.chartData || this.chartData.length === 0) return
      if (!this.chart) {
        this.chart = echarts.init(this.$refs.chart)
        this.chart.on('click', params => {
          this.$emit('chart-click', { index: params.dataIndex, data: this.chartData[params.dataIndex] })
        })
      }
      const seriesData = this.chartData.map((d, i) => ({
        name: d.segment,
        value: Number(d.count) || 0
      }))

      this.chart.setOption({
        color: COLORS,
        tooltip: {
          trigger: 'item',
          formatter: '{b}: {c} 人'
        },
        legend: {
          bottom: 10,
          itemWidth: 10,
          itemHeight: 10,
          textStyle: { fontSize: 12 }
        },
        series: [{
          type: 'funnel',
          left: '10%',
          top: 20,
          bottom: 50,
          width: '80%',
          min: 0,
          max: Math.max(...seriesData.map(d => d.value), 1),
          minSize: '0%',
          maxSize: '100%',
          sort: 'descending',
          gap: 4,
          label: {
            show: true,
            position: 'inside',
            formatter: '{b}\n{c} 人',
            fontSize: 12
          },
          labelLine: { show: false },
          data: seriesData,
          emphasis: {
            itemStyle: {
              shadowBlur: 10,
              shadowColor: 'rgba(0, 0, 0, 0.15)'
            }
          }
        }]
      }, true)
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

  .chart-header { margin-bottom: 12px; }
  .chart-title {
    font-size: 15px;
    font-weight: 600;
    color: #303133;
  }
  .chart-body {
    position: relative;
    min-height: 300px;
  }
  .chart {
    width: 100%;
    height: 300px;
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
