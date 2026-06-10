<template>
  <div class="chart"></div>
</template>

<script>
import { merge } from 'lodash'
import echart from 'echarts'
import { BASIC_OPTION } from './default_option'
// import { COLOR_ARRAY } from '../color';
import ResizeListener from 'element-resize-detector'

export default {
  name: 'ChartPie',
  props: {
    seriesData: {
      type: Array,
      required: true,
      default: () => [],
    },
    extraOption: {
      type: Object,
      default: () => ({}),
    },
  },
  data() {
    return {
      chart: null,
    }
  },
  watch: {
    seriesData: {
      deep: true,
      handler() {
        this.updateChartView()
      },
    },
  },
  mounted() {
    // console.log(this.seriesData);
    this.chart = echart.init(this.$el)
    this.updateChartView()
    window.addEventListener('resize', this.handleWindowResize)
    this.addChartResizeListener()
  },
  beforeDestroy() {
    window.removeEventListener('resize', this.handleWindowResize)
  },
  methods: {
    /**
     * 将业务数据加入到基础样式配置中
     * @returns {Object} 完整的echart配置
     */
    assembleDataToOption() {
      const formatter = (name) => {
        const total = this.seriesData.reduce((acc, cur) => acc + cur.value, 0)
        const data = this.seriesData.find((item) => item.name === name) || {}
        const percent = data.value ? `${Math.round((data.value / total) * 100)}%` : '0%'
        // return `{a|${name}}{b|${percent}}`
        return `${name} ${data.value}`
      }

      return merge(
        {},
        // BASIC_OPTION,
        // { color: COLOR_ARRAY },
        {
          legend: {
            formatter,
            bottom: '15%',
            itemWidth: 10, //图例的宽度
            itemHeight: 10, //图例色块的高度
            icon: 'circle',
          },
          series: [
            {
              data: this.seriesData,
              type: 'pie',
              // top: 10,
              //x2: 80,
              bottom: 100,
              radius: ['45%', '60%'],
              // 设置值域的那指向线
              labelLine: {
                normal: {
                  length: 20,
                },
              },
              label: {
                normal: {
                  show: true,
                  //position: 'inner', // 设置标签位置，默认在饼状图外 可选值：'outer' ¦ 'inner（饼状图上）'
                  // formatter: '{a} {b} : {c}个 ({d}%)'   设置标签显示内容 ，默认显示{b}
                  // {a}指series.name  {b}指series.data的name
                  // {c}指series.data的value  {d}%指这一部分占总数的百分比
                  formatter: '{b} : {c} ({d}%)',
                },
              },
            },
          ],
        },
        this.extraOption
      )
    },

    /**
     * 对chart元素尺寸进行监听，当发生变化时同步更新echart视图
     */
    addChartResizeListener() {
      const instance = ResizeListener({
        strategy: 'scroll',
        callOnAdd: true,
      })

      instance.listenTo(this.$el, () => {
        if (!this.chart) return
        this.chart.resize()
      })
    },

    /**
     * 更新echart视图
     */
    updateChartView() {
      if (!this.chart) return

      const fullOption = this.assembleDataToOption()
      this.chart.setOption(fullOption, true)
    },

    /**
     * 当窗口缩放时，echart动态调整自身大小
     */
    handleWindowResize() {
      if (!this.chart) return
      this.chart.resize()
    },
  },
}
</script>

<style lang="scss" scoped>
.chart {
  width: 100%;
  height: 100%;
}
</style>