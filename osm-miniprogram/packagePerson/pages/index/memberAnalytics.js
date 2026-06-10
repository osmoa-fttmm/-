import create from '../../../utils/create'
import store from '../../../store/index'
import mrzzapi from '../../../apimrzz/mrzzapi'

const app = getApp()

// 消费能力分析 — 客单价分档配置
var TICKET_TIERS = [
  { key: 'low', label: '100以下', color: '#94a3b8', max: 100 },
  { key: 'mid', label: '100-500', color: '#60a5fa', max: 500 },
  { key: 'high', label: '500-2k', color: '#f59e0b', max: 2000 },
  { key: 'ultra', label: '2000+', color: '#ef4444', max: Infinity }
]

// 消费能力分析 — 复购频次分档配置
var FREQ_TIERS = [
  { key: '1', label: '仅1次', color: '#94a3b8' },
  { key: '2_3', label: '2-3次', color: '#60a5fa' },
  { key: '4_6', label: '4-6次', color: '#10b981' },
  { key: '7_plus', label: '7次+', color: '#8b5cf6' }
]

// 消费分层配置
var SPEND_TIERS = [
  { key: 'tier_0', label: '未消费', color: '#94a3b8' },
  { key: 'tier_1', label: '0-500', color: '#60a5fa' },
  { key: 'tier_2', label: '500-2k', color: '#34d399' },
  { key: 'tier_3', label: '2k-5k', color: '#fbbf24' },
  { key: 'tier_4', label: '5000+', color: '#f97316' }
]

// 活跃度配置
var ACTIVITY_SEGMENTS = [
  { key: 'active_30', label: '近30天', color: '#10b981' },
  { key: 'active_90', label: '30-90天', color: '#3b82f6' },
  { key: 'active_180', label: '90-180天', color: '#f59e0b' },
  { key: 'active_365', label: '180天-1年', color: '#f97316' },
  { key: 'inactive', label: '超1年', color: '#ef4444' },
  { key: 'never', label: '从未消费', color: '#94a3b8' }
]

// 等级颜色
var LEVEL_COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ef4444', '#06b6d4', '#ec4899', '#6366f1']

// RFM 分类配置
var RFM_TYPES = [
  { type: 'important_value', label: '重要价值', color: '#8b5cf6' },
  { type: 'important_develop', label: '重要发展', color: '#3b82f6' },
  { type: 'important_retain', label: '重要保持', color: '#10b981' },
  { type: 'important_save', label: '重要挽留', color: '#f59e0b' },
  { type: 'general_value', label: '一般价值', color: '#06b6d4' },
  { type: 'general_develop', label: '一般发展', color: '#64748b' },
  { type: 'general_retain', label: '一般保持', color: '#94a3b8' },
  { type: 'general_save', label: '一般挽留', color: '#cbd5e1' }
]

// 时间筛选配置
var PERIOD_OPTIONS = [
  { value: 7, label: '近7天' },
  { value: 30, label: '近30天' },
  { value: 90, label: '近90天' },
  { value: 365, label: '近1年' }
]

// 年份范围: 2021 ~ 当前年
function buildYearOptions() {
  var now = new Date()
  var curYear = now.getFullYear()
  var years = []
  for (var y = curYear; y >= 2021; y--) {
    years.push(y)
  }
  return years
}

// 月份选项: 全年 + 1~12月
function buildMonthOptions(year) {
  var now = new Date()
  var curYear = now.getFullYear()
  var curMonth = now.getMonth() + 1
  var options = [{ value: 0, label: '全年' }]
  var maxMonth = (year === curYear) ? curMonth : 12
  for (var m = 1; m <= maxMonth; m++) {
    options.push({ value: m, label: m + '月' })
  }
  return options
}

// 每个指标的 FAQ 说明
var INDICATOR_FAQ = {
  total_member: { title: 'POS会员总数', desc: 'POS系统中该门店绑定的全部会员数量（全量统计）' },
  bindFansCount: { title: '小程序注册数', desc: '通过小程序绑定该门店的粉丝数量（全量统计）' },
  period_active_count: { title: '消费会员人数', desc: '所选时段内有消费记录（正常销售且金额大于0）的独立会员人数' },
  period_new_count: { title: '新人入会', desc: '所选时段内注册加入的新会员数量' },
  period_amount: { title: '销售金额', desc: '所选时段内全部会员的优惠后实付总金额' },
  unit_price: { title: '客单价', desc: '消费总额 / 总订单数' },
  repurchase_rate: { title: '复购率', desc: '消费2次及以上会员 / 消费会员 x 100%。环比/同比以百分点(pp)表示' },
  monthly_active_amount: { title: '月均销售', desc: '所选时段内消费总额的月均值（= 消费总额 ÷ 时段覆盖月数）。选单月时与消费总额相同；选近90天、近1年或全年时体现月均水平，便于跨不同长度时段横向对比' }
}

create.Page(store, {
  use: ['userInfo'],

  data: {
    loading: true,
    loadError: false,
    // 模块级骨架屏（接口拆分后可各自独立撤销）
    coreLoading: true,
    posLoading: true,
    trendLoading: true,
    // 筛选模式: 'recent'(近期时段) | 'calendar'(年/月)
    filterMode: 'calendar',
    // 近期时间筛选
    period: 30,
    periodOptions: PERIOD_OPTIONS,
    // 年/月筛选
    selectedYear: new Date().getFullYear(),
    selectedMonth: new Date().getMonth() + 1,
    yearOptions: buildYearOptions(),
    monthOptions: buildMonthOptions(new Date().getFullYear()),
    yearPickerIndex: 0,
    monthPickerIndex: new Date().getMonth() + 1,
    // 统计周期标注
    dateRangeText: '',
    dateRangePartialHint: '',
    // 指标名称前缀
    periodPrefix: '本期',
    // 模块1: 概览
    overview: {},
    // 环比/同比数据
    momData: {},
    yoyData: {},
    lastYearData: {},
    // 模块2: 等级分布
    levelData: [],
    // 模块3: 消费分层
    spendData: [],
    // 模块4: 活跃度
    activityData: [],
    activityTotal: 0,
    donutGradient: '',
    // 模块5: 性别+生日
    genderMale: 0,
    genderFemale: 0,
    genderUnknown: 0,
    genderMaleCount: 0,
    genderFemaleCount: 0,
    genderUnknownCount: 0,
    genderTotal: 0,
    birthdayData: [],
    // 模块6: 入会趋势
    joinTrend: [],
    // 新增: RFM分布
    rfmData: [],
    rfmTotal: 0,
    // 新增: 沉睡预警
    sleepWarning: null,
    // 新增: 消费能力分析
    spendCapability: null,
    // 新增: 生日行动
    birthdayAction: null,
    birthdayEmoji: '\uD83C\uDF82',
    // 性别文本显示控制（占比<8%时隐藏）
    showFemaleText: false,
    showMaleText: false,
    showUnknownText: false,
    // 新增: 门店健康度
    health: null,
    healthDimensions: [],
    // 新增: AI分析
    aiAnalysis: null,
    aiLoading: false,
    aiError: false,
    aiCached: false,
    // FAQ弹窗 (指标级)
    faqType: '',
    faqIndicatorKey: '',
    faqIndicatorTitle: '',
    faqIndicatorDesc: '',
    // 显示状态与内容解耦：show 绑 visible，关闭动画结束后再清空 faqType / faqIndicatorKey
    // 避免关闭瞬间 wx:if 分支全失败导致"空壳 + X 按钮"中间态
    faqVisible: false,
    faqIndicatorVisible: false,
    // FAQ 弹窗数据驱动内容（避免 WXML 实体转义导致 &gt;/&lt; 显示为字面量）
    coreFaqItems: [
      { key: 'total_member', title: INDICATOR_FAQ.total_member.title, desc: INDICATOR_FAQ.total_member.desc },
      { key: 'bindFansCount', title: INDICATOR_FAQ.bindFansCount.title, desc: INDICATOR_FAQ.bindFansCount.desc }
    ],
    posFaqItems: [
      { key: 'period_active_count', title: INDICATOR_FAQ.period_active_count.title, desc: INDICATOR_FAQ.period_active_count.desc },
      { key: 'period_new_count', title: INDICATOR_FAQ.period_new_count.title, desc: INDICATOR_FAQ.period_new_count.desc },
      { key: 'period_amount', title: INDICATOR_FAQ.period_amount.title, desc: INDICATOR_FAQ.period_amount.desc },
      { key: 'unit_price', title: INDICATOR_FAQ.unit_price.title, desc: INDICATOR_FAQ.unit_price.desc },
      { key: 'repurchase_rate', title: INDICATOR_FAQ.repurchase_rate.title, desc: INDICATOR_FAQ.repurchase_rate.desc },
      { key: 'monthly_active_amount', title: INDICATOR_FAQ.monthly_active_amount.title, desc: INDICATOR_FAQ.monthly_active_amount.desc }
    ],
  },

  _aiSeq: 0,
  _lastLoadTime: 0,

  // FAQ: 模块级 (health/rfm/spend/activity)
  showFaq(e) {
    this.setData({ faqType: e.currentTarget.dataset.type, faqVisible: true })
  },

  hideFaq() {
    // 仅关闭 popup，保留 faqType 让内部 wx:if 分支内容在关闭动画期间继续渲染
    this.setData({ faqVisible: false })
  },

  onFaqAfterLeave() {
    // popup 关闭动画结束后再清空内容
    this.setData({ faqType: '' })
  },

  // FAQ: 指标级 (核心指标概览)
  showIndicatorFaq(e) {
    var key = e.currentTarget.dataset.key
    var info = INDICATOR_FAQ[key]
    if (!info) return
    this.setData({
      faqIndicatorKey: key,
      faqIndicatorTitle: info.title,
      faqIndicatorDesc: info.desc,
      faqIndicatorVisible: true
    })
  },

  hideIndicatorFaq() {
    this.setData({ faqIndicatorVisible: false })
  },

  onIndicatorFaqAfterLeave() {
    this.setData({ faqIndicatorKey: '', faqIndicatorTitle: '', faqIndicatorDesc: '' })
  },

  // 内部: 持久化筛选条件
  _persistFilter() {
    try {
      wx.setStorageSync('memberAnalytics_filter_v1', {
        filterMode: this.data.filterMode,
        period: this.data.period,
        selectedYear: this.data.selectedYear,
        selectedMonth: this.data.selectedMonth
      })
    } catch (_) { /* 存储失败忽略 */ }
  },

  // 模式切换: recent / calendar
  switchFilterMode(e) {
    var mode = e.currentTarget.dataset.mode
    if (mode === this.data.filterMode) return
    this.setData({
      filterMode: mode,
      aiAnalysis: null,
      aiLoading: false,
      aiError: false,
      aiCached: false
    })
    this._persistFilter()
    this.loadData()
  },

  // 近期模式: 切换 period
  switchPeriod(e) {
    var period = parseInt(e.currentTarget.dataset.period)
    if (period === this.data.period) return
    this.setData({ period: period, aiAnalysis: null, aiLoading: false, aiError: false, aiCached: false })
    this._persistFilter()
    this.loadData()
  },

  // 年/月模式: 年份选择
  onYearChange(e) {
    var idx = parseInt(e.detail.value)
    var year = this.data.yearOptions[idx]
    var monthOptions = buildMonthOptions(year)
    // 如果当前选的月份超出范围，重置为最大月份
    var curMonth = this.data.selectedMonth
    var maxMonth = monthOptions[monthOptions.length - 1].value
    if (curMonth > maxMonth) curMonth = maxMonth
    var monthIdx = 0
    for (var i = 0; i < monthOptions.length; i++) {
      if (monthOptions[i].value === curMonth) { monthIdx = i; break }
    }
    this.setData({
      selectedYear: year,
      yearPickerIndex: idx,
      monthOptions: monthOptions,
      selectedMonth: curMonth,
      monthPickerIndex: monthIdx,
      aiAnalysis: null,
      aiLoading: false,
      aiError: false,
      aiCached: false
    })
    this._persistFilter()
    this.loadData()
  },

  // 年/月模式: 月份选择
  onMonthChange(e) {
    var idx = parseInt(e.detail.value)
    var month = this.data.monthOptions[idx].value
    this.setData({
      selectedMonth: month,
      monthPickerIndex: idx,
      aiAnalysis: null,
      aiLoading: false,
      aiError: false,
      aiCached: false
    })
    this._persistFilter()
    this.loadData()
  },

  loadData() {
    var that = this
    var storeId = that.store.data.userInfo.storeId
    if (!storeId) {
      that.setData({ loading: false, loadError: true })
      return
    }
    that.setData({ loading: true, loadError: false, coreLoading: true, posLoading: true, trendLoading: true })

    var params = { store_id: storeId }
    if (that.data.filterMode === 'calendar') {
      params.mode = 'calendar'
      params.year = that.data.selectedYear
      params.month = that.data.selectedMonth
    } else {
      params.period = that.data.period
    }

    mrzzapi.storeConsumer.getAnalytics(params).then(function (res) {
      if (res.code == 200 && res.data) {
        var d = res.data
        var updates = { loading: false, loadError: false, coreLoading: false, posLoading: false, trendLoading: false }
        Object.assign(updates, that.processOverview(d.overview || {}))
        Object.assign(updates, that.processLevelData(d.level_distribution || []))
        Object.assign(updates, that.processSpendData(d.spend_tiers || []))
        Object.assign(updates, that.processActivityData(d.activity_segments || []))
        Object.assign(updates, that.processGenderBirthday(d.gender || [], d.birthday_months || []))
        Object.assign(updates, that.processJoinTrend(d.join_trend || []))
        Object.assign(updates, that.processRfmData(d.rfm_distribution || []))
        Object.assign(updates, that.processSleepWarning(d.sleep_warning || null))
        Object.assign(updates, that.processSpendCapability(d))
        Object.assign(updates, that.processBirthdayAction(d.birthday_action || null))
        Object.assign(updates, that.processHealth(d.health || null))
        // 处理日期范围
        Object.assign(updates, that.processDateRange((d.overview && d.overview.date_range) || null))
        // 处理环比/同比基准值
        Object.assign(updates, that.processComparison(d))
        // 处理指标名称前缀
        Object.assign(updates, that.buildPeriodPrefix())
        that.setData(updates)
        that._lastLoadTime = Date.now()
        setTimeout(function () {
          that.triggerAnimations()
        }, 100)
        // 加载AI分析
        that.loadAiAnalysis(false)
      } else {
        that.setData({ loading: false, loadError: true })
        wx.showToast({ title: res.msg || '加载失败', icon: 'none' })
      }
      wx.stopPullDownRefresh()
    }).catch(function () {
      that.setData({ loading: false, loadError: true })
      wx.stopPullDownRefresh()
    })
  },

  // 模块1: 概览
  processOverview(data) {
    return { overview: data }
  },

  // 处理日期范围
  processDateRange(dateRange) {
    if (!dateRange) {
      // 近期模式: 前端自行计算
      return this._computeRecentDateRange()
    }
    var start = (dateRange.start || '').replace(/-/g, '.')
    var end = (dateRange.end || '').replace(/-/g, '.')
    var text = start + ' - ' + end
    var hint = ''
    var today = this._formatDateDot(new Date())
    if (end === today) {
      text += '（截至今日）'
    }
    // 年/月模式选全年且是当前年: 追加提示
    if (this.data.filterMode === 'calendar' && this.data.selectedMonth === 0) {
      var curYear = new Date().getFullYear()
      if (this.data.selectedYear === curYear) {
        hint = '当前年度尚未结束，数据仅供参考'
      }
    }
    return { dateRangeText: text, dateRangePartialHint: hint }
  },

  // 近期模式: 根据 period 自行计算日期范围
  _computeRecentDateRange() {
    var now = new Date()
    var end = this._formatDateDot(now)
    var start = new Date(now.getTime() - (this.data.period - 1) * 86400000)
    var startStr = this._formatDateDot(start)
    var text = startStr + ' - ' + end + '（截至今日）'
    return { dateRangeText: text, dateRangePartialHint: '' }
  },

  _formatDateDot(date) {
    var y = date.getFullYear()
    var m = date.getMonth() + 1
    var d = date.getDate()
    return y + '.' + (m < 10 ? '0' + m : m) + '.' + (d < 10 ? '0' + d : d)
  },

  // 处理环比/同比基准值
  processComparison(apiData) {
    if (this.data.filterMode !== 'calendar') {
      return { momData: {}, yoyData: {}, lastYearData: {} }
    }
    var overview = apiData.overview || {}
    var momData = {}
    var yoyData = {}
    var lastYearData = {}
    // 前端 key → 后端字段名映射（后端返回 mom_active_count，前端内部用 period_active_count）
    var fieldMap = {
      'period_active_count': 'active_count',
      'period_new_count': 'new_count',
      'period_amount': 'amount',
      'avg_ticket': 'unit_price',
      'repurchase_rate': 'repurchase_rate',
      'month_active_amount': 'monthly_active_amount'
    }
    var keys = Object.keys(fieldMap)
    // 环比基准 mom_*
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i]
      momData[k] = parseFloat(overview['mom_' + fieldMap[k]]) || 0
    }
    // 同比基准 yoy_* (仅选月时有)
    if (this.data.selectedMonth > 0) {
      for (var j = 0; j < keys.length; j++) {
        var k2 = keys[j]
        yoyData[k2] = parseFloat(overview['yoy_' + fieldMap[k2]]) || 0
      }
    }
    // 较上年 last_year_* (仅选年时有)
    if (this.data.selectedMonth === 0) {
      for (var m = 0; m < keys.length; m++) {
        var k3 = keys[m]
        lastYearData[k3] = parseFloat(overview['last_year_' + fieldMap[k3]]) || 0
      }
    }
    return { momData: momData, yoyData: yoyData, lastYearData: lastYearData }
  },

  // 构建指标名称前缀
  buildPeriodPrefix() {
    var mode = this.data.filterMode
    if (mode === 'calendar') {
      return { periodPrefix: this.data.selectedMonth > 0 ? '本月' : '年度' }
    }
    return { periodPrefix: '本期' }
  },

  // 模块2: 等级分布
  processLevelData(list) {
    if (!list || list.length === 0) return {}
    var max = 0
    for (var i = 0; i < list.length; i++) {
      if (list[i].member_count > max) max = list[i].member_count
    }
    return {
      levelData: list.map(function (item, idx) {
        return {
          level_code: item.level_code,
          level_name: item.level_name,
          member_count: item.member_count,
          _percent: max > 0 ? (item.member_count / max * 100) : 0,
          _color: LEVEL_COLORS[idx % LEVEL_COLORS.length]
        }
      })
    }
  },

  // 模块3: 消费分层
  processSpendData(list) {
    if (!list || list.length === 0) return {}
    var total = 0
    var tierMap = {}
    for (var i = 0; i < list.length; i++) {
      tierMap[list[i].tier] = list[i]
      total += parseInt(list[i].member_count) || 0
    }
    return {
      spendData: SPEND_TIERS.map(function (cfg) {
        var item = tierMap[cfg.key] || { member_count: 0, total_amount: 0, avg_amount: 0, change: 0 }
        return {
          tier: cfg.key,
          member_count: parseInt(item.member_count) || 0,
          total_amount: parseFloat(item.total_amount) || 0,
          avg_amount: parseFloat(item.avg_amount) || 0,
          change: parseInt(item.change) || 0,
          _label: cfg.label,
          _color: cfg.color,
          _ratio: total > 0 ? (parseInt(item.member_count) || 0) : 0
        }
      })
    }
  },

  // 模块4: 活跃度
  processActivityData(list) {
    if (!list || list.length === 0) return {}
    var total = 0
    var segMap = {}
    for (var i = 0; i < list.length; i++) {
      segMap[list[i].segment] = list[i]
      total += parseInt(list[i].member_count) || 0
    }
    var cumPercent = 0
    var gradientParts = []
    var result = ACTIVITY_SEGMENTS.map(function (cfg) {
      var item = segMap[cfg.key] || { member_count: 0 }
      var count = parseInt(item.member_count) || 0
      var pct = total > 0 ? (count / total * 100) : 0
      var start = cumPercent
      cumPercent += pct
      if (pct > 0) {
        gradientParts.push(cfg.color + ' ' + start.toFixed(1) + '% ' + cumPercent.toFixed(1) + '%')
      }
      return {
        segment: cfg.key,
        member_count: count,
        _label: cfg.label,
        _color: cfg.color,
        _percent: pct
      }
    })
    return {
      activityData: result,
      activityTotal: total,
      donutGradient: gradientParts.length > 0
        ? 'conic-gradient(' + gradientParts.join(', ') + ')'
        : 'conic-gradient(#e2e8f0 0% 100%)'
    }
  },

  // 模块5: 性别 + 生日
  processGenderBirthday(genderList, birthdayList) {
    var male = 0, female = 0, unknown = 0
    for (var i = 0; i < genderList.length; i++) {
      var g = genderList[i]
      var cnt = parseInt(g.member_count) || 0
      if (g.gender === 'F' || g.gender === '2') female += cnt
      else if (g.gender === 'M' || g.gender === '1') male += cnt
      else unknown += cnt
    }

    var curMonth = new Date().getMonth() + 1
    var curMonthStr = curMonth < 10 ? '0' + curMonth : '' + curMonth
    var bMap = {}
    var bMax = 0
    for (var j = 0; j < birthdayList.length; j++) {
      var m = birthdayList[j].birth_month
      var c = parseInt(birthdayList[j].member_count) || 0
      bMap[m] = c
      if (c > bMax) bMax = c
    }
    var months = []
    for (var k = 1; k <= 12; k++) {
      var key = k < 10 ? '0' + k : '' + k
      var count = bMap[key] || 0
      months.push({
        month: key,
        member_count: count,
        _monthLabel: k + '月',
        _height: 0,
        _targetHeight: bMax > 0 ? (count / bMax * 100) : 0,
        _highlight: key === curMonthStr
      })
    }

    var gTotal = male + female + unknown
    return {
      genderMale: male,
      genderFemale: female,
      genderUnknown: unknown,
      genderMaleCount: male,
      genderFemaleCount: female,
      genderUnknownCount: unknown,
      genderTotal: gTotal,
      // 占比 < 8% 时隐藏文字，避免极窄 segment 内文字溢出
      showFemaleText: gTotal > 0 && (female / gTotal >= 0.08),
      showMaleText: gTotal > 0 && (male / gTotal >= 0.08),
      showUnknownText: gTotal > 0 && (unknown / gTotal >= 0.08),
      birthdayData: months
    }
  },

  // 模块6: 入会趋势
  processJoinTrend(list) {
    if (!list || list.length === 0) return {}
    var max = 0
    for (var i = 0; i < list.length; i++) {
      var c = parseInt(list[i].member_count) || 0
      if (c > max) max = c
    }
    return {
      joinTrend: list.map(function (item) {
        var parts = (item.month_key || '').split('-')
        var m = parts.length >= 2 ? parseInt(parts[1]) : NaN
        var label = !isNaN(m) ? m + '月' : (item.month_key || '')
        return {
          month_key: item.month_key,
          member_count: parseInt(item.member_count) || 0,
          _monthLabel: label,
          _height: 0,
          _targetHeight: max > 0 ? ((parseInt(item.member_count) || 0) / max * 100) : 0
        }
      })
    }
  },

  // 新增: RFM分布
  processRfmData(list) {
    if (!list || list.length === 0) return { rfmData: [], rfmTotal: 0 }
    var total = 0
    var typeMap = {}
    for (var i = 0; i < list.length; i++) {
      typeMap[list[i].type] = list[i]
      total += parseInt(list[i].count) || 0
    }
    return {
      rfmData: RFM_TYPES.map(function (cfg) {
        var item = typeMap[cfg.type] || { count: 0, percent: 0 }
        return {
          type: cfg.type,
          label: cfg.label,
          color: cfg.color,
          count: parseInt(item.count) || 0,
          percent: parseFloat(item.percent) || 0
        }
      }),
      rfmTotal: total
    }
  },

  // 新增: 沉睡预警（扁平化 by_range 避免 WXML 下标访问问题）
  processSleepWarning(data) {
    if (!data || !data.total) return { sleepWarning: null }
    var byRange = data.by_range || {}
    return {
      sleepWarning: {
        total: data.total,
        high_value_count: data.high_value_count || data.total,
        range_90_180: parseInt(byRange['90_180']) || 0,
        range_180_365: parseInt(byRange['180_365']) || 0,
        range_over_365: parseInt(byRange['over_365']) || 0
      }
    }
  },

  // 新增: 消费能力分析（基于全量数据）
  processSpendCapability(apiData) {
    var overview = apiData.overview || {}
    var spendCap = apiData.spend_capability || null
    if (spendCap && spendCap.ticket_distribution) {
      return { spendCapability: spendCap }
    }
    var totalMembers = parseInt(overview.pos_member_count) || 0
    var totalAmount = parseFloat(overview.total_amount) || 0
    var totalOrders = parseInt(overview.total_order_count) || 0
    var avgTicket = totalOrders > 0 ? (totalAmount / totalOrders) : 0
    var avgSpendPerMember = totalMembers > 0 ? (totalAmount / totalMembers) : 0
    var ticketDist = apiData.ticket_distribution || []
    var ticketData = []
    var ticketTotal = 0
    if (ticketDist.length > 0) {
      for (var i = 0; i < ticketDist.length; i++) {
        ticketTotal += parseInt(ticketDist[i].count) || 0
      }
      var tierMap = {}
      for (var j = 0; j < ticketDist.length; j++) {
        tierMap[ticketDist[j].tier] = ticketDist[j]
      }
      for (var k = 0; k < TICKET_TIERS.length; k++) {
        var cfg = TICKET_TIERS[k]
        var item = tierMap[cfg.key] || { count: 0 }
        var cnt = parseInt(item.count) || 0
        ticketData.push({
          key: cfg.key,
          label: cfg.label,
          color: cfg.color,
          count: cnt,
          percent: ticketTotal > 0 ? (cnt / ticketTotal * 100) : 0
        })
      }
    }
    var freqDist = apiData.freq_distribution || []
    var freqData = []
    var freqTotal = 0
    if (freqDist.length > 0) {
      for (var fi = 0; fi < freqDist.length; fi++) {
        freqTotal += parseInt(freqDist[fi].count) || 0
      }
      var freqMap = {}
      for (var fj = 0; fj < freqDist.length; fj++) {
        freqMap[freqDist[fj].tier] = freqDist[fj]
      }
      for (var fk = 0; fk < FREQ_TIERS.length; fk++) {
        var fcfg = FREQ_TIERS[fk]
        var fitem = freqMap[fcfg.key] || { count: 0 }
        var fcnt = parseInt(fitem.count) || 0
        freqData.push({
          key: fcfg.key,
          label: fcfg.label,
          color: fcfg.color,
          count: fcnt,
          percent: freqTotal > 0 ? (fcnt / freqTotal * 100) : 0
        })
      }
    }
    var rfmList = apiData.rfm_distribution || []
    var highValueCount = 0
    var totalRfm = 0
    for (var ri = 0; ri < rfmList.length; ri++) {
      var rc = parseInt(rfmList[ri].count) || 0
      totalRfm += rc
      if (rfmList[ri].type && rfmList[ri].type.indexOf('important') === 0) {
        highValueCount += rc
      }
    }
    var highValueRate = totalRfm > 0 ? (highValueCount / totalRfm * 100) : 0
    var actSegs = apiData.activity_segments || []
    var activeCount = 0
    var totalAct = 0
    for (var ai = 0; ai < actSegs.length; ai++) {
      var ac = parseInt(actSegs[ai].member_count) || 0
      totalAct += ac
      if (actSegs[ai].segment === 'active_30' || actSegs[ai].segment === 'active_90') {
        activeCount += ac
      }
    }
    var activeRate = totalAct > 0 ? (activeCount / totalAct * 100) : 0
    return {
      spendCapability: {
        totalMembers: totalMembers,
        totalAmount: totalAmount,
        totalOrders: totalOrders,
        avgTicket: avgTicket,
        avgSpendPerMember: avgSpendPerMember,
        highValueRate: highValueRate,
        activeRate: activeRate,
        ticketData: ticketData,
        freqData: freqData,
        hasTicketData: ticketData.length > 0,
        hasFreqData: freqData.length > 0
      }
    }
  },

  // 新增: 生日行动
  processBirthdayAction(data) {
    if (!data) return { birthdayAction: null }
    return { birthdayAction: data }
  },

  // 新增: 门店健康度
  processHealth(data) {
    if (!data) return { health: null, healthDimensions: [], healthReason: '' }
    var dims = data.dimensions || {}
    var dimList = ['activity', 'quality', 'growth', 'retention', 'churn_control']
    var healthDimensions = dimList.map(function (key) {
      var d = dims[key] || { score: 0, label: key }
      return {
        key: key,
        label: d.label,
        score: parseInt(d.score) || 0
      }
    })
    // 生成状态原因：找出最低分的维度作为主要原因
    var sorted = healthDimensions.slice().sort(function (a, b) { return a.score - b.score })
    var weakDims = sorted.filter(function (d) { return d.score < 70 })
    var healthReason = ''
    if (weakDims.length > 0) {
      var names = weakDims.map(function (d) { return d.label })
      healthReason = names.join('、') + '表现偏弱，建议重点关注'
    } else if (data.total_score >= 80) {
      healthReason = '各维度表现均衡，整体状况良好'
    } else if (data.total_score >= 70) {
      healthReason = '各维度表现较好，仍有提升空间'
    } else {
      healthReason = '各维度表现一般，建议逐项改善'
    }
    return {
      health: data,
      healthDimensions: healthDimensions,
      healthReason: healthReason
    }
  },

  // 构建 AI 分析当日缓存 key（含筛选签名）
  _buildAiCacheKey() {
    var storeId = this.store.data.userInfo.storeId
    var now = new Date()
    var y = now.getFullYear()
    var m = now.getMonth() + 1
    var d = now.getDate()
    var today = y + '-' + (m < 10 ? '0' + m : m) + '-' + (d < 10 ? '0' + d : d)
    var sig
    if (this.data.filterMode === 'calendar') {
      sig = 'cal_' + this.data.selectedYear + '_' + this.data.selectedMonth
    } else {
      sig = 'rec_' + this.data.period
    }
    return { key: 'ai_analysis_' + storeId + '_' + today + '_' + sig, today: today }
  },

  // 门店AI分析：当日同筛选有缓存就读缓存，否则自动获取；不再暴露刷新
  loadAiAnalysis(forceRefresh) {
    var that = this
    var storeId = that.store.data.userInfo.storeId
    if (!storeId) return

    // 入口先查本地当日缓存
    try {
      var ck = that._buildAiCacheKey()
      var cached = wx.getStorageSync(ck.key)
      if (cached && cached.data && cached.date === ck.today) {
        that.setData({
          aiAnalysis: cached.data,
          aiLoading: false,
          aiError: false,
          aiCached: true
        })
        return
      }
    } catch (_) { /* 缓存读失败忽略，走接口 */ }

    that._aiSeq++
    var seq = that._aiSeq
    that.setData({ aiLoading: true, aiError: false })

    var params = { store_id: storeId }
    if (that.data.filterMode === 'calendar') {
      params.mode = 'calendar'
      params.year = that.data.selectedYear
      params.month = that.data.selectedMonth
    } else {
      params.period = that.data.period
    }

    mrzzapi.storeConsumer.getStoreAiAnalysis(params).then(function (res) {
      if (seq !== that._aiSeq) return // 竞态：period 已切换，丢弃旧结果
      if (res.code == 200 && res.data) {
        that.setData({
          aiAnalysis: res.data,
          aiLoading: false,
          aiCached: false
        })
        // 写入当日缓存
        try {
          var ck2 = that._buildAiCacheKey()
          wx.setStorageSync(ck2.key, { data: res.data, date: ck2.today })
        } catch (_) { /* 缓存写失败忽略 */ }
      } else {
        that.setData({ aiLoading: false, aiError: true })
      }
    }).catch(function () {
      if (seq !== that._aiSeq) return
      that.setData({ aiLoading: false, aiError: true })
    })
  },

  // 错误态重试：清一次同签名缓存后重新拉取
  retryAiAnalysis() {
    try {
      var ck = this._buildAiCacheKey()
      wx.removeStorageSync(ck.key)
    } catch (_) { /* ignore */ }
    this.loadAiAnalysis(false)
  },

  copySpeechTip() {
    var tip = this.data.aiAnalysis && this.data.aiAnalysis.speechTip
    if (!tip) return
    wx.setClipboardData({
      data: tip,
      success: function () {
        wx.showToast({ title: '已复制', icon: 'success' })
      }
    })
  },

  // ==================== 数据钻取 ====================

  // 统一钻取跳转方法
  onDrillTap(e) {
    var ds = e.currentTarget.dataset
    var drillType = ds.drillType
    var drillValue = ds.drillValue
    var drillLabel = ds.drillLabel || ''
    var params = []

    params.push('drillFrom=' + drillType)
    params.push('drillTitle=' + drillLabel)

    if (drillType === 'rfm') {
      // RFM 类型映射为中文标签传给后端
      var rfmLabelMap = {
        important_value: '重要价值客户',
        important_develop: '重要发展客户',
        important_retain: '重要保持客户',
        important_save: '重要挽留客户',
        general_value: '一般价值客户',
        general_develop: '一般发展客户',
        general_retain: '一般保持客户',
        general_save: '一般挽留客户'
      }
      params.push('rfm_type=' + (rfmLabelMap[drillValue] || drillValue))
    } else if (drillType === 'spend') {
      // 消费分层 → 金额区间
      var spendRangeMap = {
        tier_0: { min: '0', max: '0' },
        tier_1: { min: '0', max: '500' },
        tier_2: { min: '500', max: '2000' },
        tier_3: { min: '2000', max: '5000' },
        tier_4: { min: '5000', max: '999999' }
      }
      var range = spendRangeMap[drillValue]
      if (range) {
        params.push('amount_min=' + range.min)
        params.push('amount_max=' + range.max)
      }
    } else if (drillType === 'activity') {
      // 活跃度段 → last_shop_days
      var activityMap = {
        active_30: '30',
        active_90: '90',
        active_180: '180',
        active_365: '365',
        inactive: '-365',
        never: '-9999'
      }
      var days = activityMap[drillValue]
      if (days) {
        params.push('last_shop_days=' + days)
      }
    } else if (drillType === 'level') {
      params.push('level_code=' + drillValue)
    } else if (drillType === 'gender') {
      params.push('gender=' + drillValue)
    } else if (drillType === 'birthday') {
      params.push('birth_month=' + drillValue)
    } else if (drillType === 'sleep') {
      // 沉睡预警 → last_shop_days 负值
      params.push('last_shop_days=' + drillValue)
    }

    var url = '/packagePerson/pages/index/customerList?' + params.join('&')
    wx.navigateTo({ url: url })
  },

  // 触发 CSS 动画
  triggerAnimations() {
    var that = this
    var updates = {}

    var bd = that.data.birthdayData
    for (var i = 0; i < bd.length; i++) {
      updates['birthdayData[' + i + ']._height'] = bd[i]._targetHeight || 0
    }

    if (Object.keys(updates).length > 0) {
      that.setData(updates)
    }

    // 绘制入会趋势折线图
    that.drawJoinTrendChart()
  },

  // 入会趋势折线图（Canvas 2D）
  drawJoinTrendChart() {
    var that = this
    var data = that.data.joinTrend
    if (!data || data.length === 0) return

    var query = wx.createSelectorQuery()
    query.select('#joinTrendCanvas').fields({ node: true, size: true }).exec(function (res) {
      if (!res || !res[0] || !res[0].node) return
      var canvas = res[0].node
      var ctx = canvas.getContext('2d')
      var dpr = wx.getSystemInfoSync().pixelRatio
      // 重置变换矩阵防止 scale 叠加
      canvas.width = res[0].width * dpr
      canvas.height = res[0].height * dpr
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.scale(dpr, dpr)

      var w = res[0].width
      var h = res[0].height
      var pad = { top: 16, right: 12, bottom: 28, left: 36 }
      var cw = w - pad.left - pad.right
      var ch = h - pad.top - pad.bottom

      // 找最大值
      var max = 0
      for (var i = 0; i < data.length; i++) {
        if (data[i].member_count > max) max = data[i].member_count
      }
      if (max === 0) max = 1
      max = Math.ceil(max * 1.15) // 15% headroom

      // 数据点坐标
      var step = data.length > 1 ? cw / (data.length - 1) : cw / 2
      var points = []
      for (var i = 0; i < data.length; i++) {
        points.push({
          x: pad.left + i * step,
          y: pad.top + ch - (data[i].member_count / max) * ch
        })
      }

      // 水平网格线
      ctx.strokeStyle = '#f1f5f9'
      ctx.lineWidth = 0.5
      var gridCount = 4
      for (var g = 0; g <= gridCount; g++) {
        var gy = pad.top + (g / gridCount) * ch
        ctx.beginPath()
        ctx.moveTo(pad.left, gy)
        ctx.lineTo(pad.left + cw, gy)
        ctx.stroke()
      }

      // 渐变填充
      ctx.beginPath()
      ctx.moveTo(points[0].x, points[0].y)
      for (var i = 1; i < points.length; i++) {
        ctx.lineTo(points[i].x, points[i].y)
      }
      ctx.lineTo(points[points.length - 1].x, pad.top + ch)
      ctx.lineTo(points[0].x, pad.top + ch)
      ctx.closePath()
      var grad = ctx.createLinearGradient(0, pad.top, 0, pad.top + ch)
      grad.addColorStop(0, 'rgba(102, 126, 234, 0.25)')
      grad.addColorStop(1, 'rgba(102, 126, 234, 0.02)')
      ctx.fillStyle = grad
      ctx.fill()

      // 数据折线
      ctx.beginPath()
      ctx.moveTo(points[0].x, points[0].y)
      for (var i = 1; i < points.length; i++) {
        ctx.lineTo(points[i].x, points[i].y)
      }
      ctx.strokeStyle = '#667eea'
      ctx.lineWidth = 2
      ctx.lineJoin = 'round'
      ctx.lineCap = 'round'
      ctx.stroke()

      // 均线（全局平均水平线）
      var totalSum = 0
      for (var i = 0; i < data.length; i++) {
        totalSum += data[i].member_count
      }
      var avgValue = totalSum / data.length
      var avgY = pad.top + ch - (avgValue / max) * ch

      ctx.beginPath()
      ctx.moveTo(pad.left, avgY)
      ctx.lineTo(pad.left + cw, avgY)
      ctx.strokeStyle = '#f59e0b'
      ctx.lineWidth = 1.5
      ctx.setLineDash([6, 4])
      ctx.stroke()
      ctx.setLineDash([])

      // 在右侧标注均值数字
      ctx.fillStyle = '#f59e0b'
      ctx.font = '10px sans-serif'
      ctx.textAlign = 'left'
      ctx.textBaseline = 'bottom'
      ctx.fillText('均' + Math.round(avgValue), pad.left + cw + 2, avgY - 2)

      // 数据点圆点
      for (var i = 0; i < points.length; i++) {
        ctx.beginPath()
        ctx.arc(points[i].x, points[i].y, 3, 0, Math.PI * 2)
        ctx.fillStyle = '#667eea'
        ctx.fill()
        ctx.strokeStyle = '#ffffff'
        ctx.lineWidth = 1.5
        ctx.stroke()
      }

      // Y 轴刻度
      ctx.fillStyle = '#94a3b8'
      ctx.font = '10px sans-serif'
      ctx.textAlign = 'right'
      ctx.textBaseline = 'middle'
      for (var g = 0; g <= gridCount; g++) {
        var val = Math.round(max * (1 - g / gridCount))
        var gy = pad.top + (g / gridCount) * ch
        ctx.fillText(val, pad.left - 6, gy)
      }

      // X 轴月份标签
      ctx.fillStyle = '#94a3b8'
      ctx.font = '10px sans-serif'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'top'
      for (var i = 0; i < data.length; i++) {
        // 超过6个点时隔一个显示
        if (data.length > 6 && i % 2 !== 0 && i !== data.length - 1) continue
        ctx.fillText(data[i]._monthLabel, points[i].x, pad.top + ch + 8)
      }
    })
  },

  onLoad() {
    // 恢复上次的筛选条件（缓存不存在或非法则保持默认）
    try {
      var saved = wx.getStorageSync('memberAnalytics_filter_v1')
      if (!saved || typeof saved !== 'object') return
      var patch = {}
      // filterMode 校验
      if (saved.filterMode === 'recent' || saved.filterMode === 'calendar') {
        patch.filterMode = saved.filterMode
      }
      // period 校验（必须在 PERIOD_OPTIONS 范围内）
      if (typeof saved.period === 'number') {
        for (var i = 0; i < PERIOD_OPTIONS.length; i++) {
          if (PERIOD_OPTIONS[i].value === saved.period) { patch.period = saved.period; break }
        }
      }
      // 年份校验（在 yearOptions 范围内）
      var yearOptions = this.data.yearOptions
      var yearIdx = -1
      if (typeof saved.selectedYear === 'number') {
        for (var j = 0; j < yearOptions.length; j++) {
          if (yearOptions[j] === saved.selectedYear) { yearIdx = j; break }
        }
      }
      if (yearIdx >= 0) {
        patch.selectedYear = saved.selectedYear
        patch.yearPickerIndex = yearIdx
        // 月份选项需按年份重建
        var monthOptions = buildMonthOptions(saved.selectedYear)
        patch.monthOptions = monthOptions
        // 月份校验（必须在重建后的 monthOptions 内）
        var targetMonth = (typeof saved.selectedMonth === 'number') ? saved.selectedMonth : this.data.selectedMonth
        var maxMonth = monthOptions[monthOptions.length - 1].value
        if (targetMonth > maxMonth) targetMonth = maxMonth
        if (targetMonth < 0) targetMonth = 0
        var mIdx = 0
        for (var k = 0; k < monthOptions.length; k++) {
          if (monthOptions[k].value === targetMonth) { mIdx = k; break }
        }
        patch.selectedMonth = targetMonth
        patch.monthPickerIndex = mIdx
      }
      if (Object.keys(patch).length > 0) {
        this.setData(patch)
      }
    } catch (_) { /* 读取失败忽略，保持默认 */ }
  },

  onShow() {
    var that = this
    app.checkLogin(function () {
      // 30秒内不重复加载（首次 _lastLoadTime=0 必定加载）
      if (Date.now() - that._lastLoadTime < 30000) return
      that.loadData()
    })
  }
})
