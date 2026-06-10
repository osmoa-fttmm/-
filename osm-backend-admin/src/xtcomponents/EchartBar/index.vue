<template>
  <div style="height: 400px;width: 600px;margin:0 auto;" ref="echart"></div>
</template>

<script>
import echarts from 'echarts'
export default {
  props: {
    chartData: {
      type: Object,
      default() {
        return {
          xData: [],
          series: [],
        }
      },
    },
    isAxisChart: {
      type: Boolean,
      default: true,
    },
  },
  computed: {
    options() {
      return this.axisOption
    },
  },
  watch: {
    chartData: {
      handler: function (val) {
        this.initChart()
        this.echart.resize()
      },
      deep: true,
    },
  },
  data() {
    return {
      echart: null,
      axisOption: {
        xAxis: {
          type: 'category',
          data: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        },
        yAxis: {
          type: 'value',
        },
        color: ['#9a7fd1', '#588dd5', '#f5994e', '#c05050', '#59678c', '#c9ab00', '#7eb00a', '#6f5553', '#c14089'],
        series: [
          {
            data: [120, 200, 150, 80, 70, 110, 130],
            type: 'bar',
          },
        ],
      },
    }
  },
  methods: {
    initChart() {
      this.axisOption.xAxis.data = this.chartData.xData
      this.axisOption.series = this.chartData.series
      // this.initChartData()
      if (this.echart) {
        this.echart.setOption(this.options)
      } else {
        this.echart = echarts.init(this.$refs.echart)
        this.echart.setOption(this.options)
      }
    },
    initChartData() {
      this.axisOption.xAxis.data = this.chartData.xData
      this.axisOption.series = this.chartData.series
    },
    resizeChart() {
      this.echart ? this.echart.resize() : ''
    },
  },
  mounted() {
    window.addEventListener('resize', this.resizeChart)
  },
  destroyed() {
    window.removeEventListener('resize', this.resizeChart)
  },
}
</script>

<style lang="scss" scoped></style>
