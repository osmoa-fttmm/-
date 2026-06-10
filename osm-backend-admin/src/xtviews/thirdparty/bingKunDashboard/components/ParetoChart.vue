<template>
  <div class="pareto-chart-wrapper">
    <div class="chart-header">
      <span class="chart-title">ABC 帕累托分析</span>
      <div v-if="summary" class="abc-tags">
        <el-tag size="mini" type="danger">A类 {{ summary.A && summary.A.count || 0 }} 个</el-tag>
        <el-tag size="mini" type="warning">B类 {{ summary.B && summary.B.count || 0 }} 个</el-tag>
        <el-tag size="mini" type="info">C类 {{ summary.C && summary.C.count || 0 }} 个</el-tag>
      </div>
    </div>
    <div v-loading="loading" class="chart-body">
      <div v-if="!loading && items.length === 0" class="empty-state">
        <i class="el-icon-s-data" /><span>暂无数据</span>
      </div>
      <div v-show="items.length > 0" ref="chart" class="chart" />
    </div>
  </div>
</template>

<script>
import echarts from 'echarts'

export default {
  name: 'ParetoChart',
  props: {
    items: { type: Array, default: () => [] },
    summary: { type: Object, default: () => ({}) },
    loading: { type: Boolean, default: false }
  },
  data() {
    return { chart: null }
  },
  watch: {
    items: { deep: true, handler() { this.$nextTick(() => this.renderChart()) } }
  },
  mounted() {
    if (this.items.length > 0) this.$nextTick(() => this.renderChart())
    window.addEventListener('resize', this.handleResize)
  },
  beforeDestroy() {
    window.removeEventListener('resize', this.handleResize)
    if (this.chart) { this.chart.dispose(); this.chart = null }
  },
  methods: {
    handleResize() { this.chart && this.chart.resize() },
    renderChart() {
      if (!this.$refs.chart || !this.items.length) return
      if (!this.chart) this.chart = echarts.init(this.$refs.chart)

      const top30 = this.items.slice(0, 30)
      const names = top30.map(i => i.name.length > 8 ? i.name.slice(0, 8) + '...' : i.name)
      const amounts = top30.map(i => i.amount)
      const cumRatios = top30.map(i => i.cumulativeRatio)
      const classColors = top30.map(i => {
        if (i.class === 'A') return '#F56C6C'
        if (i.class === 'B') return '#E6A23C'
        return '#909399'
      })

      this.chart.setOption({
        tooltip: {
          trigger: 'axis',
          axisPointer: { type: 'cross' },
          formatter: params => {
            const idx = params[0].dataIndex
            const item = top30[idx]
            return `${item.name}<br/>金额: ¥${Number(item.amount).toLocaleString()}<br/>占比: ${item.ratio}%<br/>累计占比: ${item.cumulativeRatio}%<br/>分类: ${item.class}类`
          }
        },
        grid: { top: 30, right: 60, bottom: 80, left: 60, containLabel: true },
        xAxis: {
          type: 'category',
          data: names,
          axisLabel: { rotate: 45, fontSize: 10 }
        },
        yAxis: [
          { type: 'value', name: '金额(元)', axisLabel: { formatter: v => v >= 10000 ? (v / 10000).toFixed(0) + '万' : v } },
          { type: 'value', name: '累计占比', max: 100, axisLabel: { formatter: '{value}%' } }
        ],
        series: [
          {
            name: '销售额',
            type: 'bar',
            data: amounts.map((v, i) => ({ value: v, itemStyle: { color: classColors[i] } })),
            barMaxWidth: 20
          },
          {
            name: '累计占比',
            type: 'line',
            yAxisIndex: 1,
            data: cumRatios,
            smooth: true,
            symbol: 'circle',
            symbolSize: 4,
            lineStyle: { color: '#409EFF', width: 2 },
            itemStyle: { color: '#409EFF' },
            markLine: {
              silent: true,
              lineStyle: { type: 'dashed' },
              data: [
                { yAxis: 80, label: { formatter: '80%' } },
                { yAxis: 95, label: { formatter: '95%' } }
              ]
            }
          }
        ]
      }, true)
    }
  }
}
</script>

<style lang="scss" scoped>
.pareto-chart-wrapper {
  background: #fff;
  border-radius: 4px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.06);
  padding: 16px 20px;

  .chart-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px;

    .chart-title { font-size: 15px; font-weight: 600; color: #303133; }
    .abc-tags { display: flex; gap: 6px; }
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
