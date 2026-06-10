<template>
  <div class="chart-wrapper">
    <div class="chart-header">
      <span class="chart-title">门店销售 TOP {{ limit }}</span>
    </div>
    <div v-loading="loading" class="chart-body">
      <div v-if="!loading && (!chartData || chartData.length === 0)" class="empty-state">
        <i class="el-icon-s-shop" />
        <span>暂无数据</span>
      </div>
      <div v-show="chartData && chartData.length > 0" ref="chart" class="chart" />
    </div>
  </div>
</template>

<script>
import echarts from 'echarts'

export default {
  name: 'StoreTopBar',
  props: {
    chartData: { type: Array, default: () => [] },
    loading: { type: Boolean, default: false },
    limit: { type: Number, default: 10 }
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
      const data = this.chartData.slice(0, this.limit).reverse()
      const names = data.map(d => d.storeName || d.counterName || '')
      const amounts = data.map(d => Number(d.amount) || 0)
      const maxAmount = Math.max(...amounts)

      this.chart.setOption({
        tooltip: {
          trigger: 'axis',
          axisPointer: { type: 'shadow' },
          formatter: params => {
            const p = params[0]
            return p.name + '<br/>销售额: ' + Number(p.value).toLocaleString() + ' 元'
          }
        },
        grid: { top: 10, right: 40, bottom: 10, left: 10, containLabel: true },
        xAxis: {
          type: 'value',
          axisLabel: {
            formatter: val => {
              if (val >= 10000) return (val / 10000).toFixed(0) + '万'
              return val
            }
          },
          splitLine: { lineStyle: { type: 'dashed', color: '#E4E7ED' } }
        },
        yAxis: {
          type: 'category',
          data: names,
          axisLabel: {
            width: 100,
            overflow: 'truncate',
            fontSize: 12
          }
        },
        series: [{
          type: 'bar',
          data: amounts,
          barMaxWidth: 20,
          label: {
            show: true,
            position: 'right',
            fontSize: 11,
            color: '#606266',
            formatter: params => {
              const val = Number(params.value)
              if (val >= 10000) return (val / 10000).toFixed(1) + '万'
              return val.toLocaleString()
            }
          },
          itemStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
              { offset: 0, color: '#409EFF' },
              { offset: 1, color: '#66B1FF' }
            ]),
            borderRadius: [0, 3, 3, 0]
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
    min-height: 340px;
  }

  .chart {
    width: 100%;
    height: 340px;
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
