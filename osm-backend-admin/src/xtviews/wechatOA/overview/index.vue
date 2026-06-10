<template>
  <div class="wechatoa-overview">
    <div class="title">统计概览</div>

    <!-- 统计卡片 -->
    <el-row :gutter="16" class="kpi-row" v-loading="loading">
      <el-col :span="6">
        <el-card class="kpi-card kpi-card--primary" shadow="hover">
          <div class="kpi-label">总关注人数</div>
          <div class="kpi-value">{{ stats.total_subscribe || 0 }}</div>
          <div class="kpi-icon">
            <i class="el-icon-user-solid" aria-hidden="true"></i>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="kpi-card kpi-card--success" shadow="hover">
          <div class="kpi-label">近30天新增关注</div>
          <div class="kpi-value">{{ stats.new_subscribe_30d || 0 }}</div>
          <div class="kpi-icon">
            <i class="el-icon-top" aria-hidden="true"></i>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="kpi-card kpi-card--warning" shadow="hover">
          <div class="kpi-label">近30天取消关注</div>
          <div class="kpi-value">{{ stats.unsubscribe_30d || 0 }}</div>
          <div class="kpi-icon">
            <i class="el-icon-bottom" aria-hidden="true"></i>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="kpi-card kpi-card--info" shadow="hover">
          <div class="kpi-label">小程序重合用户</div>
          <div class="kpi-value">{{ stats.unionid_overlap || 0 }}</div>
          <div class="kpi-icon">
            <i class="el-icon-connection" aria-hidden="true"></i>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 趋势图 -->
    <el-card class="chart-card" shadow="hover">
      <div slot="header" class="chart-header">
        <span class="chart-title">关注趋势（近30天）</span>
      </div>
      <div v-loading="loading" class="chart-body">
        <div v-if="!loading && (!stats.daily_trend || stats.daily_trend.length === 0)" class="empty-state">
          <i class="el-icon-data-line"></i>
          <span>暂无趋势数据</span>
        </div>
        <div v-show="stats.daily_trend && stats.daily_trend.length > 0" ref="trendChart" class="chart" role="img" aria-label="关注趋势图表"></div>
      </div>
    </el-card>
  </div>
</template>

<script>
import mrzzapi from '@/api/mrzzapi'
import echarts from 'echarts'
import { debounce } from '@/utils'

export default {
  name: 'wechatOA_overview_index',
  data() {
    return {
      loading: false,
      stats: {
        total_subscribe: 0,
        new_subscribe_30d: 0,
        unsubscribe_30d: 0,
        unionid_overlap: 0,
        daily_trend: []
      },
      chart: null,
      resizeHandler: null
    }
  },
  mounted() {
    this.loadOverview()
    this.resizeHandler = debounce(() => {
      if (this.chart) this.chart.resize()
    }, 200)
    window.addEventListener('resize', this.resizeHandler)
  },
  activated() {
    // keep-alive 缓存页面重新激活时刷新数据
    this.loadOverview()
  },
  beforeDestroy() {
    window.removeEventListener('resize', this.resizeHandler)
    if (this.chart) {
      this.chart.dispose()
      this.chart = null
    }
  },
  methods: {
    loadOverview() {
      this.loading = true
      mrzzapi._z.wechatOA.overview().then(res => {
        if (res.code === 200 && res.data) {
          // FM3: 合并赋值，保留默认结构，避免后端缺字段时页面报错
          this.stats = Object.assign({}, this.stats, res.data)
          this.$nextTick(() => {
            this.renderChart()
          })
        } else {
          this.$message.error(res.msg || '获取统计数据失败')
        }
      }).catch(() => {
        this.$message.error('获取统计数据失败')
      }).finally(() => {
        this.loading = false
      })
    },

    renderChart() {
      const trend = this.stats.daily_trend
      if (!this.$refs.trendChart || !trend || trend.length === 0) return

      if (!this.chart) {
        this.chart = echarts.init(this.$refs.trendChart)
      }

      const dates = trend.map(d => d.date)
      const newData = trend.map(d => d.new || 0)
      const unsubData = trend.map(d => d.unsubscribe || 0)

      this.chart.setOption({
        tooltip: {
          trigger: 'axis',
          axisPointer: { type: 'cross' }
        },
        legend: {
          data: ['新增关注', '取消关注'],
          bottom: 0
        },
        grid: {
          top: 20,
          right: 30,
          bottom: 60,
          left: 50,
          containLabel: true
        },
        xAxis: {
          type: 'category',
          data: dates,
          axisLabel: {
            fontSize: 11,
            rotate: dates.length > 15 ? 45 : 0
          },
          boundaryGap: false
        },
        yAxis: {
          type: 'value',
          minInterval: 1,
          splitLine: {
            lineStyle: { type: 'dashed', color: '#e2e8f0' }
          },
          axisLabel: { fontSize: 11 }
        },
        series: [
          {
            name: '新增关注',
            type: 'line',
            data: newData,
            smooth: true,
            symbol: 'circle',
            symbolSize: 6,
            lineStyle: { color: '#10b981', width: 2 },
            itemStyle: { color: '#10b981' },
            areaStyle: {
              color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 0, color: 'rgba(16, 185, 129, 0.2)' },
                { offset: 1, color: 'rgba(16, 185, 129, 0.02)' }
              ])
            }
          },
          {
            name: '取消关注',
            type: 'line',
            data: unsubData,
            smooth: true,
            symbol: 'circle',
            symbolSize: 6,
            lineStyle: { color: '#ef4444', width: 2 },
            itemStyle: { color: '#ef4444' },
            areaStyle: {
              color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 0, color: 'rgba(239, 68, 68, 0.15)' },
                { offset: 1, color: 'rgba(239, 68, 68, 0.02)' }
              ])
            }
          }
        ]
      }, true)
    }
  }
}
</script>

<style lang="scss" scoped>
@import "~@/styles/variables.scss";

@keyframes gentle-bounce {
  0%, 100% { transform: translate(-50%, -50%); }
  50% { transform: translate(-50%, calc(-50% - 6px)); }
}

.wechatoa-overview {
  padding: 0 14px 20px;

  .kpi-row {
    margin-bottom: 16px;
  }

  .kpi-card {
    position: relative;
    overflow: hidden;
    padding: 20px;
    border-radius: $radius-sm;
    min-height: 100px;
    transition: transform var(--anim-duration-fast, 200ms) var(--anim-ease-out, ease),
                box-shadow var(--anim-duration-fast, 200ms) var(--anim-ease-out, ease);

    &:hover {
      transform: translateY(var(--card-hover-lift, -2px));
      box-shadow: var(--card-hover-shadow, 0 8px 16px -4px rgba(0, 0, 0, 0.1));
    }

    ::v-deep .el-card__body {
      padding: 0;
    }

    .kpi-label {
      font-size: 13px;
      color: $slate-500;
      margin-bottom: 10px;
    }

    .kpi-value {
      font-size: 30px;
      font-weight: 700;
      color: $slate-800;
      line-height: 1.2;
    }

    .kpi-icon {
      position: absolute;
      right: 16px;
      top: 50%;
      transform: translateY(-50%);
      font-size: 48px;
      opacity: 0.12;
    }
  }

  .kpi-card--primary {
    border-top: 3px solid $indigo-500;
    .kpi-icon { color: $indigo-500; }
  }

  .kpi-card--success {
    border-top: 3px solid $color-success;
    .kpi-icon { color: $color-success; }
  }

  .kpi-card--warning {
    border-top: 3px solid $color-warning;
    .kpi-icon { color: $color-warning; }
  }

  .kpi-card--info {
    border-top: 3px solid $slate-400;
    .kpi-icon { color: $slate-400; }
  }

  .chart-card {
    .chart-header {
      display: flex;
      align-items: center;
    }

    .chart-title {
      font-size: 15px;
      font-weight: 600;
      color: $slate-800;
    }

    .chart-body {
      position: relative;
      min-height: 500px;
    }

    .chart {
      width: 100%;
      height: 500px;
    }

    .empty-state {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      text-align: center;
      color: $slate-300;

      i {
        font-size: 48px;
        display: block;
        margin-bottom: 8px;
        animation: gentle-bounce 2s ease-in-out infinite;
      }

      span {
        font-size: 14px;
      }
    }
  }
}
</style>
