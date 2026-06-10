<template>
  <div class="chart-wrapper">
    <div class="chart-header">
      <span class="chart-title">销售趋势</span>
      <el-radio-group v-model="granularity" size="mini" @change="$emit('granularity-change', granularity)">
        <el-radio-button label="day">日</el-radio-button>
        <el-radio-button label="week">周</el-radio-button>
        <el-radio-button label="month">月</el-radio-button>
      </el-radio-group>
    </div>
    <div v-loading="loading" class="chart-body">
      <div v-if="!loading && (!chartData || chartData.length === 0)" class="empty-state">
        <i class="el-icon-data-analysis" />
        <span>暂无数据</span>
      </div>
      <div v-show="chartData && chartData.length > 0" ref="chart" class="chart" />
    </div>
  </div>
</template>

<script>
import echarts from 'echarts'

const COLORS = ['#409EFF', '#67C23A', '#E6A23C', '#F56C6C', '#909399', '#00C1D4', '#7B61FF', '#FF6B6B']

export default {
  name: 'SalesTrendChart',
  props: {
    chartData: { type: Array, default: () => [] },
    loading: { type: Boolean, default: false }
  },
  data() {
    return {
      chart: null,
      granularity: 'day'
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
          this.$emit('chart-click', { index: params.dataIndex, data: this.chartData[params.dataIndex] })
        })
      }
      const dates = this.chartData.map(d => d.date)
      const amounts = this.chartData.map(d => Number(d.amount) || 0)
      const orders = this.chartData.map(d => Number(d.orderCount) || 0)

      this.chart.setOption({
        color: COLORS,
        tooltip: {
          trigger: 'axis',
          axisPointer: { type: 'cross' },
          formatter: params => {
            let tip = params[0].axisValue + '<br/>'
            params.forEach(p => {
              const unit = p.seriesIndex === 0 ? ' 元' : ' 单'
              tip += p.marker + p.seriesName + ': ' + Number(p.value).toLocaleString() + unit + '<br/>'
            })
            return tip
          }
        },
        legend: { data: ['销售额', '订单数'], bottom: 0 },
        grid: { top: 10, right: 60, bottom: 36, left: 60, containLabel: true },
        xAxis: { type: 'category', data: dates, boundaryGap: false },
        yAxis: [
          {
            type: 'value',
            name: '销售额(元)',
            axisLabel: {
              formatter: val => {
                if (val >= 10000) return (val / 10000).toFixed(0) + '万'
                return val
              }
            },
            splitLine: { lineStyle: { type: 'dashed', color: '#E4E7ED' } }
          },
          {
            type: 'value',
            name: '订单数',
            splitLine: { show: false }
          }
        ],
        series: [
          {
            name: '销售额',
            type: 'line',
            data: amounts,
            smooth: true,
            yAxisIndex: 0,
            areaStyle: {
              color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 0, color: 'rgba(64,158,255,0.25)' },
                { offset: 1, color: 'rgba(64,158,255,0.02)' }
              ])
            },
            lineStyle: { width: 2 }
          },
          {
            name: '订单数',
            type: 'line',
            data: orders,
            smooth: true,
            yAxisIndex: 1,
            lineStyle: { width: 2, type: 'dashed' }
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

    i {
      font-size: 48px;
      display: block;
      margin-bottom: 8px;
    }

    span {
      font-size: 14px;
    }
  }
}
</style>
