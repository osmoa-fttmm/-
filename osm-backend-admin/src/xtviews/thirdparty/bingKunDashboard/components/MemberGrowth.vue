<template>
  <div class="chart-wrapper">
    <div class="chart-header">
      <span class="chart-title">会员增长趋势</span>
    </div>
    <div v-loading="loading" class="chart-body">
      <div v-if="!loading && (!chartData || chartData.length === 0)" class="empty-state">
        <i class="el-icon-user" />
        <span>暂无数据</span>
      </div>
      <div v-show="chartData && chartData.length > 0" ref="chart" class="chart" />
    </div>
  </div>
</template>

<script>
import echarts from 'echarts'

export default {
  name: 'MemberGrowth',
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
      const dates = this.chartData.map(d => d.date)
      const newCounts = this.chartData.map(d => Number(d.newCount) || 0)
      const totalCounts = this.chartData.map(d => Number(d.totalCount) || 0)

      this.chart.setOption({
        color: ['#00C1D4', '#409EFF'],
        tooltip: {
          trigger: 'axis',
          formatter: params => {
            let tip = params[0].axisValue + '<br/>'
            params.forEach(p => {
              tip += p.marker + p.seriesName + ': ' + Number(p.value).toLocaleString() + '<br/>'
            })
            return tip
          }
        },
        legend: { data: ['新增会员', '累计会员'], bottom: 0 },
        grid: { top: 10, right: 60, bottom: 36, left: 20, containLabel: true },
        xAxis: { type: 'category', data: dates, boundaryGap: false },
        yAxis: [
          {
            type: 'value',
            name: '新增',
            splitLine: { lineStyle: { type: 'dashed', color: '#E4E7ED' } },
            axisLabel: { color: '#00C1D4' }
          },
          {
            type: 'value',
            name: '累计',
            splitLine: { show: false },
            axisLabel: { color: '#409EFF', formatter: v => v >= 10000 ? (v / 10000).toFixed(1) + 'w' : v }
          }
        ],
        series: [
          {
            name: '新增会员',
            type: 'bar',
            yAxisIndex: 0,
            data: newCounts,
            barMaxWidth: 20,
            itemStyle: {
              color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 0, color: 'rgba(0,193,212,0.8)' },
                { offset: 1, color: 'rgba(0,193,212,0.2)' }
              ]),
              borderRadius: [3, 3, 0, 0]
            }
          },
          {
            name: '累计会员',
            type: 'line',
            yAxisIndex: 1,
            data: totalCounts,
            smooth: true,
            lineStyle: { width: 2, type: 'dashed' },
            symbol: 'none'
          }
        ]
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
