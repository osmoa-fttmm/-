<template>
  <div class="statistics-main">
    <div class="title">数据统计</div>
    <div class="filter-bar">
      <el-select v-model="selectedExam" placeholder="请选择试卷" @change="onExamChange" style="width: 400px;" size="medium">
        <el-option v-for="item in examList" :key="item.testpaper_id" :label="item.title" :value="item.testpaper_id"></el-option>
      </el-select>
      <el-button type="primary" size="medium" icon="el-icon-refresh" @click="refreshData" :loading="loading" style="margin-left: 10px;">刷新</el-button>
      <el-button v-if="selectedExam" type="warning" size="medium" icon="el-icon-download" @click="exportPdf" :loading="exporting" style="margin-left: 10px;">导出PDF</el-button>
    </div>

    <!-- 概览卡片 -->
    <el-row :gutter="16" class="summary-cards" v-if="selectedExam">
      <el-col :xs="12" :sm="8" :md="6" :lg="4" v-for="(card, index) in summaryCards" :key="index">
        <div class="summary-card" :style="{ borderTop: '3px solid ' + card.color }">
          <div class="card-value">{{ card.value }}</div>
          <div class="card-label">{{ card.label }}</div>
        </div>
      </el-col>
    </el-row>

    <div v-if="selectedExam" class="charts-container">
      <!-- 分数分布 + 时长分布 -->
      <el-row :gutter="16">
        <el-col :span="12">
          <div class="chart-box">
            <div class="chart-title">分数分布</div>
            <div ref="scoreChart" class="chart"></div>
          </div>
        </el-col>
        <el-col :span="12">
          <div class="chart-box">
            <div class="chart-title">答题时长分布</div>
            <div ref="durationChart" class="chart"></div>
          </div>
        </el-col>
      </el-row>

      <!-- 参与趋势 -->
      <div class="chart-box" style="margin-top: 16px;">
        <div class="chart-title">参与人数趋势{{ trendDateRange }}</div>
        <div ref="trendChart" class="chart" style="height: 300px;"></div>
      </div>

      <!-- 题目正确率 -->
      <div class="chart-box" style="margin-top: 16px;">
        <div class="chart-title">题目正确率排行</div>
        <div ref="accuracyChart" class="chart" :style="{ height: accuracyChartHeight }"></div>
      </div>
    </div>

    <div v-else class="empty-tip">
      <i class="el-icon-pie-chart" style="font-size: 48px; color: #c0c4cc;"></i>
      <p v-if="examList.length === 0">暂无试卷数据</p>
      <p v-else>请选择试卷查看统计数据</p>
    </div>
  </div>
</template>

<script>
import mrzzapi from '@/api/mrzzapi'
import echarts from 'echarts'
import html2canvas from 'html2canvas'
import jsPDF from 'jspdf'

export default {
  name: 'BhfExamStatistics',
  data() {
    return {
      routeData: { name: 'activityManage_bhfExam_statistics_index' },
      examList: [],
      selectedExam: '',
      loading: false,
      exporting: false,
      summary: {},
      scoreDistribution: [],
      durationDistribution: [],
      participantTrend: [],
      questionAccuracy: [],
      trendDateRange: '',
      scoreChartInstance: null,
      durationChartInstance: null,
      trendChartInstance: null,
      accuracyChartInstance: null,
    }
  },
  computed: {
    summaryCards() {
      const s = this.summary
      return [
        { label: '参与人数', value: s.participant_count || 0, color: '#409EFF' },
        { label: '已提交', value: s.submit_count || 0, color: '#67C23A' },
        { label: '平均分', value: s.avg_score || 0, color: '#E6A23C' },
        { label: '最高分', value: s.max_score || 0, color: '#F56C6C' },
        { label: '及格率', value: (s.pass_rate || 0) + '%', color: '#909399' },
        { label: '超时人数', value: s.overtime_count || 0, color: '#F56C6C' },
      ]
    },
    accuracyChartHeight() {
      const count = this.questionAccuracy.length
      return Math.max(300, count * 36) + 'px'
    }
  },
  created() {
    this.getExamList().then(() => {
      const queryId = this.$route.query.testpaper_id
      if (queryId) {
        this.selectedExam = queryId
        this.refreshData()
      }
    })
  },
  mounted() {
    this._handleResize = () => {
      if (this.scoreChartInstance) this.scoreChartInstance.resize()
      if (this.durationChartInstance) this.durationChartInstance.resize()
      if (this.trendChartInstance) this.trendChartInstance.resize()
      if (this.accuracyChartInstance) this.accuracyChartInstance.resize()
    }
    window.addEventListener('resize', this._handleResize)
  },
  beforeDestroy() {
    window.removeEventListener('resize', this._handleResize)
    if (this.scoreChartInstance) this.scoreChartInstance.dispose()
    if (this.durationChartInstance) this.durationChartInstance.dispose()
    if (this.trendChartInstance) this.trendChartInstance.dispose()
    if (this.accuracyChartInstance) this.accuracyChartInstance.dispose()
  },
  methods: {
    getExamList() {
      return mrzzapi._z.baExamManage.getExamSelectList({}).then(res => {
        if (res.err === 0) {
          this.examList = res.data.list || []
        }
      })
    },
    onExamChange() {
      if (this.selectedExam) {
        this.refreshData()
      }
    },
    refreshData() {
      if (!this.selectedExam) return
      this.loading = true
      const p = { testpaper_id: this.selectedExam }
      Promise.all([
        mrzzapi._z.baExamManage.getStatsSummary(p),
        mrzzapi._z.baExamManage.getScoreDistribution(p),
        mrzzapi._z.baExamManage.getDurationDistribution(p),
        mrzzapi._z.baExamManage.getParticipantTrend(p),
        mrzzapi._z.baExamManage.getQuestionAccuracy(p),
      ]).then(([summaryRes, scoreRes, durationRes, trendRes, accuracyRes]) => {
        this.loading = false
        if (summaryRes.err === 0) this.summary = summaryRes.data
        if (scoreRes.err === 0) this.scoreDistribution = scoreRes.data
        if (durationRes.err === 0) this.durationDistribution = durationRes.data
        if (trendRes.err === 0) {
          this.participantTrend = trendRes.data
          if (trendRes.data && trendRes.data.length > 0) {
            const startDate = trendRes.data[0].date
            const endDate = trendRes.data[trendRes.data.length - 1].date
            this.trendDateRange = '（' + startDate + ' ~ ' + endDate + '）'
          } else {
            this.trendDateRange = ''
          }
        }
        if (accuracyRes.err === 0) this.questionAccuracy = accuracyRes.data
        this.$nextTick(() => {
          this.renderScoreChart()
          this.renderDurationChart()
          this.renderTrendChart()
          this.renderAccuracyChart()
        })
      }).catch(() => {
        this.loading = false
        this.$message.error('数据加载失败')
      })
    },
    renderScoreChart() {
      if (!this.$refs.scoreChart) return
      if (this.scoreChartInstance) this.scoreChartInstance.dispose()
      this.scoreChartInstance = echarts.init(this.$refs.scoreChart)
      const data = this.scoreDistribution
      this.scoreChartInstance.setOption({
        tooltip: { trigger: 'axis' },
        xAxis: { type: 'category', data: data.map(d => d.label) },
        yAxis: { type: 'value', name: '人数' },
        series: [{
          type: 'bar',
          data: data.map(d => d.count),
          itemStyle: {
            color: function(params) {
              const colors = ['#F56C6C', '#E6A23C', '#E6A23C', '#67C23A', '#409EFF']
              return colors[params.dataIndex] || '#409EFF'
            }
          },
          barWidth: '50%',
          label: { show: true, position: 'top' }
        }]
      })
    },
    renderDurationChart() {
      if (!this.$refs.durationChart) return
      if (this.durationChartInstance) this.durationChartInstance.dispose()
      this.durationChartInstance = echarts.init(this.$refs.durationChart)
      const data = this.durationDistribution
      this.durationChartInstance.setOption({
        tooltip: { trigger: 'axis' },
        xAxis: { type: 'category', data: data.map(d => d.label) },
        yAxis: { type: 'value', name: '人数' },
        series: [{
          type: 'bar',
          data: data.map(d => d.count),
          itemStyle: { color: '#409EFF' },
          barWidth: '50%',
          label: { show: true, position: 'top' }
        }]
      })
    },
    renderTrendChart() {
      if (!this.$refs.trendChart) return
      if (this.trendChartInstance) this.trendChartInstance.dispose()
      this.trendChartInstance = echarts.init(this.$refs.trendChart)
      const data = this.participantTrend
      this.trendChartInstance.setOption({
        tooltip: { trigger: 'axis' },
        xAxis: {
          type: 'category',
          data: data.map(d => d.date.substring(5)),
          axisLabel: { rotate: 45 }
        },
        yAxis: { type: 'value', name: '人数', minInterval: 1 },
        series: [{
          type: 'line',
          data: data.map(d => d.count),
          smooth: true,
          areaStyle: { opacity: 0.1 },
          itemStyle: { color: '#409EFF' }
        }]
      })
    },
    exportPdf() {
      const examItem = this.examList.find(e => e.testpaper_id === this.selectedExam)
      const title = examItem ? examItem.title : '考试统计'
      this.exporting = true
      const el = this.$el.querySelector('.statistics-main') || this.$el
      html2canvas(el, {
        scale: 2,
        useCORS: true,
        allowTaint: false,
        backgroundColor: '#f0f2f5'
      }).then(canvas => {
        const contentWidth = canvas.width
        const contentHeight = canvas.height
        const a4Width = 595.28
        const a4Height = 841.89
        const imgWidth = a4Width
        const imgHeight = (a4Width / contentWidth) * contentHeight
        const pageHeight = (contentWidth / a4Width) * a4Height
        let leftHeight = contentHeight
        let position = 0
        const pageData = canvas.toDataURL('image/jpeg', 1.0)
        const pdf = new jsPDF('', 'pt', 'a4')
        if (leftHeight < pageHeight) {
          pdf.addImage(pageData, 'JPEG', 0, 0, imgWidth, imgHeight)
        } else {
          while (leftHeight > 0) {
            pdf.addImage(pageData, 'JPEG', 0, position, imgWidth, imgHeight)
            leftHeight -= pageHeight
            position -= a4Height
            if (leftHeight > 0) {
              pdf.addPage()
            }
          }
        }
        pdf.save(title + '-数据统计.pdf')
        this.$message.success('PDF导出成功')
      }).catch(() => {
        this.$message.error('PDF导出失败')
      }).finally(() => {
        this.exporting = false
      })
    },
    renderAccuracyChart() {
      if (!this.$refs.accuracyChart) return
      if (this.accuracyChartInstance) this.accuracyChartInstance.dispose()
      this.accuracyChartInstance = echarts.init(this.$refs.accuracyChart)
      const data = this.questionAccuracy
      this.accuracyChartInstance.setOption({
        tooltip: {
          trigger: 'axis',
          confine: true,
          extraCssText: 'max-width: 400px; white-space: normal; word-break: break-all;',
          formatter: function(params) {
            const d = data[params[0].dataIndex]
            return '<strong>' + d.title + '</strong><br/>正确率: ' + d.accuracy + '%<br/>答题人次: ' + d.total_answers + '<br/>答对人次: ' + d.correct_count
          }
        },
        grid: { left: '35%', right: '10%', top: '3%', bottom: '3%' },
        xAxis: { type: 'value', max: 100, name: '正确率 %' },
        yAxis: {
          type: 'category',
          data: data.map((d, i) => {
            const typeMap = { '1': '单选', '2': '多选', '3': '判断' }
            return (i + 1) + '. [' + (typeMap[d.type] || '') + '] ' + (d.title.length > 20 ? d.title.substring(0, 20) + '...' : d.title)
          }),
          axisLabel: { fontSize: 11 },
          inverse: false,
        },
        series: [{
          type: 'bar',
          data: data.map(d => ({
            value: d.accuracy,
            itemStyle: {
              color: d.accuracy < 40 ? '#F56C6C' : d.accuracy < 60 ? '#E6A23C' : '#67C23A'
            }
          })),
          barWidth: 18,
          label: {
            show: true,
            position: 'right',
            formatter: '{c}%'
          }
        }]
      })
    },
  }
}
</script>

<style lang="scss" scoped>
.statistics-main {
  padding: 0 14px;

  .title {
    font-weight: 600;
    font-size: 24px;
    color: #409EFF;
    letter-spacing: 4px;
    margin-bottom: 16px;
  }

  .filter-bar {
    margin-bottom: 16px;
    display: flex;
    align-items: center;
  }

  .summary-cards {
    margin-bottom: 16px;
  }

  .summary-card {
    background: #fff;
    border-radius: 4px;
    padding: 16px;
    box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
    text-align: center;

    .card-value {
      font-size: 28px;
      font-weight: 600;
      color: #303133;
      margin-bottom: 8px;
    }

    .card-label {
      font-size: 13px;
      color: #909399;
    }
  }

  .charts-container {
    .chart-box {
      background: #fff;
      border-radius: 4px;
      padding: 16px;
      box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);

      .chart-title {
        font-size: 15px;
        font-weight: 600;
        color: #303133;
        margin-bottom: 12px;
      }

      .chart {
        width: 100%;
        height: 300px;
      }
    }
  }

  .empty-tip {
    text-align: center;
    padding: 100px 0;
    color: #909399;

    p {
      margin-top: 16px;
      font-size: 14px;
    }
  }
}
</style>
