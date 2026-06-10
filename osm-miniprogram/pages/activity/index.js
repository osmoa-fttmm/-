import create from '../../utils/create'
import store from '../../store/index'
import subapi from '../../api/subapi'
import mrzzapi from '../../apimrzz/mrzzapi'
import Toast from '../../miniprogram_npm/@vant/weapp/toast/toast.js'

const moment = require('../../utils/moment.min.js')
const app = getApp()

// ===== 活动列表缓存配置 =====
const ACT_CACHE_KEY = 'activity_page_list'
const ACT_CACHE_TTL = 300000 // 5 分钟（毫秒）
const BENEFIT_CARD_STRIDE_RPX = 470
const BENEFIT_SWIPE_THRESHOLD_RPX = 80
const BENEFIT_SLIDE_DURATION = 600
const BENEFIT_AUTOPLAY_INTERVAL = 3500

/**
 * 读取活动列表缓存
 * @returns {{ data: Object, timestamp: number } | null} 缓存数据或 null
 */
function getActCache() {
  try {
    var cache = wx.getStorageSync(ACT_CACHE_KEY)
    if (cache && cache.data && cache.timestamp) {
      return cache
    }
  } catch (e) {
    // storage 读取失败，忽略
  }
  return null
}

/**
 * 写入活动列表缓存
 * @param {Object} data API 响应数据
 */
function setActCache(data) {
  try {
    wx.setStorageSync(ACT_CACHE_KEY, {
      data: data,
      timestamp: Date.now()
    })
  } catch (e) {
    // storage 写入失败（空间不足等），忽略
  }
}

/**
 * 判断缓存是否在有效期内
 * @param {{ data: Object, timestamp: number }} cache
 * @returns {boolean}
 */
function isActCacheValid(cache) {
  return cache && (Date.now() - cache.timestamp < ACT_CACHE_TTL)
}

// 周几映射表
const WEEK_MAP = {
  '0': '周日',
  '1': '周一',
  '2': '周二',
  '3': '周三',
  '4': '周四',
  '5': '周五',
  '6': '周六'
}

// 活动类型路由映射
const ACTIVITY_ROUTES = {
  1: '/pages/activity/lottery?pageSource=HD&id=',      // 抽奖
  2: '/pages/activity/gatherLike?id=',                  // 集赞
  3: '/pages/activity/pullNew?id=',                     // 拉新
  4: '/pages/activity/leaderBoard?pageSource=HD&id=',   // 排行榜
  5: '/pages/activity/questionnaire?id=',               // 问卷
  6: '/saleAct/pages/bargain/index/index?pageSource=HD&id=',  // 砍价
  7: '/saleAct/pages/collage/index/index?id=',          // 拼团
  8: '/saleAct/pages/blindBox/index/index?id=',         // 盲盒
  9: '/packagePerson/pages/activity/top?id='            // 活跃排行榜
}

/**
 * 合并短时间内多次 setData 为一次调用
 */
function installBufferedSetData(pageInstance) {
  pageInstance._pendingData = null
  pageInstance._pendingTimer = null
  pageInstance._bufferSetData = function (data) {
    if (!this._pendingData) {
      this._pendingData = {}
    }
    Object.assign(this._pendingData, data)
    if (!this._pendingTimer) {
      this._pendingTimer = setTimeout(() => {
        var d = this._pendingData
        this._pendingData = null
        this._pendingTimer = null
        if (d) this.setData(d)
      }, 200)
    }
  }
}

create.Page(store, {
  use: [
    'screenHeight',
    'topLift',
    'bottomLift',
    'userInfo',
    'siteResources',
    'questionSuc',
    'signRule',
    'isIos',
    'isVip',
    'isBan'
  ],

  /**
   * 页面的初始数据
   */
  data: {
    // 非渲染字段已移至 onShow 中 this.xxx 直接初始化
    pagesize: 10,
    isLoaded: false,
    subKey: true,
    _requestId: 0,
    thirdType: 2,

    // 活动列表
    actList: [],
    showList: true,

    // 页面状态
    showPage: false,
    isSkeleton: true,
    pageReady: false,
    // 用户卡片是否已播过一次入场动画；为 true 后，后续因 offlineMemberInfo
    // 由 null → object 导致的 wx:elif 分支切换（user-card-user → user-card-member）
    // 挂载新节点时将跳过 cardSlideIn，避免视觉上"同一容器播两次动画"抖动
    userCardAnimated: false,

    // 会员资料是否已确定（getMemberInfo 接口完成 / 未登录 / 已有缓存数据）
    // false 时 user-card 区域渲染骨架屏，避免"已登录非会员态"与"已登录会员态"
    // 之间闪跳（ISSUE-078 第二轮）
    memberInfoReady: false,

    // Banner相关
    showTaskCenterBanner: false,
    taskCenterBannerImg: '',
    showPromotionBanner: false,
    promotionBannerImg: '',
    memberHomeBanners: [],

    // 企业微信相关
    wecomShow: false,

    // 每日问候
    greetingEmoji: '',
    greetingText: '',

    // 会员相关
    offlineMemberInfo: null,
    profileIncomplete: false,
    displayPoint: 0,
    displayCoin: 0,
    defaultHeadImg: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/9e2ba227-8513-495e-b1d1-c9a89cd87408.png',

    // 其他
    storeIdInfo: {},
    isSuccess: false,

    // ===== 权益轮播 =====
    pokerCards: [],
    benefitCarouselCards: [],
    benefitCurrent: 0,
    benefitCarouselReady: false,
    benefitDragOffsetRpx: 0,
    benefitCarouselTransition: 'none',
    benefitSlideTransition: 'transform 0.35s ease, opacity 0.35s ease',
    // swiper 受 onHide/onShow 控制，离开页面暂停 autoplay 防回到页面时跳帧抖动
    swiperAutoplay: true,

    // ===== Base64 SVG Icons =====
    iconGift: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9IiM5Qjg1NzciIHN0cm9rZS13aWR0aD0iMS4yIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxyZWN0IHg9IjMiIHk9IjgiIHdpZHRoPSIxOCIgaGVpZ2h0PSI0IiByeD0iMSIvPjxwYXRoIGQ9Ik0xMiA4djEzIi8+PHBhdGggZD0iTTE5IDEydjdhMiAyIDAgMCAxLTIgMkg3YTIgMiAwIDAgMS0yLTJ2LTciLz48cGF0aCBkPSJNNy41IDhhMi41IDIuNSAwIDAgMSAwLTVBNC44IDggMCAwIDEgMTIgOGE0LjggOCAwIDAgMSA0LjUtNSAyLjUgMi41IDAgMCAxIDAgNSIvPjwvc3ZnPg==',
    iconSparkles: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9IiM5Qjg1NzciIHN0cm9rZS13aWR0aD0iMS4yIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik05LjkzNyAxNS41QTIgMiAwIDAgMCA4LjUgMTQuMDYzbC02LjEzNS0xLjU4MmEuNS41IDAgMCAxIDAtLjk2Mkw4LjUgOS45MzZBMiAyIDAgMCAwIDkuOTM3IDguNWwxLjU4Mi02LjEzNWEuNS41IDAgMCAxIC45NjMgMEwxNC4wNjMgOC41QTIgMiAwIDAgMCAxNS41IDkuOTM3bDYuMTM1IDEuNTgxYS41LjUgMCAwIDEgMCAuOTY0TDE1LjUgMTQuMDYzYTIgMiAwIDAgMC0xLjQzNyAxLjQzN2wtMS41ODIgNi4xMzVhLjUuNSAwIDAgMS0uOTYzIDB6Ii8+PHBhdGggZD0iTTIwIDN2NCIvPjxwYXRoIGQ9Ik0yMiA1aC00Ii8+PHBhdGggZD0iTTQgMTd2MiIvPjxwYXRoIGQ9Ik01IDE4SDMiLz48L3N2Zz4=',
    iconCrown: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9IiM5Qjg1NzciIHN0cm9rZS13aWR0aD0iMS4yIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0xMS41NjIgMy4yNjZhLjUuNSAwIDAgMSAuODc2IDBMMTUuMzkgOC44N2ExIDEgMCAwIDAgMS41MTYuMjk0TDIxLjE4MyA1LjVhLjUuNSAwIDAgMSAuNzk4LjUxOWwtMi44MzQgMTAuMjQ2YTEgMSAwIDAgMS0uOTU2LjczNEg1LjgxYTEgMSAwIDAgMS0uOTU3LS43MzRMMi4wMiA2LjAyYS41LjUgMCAwIDEgLjc5OC0uNTE5bDQuMjc2IDMuNjY0YTEgMSAwIDAgMCAxLjUxNi0uMjk0eiIvPjxwYXRoIGQ9Ik01IDIxaDE0Ii8+PC9zdmc+',
    iconFlower2: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9IiM5Qjg1NzciIHN0cm9rZS13aWR0aD0iMS4yIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0xMiA1YTMgMyAwIDEgMSAzIDNtLTMtM2EzIDMgMCAxIDAtMyAzbTMtM3YxTTkgOGEzIDMgMCAxIDAgMyAzTTkgOGgxbTUgMGEzIDMgMCAxIDEtMyAzbTMtM2gtMW0tMiAzdi0xIi8+PGNpcmNsZSBjeD0iMTIiIGN5PSI4IiByPSIyIi8+PHBhdGggZD0iTTEyIDEwdjEyIi8+PHBhdGggZD0iTTEyIDIyYzQuMiAwIDctMS42NjcgNy01LTQuMiAwLTcgMS42NjctNyA1WiIvPjxwYXRoIGQ9Ik0xMiAyMmMtNC4yIDAtNy0xLjY2Ny03LTUgNC4yIDAgNyAxLjY2NyA3IDVaIi8+PC9zdmc+',
    iconGem: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9IiNDNEEwOEEiIHN0cm9rZS13aWR0aD0iMS4yIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik02IDNoMTJsNCA2LTEwIDEzTDIgOVoiLz48cGF0aCBkPSJNMTEgMyA4IDlsNCAxMyA0LTEzLTMtNiIvPjxwYXRoIGQ9Ik0yIDloMjAiLz48L3N2Zz4=',
    iconUserGuest: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9IiNBRUFFQjIiIHN0cm9rZS13aWR0aD0iMS4yIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0xOSAyMXYtMmE0IDQgMCAwIDAtNC00SDlhNCA0IDAgMCAwLTQgNHYyIi8+PGNpcmNsZSBjeD0iMTIiIGN5PSI3IiByPSI0Ii8+PC9zdmc+',
    iconCalendarCheckHome: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9IiM5Qjg1NzciIHN0cm9rZS13aWR0aD0iMS4yIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik04IDJ2NCIvPjxwYXRoIGQ9Ik0xNiAydjQiLz48cmVjdCB3aWR0aD0iMTgiIGhlaWdodD0iMTgiIHg9IjMiIHk9IjQiIHJ4PSIyIi8+PHBhdGggZD0iTTMgMTBoMTgiLz48cGF0aCBkPSJtOSAxNiAyIDIgNC00Ii8+PC9zdmc+',
    iconCrownWhite: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9IiNGRkZGRkYiIHN0cm9rZS13aWR0aD0iMS4yIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0xMS41NjIgMy4yNjZhLjUuNSAwIDAgMSAuODc2IDBMMTUuMzkgOC44N2ExIDEgMCAwIDAgMS41MTYuMjk0TDIxLjE4MyA1LjVhLjUuNSAwIDAgMSAuNzk4LjUxOWwtMi44MzQgMTAuMjQ2YTEgMSAwIDAgMS0uOTU2LjczNEg1LjgxYTEgMSAwIDAgMS0uOTU3LS43MzRMMi4wMiA2LjAyYS41LjUgMCAwIDEgLjc5OC0uNTE5bDQuMjc2IDMuNjY0YTEgMSAwIDAgMCAxLjUxNi0uMjk0eiIvPjxwYXRoIGQ9Ik01IDIxaDE0Ii8+PC9zdmc+'
  },

  /* ==================== 用户操作相关 ==================== */

  /**
   * 前往个人资料
   */
  goUserInfo() {
    if (app.showDialog('活动导航页')) return
    wx.navigateTo({ url: '/pages/personal/editMyInfo' })
  },

  /**
   * 前往签到页面
   */
  goSignIn() {
    if (app.showDialog('活动导航页')) return
    wx.navigateTo({ url: '/pages/integral/signin?pageSource=HD' })
  },

  /**
   * 前往积分专区
   */
  goIntegral() {
    if (app.showDialog('活动导航页')) return
    wx.navigateTo({ url: '/pages/integral/prefecture' })
  },

  /**
   * 跳转到快捷按钮对应页面
   */
  goActivity(e) {
    const link = e.detail?.link || e.currentTarget?.dataset?.link
    if (!link) return

    if (link === '/pages/liveBroadcast/index' && app.showDialog('活动导航页')) return

    wx.navigateTo({
      url: link,
      fail: () => wx.switchTab({ url: link })
    })
  },

  /**
   * 跳转签到详情
   */
  goSignin(e) {
    if (app.showDialog('活动导航页')) return

    const { id, start, end } = e.currentTarget.dataset
    const signRule = this.store.data.signRule

    if (signRule.activityTime === 2) {
      const now = moment().valueOf()
      const today = moment().format('YYYY-MM-DD')
      const startTime = moment(`${today} ${start}`).valueOf()
      const endTime = moment(`${today} ${end}`).valueOf()

      if (now < startTime) {
        Toast({ message: '签到还没正式开始呢，请等签到开始了再来查看吧！', forbidClick: true })
        return
      }
      if (now > endTime) {
        Toast({ message: '签到结束了呢，下次再来吧！', forbidClick: true })
        return
      }
    }

    wx.navigateTo({ url: `/pages/integral/signin?pageSource=HD&id=${id}` })
  },

  /**
   * 跳转活动详情
   */
  goLink(e) {
    if (app.showDialog('活动导航页')) return

    const { id, type, status, end, nostart, isend } = e.currentTarget.dataset
    const now = moment().valueOf()
    const numStatus = Number(status)

    // 活动未开始
    if (numStatus === 1) {
      Toast({ message: nostart || '活动还没正式开始呢，请等活动开始了再来查看吧！', forbidClick: true })
      return
    }

    // 活动已结束
    if (numStatus === 3 || now > moment(end).valueOf()) {
      Toast({ message: isend || '活动结束了呢，请查看其他活动吧！', forbidClick: true })
      return
    }

    // 跳转对应活动页面
    const route = ACTIVITY_ROUTES[type]
    if (route) {
      wx.navigateTo({ url: `${route}${id}` })
    }
  },

  /**
   * 前往会员权益/了解更多
   */
  goMemberBenefits() {
    wx.navigateTo({
      url: '/pages/activity/memberPolicy'
    })
  },

  goMemberCard() {
    wx.navigateTo({
      url: '/packagePerson/pages/offlineMember/index/index'
    })
  },

  /* ==================== 权益轮播 ==================== */

  /**
   * 硬编码兜底权益卡片（API 失败时使用）
   */
  _fallbackPokerCards: (function () {
    var ossBase = 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/2026_update/benefits/'
    return [
      { id: 'b1', theme: 'custom', num: '1', tag: '积分兑礼', desc: '积分当钱花，好礼随心兑', bgImg: ossBase + '%E6%B7%B1%E8%93%9D_1.jpg' },
      { id: 'b2', theme: 'custom', num: '2', tag: '二次回柜礼', desc: '入会3月内再次到柜，赠精美礼品', bgImg: ossBase + '%E9%87%91_1.jpg' },
      { id: 'b3', theme: 'custom', num: '3', tag: '生日礼遇', desc: '生日双倍积分，到柜领生日礼+代金券', bgImg: ossBase + '%E9%87%91_4.jpg' },
      { id: 'b4', theme: 'custom', num: '4', tag: '会员沙龙', desc: '新品抢先体验，免费面部护理预约', bgImg: ossBase + '%E6%9D%82%E8%89%B2.jpg' },
    ]
  })(),

  _normalizeBenefitIndex(index, count) {
    if (!count) return 0
    return ((index % count) + count) % count
  },

  _getBenefitRpxRatio() {
    if (!this._benefitRpxRatio) {
      try {
        this._benefitRpxRatio = 750 / wx.getSystemInfoSync().windowWidth
      } catch (e) {
        this._benefitRpxRatio = 2
      }
    }
    return this._benefitRpxRatio
  },

  _getBenefitCardOffset(index, current, count, tieSide) {
    if (!count) return 0
    var offset = index - current
    var half = count / 2
    while (offset > half) offset -= count
    while (offset < -half) offset += count

    if (count % 2 === 0 && Math.abs(offset) === half) {
      offset = (tieSide || 1) > 0 ? half : -half
    }
    return offset
  },

  // 每张真实权益卡只渲染一个固定节点，避免就位重排时替换 image src 造成闪图。
  _buildBenefitCarouselCards(cards, current, tieSide) {
    if (!cards || !cards.length) return []

    if (cards.length === 1) {
      return [
        Object.assign({}, cards[0], {
          realIndex: 0,
          carouselKey: (cards[0].id || 'benefit-0') + '__real_0',
          baseOffsetRpx: 0,
          zIndex: 20
        })
      ]
    }

    var that = this
    return cards.map(function (card, index) {
      var offset = that._getBenefitCardOffset(index, current, cards.length, tieSide)
      return Object.assign({}, card, {
        realIndex: index,
        carouselKey: (card.id || ('benefit-' + index)) + '__real_' + index,
        baseOffsetRpx: offset * BENEFIT_CARD_STRIDE_RPX,
        zIndex: 20 - Math.abs(offset)
      })
    })
  },

  _preloadBenefitImages(cards, done) {
    var fallbackBg = 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/2026_update/luxury_brand_visual.png'
    var seen = {}
    var urls = []
    var sourceCards = cards || []
    sourceCards.forEach(function (card) {
      var src = (card && card.bgImg) || fallbackBg
      if (src && !seen[src]) {
        seen[src] = true
        urls.push(src)
      }
    })

    if (!urls.length || typeof wx === 'undefined' || !wx.getImageInfo) {
      done && done()
      return
    }

    var finished = false
    var remaining = urls.length
    var timer = setTimeout(finish, 800)

    function finish() {
      if (finished) return
      finished = true
      clearTimeout(timer)
      done && done()
    }

    function markOne() {
      remaining--
      if (remaining <= 0) finish()
    }

    urls.forEach(function (src) {
      wx.getImageInfo({
        src: src,
        success: markOne,
        fail: markOne
      })
    })
  },

  _scheduleBenefitCarouselReady() {
    if (this._benefitReadyTimer) {
      clearTimeout(this._benefitReadyTimer)
      this._benefitReadyTimer = null
    }
    if (!this._benefitImagesReady || this.data.isSkeleton || !this.data.pageReady || !this.data.memberInfoReady || !this.data.pokerCards.length) return

    this._benefitReadyTimer = setTimeout(() => {
      this._benefitReadyTimer = null
      if (!this._benefitImagesReady || this.data.isSkeleton || !this.data.pageReady || !this.data.memberInfoReady || !this.data.pokerCards.length) return
      this.setData({
        benefitCarouselReady: true,
        benefitSlideTransition: 'transform 0.35s ease, opacity 0.35s ease'
      }, () => {
        this._startBenefitAutoplay()
      })
    }, 50)
  },

  _applyBenefitCards(cards, current) {
    var safeCurrent = current || 0
    if (!cards || !cards.length) {
      safeCurrent = 0
    } else if (safeCurrent >= cards.length) {
      safeCurrent = cards.length - 1
    }

    this._benefitTieSide = 1
    this._benefitImagesReady = false
    var preloadSeq = (this._benefitPreloadSeq || 0) + 1
    this._benefitPreloadSeq = preloadSeq
    this._stopBenefitAutoplay()
    this.setData({
      pokerCards: cards || [],
      benefitCarouselCards: this._buildBenefitCarouselCards(cards, safeCurrent, this._benefitTieSide),
      benefitCurrent: safeCurrent,
      benefitCarouselReady: false,
      benefitDragOffsetRpx: 0,
      benefitCarouselTransition: 'none',
      benefitSlideTransition: 'none'
    }, () => {
      this._benefitRenderedCurrent = safeCurrent
      this._preloadBenefitImages(cards, () => {
        if (preloadSeq !== this._benefitPreloadSeq) return
        this._benefitImagesReady = true
        this._scheduleBenefitCarouselReady()
      })
    })
  },

  /**
   * 初始化权益卡片数据（兜底，API 未返回时使用）
   */
  _initPokerCards() {
    var d = this.data
    // 仅在卡片未初始化时设置，避免重复 setData 导致轮播抽搐
    if (d.pokerCards && d.pokerCards.length > 0) return
    this._benefitCardsLoadedLevel = 'fallback'
    this._benefitCardsSignature = this._getBenefitCardsSignature(this._fallbackPokerCards)
    this._applyBenefitCards(this._fallbackPokerCards, 0)
  },

  _getBenefitCardsSignature(cards) {
    if (!cards || !cards.length) return ''
    return cards.map(function (item) {
      return [item.id, item.num, item.tag, item.desc, item.bgImg].join('::')
    }).join('||')
  },

  /**
   * 从 API 加载会员权益卡片
   * @param {string} levelCode 会员等级代码（shell/pearl/gold-pearl/black-pearl）
   */
  _loadBenefitCards(levelCode) {
    var that = this
    var requestSeq = (this._benefitCardsRequestSeq || 0) + 1
    this._benefitCardsRequestSeq = requestSeq
    // 背景图循环分配表
    var ossBase = 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/2026_update/benefits/'
    var bgPool = [
      ossBase + '%E6%B7%B1%E8%93%9D_1.jpg',
      ossBase + '%E9%87%91_1.jpg',
      ossBase + '%E9%87%91_4.jpg',
      ossBase + '%E6%9D%82%E8%89%B2.jpg',
    ]
    subapi.getMemberBenefitByLevel({ level_code: levelCode }).then(function (res) {
      if (requestSeq !== that._benefitCardsRequestSeq) return
      if (res.code == 1 && res.data && res.data.length > 0) {
        var cards = res.data.map(function (item, idx) {
          return {
            id: 'b' + (item.id || (idx + 1)),
            theme: 'custom',
            num: String(idx + 1),
            tag: item.title || '',
            desc: item.description || '',
            bgImg: item.icon || bgPool[idx % bgPool.length]
          }
        })
        var nextSignature = that._getBenefitCardsSignature(cards)
        var sameCards = nextSignature === that._benefitCardsSignature
        that._benefitCardsLoadedLevel = levelCode
        that._benefitCardsSignature = nextSignature

        if (sameCards && that.data.pokerCards && that.data.pokerCards.length === cards.length) {
          return
        }

        // 按 card.id 维持用户当前浏览位置，避免数据更新时 swiper 跳回首帧抖动
        var oldCards = that.data.pokerCards || []
        var oldCurrent = that.data.benefitCurrent || 0
        var oldCurrentCardId = (oldCards[oldCurrent] && oldCards[oldCurrent].id) || null

        var nextCurrent = 0
        if (oldCurrentCardId) {
          var found = cards.findIndex(function(c) { return c.id === oldCurrentCardId })
          if (found >= 0) nextCurrent = found
        }

        that._applyBenefitCards(cards, nextCurrent)

        // ISSUE-135 v3: 主动预加载 4 张卡片背景图，避免手动右滑时左侧卡片图片未解码完成的"闪现"
        var fallbackBg = 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/2026_update/luxury_brand_visual.png'
        cards.forEach(function (card) {
          var src = card.bgImg || fallbackBg
          if (!src) return
          wx.getImageInfo({
            src: src,
            success: function () { /* 已被预加载到本地缓存 */ },
            fail: function (err) { console.warn('[ISSUE-135] 预加载失败:', src, err) }
          })
        })
      } else {
        // API 返回空或 code!=1，使用兜底数据
        that._initPokerCards()
      }
    }).catch(function () {
      if (requestSeq !== that._benefitCardsRequestSeq) return
      // 网络异常，使用兜底数据
      that._initPokerCards()
    })
  },

  _stopBenefitAutoplay() {
    if (this._benefitAutoplayTimer) {
      clearTimeout(this._benefitAutoplayTimer)
      this._benefitAutoplayTimer = null
    }
  },

  _startBenefitAutoplay() {
    this._stopBenefitAutoplay()
    if (!this.data.swiperAutoplay || !this.data.benefitCarouselReady || this.data.pokerCards.length <= 1 || this._benefitTouching || this._benefitAnimating) return

    this._benefitAutoplayTimer = setTimeout(() => {
      this._benefitAutoplayTimer = null
      this._animateBenefitTo(1)
    }, BENEFIT_AUTOPLAY_INTERVAL)
  },

  _finishBenefitSlide(nextCurrent, direction) {
    this._benefitRenderedCurrent = nextCurrent
    this._benefitTieSide = direction > 0 ? -1 : 1
    this._benefitPreparedDirection = null
    this.setData({
      benefitCarouselTransition: 'none',
      benefitSlideTransition: 'none',
      benefitDragOffsetRpx: 0,
      benefitCurrent: nextCurrent,
      benefitCarouselCards: this._buildBenefitCarouselCards(this.data.pokerCards, nextCurrent, this._benefitTieSide)
    }, () => {
      this._benefitAnimating = false
      if (this._benefitSlideRestoreTimer) clearTimeout(this._benefitSlideRestoreTimer)
      this._benefitSlideRestoreTimer = setTimeout(() => {
        this._benefitSlideRestoreTimer = null
        this.setData({ benefitSlideTransition: 'transform 0.35s ease, opacity 0.35s ease' })
      }, 50)
      if (!this._benefitTouching) this._startBenefitAutoplay()
    })
  },

  _animateBenefitTo(direction) {
    var cards = this.data.pokerCards || []
    if (this._benefitAnimating || cards.length <= 1) return

    var current = typeof this._benefitRenderedCurrent === 'number'
      ? this._benefitRenderedCurrent
      : this.data.benefitCurrent
    var nextCurrent = this._normalizeBenefitIndex(current + direction, cards.length)
    var targetOffset = direction > 0 ? -BENEFIT_CARD_STRIDE_RPX : BENEFIT_CARD_STRIDE_RPX

    this._stopBenefitAutoplay()
    if (this._benefitCancelTimer) {
      clearTimeout(this._benefitCancelTimer)
      this._benefitCancelTimer = null
    }
    if (this._benefitSlideRestoreTimer) {
      clearTimeout(this._benefitSlideRestoreTimer)
      this._benefitSlideRestoreTimer = null
    }
    if (this._benefitSlideTimer) {
      clearTimeout(this._benefitSlideTimer)
      this._benefitSlideTimer = null
    }

    this._benefitAnimating = true
    this._benefitTieSide = direction > 0 ? 1 : -1
    this._benefitPreparedDirection = direction
    this.setData({
      benefitCurrent: nextCurrent,
      benefitCarouselCards: this._buildBenefitCarouselCards(cards, current, this._benefitTieSide),
      benefitSlideTransition: 'transform 0.35s ease, opacity 0.35s ease',
      benefitCarouselTransition: 'transform ' + BENEFIT_SLIDE_DURATION + 'ms ease-in-out',
      benefitDragOffsetRpx: targetOffset
    })

    this._benefitSlideTimer = setTimeout(() => {
      this._benefitSlideTimer = null
      this._finishBenefitSlide(nextCurrent, direction)
    }, BENEFIT_SLIDE_DURATION + 40)
  },

  _cancelBenefitDrag() {
    this.setData({
      benefitCurrent: this._benefitRenderedCurrent || 0,
      benefitCarouselTransition: 'transform 220ms ease-out',
      benefitDragOffsetRpx: 0
    })

    if (this._benefitCancelTimer) clearTimeout(this._benefitCancelTimer)
    this._benefitCancelTimer = setTimeout(() => {
      this._benefitCancelTimer = null
      this.setData({ benefitCarouselTransition: 'none' }, () => {
        this._startBenefitAutoplay()
      })
    }, 240)
  },

  onBenefitTouchStart(e) {
    if (this._benefitAnimating || this.data.pokerCards.length <= 1) return
    var touch = e.touches && e.touches[0]
    if (!touch) return

    this._benefitTouching = true
    this._benefitGestureLocked = false
    this._benefitTouchStartX = touch.clientX
    this._benefitTouchStartY = touch.clientY
    this._stopBenefitAutoplay()
    if (this._benefitCancelTimer) {
      clearTimeout(this._benefitCancelTimer)
      this._benefitCancelTimer = null
    }
    if (this._benefitSlideRestoreTimer) {
      clearTimeout(this._benefitSlideRestoreTimer)
      this._benefitSlideRestoreTimer = null
    }
    this.setData({
      benefitCurrent: this._benefitRenderedCurrent || 0,
      benefitCarouselTransition: 'none',
      benefitSlideTransition: 'transform 0.35s ease, opacity 0.35s ease'
    })
  },

  onBenefitTouchMove(e) {
    if (!this._benefitTouching || this._benefitAnimating) return
    var touch = e.touches && e.touches[0]
    if (!touch) return

    var dx = touch.clientX - this._benefitTouchStartX
    var dy = touch.clientY - this._benefitTouchStartY
    var absDx = Math.abs(dx)
    var absDy = Math.abs(dy)

    if (this._benefitGestureLocked === false) {
      if (absDx < 6 && absDy < 6) return
      this._benefitGestureLocked = absDx >= absDy
    }
    if (!this._benefitGestureLocked) return

    var offset = dx * this._getBenefitRpxRatio()
    if (offset > BENEFIT_CARD_STRIDE_RPX) offset = BENEFIT_CARD_STRIDE_RPX
    if (offset < -BENEFIT_CARD_STRIDE_RPX) offset = -BENEFIT_CARD_STRIDE_RPX

    var direction = offset < 0 ? 1 : -1
    var update = { benefitDragOffsetRpx: offset }
    if (direction !== this._benefitPreparedDirection) {
      this._benefitTieSide = direction > 0 ? 1 : -1
      this._benefitPreparedDirection = direction
      update.benefitCarouselCards = this._buildBenefitCarouselCards(
        this.data.pokerCards,
        this._benefitRenderedCurrent || 0,
        this._benefitTieSide
      )
    }
    this.setData(update)
  },

  onBenefitTouchEnd() {
    if (!this._benefitTouching) return
    this._benefitTouching = false

    var offset = this.data.benefitDragOffsetRpx || 0
    if (this._benefitGestureLocked && Math.abs(offset) >= BENEFIT_SWIPE_THRESHOLD_RPX) {
      this._animateBenefitTo(offset < 0 ? 1 : -1)
      return
    }

    this._cancelBenefitDrag()
  },

  onBenefitTouchCancel() {
    if (!this._benefitTouching) return
    this._benefitTouching = false
    this._cancelBenefitDrag()
  },

  /**
   * 跳转到信息补全（编辑页）
   */
  goCompleteProfile() {
    wx.navigateTo({
      url: '/pages/personal/editMyInfo?from=profileComplete',
    })
  },

  /**
   * 注册POS会员
   */
  async goRegisterPOS() {
    if (app.showDialog('活动导航页')) return
    var ui = this.store.data.userInfo || {}
    if (!ui.phone) {
      app.myShowToast('请先登录')
      return
    }
    wx.showLoading({ title: '注册中...', mask: true })
    try {
      var posRes = await app.silentRegisterPOS({
        name: ui.nickName ? decodeURIComponent(ui.nickName) : '',
        gender: ui.sex ? String(ui.sex) : '0',
        mobilePhone: ui.phone,
        nickName: ui.nickName || '',
      })
      wx.hideLoading()
      if (posRes.success) {
        wx.showToast({ title: '入会成功', icon: 'success' })
        this.getMemberInfo()
      } else {
        app.myShowToast(posRes.msg || '注册失败，请稍后再试')
      }
    } catch (err) {
      wx.hideLoading()
      app.myShowToast('注册异常，请稍后再试')
    }
  },

  /* ==================== 企业微信相关 ==================== */

  /**
   * 打开三方平台（企业微信/肌肤测试）
   */
  openThird() {
    if (this.data.thirdType === 1) {
      this.setData({ wecomShow: true })
      return
    }

    const isOnlineChannel = this.storeIdInfo && this.storeIdInfo.storeSort?.sort_name === '线上渠道'
    if (isOnlineChannel) {
      app.myShowToast('敬请期待')
    } else {
      wx.navigateTo({ url: '/skinTest/pages/skinTest/index' })
    }
  },

  /**
   * 关闭企业微信弹窗
   */
  wecomPopupClose() {
    this.setData({ wecomShow: false })
  },

  /**
   * 企业微信联系我插件点击回调
   */
  startmessage(e) {
    if (e.detail.errMsg === 'startService:fail:can not find service entry with key') {
      app.myShowToast('请先关注公众号')
    }
  },

  /**
   * 企业微信消息发送完成回调
   */
  completemessage() {},

  /* ==================== 弹窗相关 ==================== */

  /**
   * 关闭问卷完成弹窗
   */
  closeQuescLayer() {
    this.setData({ isSuccess: false })
    this.store.data.questionSuc = false
  },

  /* ==================== 数据获取相关 ==================== */

  /**
   * 获取用户门店信息
   */
  getStoreInfo() {
    const storeId = this.store.data.userInfo?.storeId
    if (!storeId || storeId === 'undefined') return

    mrzzapi.fans.getStoreInfoOnlyContentByid({ id: storeId }).then(res => {
      if (res.code === 200) {
        // [perf] storeIdInfo 未在 WXML 中使用，改为实例属性
        this.storeIdInfo = res.data
        this.data.thirdType = res.data.storeSort?.sort_name === '线上渠道' ? 1 : 2;
      }
    })
  },

  /**
   * 获取今日星期几
   */
  getWeek() {
    this.week = WEEK_MAP[moment().format('d')]
  },

  /**
   * 计算每日问候语
   */
  calcGreeting() {
    var hour = new Date().getHours()
    var emoji = ''
    var text = ''
    if (hour < 12) {
      emoji = '🌸'
      text = '早安，今天也要闪闪发光'
    } else if (hour < 18) {
      emoji = '✨'
      text = '午后好，享受美好时光'
    } else {
      emoji = '🌙'
      text = '晚上好，放松身心的时刻'
    }
    this._bufferSetData({
      greetingEmoji: emoji,
      greetingText: text
    })
  },

  /**
   * 获取签到规则
   */
  getSignRule() {
    subapi.integral.getsignRule({}).then(res => {
      if (res.err !== 0) {
        app.myShowToast(res.msg)
        return
      }

      if (res.data.list.length === 0) return

      const rule = res.data.list[0]
      const today = moment().format('YYYY-MM-DD')
      const now = moment().valueOf()
      const startTime = moment(`${today} ${rule.startTime}`).valueOf()
      const endTime = moment(`${today} ${rule.endTime}`).valueOf()

      rule.status = now < startTime ? 1 : (now > endTime ? 3 : 2)
      rule.startTimeVal = startTime

      this.store.data.signRule = rule
    })
  },

  /**
   * 获取所有活动列表
   *
   * [perf] 首页数据采用 stale-while-revalidate 缓存策略:
   *   - 缓存有效(5min内): 先用缓存渲染，后台静默刷新
   *   - 缓存过期/不存在: 正常请求
   *   - 翻页(currpage > 1): 不走缓存
   *   - this._forceRefresh = true 时强制跳过缓存（预留给下拉刷新等场景）
   */
  getAllActs() {
    if (!this.data.subKey) return

    var that = this
    var isFirstPage = this.currpage === 1
    var forceRefresh = this._forceRefresh
    if (forceRefresh) this._forceRefresh = false

    // 首页 + 非强制刷新时，尝试读取缓存
    if (isFirstPage && !forceRefresh) {
      var cache = getActCache()
      if (cache) {
        // 缓存存在，先用缓存数据渲染
        that._applyActListResponse(cache.data)

        if (isActCacheValid(cache)) {
          // 缓存有效期内，后台静默刷新（不阻塞 UI）
          that._silentFetchActs()
          return
        }
        // 缓存已过期，继续走正常请求流程（UI 已有数据，体验不受影响）
      }
    }

    // 正常请求流程
    this._fetchActs(isFirstPage)
  },

  /**
   * 实际发起活动列表 API 请求
   * @param {boolean} shouldCache 是否缓存响应结果（仅首页）
   */
  _fetchActs(shouldCache) {
    this.data.subKey = false

    this.data._requestId++
    var reqId = this.data._requestId

    const { userInfo } = this.store.data
    const params = {
      currpage: this.currpage,
      pagesize: this.data.pagesize
    }

    if (userInfo?.storeId) params.storeId = userInfo.storeId
    if (userInfo?.realRfmTagId) params.rfmTagId = userInfo.realRfmTagId

    subapi.activitys.getAllActs(params).then(res => {
      this.data.subKey = true

      // 丢弃过期请求的响应
      if (reqId !== this.data._requestId) return

      if (res.err !== 0) {
        app.myShowToast(res.msg)
        return
      }

      // 首页数据写入缓存
      if (shouldCache) {
        setActCache(res)
      }

      this._applyActListResponse(res)
    }).catch(() => {
      this.data.subKey = true
    })
  },

  /**
   * 后台静默刷新首页数据（不锁定 subKey，不影响 UI 交互）
   */
  _silentFetchActs() {
    const { userInfo } = this.store.data
    const params = {
      currpage: 1,
      pagesize: this.data.pagesize
    }

    if (userInfo?.storeId) params.storeId = userInfo.storeId
    if (userInfo?.realRfmTagId) params.rfmTagId = userInfo.realRfmTagId

    subapi.activitys.getAllActs(params).then(res => {
      if (res.err !== 0) return

      // 更新缓存
      setActCache(res)

      // 如果用户还停留在首页且未翻页，静默更新 UI
      if (this.currpage === 1) {
        this._applyActListResponse(res)
      }
    }).catch(() => {
      // 静默刷新失败，不影响已渲染的缓存数据
    })
  },

  /**
   * 将 API 响应数据应用到页面
   * @param {Object} res API 响应（或缓存中保存的响应）
   */
  _applyActListResponse(res) {
    this.allpages = res.data.pages

    // 处理活动数据
    const actList = res.data.list
      .filter(item => item.isShowBanner === 1)
      .map(item => this._formatActivityItem(item))

    // 更新抽奖活动信息到 store
    const lotteryList = res.data.list.filter(item => item.type === 1)
    if (lotteryList.length > 0) {
      this.store.data.lotteryInfo = this._formatActivityItem(lotteryList[0])
    }

    // [perf] actList/showMore/isLoaded/showList 未绑定 WXML，直接赋值
    this.data.actList[this.currpage - 1] = actList
    this.data.showMore = false
    this.data.isLoaded = true
    this.data.showList = !(this.currpage === 1 && actList.length === 0)
    this._bufferSetData({
      isSkeleton: false,
      pageReady: true
    })
    setTimeout(() => {
      this._scheduleBenefitCarouselReady()
    }, 240)
    // 首次加载完成后初始化扑克牌
    if (!this._pokerInited) {
      this._pokerInited = true
      this._initPokerCards()
    }
  },

  /**
   * 格式化活动数据
   */
  _formatActivityItem(item) {
    return {
      id: item.id,
      title: item.title,
      startTime: item.startTime,
      startTimeVal: moment(item.startTime).valueOf(),
      endTime: item.endTime,
      coverImage: item.coverImage,
      type: item.type,
      status: item.status,
      joinNum: item.participateCount || 0,
      newChoice: item.newChoice || '',
      isShowBanner: item.isShowBanner,
      updateAt: moment(item.updateAt).valueOf(),
      nostart: item.interceptTextNotStart,
      isend: item.interceptTextEnd,
      offline: item.interceptTextOffline
    }
  },

  /**
   * 获取任务中心 Banner 配置
   */
  getTaskCustomStyle() {
    subapi.getTaskCustomStyle({}).then(res => {
      if (res.err === 0 && res.data.list.length > 0) {
        const config = res.data.list[0]
        this._bufferSetData({
          showTaskCenterBanner: config.isTopActivity === 1,
          taskCenterBannerImg: config.topActivityCoverImage
        })
      } else if (res.err !== 0) {
        app.myShowToast(res.msg)
      }
    })
  },

  /**
   * 获取推广中心 Banner 配置
   */
  getExtensionCustom() {
    subapi.getExtensionCustom({}).then(res => {
      if (res.err === 0 && res.data.list.length > 0) {
        const config = res.data.list[0]
        this._bufferSetData({
          showPromotionBanner: config.isTopActivity === 1,
          promotionBannerImg: config.topActivityCoverImage
        })
      } else if (res.err !== 0) {
        app.myShowToast(res.msg)
      }
    })
  },

  /**
   * 获取会员首页 Banner 列表（bannerType=5）
   */
  getMemberHomeBanners() {
    var that = this
    var odata = {}
    var userInfo = that.store.data.userInfo
    if (userInfo && userInfo.storeId) {
      odata.storeId = userInfo.storeId
    }
    if (userInfo && userInfo.realRfmTagId) {
      odata.rfmTagId = userInfo.realRfmTagId
    }
    odata.bannerType = '5'
    subapi.home.bannerList(odata).then(function (res) {
      if (res.err == 0 && res.data && res.data.list && res.data.list.length > 0) {
        var arr = []
        for (var i = 0; i < res.data.list.length; i++) {
          var item = res.data.list[i]
          arr.push({
            img: item.url,
            url: item.link,
            title: item.title,
            templateId: item.templateId,
            linkType: item.linkType,
            otherAppid: item.otherAppid || '',
          })
        }
        that.setData({ memberHomeBanners: arr })
      }
    }).catch(function (err) {
    })
  },

  /**
   * 会员首页 Banner 点击（统一跳转：小程序页面/tabBar/外部小程序/H5）
   */
  onMemberBannerTap(e) {
    var item = e.currentTarget.dataset.item
    console.log('onMemberBannerTap', item)
    if (!item || !item.url) return
    var linkType = Number(item.linkType)
    // linkType 3: 跳转外部小程序
    if (linkType === 3 && item.otherAppid) {
      wx.navigateToMiniProgram({
        appId: item.otherAppid,
        path: item.url,
        envVersion: 'release'
      })
      return
    }
    // linkType 1 / 其他: 使用 goCustomLink 统一处理（内部页面+tabBar 兜底）
    app.goCustomLink(item.url)
  },

  /**
   * 数字增长动画（easeOutCubic）
   *
   * [perf] 从 30 步减为 15 步，setData 调用减半，视觉效果无明显差异
   */
  _countUp(fields, duration) {
    var that = this
    duration = duration || 1200
    var steps = 15
    var interval = duration / steps
    var step = 0
    var targets = {}
    for (var k in fields) {
      targets[k] = fields[k]
    }
    if (that._countUpTimer) clearInterval(that._countUpTimer)
    that._countUpTimer = setInterval(function () {
      step++
      var progress = Math.min(step / steps, 1)
      // easeOutCubic: 1 - (1 - t)^3
      var eased = 1 - Math.pow(1 - progress, 3)
      var update = {}
      for (var k in targets) {
        update[k] = Math.round(eased * targets[k])
      }
      that.setData(update)
      if (progress >= 1) {
        clearInterval(that._countUpTimer)
        that._countUpTimer = null
      }
    }, interval)
  },

  /**
   * 获取线下会员信息
   */
  getMemberInfo() {
    var that = this
    var phone = that.store.data.userInfo?.phone
    if (!phone) {
      // 无手机号直接标记已就绪（onShow 已提前置 true，此处兜底）
      that._memberInfoChecked = true
      if (!that.data.memberInfoReady) {
        that.setData({ memberInfoReady: true }, function () {
          that._scheduleBenefitCarouselReady()
        })
      }
      return
    }
    subapi.offlineMember({ mobile: phone }).then(function (res) {
      if (res.err == 0) {
        if (res.data && res.data.memberCode) {
          var nameIncomplete = !res.data.name || /^珍粉/.test(res.data.name)
          var birthIncomplete = !res.data.birthYear || !res.data.birthDay
          var genderIncomplete = !res.data.gender || res.data.gender === '0' || res.data.gender === 0
          // levelName → 铭牌样式 key 映射（模糊匹配，兼容"珍珠会员"等变体）
          var _levelName = res.data.levelName || ''
          var _npKey = 'shell'
          if (_levelName.indexOf('黑珍珠') >= 0) { _npKey = 'black-pearl' }
          else if (_levelName.indexOf('金珍珠') >= 0) { _npKey = 'gold-pearl' }
          else if (_levelName.indexOf('珍珠') >= 0) { _npKey = 'pearl' }
          else if (_levelName.indexOf('蚌壳') >= 0) { _npKey = 'shell' }
          // 关键：把 userCardAnimated 置 true 与 offlineMemberInfo 赋值放在同一次 setData，
          // 让 wx:elif 分支从 user-card-user 切到 user-card-member 的那一帧，
          // 新挂载节点就已带 .user-card--no-anim class，CSS animation 被覆盖为 none，
          // 从而避免"用户资料容器入场动画播两次"的视觉抖动（ISSUE-078）。
          that._memberInfoChecked = true
          that._bufferSetData({
            profileIncomplete: nameIncomplete || birthIncomplete || genderIncomplete,
            nameplateKey: _npKey,
            userCardAnimated: true,
            memberInfoReady: true,
            offlineMemberInfo: {
              name: res.data.name,
              totalPoint: res.data.totalPoint || 0,
              levelName: res.data.levelName || '',
              levelCode: res.data.levelCode || '',
              memberCode: res.data.memberCode,
              totalSaleAmount: res.data.totalSaleAmount || '0',
            }
          })
          setTimeout(function () {
            that._scheduleBenefitCarouselReady()
          }, 240)
          // 加载该等级对应的权益卡片（异步，不阻塞渲染）
          that._loadBenefitCards(_npKey)
          // 数字增长动画
          setTimeout(function () {
            that._countUp({
              displayPoint: res.data.totalPoint || 0,
              displayCoin: that.store.data.userInfo?.integral || 0
            }, 1400)
          }, 300)
        } else {
          // 接口成功但无 memberCode（非会员）：结束骨架屏，回落到 user-card-user 分支
          // userCardAnimated=true 让真实卡片挂载时不再播 cardSlideIn（骨架屏已播过一次）
          that._memberInfoChecked = true
          if (!that.data.memberInfoReady) {
            that.setData({ memberInfoReady: true, userCardAnimated: true }, function () {
              that._scheduleBenefitCarouselReady()
            })
          }
        }
      } else {
        // 接口返回 err != 0：也结束骨架屏，按当前 $.isVip 决定分支
        that._memberInfoChecked = true
        if (!that.data.memberInfoReady) {
          that.setData({ memberInfoReady: true, userCardAnimated: true }, function () {
            that._scheduleBenefitCarouselReady()
          })
        }
      }
    }).catch(function () {
      // 网络异常：结束骨架屏
      that._memberInfoChecked = true
      if (!that.data.memberInfoReady) {
        that.setData({ memberInfoReady: true, userCardAnimated: true }, function () {
          that._scheduleBenefitCarouselReady()
        })
      }
    })
  },

  /* ==================== 列表操作相关 ==================== */

  /**
   * [perf] getMore: showMore/noMore/isLoaded 均未绑定 WXML，已移除所有 setData
   */
  getMore() {
    if (!this.data.isLoaded) return

    if (this.currpage >= this.allpages) {
      // [perf] showMore/noMore 未绑定 WXML，直接赋值
      this.data.showMore = true
      this.data.noMore = true
      return
    }

    // [perf] isLoaded/showMore/noMore 未绑定 WXML，直接赋值
    this.data.isLoaded = false
    this.data.showMore = true
    this.data.noMore = false
    this.currpage++
    this.getAllActs()
  },

  /**
   * 活动倒计时结束，更新状态
   */
  actStart(res) {
    const activityId = res.detail
    const { actList } = this.data

    for (let i = 0; i < actList.length; i++) {
      if (!actList[i]) continue
      for (let j = 0; j < actList[i].length; j++) {
        if (actList[i][j].id === activityId) {
          // [perf] actList 未绑定 WXML，直接赋值
          actList[i][j].status = 2
          return
        }
      }
    }
  },

  /* ==================== 生命周期 ==================== */

  /**
   * 页面显示
   *
   * [perf] 合并 resetData 与 calcGreeting 数据，减少 onShow 中 setData 调用次数:
   *   原: setData(resetData) + _bufferSetData(greeting) = 2次
   *   优化后: setData(resetData + greeting) = 1次
   */
  onShow() {
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({ selected: 0 })
    }
    if (!this._bufferSetData) installBufferedSetData(this)

    // 非渲染变量初始化（不走 setData）
    this.currpage = 1
    this.allpages = 1
    // _pokerInited 仅首次进入初始化，后续 onShow 不重置，避免轮播跳回第一帧抽搐
    if (!this._pokerInited) this._pokerInited = false
    this.week = ''
    this.platform = { isIos: this.store.data.isIos }

    // [perf] isLoaded/showMore/noMore/actList 未绑定 WXML，直接赋值
    this.data.isLoaded = false
    this.data.showMore = false
    this.data.noMore = false
    this.data.actList = []

    var resetData = {
      showPage: true,
      isSuccess: this.store.data.questionSuc,
    }

    // 首次进入才重置 pageReady，后续返回保持入场动画不闪烁
    if (!this._hasShown) {
      resetData.pageReady = false
    }

    // memberInfoReady 策略（ISSUE-131 第 6 轮，#10 方案 A）：
    // 锁定 memberInfoReady 的变化窗口：仅冷启动初始化 + 仅在从骨架屏转换为最终态时 setData
    // 防止 store.isLogin/isVip 闪烁导致 swiper 父节点反复 mount/unmount
    if (!this._hasShown) {
      // 冷启动：按完整规则初始化
      var isLogin = this.store.data.isLogin
      var isVip = this.store.data.isVip
      var hasPhone = !!(this.store.data.userInfo && this.store.data.userInfo.phone)
      resetData.memberInfoReady = this.data.offlineMemberInfo
        ? true
        : (this._memberInfoChecked
          ? true
          : (isLogin && (!isVip || !hasPhone) ? true : false))
    } else if (this.data.memberInfoReady === false) {
      // 热启动且上次仍是骨架屏 → 检查是否可以转换为最终态
      if (this.data.offlineMemberInfo || this._memberInfoChecked) {
        resetData.memberInfoReady = true
      }
    }
    // 否则：保持 memberInfoReady 不变（不写入 resetData，不触发 setData）

    // [perf] 内联计算问候语，与 resetData 合并为一次 setData
    var hour = new Date().getHours()
    if (hour < 12) {
      resetData.greetingEmoji = '\uD83C\uDF38'
      resetData.greetingText = '早安，今天也要闪闪发光'
    } else if (hour < 18) {
      resetData.greetingEmoji = '\u2728'
      resetData.greetingText = '午后好，享受美好时光'
    } else {
      resetData.greetingEmoji = '\uD83C\uDF19'
      resetData.greetingText = '晚上好，放松身心的时刻'
    }

    // 回到页面恢复权益轮播自动播放（onHide 时已置 false）
    resetData.swiperAutoplay = true

    this.setData(resetData, () => {
      this._scheduleBenefitCarouselReady()
    })

    app.checkLogin(() => {
      this.getSignRule()
      this.getTaskCustomStyle()
      this.getExtensionCustom()
      this.getMemberHomeBanners()
      this.getAllActs()
      this.getWeek()
      this.getStoreInfo()
      // 延迟加载会员信息
      setTimeout(() => {
        this.getMemberInfo()
      }, 300)
    })

    // 必须在 onShow 末尾赋值（在 memberInfoReady 冷启动判断之后）
    // 防止 _hasShown 提前置 true 导致冷启动逻辑走不到
    this._hasShown = true
  },

  /**
   * 页面隐藏：暂停权益轮播自动播放
   */
  onHide() {
    this._stopBenefitAutoplay()
    if (this._benefitReadyTimer) {
      clearTimeout(this._benefitReadyTimer)
      this._benefitReadyTimer = null
    }
    if (this._benefitSlideRestoreTimer) {
      clearTimeout(this._benefitSlideRestoreTimer)
      this._benefitSlideRestoreTimer = null
    }
    this.data.swiperAutoplay = false
    this.setData({ swiperAutoplay: false })
  },

  onUnload() {
    this._stopBenefitAutoplay()
    if (this._benefitSlideTimer) clearTimeout(this._benefitSlideTimer)
    if (this._benefitCancelTimer) clearTimeout(this._benefitCancelTimer)
    if (this._benefitSlideRestoreTimer) clearTimeout(this._benefitSlideRestoreTimer)
    if (this._benefitReadyTimer) clearTimeout(this._benefitReadyTimer)
  }
})
