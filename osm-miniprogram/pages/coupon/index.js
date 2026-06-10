import create from '../../utils/create'
import store from '../../store/index'
import subapi from '../../api/subapi'
import mrzzapi from '../../apimrzz/mrzzapi'
// 礼品券列表切换到 PHP 重做接口（refs ISSUE-173）
const mrzzExchangeGifts = require('../../apimrzz/modules/exchangeGifts')
const mrzzAwardedRecord = require('../../apimrzz/modules/awardedRecord')
const moment = require('../../utils/moment.min.js')

// 获取应用实例
const app = getApp()

// POS 券状态常量
const COUPON_STATUS = {
  NOT_VERIFY: 'NOT_VERIFY',
  VERIFY: 'VERIFY',
  OVERDUE: 'OVERDUE'
}

// POS 券子 Tab 配置映射
const POS_TAB_CONFIG = {
  1: { status: COUPON_STATUS.NOT_VERIFY, listKey: 'NOT_VERIFY_list', numKey: 'NOT_VERIFY_num' },
  2: { status: COUPON_STATUS.VERIFY, listKey: 'VERIFY_list', numKey: 'VERIFY_num' },
  3: { status: COUPON_STATUS.OVERDUE, listKey: 'OVERDUE_list', numKey: 'OVERDUE_num' }
}

// 抽奖记录单页拉取上限（单用户中奖量级小，一次性拉取后合并到第一页）
const AWARDED_PAGESIZE = 50

create.Page(store, {
  use: [
    'topLift',
    'bottomLift',     // 底部需要提升高度
    'isBan',          // 是否封禁
    'isVip',          // 是否会员
    'isLogin',        // 成功获取个人信息
    'userInfo',       // 个人信息
    'openid',
    'nowChangeId',    // 礼品券详情页返回后更新状态
    'siteResources'
  ],

  /**
   * 页面数据
   */
  data: {
    // === 一级 Tab 控制 ===
    activeTab: 0,  // 0=POS优惠券, 1=礼品券

    // === POS优惠券数据 ===
    pos: {
      loading: false,
      loadError: false,
      errorMsg: '',
      loaded: false,           // 是否已完成首次加载
      memberCode: '',
      subTab: 1,               // 1=未核销, 2=已核销, 3=已过期
      NOT_VERIFY_list: [],
      VERIFY_list: [],
      OVERDUE_list: [],
      NOT_VERIFY_num: 0,
      VERIFY_num: 0,
      OVERDUE_num: 0,
      currentList: [],
      isHaveCoupons: false
    },

    // === 礼品券数据 ===
    gift: {
      loading: false,
      loaded: false,           // 是否已完成首次加载（懒加载守卫）
      currpage: 1,
      pagesize: 10,
      allPages: 1,
      list: [],                // 二维数组（分页嵌套）
      subTab: 1,               // 1=可核销, 2=已过期, 3=已完成（refs ISSUE-173）
      showMore: false,
      noMore: false,
      refreshState: 'idle',    // idle / loading / success（仅下拉刷新使用）
      animated: true,          // 入场动画开关
      isLoaded: false          // 单次请求完成标记
    },

    // === 礼品券计数（前端统计 · 拆 3 段 refs ISSUE-173） ===
    giftAvailableCount: 0,    // 可核销数量
    giftExpiredCount: 0,      // 已过期数量
    giftCompletedCount: 0,    // 已完成数量

    // === QR弹窗（POS券） ===
    showQrDialog: false,
    currentQrCode: '',
    currentCouponCode: '',

    // === 地址组件（礼品券） ===
    awardedId: ''
  },

  // ============================================================
  //  一级 Tab 切换
  // ============================================================
  switchTab(e) {
    const tab = parseInt(e.currentTarget.dataset.tab)
    if (tab === this.data.activeTab) return

    this.setData({ activeTab: tab })

    // 礼品券 Tab 懒加载：首次切换时才请求数据
    if (tab === 1 && !this.data.gift.loaded) {
      this.loadGiftData()
    }
  },

  // ============================================================
  //  POS优惠券 —— 子 Tab 切换
  // ============================================================
  changePosSubTab(e) {
    const tabId = parseInt(e.currentTarget.dataset.id)
    const config = POS_TAB_CONFIG[tabId]
    if (!config) return

    const listData = this.data.pos[config.listKey] || []
    const count = this.data.pos[config.numKey] || 0

    this.setData({
      'pos.subTab': tabId,
      'pos.currentList': listData,
      'pos.isHaveCoupons': count > 0
    })
  },

  // ============================================================
  //  POS优惠券 —— 点击卡片弹出 QR 弹窗
  // ============================================================
  clickCoupon(e) {
    const { couponcode, qrcode } = e.currentTarget.dataset
    if (!couponcode) {
      console.warn('优惠券数据不完整')
      return
    }
    this.setData({
      currentCouponCode: couponcode,
      currentQrCode: qrcode || '',
      showQrDialog: true
    })
  },

  // 关闭 QR 弹窗
  onCloseQrDialog() {
    this.setData({ showQrDialog: false })
  },

  // ============================================================
  //  POS优惠券 —— 数据加载（获取会员信息 + 优惠券列表）
  // ============================================================
  async loadPosData() {
    this.setData({
      'pos.loading': true,
      'pos.loadError': false,
      'pos.errorMsg': ''
    })

    try {
      // 1. 校验手机号
      const phone = this.store.data.userInfo && this.store.data.userInfo.phone
      if (!phone) {
        this.setData({
          'pos.loading': false,
          'pos.loaded': true,
          'pos.isHaveCoupons': false
        })
        return
      }

      // 2. 查询会员信息
      const memberRes = await subapi.offlineMember({ mobile: phone })

      if (memberRes.err !== 0) {
        // 非会员场景：不显示错误态，仅显示空状态
        this.setData({
          'pos.loading': false,
          'pos.loaded': true,
          'pos.NOT_VERIFY_list': [],
          'pos.VERIFY_list': [],
          'pos.OVERDUE_list': [],
          'pos.NOT_VERIFY_num': 0,
          'pos.VERIFY_num': 0,
          'pos.OVERDUE_num': 0,
          'pos.currentList': [],
          'pos.isHaveCoupons': false
        })
        return
      }

      const memberCode = memberRes.data.memberCode
      this.setData({ 'pos.memberCode': memberCode })

      // 2. 查询优惠券（PHP 代理接口，已按状态分组返回）
      const couponRes = await mrzzapi.posProxy.couponQuery({ memberCode })

      if (couponRes.err == 0 && couponRes.data) {
        const d = couponRes.data
        const subTab = this.data.pos.subTab
        const config = POS_TAB_CONFIG[subTab]
        const currentList = d[config.listKey] || []
        const currentCount = d[config.numKey] || 0

        this.setData({
          'pos.loading': false,
          'pos.loaded': true,
          'pos.NOT_VERIFY_list': d.NOT_VERIFY_list || [],
          'pos.VERIFY_list': d.VERIFY_list || [],
          'pos.OVERDUE_list': d.OVERDUE_list || [],
          'pos.NOT_VERIFY_num': d.NOT_VERIFY_num || 0,
          'pos.VERIFY_num': d.VERIFY_num || 0,
          'pos.OVERDUE_num': d.OVERDUE_num || 0,
          'pos.currentList': currentList,
          'pos.isHaveCoupons': currentCount > 0
        })
      } else {
        this.setData({
          'pos.loading': false,
          'pos.loaded': true,
          'pos.isHaveCoupons': false
        })
        app.myShowToast(couponRes.msg || '获取优惠券失败')
      }
    } catch (error) {
      console.error('POS券加载失败:', error)
      this.setData({
        'pos.loading': false,
        'pos.loadError': true,
        'pos.errorMsg': '网络连接失败，请检查网络后重试'
      })
    }
  },

  // POS券重试加载
  retryPosLoad() {
    this.loadPosData()
  },

  // ============================================================
  //  礼品券 —— 单条记录映射（积分兑换）
  // ============================================================
  _mapExchangeItem(item) {
    // 过期判定：goodsExpirationTime 非空且早于 now（iOS 用 / 分隔）
    // 字段来源：osm_exchange_gifts.goods_expiration_time（refs ISSUE-173）
    const expTime = item.goodsExpirationTime || ''
    const isExpired = !!expTime && new Date(String(expTime).replace(/-/g, '/')).getTime() < Date.now()
    return {
      _source: 'exchange',
      sourceLabel: '',
      id: item.id,
      img: item.myGift ? item.myGift.coverImage : '',
      title: item.myGift ? item.myGift.title : '',
      time: item.createAt ? moment(item.createAt).format('YYYY-MM-DD HH:mm') : '',
      // exchangeGifts 用 createAt（毫秒/字符串）作为合并排序键
      _sortKey: item.createAt ? moment(item.createAt).valueOf() : 0,
      integral: item.myGift ? item.myGift.integral : '',
      status: item.exchangeStatus,
      isFillInAddress: item.isFillInAddress == '1' ? true : false,
      goodsExpirationTime: expTime,
      isExpired
    }
  },

  // ============================================================
  //  礼品券 —— 单条记录映射（抽奖中奖）
  // ============================================================
  _mapAwardedItem(item) {
    // 抽奖记录 status: '1'=待核销/进行中  '2'=已核销/已完成
    // 状态映射规则：item.status == 2 → '2'(已完成)，其它（包括 1、空、null）→ '1'(已兑换)
    const normalizedStatus = item.status == 2 ? '2' : '1'
    // 过期判定优先用后端 isExpiration（'1'=过期/'2'=未过期），fallback 前端计算（refs ISSUE-173）
    const expTime = item.goodsExpirationTime || ''
    const beIsExpired = item.isExpiration == '1'
    const feIsExpired = !!expTime && new Date(String(expTime).replace(/-/g, '/')).getTime() < Date.now()
    const isExpired = beIsExpired || feIsExpired
    return {
      _source: 'awarded',
      sourceLabel: '抽奖',
      id: item.id,
      img: item.coverImage || '',
      title: item.prizeName || '',
      time: item.createAt ? moment(item.createAt).format('YYYY-MM-DD HH:mm') : '',
      _sortKey: item.createAt ? moment(item.createAt).valueOf() : 0,
      integral: '', // 抽奖项无珍珠币，前端隐藏
      status: normalizedStatus,
      isFillInAddress: item.isFillInAddress == '1' ? true : false,
      goodsExpirationTime: expTime,
      isExpired,
      // 抽奖跳转上下文（与 myPrize.js 保持一致）
      _awardedType: item.type,
      _giftType: item.giftType,
      _storeId: item.fansStoreId,
      _isGet: item.isGet,
      _goodsExpTime: expTime,
      _isExpiration: item.isExpiration
    }
  },

  // ============================================================
  //  礼品券 —— 数据加载（合并：积分兑换 + 抽奖中奖）
  // ============================================================
  loadGiftData() {
    const that = this
    const isFirstPage = that.data.gift.currpage === 1

    that.setData({ 'gift.loading': true })

    const exchangeParams = {
      currpage: that.data.gift.currpage,
      pagesize: that.data.gift.pagesize,
      fansId: that.store.data.openid,
      type: 1
    }

    // 切到 mrzz PHP 重做接口（refs ISSUE-173）
    const exchangePromise = mrzzExchangeGifts.getPageList(exchangeParams)

    // 抽奖中奖记录：仅在第一页时一次性拉取并合并；翻页时不重复拉
    let awardedPromise
    if (isFirstPage) {
      const awardedParams = {
        currpage: 1,
        pagesize: AWARDED_PAGESIZE,
        openid: that.store.data.openid,
        type: 1   // 1 = 实物奖
      }
      awardedPromise = mrzzAwardedRecord.getPageList(awardedParams).catch(function (err) {
        console.warn('抽奖记录加载失败，已降级展示兑换记录:', err)
        return { err: -1, data: { list: [] } }
      })
    } else {
      awardedPromise = Promise.resolve({ err: 0, data: { list: [] } })
    }

    Promise.all([exchangePromise, awardedPromise]).then(function (results) {
      const exchangeRes = results[0]
      const awardedRes = results[1]

      if (exchangeRes.err != 0) {
        that.setData({
          'gift.isLoaded': true,
          'gift.loaded': true,
          'gift.loading': false
        })
        if (that.data.gift.refreshState === 'loading') {
          that.setData({ 'gift.refreshState': 'idle' })
        }
        app.myShowToast(exchangeRes.msg)
        return
      }

      // 1. 兑换记录映射
      const exchangeRaw = (exchangeRes.data && exchangeRes.data.list) || []
      const exchangeMapped = exchangeRaw.map(function (it) { return that._mapExchangeItem(it) })

      // 2. 抽奖记录映射（仅在首页非空时）
      let awardedMapped = []
      if (isFirstPage && awardedRes && awardedRes.err == 0) {
        const awardedRaw = (awardedRes.data && awardedRes.data.list) || []
        awardedMapped = awardedRaw.map(function (it) { return that._mapAwardedItem(it) })
      }

      // 3. 合并 + 倒序排序（按 _sortKey 降序）
      let arr = exchangeMapped.concat(awardedMapped)
      if (isFirstPage && awardedMapped.length > 0) {
        arr.sort(function (a, b) { return (b._sortKey || 0) - (a._sortKey || 0) })
      }

      // 计算当前页的 3 段计数（refs ISSUE-173 拆「可核销 / 已过期 / 已完成」）
      let pageAvailable = 0, pageExpired = 0, pageCompleted = 0
      for (let k = 0; k < arr.length; k++) {
        if (arr[k].status == '2') pageCompleted++
        else if (arr[k].isExpired) pageExpired++
        else pageAvailable++
      }
      // 首页直接用当前页计数，翻页时累加已有计数
      const newAvailable = isFirstPage ? pageAvailable : (that.data.giftAvailableCount + pageAvailable)
      const newExpired = isFirstPage ? pageExpired : (that.data.giftExpiredCount + pageExpired)
      const newCompleted = isFirstPage ? pageCompleted : (that.data.giftCompletedCount + pageCompleted)

      // [perf] giftTotalCount 未在 WXML 中使用，改为实例属性
      that.giftTotalCount = newAvailable + newExpired + newCompleted
      that.setData({
        'gift.allPages': exchangeRes.data.pages,
        ['gift.list[' + (that.data.gift.currpage - 1) + ']']: arr,
        'gift.showMore': false,
        'gift.isLoaded': true,
        'gift.loaded': true,
        'gift.loading': false,
        giftAvailableCount: newAvailable,
        giftExpiredCount: newExpired,
        giftCompletedCount: newCompleted
      })

      // 首次入场动画完成后关闭，避免重播
      if (that.data.gift.animated) {
        setTimeout(() => { that.setData({ 'gift.animated': false }) }, 800)
      }

      // 刷新状态反馈
      if (that.data.gift.refreshState === 'loading') {
        that.setData({ 'gift.refreshState': 'success' })
        setTimeout(() => {
          that.setData({ 'gift.refreshState': 'idle' })
        }, 1500)
      }
    }).catch(function (error) {
      console.error('礼品券加载失败:', error)
      that.setData({
        'gift.isLoaded': true,
        'gift.loaded': true,
        'gift.loading': false
      })
      if (that.data.gift.refreshState === 'loading') {
        that.setData({ 'gift.refreshState': 'idle' })
      }
      app.myShowToast('网络异常，请稍后重试')
    })
  },

  // ============================================================
  //  礼品券 —— 重新计算各状态计数
  // ============================================================
  _updateGiftCounts() {
    // 3 段计数（refs ISSUE-173）
    const list = this.data.gift.list
    let available = 0
    let expired = 0
    let completed = 0
    for (let i = 0; i < list.length; i++) {
      if (!list[i]) continue
      for (let j = 0; j < list[i].length; j++) {
        const it = list[i][j]
        if (it.status == '2') {
          completed++
        } else if (it.isExpired) {
          expired++
        } else {
          available++
        }
      }
    }
    // [perf] giftTotalCount 未在 WXML 中使用，改为实例属性
    this.giftTotalCount = available + expired + completed
    this.setData({
      giftAvailableCount: available,
      giftExpiredCount: expired,
      giftCompletedCount: completed
    })
  },

  // ============================================================
  //  礼品券 —— 子 Tab 切换（已兑换/已完成，纯前端过滤）
  // ============================================================
  changeGiftSubTab(e) {
    const tabId = parseInt(e.currentTarget.dataset.id)
    if (tabId === this.data.gift.subTab) return
    this.setData({ 'gift.subTab': tabId })
  },

  // ============================================================
  //  礼品券 —— 点击卡片跳转详情
  //  exchange → /pages/integral/changeDetail
  //  awarded  → /pages/activity/prizeWiped
  // ============================================================
  clickGiftItem(e) {
    const { id, idx, address, source } = e.currentTarget.dataset
    if (!id) return

    if (source === 'awarded') {
      // 抽奖中奖记录：跳转核销页（与 myPrize.js 简化一致）
      // 注：myPrize 的复杂分支（绑定门店/过期校验）由 prizeWiped 页内处理
      wx.navigateTo({
        url: '/pages/activity/prizeWiped?id=' + id
      })
      return
    }

    // 兑换记录原逻辑
    if (address) {
      // 需要填写地址
      this.setData({ awardedId: id })
      const addressForm = this.selectComponent('#addressForm')
      if (!addressForm) return
      addressForm.isAddAddress(1, function () {
        wx.navigateTo({
          url: '/pages/integral/changeDetail?id=' + id + '&idx=' + idx
        })
      })
    } else {
      wx.navigateTo({
        url: '/pages/integral/changeDetail?id=' + id + '&idx=' + idx
      })
    }
  },


  // ============================================================
  //  礼品券 —— 图片淡入加载
  // ============================================================
  onGiftImgLoad(e) {
    const { pidx, idx } = e.currentTarget.dataset
    this.setData({ ['gift.list[' + pidx + '][' + idx + ']._loaded']: true })
  },

  // ============================================================
  //  生命周期
  // ============================================================
  onLoad(options) {
    // 解析 URL 参数控制默认 Tab
    const tab = options.tab || 'pos'
    const activeTab = tab === 'gift' ? 1 : 0

    this.setData({ activeTab })

    // _hasLoaded 守卫：防止 onShow 重复加载
    this._hasLoaded = false
  },

  onShow() {
    const that = this

    app.checkLogin(function () {
      if (!that._hasLoaded) {
        // 首次加载
        that._hasLoaded = true

        // POS 券始终加载（一级 Tab 始终展示计数）
        that.loadPosData()

        // 礼品券仅在选中时立即加载，否则切换时懒加载
        if (that.data.activeTab === 1) {
          that.loadGiftData()
        }
      }

      // 礼品券详情页返回后更新状态（nowChangeId）
      if (that.store.data.nowChangeId && that.data.gift.loaded) {
        const list = that.data.gift.list
        let updated = false
        for (let i = 0; i < list.length; i++) {
          if (!list[i]) continue
          for (let j = 0; j < list[i].length; j++) {
            if (list[i][j].id == that.store.data.nowChangeId) {
              that.setData({
                ['gift.list[' + i + '][' + j + '].status']: '2'
              })
              updated = true
            }
          }
        }
        if (updated) {
          that._updateGiftCounts()
        }
        // 消费完毕后清除标记，避免重复遍历
        that.store.data.nowChangeId = ''
      }
    })
  },

  onReachBottom() {
    // 仅礼品券 Tab 支持分页加载
    if (this.data.activeTab !== 1) return
    if (!this.data.gift.isLoaded) return

    if (this.data.gift.currpage >= this.data.gift.allPages) {
      this.setData({
        'gift.showMore': true,
        'gift.noMore': true
      })
    } else {
      this.setData({
        'gift.isLoaded': false,
        'gift.showMore': true,
        'gift.noMore': false,
        'gift.currpage': this.data.gift.currpage + 1
      })
      this.loadGiftData()
    }
  },

  onPullDownRefresh() {
    if (this.data.activeTab === 0) {
      // 刷新 POS 券
      this.setData({ 'pos.loaded': false })
      this.loadPosData()
    } else {
      // 刷新礼品券
      this.setData({
        'gift.currpage': 1,
        'gift.list': [],
        'gift.isLoaded': false,
        'gift.loaded': false,
        'gift.noMore': false,
        'gift.showMore': false,
        'gift.animated': true
      })
      this.loadGiftData()
    }
    wx.stopPullDownRefresh()
  },

  onShareAppMessage() {}
})
