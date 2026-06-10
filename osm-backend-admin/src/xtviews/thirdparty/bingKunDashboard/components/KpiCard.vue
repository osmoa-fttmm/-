<template>
  <div class="kpi-card" :style="{ borderTop: '3px solid ' + color }" @click="$emit('click')">
    <div class="kpi-header">
      <span class="kpi-label">{{ label }}</span>
      <i v-if="clickable" class="el-icon-right kpi-drill-icon" />
    </div>
    <div class="kpi-body">
      <div class="kpi-value">{{ formattedValue }}</div>
      <div v-if="miniChart && miniChartData.length > 0" ref="miniChart" class="kpi-mini-chart" />
    </div>
    <div class="kpi-footer">
      <span v-if="yoyLabel" class="kpi-compare">
        <span class="compare-label">同比</span>
        <span :class="['compare-value', yoyClass]">
          <i :class="yoyIcon" />
          {{ yoyLabel }}
        </span>
      </span>
      <span v-if="momLabel" class="kpi-compare">
        <span class="compare-label">环比</span>
        <span :class="['compare-value', momClass]">
          <i :class="momIcon" />
          {{ momLabel }}
        </span>
      </span>
      <span v-if="subText" class="kpi-sub-text">{{ subText }}</span>
    </div>
  </div>
</template>

<script>
import echarts from 'echarts'

export default {
  name: 'KpiCard',
  props: {
    label: { type: String, default: '' },
    value: { type: [Number, String], default: 0 },
    color: { type: String, default: '#409EFF' },
    prefix: { type: String, default: '' },
    suffix: { type: String, default: '' },
    yoy: { type: Number, default: null },
    mom: { type: Number, default: null },
    subText: { type: String, default: '' },
    miniChart: { type: Boolean, default: false },
    miniChartData: { type: Array, default: () => [] },
    clickable: { type: Boolean, default: true },
    isPercent: { type: Boolean, default: false },
    isCount: { type: Boolean, default: false },
    isText: { type: Boolean, default: false }
  },
  data() {
    return {
      chart: null
    }
  },
  computed: {
    formattedValue() {
      if (this.isText) {
        return this.prefix + this.value + this.suffix
      }
      if (this.isPercent) {
        return this.prefix + Number(this.value).toFixed(1) + '%' + this.suffix
      }
      if (this.isCount) {
        return this.prefix + this.formatNumber(this.value) + this.suffix
      }
      return this.prefix + this.formatAmount(this.value) + this.suffix
    },
    yoyLabel() {
      if (this.yoy === null || this.yoy === undefined) return ''
      return Math.abs(this.yoy).toFixed(1) + '%'
    },
    momLabel() {
      if (this.mom === null || this.mom === undefined) return ''
      return Math.abs(this.mom).toFixed(1) + '%'
    },
    yoyClass() {
      if (this.yoy === null) return ''
      return this.yoy >= 0 ? 'up' : 'down'
    },
    momClass() {
      if (this.mom === null) return ''
      return this.mom >= 0 ? 'up' : 'down'
    },
    yoyIcon() {
      if (this.yoy === null) return ''
      return this.yoy >= 0 ? 'el-icon-top' : 'el-icon-bottom'
    },
    momIcon() {
      if (this.mom === null) return ''
      return this.mom >= 0 ? 'el-icon-top' : 'el-icon-bottom'
    }
  },
  watch: {
    miniChartData: {
      deep: true,
      handler() {
        this.$nextTick(() => {
          this.renderMiniChart()
        })
      }
    }
  },
  mounted() {
    if (this.miniChart && this.miniChartData.length > 0) {
      this.$nextTick(() => {
        this.renderMiniChart()
      })
    }
  },
  beforeDestroy() {
    if (this.chart) {
      this.chart.dispose()
      this.chart = null
    }
  },
  methods: {
    formatAmount(val) {
      const num = Number(val)
      if (isNaN(num)) return '0'
      if (num >= 10000) {
        return (num / 10000).toFixed(1) + '万'
      }
      return num.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    },
    formatNumber(val) {
      const num = Number(val)
      if (isNaN(num)) return '0'
      return num.toLocaleString('zh-CN')
    },
    renderMiniChart() {
      if (!this.$refs.miniChart) return
      if (this.chart) {
        this.chart.dispose()
      }
      this.chart = echarts.init(this.$refs.miniChart)
      this.chart.setOption({
        grid: { top: 2, right: 2, bottom: 2, left: 2 },
        xAxis: { type: 'category', show: false, data: this.miniChartData.map((_, i) => i) },
        yAxis: { type: 'value', show: false },
        series: [{
          type: 'line',
          data: this.miniChartData,
          smooth: true,
          symbol: 'none',
          lineStyle: { width: 1.5, color: this.color },
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: this.color + '40' },
              { offset: 1, color: this.color + '05' }
            ])
          }
        }]
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.kpi-card {
  background: #fff;
  border-radius: 4px;
  padding: 14px 16px;
  height: 120px;
  box-sizing: border-box;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.06);
  cursor: pointer;
  transition: box-shadow 0.25s, transform 0.2s;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  overflow: hidden;

  &:hover {
    box-shadow: 0 4px 16px 0 rgba(0, 0, 0, 0.12);
    transform: translateY(-1px);
  }

  .kpi-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .kpi-label {
    font-size: 13px;
    color: #909399;
    font-weight: 500;
  }

  .kpi-drill-icon {
    color: #C0C4CC;
    font-size: 14px;
  }

  .kpi-body {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .kpi-value {
    font-size: 22px;
    font-weight: 700;
    color: #303133;
    line-height: 1.2;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .kpi-mini-chart {
    width: 60px;
    height: 32px;
    flex-shrink: 0;
    margin-left: 8px;
  }

  .kpi-footer {
    display: flex;
    gap: 12px;
    align-items: center;
  }

  .kpi-compare {
    font-size: 12px;
    display: flex;
    align-items: center;
    gap: 3px;
  }

  .compare-label {
    color: #909399;
  }

  .compare-value {
    font-weight: 500;

    &.up {
      color: #67C23A;
    }

    &.down {
      color: #F56C6C;
    }
  }

  .kpi-sub-text {
    font-size: 12px;
    color: #909399;
  }
}
</style>
