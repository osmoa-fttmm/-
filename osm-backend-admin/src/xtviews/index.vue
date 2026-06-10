<template>
  <div class="home-page">
    <!-- Section 1: KPI Cards -->
    <div v-loading="loading.summary" class="section-kpi">
      <div class="kpi-grid">
        <div
          v-for="card in kpiCards"
          :key="card.key"
          class="kpi-card"
          :class="'kpi-card--' + card.theme"
          :style="hasRoleAccess(card.role) ? 'cursor:pointer' : 'cursor:default'"
          @click="goTo(card)"
        >
          <div class="kpi-header">
            <div class="kpi-icon-wrap" :class="'kpi-icon--' + card.theme">
              <i :class="card.icon" />
            </div>
            <el-tooltip :content="card.tooltip" placement="top" effect="light">
              <i class="el-icon-info kpi-tip" />
            </el-tooltip>
          </div>
          <div class="kpi-body">
            <div class="kpi-label">{{ card.label }}</div>
            <div class="kpi-value">{{ formatNum(card.value) }}</div>
            <div v-if="card.sub" class="kpi-sub">{{ card.sub }}</div>
          </div>
          <div v-if="hasRoleAccess(card.role)" class="kpi-footer">
            <span class="kpi-link-text">查看详情 <i class="el-icon-arrow-right" /></span>
          </div>
        </div>
      </div>
    </div>

    <!-- Section 2: Channel Overlap + Today Active -->
    <div class="section-two-col">
      <div class="col-left">
        <div v-loading="loading.overlap" class="panel">
          <div class="panel-header">
            <span class="panel-title">渠道用户重合</span>
            <span v-if="overlap.coverage_rate != null" class="panel-subtitle">
              (基于 unionid 关联，覆盖率 {{ overlap.coverage_rate }}%)
            </span>
          </div>
          <div class="panel-body">
            <table class="overlap-table">
              <tbody>
                <tr v-for="row in overlapRows" :key="row.key">
                  <td class="overlap-label">{{ row.label }}</td>
                  <td class="overlap-value">{{ formatNum(row.value) }}</td>
                </tr>
              </tbody>
            </table>
            <div v-if="overlap.cached_at" class="overlap-footer">
              缓存于 {{ overlap.cached_at }}
            </div>
          </div>
        </div>
      </div>
      <div class="col-right">
        <div v-loading="loading.active" class="panel">
          <div class="panel-header">
            <span class="panel-title">今日小程序活跃</span>
            <span v-if="activeData.dataTime" class="panel-subtitle">
              截至 {{ activeData.dataTime }}
            </span>
          </div>
          <div class="panel-body">
            <div class="active-metrics">
              <div class="active-item active-item--blue">
                <div class="active-icon"><i class="el-icon-view" /></div>
                <div class="active-info">
                  <div class="active-label">PV</div>
                  <div class="active-num">{{ formatNum(activeData.pv) }}</div>
                </div>
              </div>
              <div class="active-item active-item--green">
                <div class="active-icon"><i class="el-icon-user" /></div>
                <div class="active-info">
                  <div class="active-label">UV</div>
                  <div class="active-num">{{ formatNum(activeData.uv) }}</div>
                </div>
              </div>
              <div class="active-item active-item--orange">
                <div class="active-icon"><i class="el-icon-s-custom" /></div>
                <div class="active-info">
                  <div class="active-label">新注册</div>
                  <div class="active-num">{{ formatNum(activeData.newReg) }}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Section 3: User Growth Trend -->
    <div v-loading="loading.trend" class="panel">
      <div class="panel-header">
        <span class="panel-title">用户增长趋势（近30天）</span>
      </div>
      <div class="panel-body">
        <div ref="trendChart" class="trend-chart" />
      </div>
    </div>

    <!-- Section 5: Quick Links -->
    <div class="panel panel--links">
      <div class="panel-header panel-header--toggle" @click="toggleLinks">
        <span class="panel-title">便捷链接</span>
        <el-button type="text" size="mini">
          {{ linksExpanded ? '收起' : '展开' }}
          <i :class="linksExpanded ? 'el-icon-arrow-up' : 'el-icon-arrow-down'" />
        </el-button>
      </div>
      <transition name="links-slide">
        <div v-show="linksExpanded" class="panel-body">
          <div class="links-grid">
            <div v-for="group in linkGroups" :key="group.title" class="link-group">
              <div class="link-group-title">{{ group.title }}</div>
              <ul class="link-list">
                <li v-for="(link, i) in group.links" :key="i">
                  <a :href="link.url" target="_blank" rel="noopener">
                    <i class="el-icon-link" />
                    {{ link.name }}
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </transition>
    </div>
  </div>
</template>

<script>
import subapi from '@/api/subapi'
import mrzzapi from '@/api/mrzzapi'
import echarts from 'echarts'
import ResizeListener from 'element-resize-detector'

export default {
  name: 'Home',
  data() {
    return {
      loading: {
        summary: false,
        overlap: false,
        active: false,
        trend: false,
        rankings: false
      },
      // Section 1: KPI Summary
      summary: {
        pos_total: 0,
        mini_total: 0,
        mini_today: 0,
        official_total: 0,
        official_today: 0,
        wecom_contact_total: 0,
        wecom_follow_user_count: 0
      },
      // Section 2 left: Channel Overlap
      overlap: {
        mini_with_unionid: 0,
        mini_and_official: 0,
        mini_and_wecom: 0,
        official_and_wecom: 0,
        all_three: 0,
        coverage_rate: null,
        cached_at: ''
      },
      // Section 2 right: Today Active
      activeData: {
        pv: 0,
        uv: 0,
        newReg: 0,
        dataTime: ''
      },
      // Section 3: Growth Trend
      trendData: {
        dates: [],
        mini: [],
        official: [],
        wecom: []
      },
      trendChart: null,
      // Section 4: Top Rankings
      topStores: [],
      topBAs: [],
      topProducts: [],
      // Section 5: Quick Links
      linksExpanded: false,
      linkGroups: [
        {
          title: '微信生态',
          links: [
            { name: '企业邮箱后台扫码入口', url: 'https://exmail.qq.com/login' },
            { name: '微信公众平台后台扫码入口', url: 'https://mp.weixin.qq.com/' },
            { name: '企业微信后台扫码入口', url: 'https://work.weixin.qq.com/wework_admin/loginpage_wx?from=' },
            { name: '企业微信开发者中心', url: 'https://developer.work.weixin.qq.com/document' },
            { name: '小程序直播后台', url: 'https://live.weixin.qq.com/livemp/login' }
          ]
        },
        {
          title: '电商生态',
          links: [
            { name: '数据赢家开放平台接口文档入口', url: 'https://open.shujuyingjia.com/#/apidoc?type=38' },
            { name: '聚水潭ERP后台登录入口', url: 'https://www.erp321.com/login.aspx' },
            { name: '小红书商家管理平台登录入口', url: 'https://customer.xiaohongshu.com/login?service=https://ark.xiaohongshu.com/' },
            { name: '抖音来客登录入口', url: 'https://life.douyin.com/p/cert_center/brand_list?groupid=1771011251011596&life_account_id=7254061895160694784/' },
            { name: '欧诗漫珍选商城登录入口', url: 'https://do.anssy.com/osmsp' }
          ]
        },
        {
          title: 'SCRM',
          links: [
            { name: '卓尔CDXP后台登录入口', url: 'https://cdxp.growknows.cn/login?projectName=o5fs5buu' },
            { name: '百货秉坤系统后台登录入口', url: 'https://osm.haoduoke.cn/sso/login?ssoRedirectUrl=https%3A%2F%2Fosm.haoduoke.cn%2Fk%2Fpc%2Ftab%2Ftab_Bsc_data%2Fpage3%2FTmcA8d1f6aa%3FappMenuCode%3Dnbsc_96d233b7' }
          ]
        },
        {
          title: '云服务',
          links: [
            { name: '阿里云登录入口', url: 'https://account.aliyun.com/login/login.htm?spm=5176.28055625.J_3207526240.43.2be1154a6sVmNE&oauth_callback=https%3A%2F%2Fwww.aliyun.com%2F' },
            { name: '腾讯云登录入口', url: 'https://cloud.tencent.com/login?s_url=https%3A%2F%2Fconsole.cloud.tencent.com%2F' },
            { name: '腾讯问卷后台登录入口', url: 'https://wj.qq.com/mine.html?org=60015997246' },
            { name: '云片短信后台登录入口', url: 'https://www.yunpian.com/entry' }
          ]
        },
        {
          title: '实用工具',
          links: [
            { name: '腾讯地图经纬度获取', url: 'https://lbs.qq.com/getPoint/#S' },
            { name: '草料二维码', url: 'https://cli.im/' }
          ]
        },
        {
          title: '开发文档',
          links: [
            { name: 'vue-element-admin 官网', url: 'https://panjiachen.gitee.io/vue-element-admin-site/zh/' }
          ]
        }
      ]
    }
  },
  computed: {
    kpiCards() {
      const s = this.summary
      return [
        {
          key: 'pos',
          label: 'POS 会员',
          value: s.pos_total,
          sub: '--',
          icon: 'el-icon-bank-card',
          theme: 'blue',
          link: '/thirdparty/bingKunMembers/index',
          role: 'thirdparty_bingKunMembers',
          tooltip: 'POS 系统同步的百货会员总数'
        },
        {
          key: 'mini',
          label: '小程序用户',
          value: s.mini_total,
          sub: s.mini_today > 0 ? '今日 +' + this.formatNum(s.mini_today) : '今日 +0',
          icon: 'el-icon-mobile-phone',
          theme: 'green',
          link: '/userManage/userManagement/index',
          role: 'userManage_appletsUser',
          tooltip: '微信小程序累计注册用户'
        },
        {
          key: 'official',
          label: '公众号粉丝',
          value: s.official_total,
          sub: s.official_today > 0 ? '今日 +' + this.formatNum(s.official_today) : '今日 +0',
          icon: 'el-icon-chat-dot-round',
          theme: 'orange',
          link: '/wechatOA/fans',
          role: 'wechatOA_fans',
          tooltip: '微信公众号当前关注粉丝总数'
        },
        {
          key: 'wecom',
          label: '企微客户',
          value: s.wecom_contact_total,
          sub: s.wecom_follow_user_count > 0 ? '员工 ' + this.formatNum(s.wecom_follow_user_count) + ' 人' : '--',
          icon: 'el-icon-s-custom',
          theme: 'indigo',
          link: '/wecom/external',
          role: 'wecom_external',
          tooltip: '企业微信添加的外部联系人总数'
        }
      ]
    },
    overlapRows() {
      const o = this.overlap
      return [
        { key: 'unionid', label: '小程序用户（有 unionid）', value: o.mini_with_unionid },
        { key: 'mini_official', label: '小程序 ∩ 公众号', value: o.mini_and_official },
        { key: 'mini_wecom', label: '小程序 ∩ 企微', value: o.mini_and_wecom },
        { key: 'official_wecom', label: '公众号 ∩ 企微', value: o.official_and_wecom },
        { key: 'all', label: '三端重合', value: o.all_three }
      ]
    },
    rankingSections() {
      return [
        { key: 'stores', title: '门店 TOP5（近30天）', list: this.topStores },
        { key: 'bas', title: 'BA 排行 TOP5（近30天）', list: this.topBAs },
        { key: 'products', title: '热门产品 TOP5（近30天）', list: this.topProducts }
      ]
    }
  },
  mounted() {
    this.linksExpanded = localStorage.getItem('home_links_expanded') === 'true'
    this.loadAllData()
  },
  beforeDestroy() {
    if (this.trendChart) {
      window.removeEventListener('resize', this.handleTrendResize)
      this.trendChart.dispose()
      this.trendChart = null
    }
  },
  methods: {
    loadAllData() {
      this.loadSummary()
      this.loadOverlap()
      this.loadActive()
      this.loadTrend()
      // this.loadRankings() // TODO: topRankings API 超时，待后端优化后启用
    },

    // -- Section 1: KPI Summary --
    loadSummary() {
      this.loading.summary = true
      mrzzapi._z.wecom.getHomeSummary({}).then(res => {
        if (res.code == 200 && res.data) {
          const d = res.data
          this.summary = {
            pos_total: d.pos_total || 0,
            mini_total: d.mini_total || 0,
            mini_today: d.mini_today || 0,
            official_total: d.official_total || 0,
            official_today: d.official_today || 0,
            wecom_contact_total: d.wecom_contact_total || 0,
            wecom_follow_user_count: d.wecom_follow_user_count || 0
          }
        }
      }).catch(err => {
        console.error('getHomeSummary failed:', err)
      }).finally(() => {
        this.loading.summary = false
      })
    },

    // -- Section 2 left: Channel Overlap --
    loadOverlap() {
      this.loading.overlap = true
      mrzzapi._z.wecom.getChannelOverlap({}).then(res => {
        if (res.code == 200 && res.data) {
          const d = res.data
          this.overlap = {
            mini_with_unionid: d.mini_with_unionid || 0,
            mini_and_official: d.mini_and_official || 0,
            mini_and_wecom: d.mini_and_wecom || 0,
            official_and_wecom: d.official_and_wecom || 0,
            all_three: d.all_three || 0,
            coverage_rate: d.unionid_coverage || d.coverage_rate || null,
            cached_at: d.cached_at || ''
          }
        }
      }).catch(err => {
        console.error('getChannelOverlap failed:', err)
      }).finally(() => {
        this.loading.overlap = false
      })
    },

    // -- Section 2 right: Today Active (existing API) --
    loadActive() {
      this.loading.active = true
      const date = new Date()
      const y = date.getFullYear()
      const m = date.getMonth() + 1
      const d = date.getDate()
      const startTime = `${y}-${m}-${d} 00:00:00`
      const endTime = `${y}-${m}-${d} 23:59:59`
      subapi._w.home.getUVAndPV({ startTime, endTime }).then(res => {
        if (res.err === 0) {
          const rs = res.data
          this.activeData = {
            pv: rs.loginNumber || 0,
            uv: rs.loginTimes || 0,
            newReg: rs.newRegistrations || 0,
            dataTime: endTime.split(' ')[0]
          }
        }
      }).catch(err => {
        console.error('getUVAndPV failed:', err)
      }).finally(() => {
        this.loading.active = false
      })
    },

    // -- Section 3: Growth Trend --
    loadTrend() {
      this.loading.trend = true
      mrzzapi._z.wecom.getUserGrowthTrend({ days: 30 }).then(res => {
        if (res.code == 200 && res.data) {
          const d = res.data
          this.trendData = {
            dates: d.dates || [],
            mini: d.miniprogram || d.mini || [],
            official: d.official_account || d.official || [],
            wecom: d.wecom || []
          }
          this.$nextTick(() => {
            this.renderTrendChart()
          })
        }
      }).catch(err => {
        console.error('getUserGrowthTrend failed:', err)
      }).finally(() => {
        this.loading.trend = false
      })
    },

    renderTrendChart() {
      const el = this.$refs.trendChart
      if (!el) return
      if (this.trendChart) {
        this.trendChart.dispose()
      }
      this.trendChart = echarts.init(el)
      const option = {
        tooltip: {
          trigger: 'axis',
          backgroundColor: 'rgba(255,255,255,0.96)',
          borderColor: '#e2e8f0',
          borderWidth: 1,
          textStyle: { color: '#334155', fontSize: 13 },
          axisPointer: { type: 'cross', crossStyle: { color: '#94a3b8' }}
        },
        legend: {
          data: ['小程序', '公众号', '企微'],
          bottom: 0,
          textStyle: { color: '#64748b', fontSize: 12 }
        },
        grid: {
          left: '3%',
          right: '4%',
          top: '12%',
          bottom: '14%',
          containLabel: true
        },
        xAxis: {
          type: 'category',
          data: this.trendData.dates,
          axisLabel: {
            color: '#94a3b8',
            fontSize: 11,
            formatter: function(val) {
              return val ? val.slice(5) : ''
            }
          },
          axisLine: { lineStyle: { color: '#e2e8f0' }},
          axisTick: { show: false }
        },
        yAxis: [
          {
            type: 'value',
            name: '小程序/公众号',
            nameTextStyle: { color: '#94a3b8', fontSize: 11 },
            axisLabel: { color: '#94a3b8', fontSize: 11 },
            splitLine: { lineStyle: { color: '#f1f5f9', type: 'dashed' }},
            axisLine: { show: false },
            axisTick: { show: false }
          },
          {
            type: 'value',
            name: '企微',
            nameTextStyle: { color: '#94a3b8', fontSize: 11 },
            axisLabel: { color: '#94a3b8', fontSize: 11 },
            splitLine: { show: false },
            axisLine: { show: false },
            axisTick: { show: false }
          }
        ],
        series: [
          {
            name: '小程序',
            type: 'line',
            data: this.trendData.mini,
            smooth: true,
            symbol: 'circle',
            symbolSize: 6,
            lineStyle: { width: 2.5, color: '#3b82f6' },
            itemStyle: { color: '#3b82f6' },
            areaStyle: {
              color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 0, color: 'rgba(59, 130, 246, 0.15)' },
                { offset: 1, color: 'rgba(59, 130, 246, 0.02)' }
              ])
            }
          },
          {
            name: '公众号',
            type: 'line',
            data: this.trendData.official,
            smooth: true,
            symbol: 'circle',
            symbolSize: 6,
            lineStyle: { width: 2.5, color: '#10b981' },
            itemStyle: { color: '#10b981' },
            areaStyle: {
              color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 0, color: 'rgba(16, 185, 129, 0.15)' },
                { offset: 1, color: 'rgba(16, 185, 129, 0.02)' }
              ])
            }
          },
          {
            name: '企微',
            type: 'line',
            yAxisIndex: 1,
            data: this.trendData.wecom,
            smooth: true,
            symbol: 'circle',
            symbolSize: 6,
            lineStyle: { width: 2.5, color: '#f97316' },
            itemStyle: { color: '#f97316' },
            areaStyle: {
              color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 0, color: 'rgba(249, 115, 22, 0.15)' },
                { offset: 1, color: 'rgba(249, 115, 22, 0.02)' }
              ])
            }
          }
        ]
      }
      this.trendChart.setOption(option)
      window.addEventListener('resize', this.handleTrendResize)
      // Also listen for container resizes
      const resizeDetector = ResizeListener({ strategy: 'scroll', callOnAdd: true })
      resizeDetector.listenTo(el, () => {
        if (this.trendChart) this.trendChart.resize()
      })
    },

    handleTrendResize() {
      if (this.trendChart) this.trendChart.resize()
    },

    // -- Section 4: Top Rankings --
    loadRankings() {
      this.loading.rankings = true
      mrzzapi.bingkunDashboardV2.topRankings({}).then(res => {
        if (res.code == 200 && res.data) {
          this.topStores = (res.data.topStores || []).slice(0, 5)
          this.topBAs = (res.data.topBAs || []).slice(0, 5)
          this.topProducts = (res.data.topProducts || []).slice(0, 5)
        }
      }).catch(err => {
        console.error('topRankings failed:', err)
        // Use placeholders if API unavailable
        // TODO: wire up when API format confirmed
      }).finally(() => {
        this.loading.rankings = false
      })
    },

    // -- Helpers --
    formatNum(val) {
      const num = Number(val)
      if (isNaN(num)) return '--'
      return num.toLocaleString('zh-CN')
    },

    formatAmount(val) {
      const num = Number(val)
      if (isNaN(num)) return '--'
      if (num >= 10000) return (num / 10000).toFixed(1) + '万'
      return num.toLocaleString('zh-CN', { maximumFractionDigits: 0 })
    },

    rankBarWidth(item, list) {
      if (!list || !list.length) return 0
      const max = list[0].amount || 1
      return Math.max(5, (item.amount / max) * 100)
    },

    hasRoleAccess(role) {
      if (!role) return false
      var roles = this.$store.getters.roles || []
      return roles.indexOf(role) !== -1
    },
    goTo(card) {
      if (!card || !card.link) return
      if (!this.hasRoleAccess(card.role)) {
        this.$message.warning('暂无该模块的访问权限')
        return
      }
      this.$router.push(card.link)
    },

    toggleLinks() {
      this.linksExpanded = !this.linksExpanded
      localStorage.setItem('home_links_expanded', String(this.linksExpanded))
    }
  }
}
</script>

<style lang="scss" scoped>
@import "@/styles/variables.scss";

.home-page {
  padding: 24px;
  max-width: 1400px;
}

/* ===== Section 1: KPI Cards ===== */
.kpi-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}

.kpi-card {
  background: #fff;
  border: 1px solid $slate-200;
  border-radius: $radius-lg;
  padding: 20px;
  cursor: pointer;
  transition: box-shadow 0.2s, transform 0.2s;
  display: flex;
  flex-direction: column;
  gap: 12px;

  &:hover {
    box-shadow: $shadow-md;
    transform: translateY(-2px);
  }
}

.kpi-card--blue { border-top: 3px solid #3b82f6; }
.kpi-card--green { border-top: 3px solid #10b981; }
.kpi-card--orange { border-top: 3px solid #f97316; }
.kpi-card--indigo { border-top: 3px solid $indigo-500; }

.kpi-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.kpi-icon-wrap {
  width: 40px;
  height: 40px;
  border-radius: $radius-lg;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
}

.kpi-icon--blue { background: rgba(59, 130, 246, 0.1); color: #3b82f6; }
.kpi-icon--green { background: rgba(16, 185, 129, 0.1); color: #10b981; }
.kpi-icon--orange { background: rgba(249, 115, 22, 0.1); color: #f97316; }
.kpi-icon--indigo { background: $indigo-50; color: $indigo-600; }

.kpi-tip {
  color: $slate-400;
  font-size: 14px;
  cursor: help;
}

.kpi-body {
  flex: 1;
}

.kpi-label {
  font-size: 13px;
  color: $slate-500;
  margin-bottom: 4px;
}

.kpi-value {
  font-size: 28px;
  font-weight: 700;
  color: $slate-800;
  font-variant-numeric: tabular-nums;
  line-height: 1.2;
}

.kpi-sub {
  font-size: 12px;
  color: $slate-400;
  margin-top: 4px;
}

.kpi-footer {
  border-top: 1px solid $slate-100;
  padding-top: 10px;
}

.kpi-link-text {
  font-size: 12px;
  color: $indigo-500;
  font-weight: 500;

  i { font-size: 11px; }
}

/* ===== Section 2: Two Columns ===== */
.section-two-col {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  margin-top: 20px;
}

/* ===== Panel (shared card style) ===== */
.panel {
  background: #fff;
  border: 1px solid $slate-200;
  border-radius: $radius-lg;
  overflow: hidden;
  margin-bottom: 0;
}

.panel + .panel,
.section-three-col,
.panel--links {
  margin-top: 20px;
}

// When panel is a direct child of the page (Section 3)
.home-page > .panel {
  margin-top: 20px;
}

.panel-header {
  padding: 16px 20px;
  border-bottom: 1px solid $slate-100;
  display: flex;
  align-items: center;
  gap: 8px;
}

.panel-header--toggle {
  cursor: pointer;
  justify-content: space-between;

  &:hover {
    background: $slate-50;
  }
}

.panel-title {
  font-size: 15px;
  font-weight: 600;
  color: $slate-800;
}

.panel-subtitle {
  font-size: 12px;
  color: $slate-400;
  font-weight: 400;
}

.panel-body {
  padding: 20px;
}

/* ===== Overlap Table ===== */
.overlap-table {
  width: 100%;
  border-collapse: collapse;

  tr {
    border-bottom: 1px solid $slate-100;

    &:last-child {
      border-bottom: none;
    }
  }

  td {
    padding: 10px 0;
  }
}

.overlap-label {
  font-size: 13px;
  color: $slate-600;
}

.overlap-value {
  text-align: right;
  font-size: 15px;
  font-weight: 600;
  color: $slate-800;
  font-variant-numeric: tabular-nums;
}

.overlap-footer {
  text-align: right;
  font-size: 11px;
  color: $slate-400;
  margin-top: 12px;
  padding-top: 8px;
  border-top: 1px solid $slate-100;
}

/* ===== Active Metrics ===== */
.active-metrics {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.active-item {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px 16px;
  border-radius: $radius-lg;
  border: 1px solid $slate-100;
}

.active-item--blue {
  background: rgba(59, 130, 246, 0.04);
  border-color: rgba(59, 130, 246, 0.12);

  .active-icon { color: #3b82f6; background: rgba(59, 130, 246, 0.1); }
}

.active-item--green {
  background: rgba(16, 185, 129, 0.04);
  border-color: rgba(16, 185, 129, 0.12);

  .active-icon { color: #10b981; background: rgba(16, 185, 129, 0.1); }
}

.active-item--orange {
  background: rgba(249, 115, 22, 0.04);
  border-color: rgba(249, 115, 22, 0.12);

  .active-icon { color: #f97316; background: rgba(249, 115, 22, 0.1); }
}

.active-icon {
  width: 40px;
  height: 40px;
  border-radius: $radius-lg;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  flex-shrink: 0;
}

.active-info {
  flex: 1;
}

.active-label {
  font-size: 12px;
  color: $slate-500;
  margin-bottom: 2px;
}

.active-num {
  font-size: 24px;
  font-weight: 700;
  color: $slate-800;
  font-variant-numeric: tabular-nums;
}

/* ===== Trend Chart ===== */
.trend-chart {
  width: 100%;
  height: 360px;
}

/* ===== Section 4: Three Columns ===== */
.section-three-col {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;

  .panel {
    margin-top: 0;
  }
}

.rank-empty {
  text-align: center;
  padding: 40px 0;
  color: $slate-400;

  i {
    font-size: 36px;
    display: block;
    margin-bottom: 8px;
  }

  span {
    font-size: 13px;
  }
}

.rank-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 0;

  & + .rank-item {
    border-top: 1px solid $slate-50;
  }
}

.rank-badge {
  display: inline-flex;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: $slate-300;
  color: #fff;
  font-size: 11px;
  font-weight: 700;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;

  &--1 { background: #3b82f6; }
  &--2 { background: #60a5fa; }
  &--3 { background: #93c5fd; }
}

.rank-name {
  font-size: 13px;
  color: $slate-700;
  width: 100px;
  flex-shrink: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.rank-bar-wrap {
  flex: 1;
  height: 12px;
  background: $slate-100;
  border-radius: 6px;
  overflow: hidden;
}

.rank-bar-fill {
  display: block;
  height: 100%;
  border-radius: 6px;
  background: linear-gradient(90deg, #3b82f6, #60a5fa);
  transition: width 0.6s ease;
}

.rank-val {
  font-size: 12px;
  font-weight: 600;
  color: $slate-600;
  width: 56px;
  text-align: right;
  flex-shrink: 0;
}

/* ===== Section 5: Quick Links ===== */
.links-slide-enter-active,
.links-slide-leave-active {
  transition: all 0.3s ease;
  max-height: 800px;
  overflow: hidden;
}

.links-slide-enter,
.links-slide-leave-to {
  max-height: 0;
  padding-top: 0;
  padding-bottom: 0;
  opacity: 0;
}

.links-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}

.link-group {
  background: $slate-50;
  border: 1px solid $slate-100;
  border-radius: $radius-lg;
  padding: 16px;
}

.link-group-title {
  font-size: 14px;
  font-weight: 600;
  color: $slate-700;
  margin-bottom: 10px;
  padding-bottom: 8px;
  padding-left: 10px;
  border-bottom: 1px solid $slate-200;
  border-left: 3px solid $indigo-400;
}

.link-list {
  list-style: none;
  padding: 0;
  margin: 0;

  li {
    margin-bottom: 4px;

    &:last-child { margin-bottom: 0; }
  }

  a {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 13px;
    color: $slate-600;
    padding: 5px 8px;
    border-radius: $radius-md;
    transition: all 0.15s;
    text-decoration: none;

    i { font-size: 12px; color: $slate-400; }

    &:hover {
      background: #fff;
      color: $indigo-600;
      box-shadow: $shadow-sm;

      i { color: $indigo-400; }
    }
  }
}

/* ===== Responsive ===== */
@media (max-width: 1200px) {
  .kpi-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .section-three-col {
    grid-template-columns: 1fr;
  }

  .links-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 768px) {
  .kpi-grid {
    grid-template-columns: 1fr;
  }

  .section-two-col {
    grid-template-columns: 1fr;
  }

  .links-grid {
    grid-template-columns: 1fr;
  }
}
</style>
