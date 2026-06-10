import create from '../../../utils/create'
import store from '../../../store/index'
import mrzzapi from '../../../apimrzz/mrzzapi'

const app = getApp()

// AI v2 — stage 枚举到色值的映射（前端做，不再让 AI 输出 hex）
var STAGE_COLOR_MAP = {
  introducing: '#06b6d4',
  growing: '#3b82f6',
  mature: '#10b981',
  declining: '#f97316',
  lost: '#ef4444',
}

// AI v2 — actions.type 到图标的映射
var ACTION_TYPE_ICON_MAP = {
  winback: '🎯',
  repurchase: '🔄',
  cross_sell: '💝',
  care: '🤝',
  festival: '🎉',
  birthday: '🎂',
}

// AI v2 — actions.priority 到中文/样式的映射
var ACTION_PRIORITY_LABEL_MAP = { high: '高', mid: '中', low: '低' }
var ACTION_PRIORITY_CLASS_MAP = { high: 'priority-high', mid: 'priority-mid', low: 'priority-low' }

create.Page(store, {
  use: ['userInfo', 'isWxWork'],
  data: {
    isSkeleton: true,
    memberCode: '',
    fromSearch: false,
    // 基本信息(本地数据)
    info: {},
    // 等级进度(POS实时)
    levelInfo: null,
    levelNodes: [],
    curLevelIdx: 0,
    isMaxLevel: false,
    // Tab 切换
    tabIdx: 1,
    // 优惠券(POS实时)
    coupons: [],
    couponCount: 0,
    verifiedCoupons: [],
    verifiedCount: 0,
    overdueCoupons: [],
    overdueCount: 0,
    showVerified: false,
    showOverdue: false,
    couponLoaded: false,
    // 消费记录(本地数据)
    records: [],
    recordsLoaded: false,
    // 积分明细(POS实时)
    pointLogs: [],
    pointsLoaded: false,
    // RFM 会员分析
    rfm: null,
    // 消费统计（后端数据）
    consumerStats: null,
    statsLoaded: false,
    // RFM FAQ
    showRfmFaq: false,
    // 消费统计 FAQ
    showStatFaq: false,
    // AI 智能分析
    aiAnalysis: null,
    aiLoading: false,
    aiError: false,
    aiCached: false,
    // 客户标签
    fromSource: '',
    canEditTags: false,
    memberTags: [],
    tagsLoading: false,
    hasAnySelectedTag: false,
    showTagEditPopup: false,
    editingMemberTags: [],
    tagOperating: false,
    // 企微入口
    fromWecom: false,
    wecomContactName: '',
    // 一级 Tab
    primaryTab: 'member',  // 'member' 专柜会员信息 / 'booking' 小程序预约
    // 小程序预约
    bookingFilter: 'all',  // 'all' / 'pending' / 'done'
    bookingGroups: [],
    bookingStats: { total: 0, pending: 0, done: 0 },
    bookingLoaded: false,
    channelStatus: null,  // { miniprogram, official_account, wecom }
    watermarkText: '',
  },

  onLoad(options) {
    var fromSource = options.from || ''
    var that = this
    // 生成水印
    var userPhone = (that.store.data.userInfo && that.store.data.userInfo.phone) || ''
    var now = new Date()
    var timeStr = now.getFullYear() + '/' + (now.getMonth() + 1) + '/' + now.getDate() + ' ' + now.getHours() + ':' + ('0' + now.getMinutes()).slice(-2)
    that.setData({ watermarkText: (userPhone || '未知') + ' ' + timeStr + ' b49c9e4' })
    if (options.member_code) {
      // 正常入口：已有 member_code
      that.setData({
        memberCode: options.member_code,
        fromSearch: fromSource === 'search',
        fromSource: fromSource,
        canEditTags: fromSource === 'store',
      })
      app.checkLogin(function () {
        that.getDetail()
      })
    } else if (that.store.data.isWxWork || (typeof wx.qy !== 'undefined')) {
      // 企微环境：通过聊天工具栏进入，需获取当前联系人
      // 阻止 app.js 的 syncWxWorkUserInfo 调 wx.qy.login，避免 session 冲突
      app.globalData._skipWecomSync = true
      that.setData({
        fromSource: 'wecom',
        fromWecom: true,
        canEditTags: true,
      })
      that._wecomLogin()
    } else {
      // 异常：既没有 member_code 也不在企微环境
      wx.showModal({
        title: '提示',
        content: '缺少客户信息，请从正确入口进入',
        showCancel: false,
        success: function () { wx.navigateBack() }
      })
    }
  },

  // ==================== 企微入口流程 ====================

  // 企微①：login → code2Session → getContext → getContact → 查会员
  _wecomLogin: function () {
    var that = this
    wx.showLoading({ title: '加载中', mask: true })
    console.log('[wecom] ① 开始登录')
    wx.qy.login({
      success: function (res) {
        console.log('[wecom] ① login success:', res)
        if (res.code) {
          mrzzapi.wecom.code2Session({ code: res.code }).then(function (result) {
            console.log('[wecom] ① code2Session result:', result)
            if (result.code == 200) {
              that._wecomGetContext()
            } else {
              wx.hideLoading()
              that._wecomError('企微登录失败')
            }
          }).catch(function (err) {
            console.error('[wecom] ① code2Session error:', err)
            wx.hideLoading()
            that._wecomError('企微登录失败，请重试')
          })
        }
      },
      fail: function (err) {
        console.error('[wecom] ① login fail:', err)
        wx.hideLoading()
        that._wecomError('请从企业微信端进入')
      }
    })
  },

  // 企微②：获取入口上下文
  _wecomGetContext: function () {
    var that = this
    console.log('[wecom] ② 开始获取入口上下文')
    wx.qy.getContext({
      success: function (res) {
        console.log('[wecom] ② getContext success:', res)
        var entry = res.entry
        if (entry === 'single_chat_tools' || entry === 'chain_single_chat_tools' || entry === 'contact_profile') {
          that._wecomGetContact()
        } else if (entry === 'group_chat_tools' || entry === 'chain_group_chat_tools') {
          wx.hideLoading()
          that._wecomError('请从单聊页面进入查看客户资料')
        } else {
          console.log('[wecom] ② entry=' + entry + '，尝试获取联系人')
          that._wecomGetContact()
        }
      },
      fail: function (err) {
        console.error('[wecom] ② getContext fail:', err)
        wx.hideLoading()
        that._wecomError('获取入口信息失败，请从聊天窗口工具栏进入')
      }
    })
  },

  // 企微③：获取当前外部联系人
  _wecomGetContact: function () {
    var that = this
    console.log('[wecom] ③ 开始获取外部联系人')
    wx.qy.getCurExternalContact({
      success: function (res) {
        console.log('[wecom] ③ getCurExternalContact success:', res)
        if (res.userId) {
          that._wecomGetMemberCode(res.userId)
        } else {
          wx.hideLoading()
          that._wecomError('未获取到联系人信息')
        }
      },
      fail: function (err) {
        console.error('[wecom] ③ getCurExternalContact fail:', err)
        wx.hideLoading()
        that._wecomError('获取联系人失败，请从单聊窗口工具栏进入')
      }
    })
  },

  // 企微④：通过 external_userid 查询 member_code
  // 后端流程: externalId → 企微API externalcontact/get → unionid → osm_fans → miniProgramInfo → phone → 秉坤会员(member_code)
  _wecomGetMemberCode: function (externalUserId) {
    var that = this
    console.log('[wecom] ④ 开始查询会员信息, externalUserId:', externalUserId)
    mrzzapi.wecom.getFansInfo({ externalId: externalUserId }).then(function (res) {
      console.log('[wecom] ④ getFansInfo result:', res)
      wx.hideLoading()
      if (res.code == 200 && res.data) {
        var data = res.data
        // unionid 未找到
        if (!data.isHaveUnionid) {
          that.setData({ isSkeleton: false })
          that._wecomError('未找到该联系人的关联信息')
          return
        }
        // 小程序未注册
        if (!data.isHaveFansInfo || !data.miniProgramInfo) {
          that.setData({ isSkeleton: false })
          that._wecomError('该客户尚未注册小程序，请先邀请用户注册小程序')
          return
        }
        // 优先从 miniProgramInfo 取 member_code，其次从秉坤
        var miniInfo = data.miniProgramInfo
        var memberCode = miniInfo.member_code || (data.bingkunInfo && data.bingkunInfo.memberCode)
        var phone = miniInfo.phone
        if (memberCode) {
          that.setData({
            memberCode: memberCode,
            wecomContactName: data.weworkInfo && data.weworkInfo.external_contact ? data.weworkInfo.external_contact.name : '',
          }, function () {
            // setData 回调中确保 data 已更新，再 checkLogin → getDetail
            app.checkLogin(function () {
              that.getDetail()
            })
          })
        } else if (phone) {
          // 有小程序账号有手机号但秉坤无会员，提示注册POS会员
          that.setData({ isSkeleton: false })
          that._wecomError('该客户尚未注册专柜会员')
        } else {
          that.setData({ isSkeleton: false })
          that._wecomError('该客户尚未注册小程序，请先邀请用户注册小程序')
        }
      } else {
        that._wecomError(res.msg || '查询客户信息失败')
      }
    }).catch(function (err) {
      console.error('[wecom] ④ getFansInfo catch error:', err)
      wx.hideLoading()
      that._wecomError('网络错误，请重试')
    })
  },

  // 企微错误提示
  _wecomError: function (msg) {
    this.setData({ isSkeleton: false })
    wx.showModal({
      title: '提示',
      content: msg,
      showCancel: false,
    })
  },

  onShow() {
    // 不再重复加载
  },

  // 构建详情请求参数（fromSearch/wecom 时不传 store_id，实现全国查询）
  _buildDetailParams: function () {
    var params = { member_code: this.data.memberCode }
    if (!this.data.fromSearch && !this.data.fromWecom) {
      var storeId = this.store.data.userInfo && this.store.data.userInfo.storeId
      if (storeId) params.store_id = storeId
    }
    return params
  },

  // 获取详情(本地同步数据 + 后端自动 POS 刷新)
  getDetail() {
    var that = this
    wx.showLoading({ title: '加载中', mask: true })
    mrzzapi.storeConsumer.getDetail(that._buildDetailParams()).then(function (res) {
      if (res.code == 200 && res.data) {
        that.setData({ info: res.data, isSkeleton: false })
        that.processRFM(res.data)
        // 并行加载POS实时数据 + 消费统计 + 标签
        that.getLevelInfo()
        that.getCoupons()
        that.getRecords()
        that.getAiAnalysis()
        that.getConsumerStats()
        that.loadMemberTags()
        that.getChannelStatus()
      } else {
        app.myShowToast(res.msg || '获取信息失败')
        that.setData({ isSkeleton: false })
      }
      wx.hideLoading()
    }).catch(function () {
      wx.hideLoading()
      that.setData({ isSkeleton: false })
      wx.showToast({ title: '网络错误，请重试', icon: 'none' })
    })
  },

  // 下拉刷新
  onPullDownRefresh() {
    this.setData({
      couponLoaded: false,
      recordsLoaded: false,
      pointsLoaded: false,
    })
    var that = this
    mrzzapi.storeConsumer.getDetail(that._buildDetailParams()).then(function (res) {
      if (res.code == 200 && res.data) {
        that.setData({ info: res.data })
        that.processRFM(res.data)
        that.getLevelInfo()
        that.getCoupons()
        that.getRecords()
        that.refreshAiAnalysis()
        that.getConsumerStats()
        that.loadMemberTags()
        that.getChannelStatus()
      } else {
        wx.showToast({ title: res.msg || '刷新失败', icon: 'none' })
      }
      wx.stopPullDownRefresh()
    }).catch(function () {
      wx.stopPullDownRefresh()
      wx.showToast({ title: '刷新失败', icon: 'none' })
    })
  },

  // 等级信息(POS实时) + 等级列表
  getLevelInfo() {
    var that = this
    // 并行请求等级信息和等级列表
    mrzzapi.posProxy.levelInfo({
      memberCode: that.data.memberCode,
    }).then(function (res) {
      if (res.err == 0 && res.data) {
        that.setData({ levelInfo: res.data })
        that.loadLevelList()
      }
    }).catch(function () {})
  },

  // 加载所有等级列表，计算节点进度
  loadLevelList() {
    var that = this
    mrzzapi.posProxy.levelList({}).then(function (res) {
      if (res.err == 0 && res.data) {
        var list = res.data.list || res.data || []
        if (!Array.isArray(list) || list.length === 0) return
        var levels = list.map(function (item) {
          return {
            levelCode: item.levelCode || item.code || '',
            levelName: item.levelName || item.name || ''
          }
        })
        // 找到当前等级的索引
        var curCode = that.data.levelInfo.curLevelCode || ''
        var curIdx = -1
        for (var i = 0; i < levels.length; i++) {
          if (levels[i].levelCode === curCode) {
            curIdx = i
            break
          }
        }
        var finalIdx = curIdx >= 0 ? curIdx : 0
        that.setData({
          levelNodes: levels,
          curLevelIdx: finalIdx,
          isMaxLevel: finalIdx >= levels.length - 1,
        })
      }
    }).catch(function () {})
  },

  // 优惠券(POS实时) — 传 memberCode + mobilePhone
  getCoupons() {
    var that = this
    var params = {
      memberCode: that.data.memberCode,
    }
    // POS 可能需要 mobilePhone
    var phone = that.data.info.mobile_phone || that.data.info.phone
    if (phone) {
      params.mobilePhone = phone
    }

    mrzzapi.posProxy.couponQuery(params).then(function (res) {

      if (res.err == 0 && res.data) {
        var d = res.data
        var mapCoupon = function(c) {
          return {
            couponName: c.couponName || c.name || '优惠券',
            fromDate: c.fromDate || '',
            endDate: c.endDate || c.thruDate || c.end_date || '',
            couponDesc: c.couponDesc || c.remark || ''
          }
        }
        that.setData({
          coupons: (d.NOT_VERIFY_list || []).map(mapCoupon),
          couponCount: d.NOT_VERIFY_num || 0,
          verifiedCoupons: (d.VERIFY_list || []).map(mapCoupon),
          verifiedCount: d.VERIFY_num || 0,
          overdueCoupons: (d.OVERDUE_list || []).map(mapCoupon),
          overdueCount: d.OVERDUE_num || 0,
          couponLoaded: true,
        })
      } else {

        that.setData({ couponLoaded: true })
      }
    }).catch(function (err) {

      that.setData({ couponLoaded: true })
    })
  },

  // 消费记录(POS实时查询)
  getRecords() {
    var that = this
    var params = {
      pageNo: 1,
      pageSize: 10,
    }
    if (that.data.memberCode) {
      params.memberCode = that.data.memberCode
    } else {
      var phone = that.data.info.mobile_phone || that.data.info.phone
      if (!phone) {
        that.setData({ recordsLoaded: true })
        return
      }
      params.mobilePhone = phone
    }
    mrzzapi.posProxy.saleListQuery(params).then(function (res) {

      if (res.err == 0 && res.data) {
        var list = res.data.list || res.data.orderList || []
        // POS 订单级数据直接使用（同 offlineMember），格式化金额
        for (var i = 0; i < list.length; i++) {
          list[i].totalAmount = Number(list[i].totalAmount || 0).toFixed(2)
          var details = list[i].orderDetailList || []
          for (var j = 0; j < details.length; j++) {
            details[j].price = Number(details[j].price || 0).toFixed(2)
            details[j].paymentAmount = Number(details[j].paymentAmount || 0).toFixed(2)
          }
        }
        that.setData({ records: list, recordsLoaded: true })
      } else {
        that.setData({ recordsLoaded: true })
      }
    }).catch(function () {
      that.setData({ recordsLoaded: true })
    })
  },

  // Tab 切换
  changeTab(e) {
    var id = parseInt(e.target.dataset.id)
    if (!id || id === this.data.tabIdx) return
    this.setData({ tabIdx: id })
    // 切到积分 tab 时懒加载
    if (id === 3 && !this.data.pointsLoaded) {
      this.loadPoints()
    }
  },

  // 一级 Tab 切换
  changePrimaryTab(e) {
    var tab = e.currentTarget.dataset.tab
    if (!tab || tab === this.data.primaryTab) return
    this.setData({ primaryTab: tab })
    if (tab === 'booking' && !this.data.bookingLoaded) {
      this.getBookingList()
    }
  },

  // 小程序预约列表（懒加载）
  getBookingList() {
    var that = this
    if (!that.data.memberCode) return
    that.setData({ bookingLoaded: false })
    mrzzapi.fansExchangeLog.memberGiftList({ member_code: that.data.memberCode }).then(function(res) {
      if (res.code == 1 && res.data) {
        var groups = res.data.list || []
        var totalCount = 0, pendingCount = 0, doneCount = 0
        for (var i = 0; i < groups.length; i++) {
          groups[i]._expanded = i === 0
          var gifts = groups[i].gifts || []
          for (var j = 0; j < gifts.length; j++) {
            totalCount++
            if (gifts[j].exchangeStatus == '2') {
              doneCount++
            } else {
              pendingCount++
            }
          }
        }
        that.setData({
          bookingGroups: groups,
          bookingStats: { total: totalCount, pending: pendingCount, done: doneCount },
          bookingLoaded: true
        })
      } else {
        that.setData({ bookingLoaded: true })
      }
    }).catch(function() {
      that.setData({ bookingLoaded: true })
    })
  },

  // 切换预约筛选
  changeBookingFilter(e) {
    var filter = e.target.dataset.filter
    if (filter && filter !== this.data.bookingFilter) {
      this.setData({ bookingFilter: filter })
    }
  },

  // 切换预约活动分组展开/折叠
  toggleBookingGroup(e) {
    var idx = e.currentTarget.dataset.idx
    var key = 'bookingGroups[' + idx + ']._expanded'
    this.setData({ [key]: !this.data.bookingGroups[idx]._expanded })
  },

  // 切换已核销券展开
  toggleVerified() {
    this.setData({ showVerified: !this.data.showVerified })
  },

  // 切换已过期券展开
  toggleOverdue() {
    this.setData({ showOverdue: !this.data.showOverdue })
  },

  // 积分明细(POS实时，懒加载) — 确保传 memberCode
  loadPoints() {
    var that = this
    if (that.data.pointsLoaded) return
    var params = {
      memberCode: that.data.memberCode,
      pageNo: 1,
      pageSize: 10,
    }
    mrzzapi.posProxy.pointChangeList(params).then(function (res) {
      if (res.err == 0 && res.data) {
        that.setData({
          pointLogs: res.data.list || [],
          pointsLoaded: true,
        })
      } else {
        that.setData({ pointsLoaded: true })
      }
    }).catch(function () {
      that.setData({ pointsLoaded: true })
    })
  },

  // 消费统计（近1年/同比环比/排名）
  getConsumerStats: function () {
    var that = this
    var params = { member_code: that.data.memberCode }
    if (!that.data.fromSearch && !that.data.fromWecom) {
      var storeId = that.store.data.userInfo && that.store.data.userInfo.storeId
      if (!storeId) return
      params.store_id = storeId
    }
    mrzzapi.storeConsumer.getConsumerStats(params).then(function (res) {
      if (res.code == 200 && res.data) {
        that.setData({ consumerStats: res.data, statsLoaded: true })
        // stats 加载完后用近1年数据重新计算 RFM
        that.processRFM(that.data.info, res.data)
      } else {
        that.setData({ statsLoaded: true })
      }
    }).catch(function () {
      that.setData({ statsLoaded: true })
    })
  },

  // RFM 会员分析计算
  processRFM(info, stats) {
    // 前置判断：入会90天以内且无消费 → 新客户，不走 RFM 八分类
    var saleCountCheck = stats ? (parseInt(stats.year_count) || 0) : (parseInt(info.sale_count) || 0)
    if (info.join_date_str && saleCountCheck === 0) {
      var joinDate = new Date(info.join_date_str.replace(/-/g, '/'))
      var now = new Date()
      var joinDays = Math.floor((now - joinDate) / (1000 * 60 * 60 * 24))
      if (joinDays <= 90) {
        this.setData({
          rfm: {
            type: '新客引入期',
            color: '#3b82f6',
            suggestion: '发送欢迎消息，推荐入门产品，邀请参与新客专属活动',
            explanation: '入会' + joinDays + '天，尚无消费记录，处于新客培养阶段',
            rScore: 0, rDesc: '新客', rBars: [false, false, false, false, false],
            fScore: 0, fDesc: '0次', fBars: [false, false, false, false, false],
            mScore: 0, mDesc: '¥0', mBars: [false, false, false, false, false]
          }
        })
        return
      }
    }

    // R — 最近消费距今天数
    var rScore = 1
    var rDesc = '从未消费'
    if (info.last_shop_time) {
      // iOS 兼容：斜杠分隔
      var lastDate = new Date(info.last_shop_time.replace(/-/g, '/'))
      var now = new Date()
      var diffDays = Math.floor((now - lastDate) / (1000 * 60 * 60 * 24))
      if (diffDays < 0) diffDays = 0
      rDesc = diffDays + '天前'
      if (diffDays <= 30) rScore = 5
      else if (diffDays <= 90) rScore = 4
      else if (diffDays <= 180) rScore = 3
      else if (diffDays <= 365) rScore = 2
      else rScore = 1
    }

    // F — 消费频次（优先用近1年数据）
    var saleCount = stats ? (parseInt(stats.year_count) || 0) : (parseInt(info.sale_count) || 0)
    var fDesc = saleCount + '次'
    var fScore = 1
    if (saleCount >= 10) fScore = 5
    else if (saleCount >= 6) fScore = 4
    else if (saleCount >= 3) fScore = 3
    else if (saleCount >= 2) fScore = 2

    // M — 消费金额（优先用近1年数据）
    var totalAmount = stats ? (parseFloat(stats.year_amount) || 0) : (parseFloat(info.total_sale_amount) || 0)
    var mDesc = '¥' + (totalAmount >= 1000 ? (totalAmount / 1000).toFixed(1) + 'k' : totalAmount.toFixed(0))
    var mScore = 1
    if (totalAmount >= 5000) mScore = 5
    else if (totalAmount >= 2000) mScore = 4
    else if (totalAmount >= 500) mScore = 3
    else if (totalAmount >= 100) mScore = 2

    // 客户分类（>=3 为高，<3 为低）
    var rHigh = rScore >= 3
    var fHigh = fScore >= 3
    var mHigh = mScore >= 3

    var typeMap = [
      { r: true,  f: true,  m: true,  type: '重要价值客户', color: '#8b5cf6', suggestion: '保持关怀，优先服务，提供专属体验', explanation: '近期活跃、消费频繁且金额高，是最优质客户' },
      { r: true,  f: false, m: true,  type: '重要发展客户', color: '#3b82f6', suggestion: '提升到店频次，推荐新品试用装', explanation: '近期有消费且金额高，但来的次数不够多，有提频空间' },
      { r: false, f: true,  m: true,  type: '重要保持客户', color: '#f97316', suggestion: '即将流失！尽快联系召回', explanation: '消费频繁且金额高，但已较久未来，有流失风险' },
      { r: false, f: false, m: true,  type: '重要挽留客户', color: '#ef4444', suggestion: '高价值流失客户，发送专属召回优惠', explanation: '消费金额高但已长期未来且频次低，高流失风险' },
      { r: true,  f: true,  m: false, type: '一般价值客户', color: '#10b981', suggestion: '活跃客户，可推荐高单价产品提升客单', explanation: '近期活跃且消费频繁，但客单价偏低，可提升消费档次' },
      { r: true,  f: false, m: false, type: '一般发展客户', color: '#06b6d4', suggestion: '新客培养期，引导建立消费习惯', explanation: '近期有消费但频次和金额都不高，处于培养期' },
      { r: false, f: true,  m: false, type: '一般保持客户', color: '#64748b', suggestion: '老客沉默中，适当关怀问候', explanation: '消费频繁但金额低，且已较久未来' },
      { r: false, f: false, m: false, type: '一般挽留客户', color: '#94a3b8', suggestion: '低优先级，节日问候即可', explanation: '消费频次和金额都低，且已长期未来' }
    ]

    var matched = null
    for (var i = 0; i < typeMap.length; i++) {
      if (typeMap[i].r === rHigh && typeMap[i].f === fHigh && typeMap[i].m === mHigh) {
        matched = typeMap[i]
        break
      }
    }
    if (!matched) matched = typeMap[typeMap.length - 1]

    // 生成 R/F/M 进度条数组（5格）
    var rBars = [1, 2, 3, 4, 5].map(function (n) { return n <= rScore })
    var fBars = [1, 2, 3, 4, 5].map(function (n) { return n <= fScore })
    var mBars = [1, 2, 3, 4, 5].map(function (n) { return n <= mScore })

    this.setData({
      rfm: {
        type: matched.type,
        color: matched.color,
        suggestion: matched.suggestion,
        explanation: matched.explanation,
        rScore: rScore, rDesc: rDesc, rBars: rBars,
        fScore: fScore, fDesc: fDesc, fBars: fBars,
        mScore: mScore, mDesc: mDesc, mBars: mBars
      }
    })
  },

  // RFM FAQ 弹窗
  showRfmFaq: function () {
    this.setData({ showRfmFaq: true })
  },
  hideRfmFaq: function () {
    this.setData({ showRfmFaq: false })
  },
  showStatFaq: function () {
    this.setData({ showStatFaq: true })
  },
  hideStatFaq: function () {
    this.setData({ showStatFaq: false })
  },

  // AI 智能分析 — 请求后端（异步，不阻塞页面）
  getAiAnalysis: function (forceRefresh) {
    var that = this
    // 防重入
    if (that.data.aiLoading) return

    var params = { member_code: that.data.memberCode }
    if (!that.data.fromSearch && !that.data.fromWecom) {
      var storeId = that.store.data.userInfo && that.store.data.userInfo.storeId
      if (!storeId) return
      params.store_id = storeId
    }

    that.setData({ aiLoading: true, aiError: false })
    if (forceRefresh) params.force_refresh = 1

    mrzzapi.storeConsumer.getAiAnalysis(params).then(function (res) {
      if (res.code == 200 && res.data) {
        that.setData({
          aiAnalysis: that._normalizeAiV2(res.data),
          aiLoading: false,
          aiCached: forceRefresh ? false : !!res.cached,
        })
      } else {
        that.setData({ aiLoading: false, aiError: !that.data.aiAnalysis })
        if (forceRefresh && that.data.aiAnalysis) {
          wx.showToast({ title: '刷新失败', icon: 'none' })
        }
      }
    }).catch(function () {
      that.setData({ aiLoading: false, aiError: !that.data.aiAnalysis })
      if (forceRefresh && that.data.aiAnalysis) {
        wx.showToast({ title: '刷新失败', icon: 'none' })
      }
    })
  },

  // AI v2 — 规范化后端返回（stageColor 前端 map + 字段默认值 + actions 对象数组容错）
  _normalizeAiV2: function (raw) {
    if (!raw || typeof raw !== 'object') return null
    var stage = raw.stage || ''
    var stageColor = STAGE_COLOR_MAP[stage] || '#94a3b8'

    // categoryInsight 保证三个子字段都是数组
    var ci = raw.categoryInsight || {}
    var categoryInsight = {
      strengths: Array.isArray(ci.strengths) ? ci.strengths : [],
      lapsed: Array.isArray(ci.lapsed) ? ci.lapsed : [],
      gaps: Array.isArray(ci.gaps) ? ci.gaps : [],
    }
    var hasCategoryInsight = categoryInsight.strengths.length > 0 ||
      categoryInsight.lapsed.length > 0 ||
      categoryInsight.gaps.length > 0

    // actions 对象数组：text/type/priority + 前端附 icon/priorityLabel/priorityClass
    var actionsArr = Array.isArray(raw.actions) ? raw.actions : []
    var actions = []
    for (var i = 0; i < actionsArr.length; i++) {
      var a = actionsArr[i]
      if (!a) continue
      // 兼容旧版 string[]（后端灰度中万一回退也不炸）
      if (typeof a === 'string') {
        actions.push({ type: '', priority: 'mid', text: a, icon: '', priorityLabel: '中', priorityClass: 'priority-mid' })
        continue
      }
      var type = a.type || ''
      var priority = a.priority || 'mid'
      actions.push({
        type: type,
        priority: priority,
        text: a.text || '',
        icon: ACTION_TYPE_ICON_MAP[type] || '',
        priorityLabel: ACTION_PRIORITY_LABEL_MAP[priority] || '中',
        priorityClass: ACTION_PRIORITY_CLASS_MAP[priority] || 'priority-mid',
      })
    }

    // tags 保底数组
    var tags = Array.isArray(raw.tags) ? raw.tags : []

    // 字符串字段保底，避免 undefined 进模板
    return {
      stage: stage,
      stageLabel: raw.stageLabel || '',
      stageColor: stageColor,
      rfmSegment: raw.rfmSegment || '',
      summary: raw.summary || '',
      tags: tags,
      categoryInsight: categoryInsight,
      hasCategoryInsight: hasCategoryInsight,
      actions: actions,
      dailyTip: raw.dailyTip || '',
      winbackTip: raw.winbackTip || '',
      festivalTip: raw.festivalTip || '',
      riskAlert: raw.riskAlert || '',
      cached_at: raw.cached_at || '',
    }
  },

  // AI 分析 — 错误态重试
  retryAiAnalysis: function () {
    this.getAiAnalysis()
  },

  // AI 分析 — 强制刷新（跳过缓存）
  refreshAiAnalysis: function () {
    this.getAiAnalysis(true)
  },

  // AI v2 — 复制话术到剪贴板（通用版，tip 来自 dataset，支持 daily/winback/festival 三种卡片）
  copyTip: function (e) {
    var tip = e && e.currentTarget && e.currentTarget.dataset && e.currentTarget.dataset.tip
    if (tip) {
      wx.setClipboardData({
        data: tip,
        success: function () {
          wx.showToast({ title: '已复制', icon: 'success' })
        },
      })
    } else {
      wx.showToast({ title: '暂无话术可复制', icon: 'none' })
    }
  },

  // 复制会员卡号
  copyMemberCode() {
    var code = this.data.memberCode
    if (code) {
      wx.setClipboardData({ data: code })
    }
  },

  // ==================== 渠道覆盖状态 ====================

  // 渠道覆盖状态
  getChannelStatus() {
    var that = this
    if (!that.data.memberCode) return
    mrzzapi.wecom.getChannelStatus({ member_code: that.data.memberCode }).then(function(res) {
      if (res.code == 200 && res.data) {
        that.setData({ channelStatus: res.data })
      }
    })
  },

  // ==================== 客户标签 ====================

  // 加载会员标签（含选中状态）
  loadMemberTags: function () {
    var that = this
    if (!that.data.memberCode) return
    that.setData({ tagsLoading: true })
    mrzzapi.storeConsumer.getMemberTags({
      member_code: that.data.memberCode,
    }).then(function (res) {
      if (res.code == 200 && res.data) {
        var groups = res.data
        var hasAny = false
        for (var i = 0; i < groups.length; i++) {
          var hasSelected = false
          var tags = groups[i].tags || []
          for (var j = 0; j < tags.length; j++) {
            if (tags[j].selected) {
              hasSelected = true
              hasAny = true
            }
          }
          groups[i].hasSelectedTags = hasSelected
          // 兼容旧数据：没有 tagNature 字段则默认手动(2)
          if (!groups[i].tagNature) groups[i].tagNature = 2
        }
        that.setData({ memberTags: groups, hasAnySelectedTag: hasAny, tagsLoading: false, showTagEditPopup: false })
      } else {
        that.setData({ tagsLoading: false })
      }
    }).catch(function () {
      that.setData({ tagsLoading: false })
    })
  },

  // 点击"编辑"按钮 → 打开弹窗，深拷贝手动组tags用于编辑（过滤自动标签组）
  onTagEditOpen: function () {
    var memberTags = this.data.memberTags
    var editingMemberTags = []
    for (var i = 0; i < memberTags.length; i++) {
      var group = memberTags[i]
      if (group.tagNature === 1) continue  // 跳过自动标签组
      var tags = []
      var groupTags = group.tags || []
      for (var j = 0; j < groupTags.length; j++) {
        tags.push({
          id: groupTags[j].id,
          name: groupTags[j].name,
          selected: groupTags[j].selected,
          _originalSelected: groupTags[j].selected,
        })
      }
      editingMemberTags.push({
        groupId: group.groupId,
        groupName: group.groupName,
        selectMode: group.selectMode,
        tagNature: 2,
        hasSelectedTags: group.hasSelectedTags,
        tags: tags,
      })
    }
    this.setData({ showTagEditPopup: true, editingMemberTags: editingMemberTags })
  },

  // 编辑态中选/取消标签（只对手动组生效）
  onEditTagSelect: function (e) {
    var tagId = e.currentTarget.dataset.tagId
    var editingMemberTags = this.data.editingMemberTags

    // 找到该标签所在的组和索引
    for (var i = 0; i < editingMemberTags.length; i++) {
      var group = editingMemberTags[i]
      if (group.tagNature === 1) continue  // 自动组不处理
      var tags = group.tags
      for (var j = 0; j < tags.length; j++) {
        if (tags[j].id === tagId) {
          if (group.selectMode === 'single') {
            // 单选：取消同组所有，选中当前（若已选中则取消）
            var isSelected = tags[j].selected
            for (var k = 0; k < tags.length; k++) {
              this.setData({ ['editingMemberTags[' + i + '].tags[' + k + '].selected']: false })
            }
            if (!isSelected) {
              this.setData({ ['editingMemberTags[' + i + '].tags[' + j + '].selected']: true })
            }
          } else {
            // 多选：切换
            this.setData({ ['editingMemberTags[' + i + '].tags[' + j + '].selected']: !tags[j].selected })
          }
          return
        }
      }
    }
  },

  // 确认编辑标签 — 收集所有手动组的变更
  onEditTagConfirm: function () {
    var that = this
    if (that.data.tagOperating) return
    var editingMemberTags = that.data.editingMemberTags
    // 企微/搜索入口：用客户所属的门店 ID；正常入口：用当前登录用户的门店 ID
    var storeId = (that.data.fromWecom || that.data.fromSearch)
      ? (that.data.info && that.data.info.mini_store_id || '')
      : (that.store.data.userInfo && that.store.data.userInfo.storeId || '')
    var memberCode = that.data.memberCode

    // 遍历所有手动组，收集增删操作
    var toRemove = []
    var toAdd = []
    for (var i = 0; i < editingMemberTags.length; i++) {
      var group = editingMemberTags[i]
      if (group.tagNature === 1) continue  // 跳过自动组
      var tags = group.tags
      for (var j = 0; j < tags.length; j++) {
        var tag = tags[j]
        if (tag._originalSelected && !tag.selected) {
          toRemove.push(tag.id)
        } else if (!tag._originalSelected && tag.selected) {
          toAdd.push(tag.id)
        }
      }
    }

    // 无变化直接关闭
    if (toRemove.length === 0 && toAdd.length === 0) {
      that.setData({ tagEditing: false })
      return
    }

    that.setData({ tagOperating: true })
    wx.showLoading({ title: '保存中', mask: true })

    // 构建所有请求：先删后增（避免单选组冲突）
    var tasks = []
    for (var r = 0; r < toRemove.length; r++) {
      tasks.push({ action: 'remove', tag_id: toRemove[r] })
    }
    for (var a = 0; a < toAdd.length; a++) {
      tasks.push({ action: 'add', tag_id: toAdd[a] })
    }

    // 逐个串行执行
    var idx = 0
    function execNext() {
      if (idx >= tasks.length) {
        wx.hideLoading()
        that.setData({ tagOperating: false })
        wx.showToast({ title: '保存成功', icon: 'success' })
        that.loadMemberTags()
        // 标签变更影响列表页 chip 计数与筛选结果，通知上一页（customerList）刷新
        that._notifyListRefresh()
        return
      }
      var task = tasks[idx]
      var params = {
        member_code: memberCode,
        tag_id: task.tag_id,
      }
      if (storeId) params.store_id = storeId

      var apiCall = task.action === 'remove'
        ? mrzzapi.storeConsumer.removeMemberTag(params)
        : mrzzapi.storeConsumer.addMemberTag(params)

      apiCall.then(function (res) {
        if (res.code == 200) {
          idx++
          execNext()
        } else {
          wx.hideLoading()
          that.setData({ tagOperating: false })
          wx.showToast({ title: res.msg || '操作失败', icon: 'none' })
        }
      }).catch(function () {
        wx.hideLoading()
        that.setData({ tagOperating: false })
        wx.showToast({ title: '网络错误', icon: 'none' })
      })
    }
    execNext()
  },

  // 取消编辑标签（关闭弹窗）
  onEditTagCancel: function () {
    if (this.data.tagOperating) return
    this.setData({ showTagEditPopup: false })
  },

  // 通知上一页（customerList）在 onShow 时刷新列表数据
  // 适用场景：标签新增/删除等会影响列表筛选结果与统计的写操作
  _notifyListRefresh: function () {
    var pages = getCurrentPages()
    if (!pages || pages.length < 2) return
    var prevPage = pages[pages.length - 2]
    if (!prevPage) return
    // 只对 customerList 页面生效（route 末尾匹配）
    if (prevPage.route && prevPage.route.indexOf('customerList') > -1) {
      prevPage._needRefresh = true
    }
  },

  onShareAppMessage() {},
})
