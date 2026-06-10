<template>
  <div class="chart-wrapper">
    <div class="chart-header">
      <span class="chart-title">单据类型分布</span>
    </div>
    <div v-loading="loading" class="chart-body">
      <div v-if="!loading && (!chartData || chartData.length === 0)" class="empty-state">
        <i class="el-icon-pie-chart" />
        <span>暂无数据</span>
      </div>
      <div v-show="chartData && chartData.length > 0" ref="chart" class="chart" />
    </div>
  </div>
</template>

<script>
import echarts from 'echarts'

const DOC_TYPE_MAP = { NS: '销售', SR: '退货', PX: '积分兑换', PR: '积分兑换退货' }
const COLORS = ['#409EFF', '#F56C6C', '#67C23A', '#E6A23C']

export default {
  name: 'DocTypePie',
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
    if (this.chart) {
      this.chart.dispose()
      this.chart = null
    }
  },
  methods: {
    renderChart() {
      if (!this.$refs.chart || !this.chartData || this.chartData.length === 0) return
      if (!this.chart) {
        this.chart = echarts.init(this.$refs.chart)
        this.chart.on('click', params => {
          this.$emit('chart-click', { docType: params.data.docType, data: params.data })
        })
      }
      const total = this.chartData.reduce((sum, d) => sum + (Number(d.count) || 0), 0)
      const seriesData = this.chartData.map(d => ({
        name: DOC_TYPE_MAP[d.docType] || d.docType,
        value: Number(d.count) || 0,
        docType: d.docType
      }))

      this.chart.setOption({
        color: COLORS,
        tooltip: {
          trigger: 'item',
          formatter: '{b}: {c} ({d}%)'
        },
        graphic: {
          type: 'text',
          left: 'center',
          top: '42%',
          style: {
            text: '总计\n' + total.toLocaleString(),
            textAlign: 'center',
            fill: '#303133',
            fontSize: 14,
            fontWeight: 600
          }
        },
        legend: {
          bottom: 10,
          itemWidth: 10,
          itemHeight: 10,
          icon: 'circle',
          textStyle: { fontSize: 12, color: '#606266' }
        },
        series: [{
          type: 'pie',
          radius: ['45%', '65%'],
          center: ['50%', '45%'],
          data: seriesData,
          label: {
            show: true,
            formatter: '{b}\n{d}%',
            fontSize: 11,
            color: '#606266'
          },
          labelLine: { length: 12, length2: 8 },
          emphasis: {
            itemStyle: {
              shadowBlur: 10,
              shadowOffsetX: 0,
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

  .chart-header {
    margin-bottom: 12px;
  }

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
