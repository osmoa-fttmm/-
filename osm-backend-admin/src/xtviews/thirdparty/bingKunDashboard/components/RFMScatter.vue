<template>
  <div class="rfm-scatter-wrapper">
    <div v-loading="loading" class="rfm-body">
      <div v-if="!loading && segments.length === 0" class="empty-state">
        <i class="el-icon-s-data" /><span>暂无 RFM 数据</span>
      </div>
      <template v-if="segments.length > 0">
        <!-- 分类汇总条 -->
        <div class="segment-summary">
          <div class="total-label">分析会员总数: {{ total }}</div>
        </div>
        <!-- 分类柱图 -->
        <div ref="barChart" class="bar-chart" />
        <!-- 分类明细表 -->
        <el-table :data="segments" border size="small" :header-cell-style="{ background: '#f5f7fa' }" class="segment-table">
          <el-table-column prop="label" label="客户分类" min-width="120">
            <template slot-scope="{ row }">
              <span :style="{ color: segmentColor(row.key) }">{{ row.label }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="count" label="人数" width="80" align="right" />
          <el-table-column prop="ratio" label="占比" width="90" align="center">
            <template slot-scope="{ row }">{{ row.ratio }}%</template>
          </el-table-column>
          <el-table-column prop="avgR" label="R 均值" width="80" align="center" />
          <el-table-column prop="avgF" label="F 均值" width="80" align="center" />
          <el-table-column prop="avgM" label="M 均值" width="80" align="center" />
        </el-table>
      </template>
    </div>
  </div>
</template>

<script>
import echarts from 'echarts'

const SEGMENT_COLORS = {
  champions: '#67C23A',
  loyal: '#409EFF',
  potential_loyal: '#00C1D4',
  new_customers: '#7B61FF',
  promising: '#E6A23C',
  need_attention: '#F56C6C',
  about_to_sleep: '#909399',
  lost: '#C0C4CC'
}

export default {
  name: 'RFMScatter',
  props: {
    segments: { type: Array, default: () => [] },
    total: { type: Number, default: 0 },
    loading: { type: Boolean, default: false }
  },
  data() {
    return { barChart: null }
  },
  watch: {
    segments: { deep: true, handler() { this.$nextTick(() => this.renderBarChart()) } }
  },
  mounted() {
    if (this.segments.length > 0) this.$nextTick(() => this.renderBarChart())
    window.addEventListener('resize', this.handleResize)
  },
  beforeDestroy() {
    window.removeEventListener('resize', this.handleResize)
    if (this.barChart) { this.barChart.dispose(); this.barChart = null }
  },
  methods: {
    handleResize() { this.barChart && this.barChart.resize() },
    segmentColor(key) { return SEGMENT_COLORS[key] || '#909399' },
    renderBarChart() {
      if (!this.$refs.barChart || !this.segments.length) return
      if (!this.barChart) this.barChart = echarts.init(this.$refs.barChart)

      const labels = this.segments.map(s => s.label)
      const counts = this.segments.map(s => s.count)
      const colors = this.segments.map(s => SEGMENT_COLORS[s.key] || '#909399')

      this.barChart.setOption({
        tooltip: {
          trigger: 'axis',
          formatter: params => {
            const s = this.segments[params[0].dataIndex]
            return `${s.label}<br/>人数: ${s.count}<br/>占比: ${s.ratio}%<br/>R: ${s.avgR} / F: ${s.avgF} / M: ${s.avgM}`
          }
        },
        grid: { top: 10, right: 20, bottom: 10, left: 20, containLabel: true },
        xAxis: { type: 'value', splitLine: { lineStyle: { type: 'dashed' }}},
        yAxis: { type: 'category', data: labels, inverse: true, axisLabel: { fontSize: 12 }},
        series: [{
          type: 'bar',
          data: counts.map((v, i) => ({ value: v, itemStyle: { color: colors[i], borderRadius: [0, 4, 4, 0] }})),
          barMaxWidth: 24,
          label: { show: true, position: 'right', fontSize: 11, color: '#606266', formatter: params => params.value + '人' }
        }]
      }, true)
      this.barChart.resize()
    }
  }
}
</script>

<style lang="scss" scoped>
.rfm-scatter-wrapper {
  .rfm-body { position: relative; min-height: 300px; }

  .segment-summary {
    display: flex;
    align-items: center;
    margin-bottom: 12px;
    .total-label { font-size: 14px; color: #606266; font-weight: 500; }
  }

  .bar-chart { width: 100%; height: 280px; }

  .segment-table { margin-top: 16px; }

  .empty-state {
    position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%);
    text-align: center; color: #C0C4CC;
    i { font-size: 36px; display: block; margin-bottom: 8px; }
  }
}
</style>
