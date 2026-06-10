<template>
  <div class="heatmap-matrix-wrapper">
    <div class="chart-header">
      <span class="chart-title">{{ title }}</span>
    </div>
    <div v-loading="loading" class="chart-body">
      <div v-if="!loading && data.length === 0" class="empty-state">
        <i class="el-icon-s-grid" /><span>暂无数据</span>
      </div>
      <div v-show="data.length > 0" ref="chart" class="chart" />
    </div>
  </div>
</template>

<script>
import echarts from 'echarts'

export default {
  name: 'HeatmapMatrix',
  props: {
    title: { type: String, default: '热力图' },
    xLabels: { type: Array, default: () => [] },
    yLabels: { type: Array, default: () => [] },
    data: { type: Array, default: () => [] },
    loading: { type: Boolean, default: false }
  },
  data() {
    return { chart: null }
  },
  watch: {
    data: { deep: true, handler() { this.$nextTick(() => this.renderChart()) } }
  },
  mounted() {
    if (this.data.length > 0) this.$nextTick(() => this.renderChart())
    window.addEventListener('resize', this.handleResize)
  },
  beforeDestroy() {
    window.removeEventListener('resize', this.handleResize)
    if (this.chart) { this.chart.dispose(); this.chart = null }
  },
  methods: {
    handleResize() { this.chart && this.chart.resize() },
    renderChart() {
      if (!this.$refs.chart || !this.data.length) return
      if (!this.chart) this.chart = echarts.init(this.$refs.chart)

      const xNames = this.xLabels.map(l => l.name ? l.name : l)
      const yNames = this.yLabels.map(l => l.name ? l.name : l)

      const values = this.data.map(d => d[2])
      const maxVal = Math.max(...values, 1)

      const chartHeight = Math.max(350, yNames.length * 30 + 100)
      this.$refs.chart.style.height = chartHeight + 'px'

      this.chart.setOption({
        tooltip: {
          position: 'top',
          formatter: params => {
            const xName = xNames[params.value[1]] || ''
            const yName = yNames[params.value[0]] || ''
            return `${yName} × ${xName}<br/>销售额: ¥${Number(params.value[2]).toLocaleString()}`
          }
        },
        grid: { top: 10, right: 20, bottom: 60, left: 120, containLabel: false },
        xAxis: {
          type: 'category',
          data: xNames,
          position: 'bottom',
          axisLabel: { rotate: 45, fontSize: 10, interval: 0 },
          splitArea: { show: true }
        },
        yAxis: {
          type: 'category',
          data: yNames,
          axisLabel: {
            fontSize: 11,
            formatter: v => v.length > 6 ? v.slice(0, 6) + '..' : v
          },
          splitArea: { show: true }
        },
        visualMap: {
          min: 0,
          max: maxVal,
          calculable: true,
          orient: 'horizontal',
          left: 'center',
          bottom: 0,
          itemWidth: 12,
          itemHeight: 100,
          inRange: { color: ['#ebedf0', '#9be9a8', '#40c463', '#30a14e', '#216e39'] },
          formatter: v => '¥' + (v >= 10000 ? (v / 10000).toFixed(0) + '万' : Math.round(v))
        },
        series: [{
          type: 'heatmap',
          data: this.data,
          label: { show: false },
          emphasis: {
            itemStyle: { shadowBlur: 10, shadowColor: 'rgba(0, 0, 0, 0.3)' }
          }
        }]
      }, true)

      this.chart.resize()
    }
  }
}
</script>

<style lang="scss" scoped>
.heatmap-matrix-wrapper {
  background: #fff;
  border-radius: 4px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.06);
  padding: 16px 20px;

  .chart-header {
    margin-bottom: 12px;
    .chart-title { font-size: 15px; font-weight: 600; color: #303133; }
  }

  .chart-body { position: relative; min-height: 350px; }
  .chart { width: 100%; height: 350px; }
  .empty-state {
    position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%);
    text-align: center; color: #C0C4CC;
    i { font-size: 36px; display: block; margin-bottom: 8px; }
  }
}
</style>
