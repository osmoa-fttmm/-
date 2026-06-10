// refs ISSUE-167 转盘抽奖活动化改造 · saleAct/pages/bhsl/index.js v2
// 历史备份：index.js.bak.20260518_issue167_T<HHMMSS>
import create from '../../../utils/create'
import store from '../../../store/index'
import mrzzapi from '../../../apimrzz/mrzzapi'
const fansApi = require('../../../apimrzz/modules/fans')
const lotteryActApi = require('../../../apimrzz/modules/lotteryAct')
const app = getApp()

// 老 bhsl 活动 id（数据迁移后落库，无 query.activity_id 时兜底）
const LEGACY_BHSL_ACTIVITY_ID = 'lgcy-bhsl-2025-06-618-single-coupon'
// 兜底背景图（活动未配 bg_image 时使用）
const DEFAULT_BG_URL = 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhsl/5.png'

create.Page(store, {
  use: ['isVip', 'isLogin', 'userInfo', 'openid', 'isTapShare'],

  data: {
    activityId: '',
    activity: {},
    mode: '1',              // 1 正常 / 2 朋友圈分享查看
    isCheckInventory: false,
    isHaveInventory: false,
    showInventory: false,
    // refs ISSUE-171/S5 活动规则弹窗
    showRulePopup: false,
    isPrizeSend: false,
    operationText: '抢',
    showPrize: false,
    prizeInfo: {},
    tiemLineObj: {},
    subKey: false,
    cssStyle: '1',
    // 转盘 9 格映射数组（按 grid_position 0-8 顺序 / 中心 4 为按钮）
    prizes: [],
    currentPrize: 9,
    animationDuration: 150,
    rounds: 2,
    // refs ISSUE-169 loading 守卫双标志
    pageReady: false,
    loadError: false
  },

  onLoad(query) {
    const trim = (v) => (v == null ? '' : String(v).replace(/[\r\n\s]/g, ''))
    const activityId = trim(query && query.activity_id) || LEGACY_BHSL_ACTIVITY_ID
    this.setData({ activityId })
  },

  changeCssStyle() {
    if (this.data.mode === '2') {
      wx.showToast({ title: '请点击右下角前往小程序参与', icon: 'none', duration: 2000 })
      return
    }
    if (this.checkTimeWindowDenied()) return
    this.setData({ cssStyle: '2' })
  },

  // 时间窗前置守卫（基于后端返回的 ac_status: unStart/start/end）
  // 防御：运营把活动时间改到未来后用户仍能进入抽奖流程
  checkTimeWindowDenied() {
    const act = this.data.activity || {}
    if (act.ac_status === 'unStart') {
      wx.showToast({ title: '活动未开始', icon: 'none', duration: 2000 })
      return true
    }
    if (act.ac_status === 'end') {
      wx.showToast({ title: '活动已结束', icon: 'none', duration: 2000 })
      return true
    }
    return false
  },

  // 抽奖接口响应统一分流：谢谢参与 / 已抢光 / 未开始 / 已结束 / 仅限粉丝 / 已领过
  // 原逻辑把所有非中奖结果都打成"已经被抢光了"弹窗，文案严重失真
  handleLotteryRespDenied(res) {
    const code = res && res.code
    const msg = (res && res.msg) || ''
    if (code === 200) {
      // 谢谢参与（data=false）。当前 weight=0 不会触发，保留兼容分支
      wx.showToast({ title: msg || '很可惜，再接再厉', icon: 'none', duration: 2000 })
      return
    }
    if (/未开始|已结束/.test(msg)) {
      wx.showToast({ title: msg, icon: 'none', duration: 2000 })
      return
    }
    if (/仅限粉丝/.test(msg)) {
      wx.showToast({ title: msg, icon: 'none', duration: 2000 })
      return
    }
    if (/已领过/.test(msg)) {
      this.toVerification()
      return
    }
    // 库存抢光 / 系统繁忙 / 未知 → 走老"被抢光"弹窗
    this.setData({
      isCheckInventory: true,
      isHaveInventory: false,
      showInventory: true
    })
  },

  onShow() {
    const that = this
    const scene = wx.getLaunchOptionsSync().scene
    if (scene === 1154) {
      that.setData({ mode: '2', tiemLineObj: app.globalData.tiemLineObj })
      that.loadActivity()
      return
    }
    if (scene === 1155) {
      that.setData({ tiemLineObj: app.globalData.tiemLineObj })
      app.checkLogin(function () {
        const dialogKey = that.data.activity && that.data.activity.popup_dialog_key
        if (dialogKey && app.showDialog(dialogKey)) return
        if (!that.store.data.userInfo.storeId) {
          that.setFanStore(app.globalData.tiemLineObj.storeId)
        }
        that.loadActivity()
        wx.showShareMenu({ withShareTicket: true, menus: ['shareAppMessage', 'shareTimeline'] })
      })
      return
    }
    app.checkLogin(function () {
      const dialogKey = that.data.activity && that.data.activity.popup_dialog_key
      if (dialogKey && app.showDialog(dialogKey)) return
      that.loadActivity()
      wx.showShareMenu({ withShareTicket: true, menus: ['shareAppMessage', 'shareTimeline'] })
    })
  },

  loadActivity() {
    const that = this
    if (!that.data.activityId) {
      // refs ISSUE-169 极端兜底：无 activityId 直接进 error 态
      that.setData({ pageReady: true, loadError: true })
      return
    }
    lotteryActApi.getActivityDetail(that.data.activityId).then(res => {
      if (res && res.code === 200 && res.data) {
        const act = res.data
        // 把 prizes 按 grid_position 排好序，构造 9 格数组（中心 4 留空）
        const grid = new Array(9).fill(null)
        ;(act.prizes || []).forEach(p => {
          const pos = Number(p.grid_position)
          if (pos >= 0 && pos <= 8 && pos !== 4) grid[pos] = p
        })
        // refs ISSUE-169 NW-3：成功路径必须清 loadError，否则 retry 后 error UI 仍残留
        that.setData({ activity: act, prizes: grid, loadError: false })
        // 注意：此处不 setData pageReady=true，必须等 checkExistRecord settle 后才置位
        that.checkExistRecord()
      } else {
        // 接口返回非 200 或 data 空 → 进 error 态
        that.setData({ pageReady: true, loadError: true })
      }
    }).catch(() => { that.setData({ pageReady: true, loadError: true }) })
  },

  checkExistRecord() {
    // refs ISSUE-167 codex execute F-B：按 lottery_status 分流，未中奖只标"已参与"不显示核销
    // refs ISSUE-169 NW-3：所有 settle 分支必须 setData pageReady=true + loadError=false
    const that = this
    if (!that.store.data.openid || !that.data.activityId) {
      that.setData({ pageReady: true, loadError: false })
      return
    }
    lotteryActApi.isExistRecord(that.data.activityId, that.store.data.openid).then(res => {
      if (!res || res.code !== 200) {
        that.setData({ pageReady: true, loadError: false })
        return
      }
      const act = that.data.activity || {}
      if (!res.data) {
        // 未领取
        that.setData({
          isPrizeSend: false, showPrize: false,
          operationText: act.btn_text || '抢', prizeInfo: {},
          pageReady: true, loadError: false
        })
        return
      }
      const isWin = !!res.data.is_win
      that.setData({
        isPrizeSend: true,                                // 防再抽
        showPrize: isWin,                                 // 谢谢参与不弹中奖弹窗
        operationText: isWin ? '核销福利' : '已参与',
        prizeInfo: isWin ? res.data : {},
        pageReady: true, loadError: false
      })
    }).catch(() => { that.setData({ pageReady: true, loadError: false }) })
  },

  // refs ISSUE-169 NW-3：error 态点重试，重置双标志后重新 loadActivity
  retryLoad() {
    this.setData({ pageReady: false, loadError: false })
    this.loadActivity()
  },

  /**
   * cssStyle=1 直接出奖（无动画路径）— 兼容老 bhsl 行为
   */
  sendGifts() {
    const that = this
    if (that.data.mode === '2') {
      wx.showToast({ title: '请点击右下角前往小程序参与', icon: 'none', duration: 2000 })
      return
    }
    // 时间窗守卫必须在 isPrizeSend 之前（已抽过的用户进入未开始/已结束态也不应再核销页跳走）
    if (that.checkTimeWindowDenied()) return
    // refs ISSUE-167 follow-up · BA 守卫必须在 isPrizeSend 之前
    // 防御：运营若把 allow_ba 从 1 切回 0，已抽过的 BA 用户不应跳核销页（核销页对 BA 无意义）
    if (that.checkBaJoinDenied()) return
    if (that.data.isPrizeSend) { that.toVerification(); return }
    if (that.data.subKey) return
    that.setData({ subKey: true })

    lotteryActApi.getLotteryResult(that.data.activityId, that.store.data.openid).then(res => {
      that.setData({ subKey: false })
      if (res && res.code === 200 && res.data) {
        that.setData({
          isCheckInventory: true,
          isHaveInventory: true,
          prizeInfo: res.data,
          showInventory: true,
          isPrizeSend: true,
          showPrize: true
        })
      } else {
        that.handleLotteryRespDenied(res)
      }
    }).catch(() => { that.setData({ subKey: false }) })
  },

  toVerification() {
    const path = (this.data.activity && this.data.activity.verify_path) || '/pages/coupon/index?tab=gift'
    wx.navigateTo({ url: path })
  },

  // refs ISSUE-167 follow-up · BA 参与资格前置守卫
  // shopping_guide 反直觉语义：'2'=粉丝 / '1/4/5/8'=BA / NULL=未标记 → allow_ba=0 时只放 '2'
  // 前端拦截 + PHP 服务端双层防御（fans.shopping_guide 用户改不了，前端拦截足以做 UX，PHP 兜底）
  checkBaJoinDenied() {
    const act = this.data.activity || {}
    if (act.allow_ba) return false
    const sg = String((this.store.data.userInfo && this.store.data.userInfo.shoppingGuide) || '').trim()
    if (sg !== '2') {
      wx.showToast({ title: '仅限粉丝参与活动', icon: 'none', duration: 2000 })
      return true
    }
    return false
  },

  closeFinal() { this.setData({ showPrize: false }) },
  closeFinalInventory() { this.setData({ showInventory: false }) },
  // refs ISSUE-171/S5 活动规则弹窗开关
  openRulePopup() { this.setData({ showRulePopup: true }) },
  closeRulePopup() { this.setData({ showRulePopup: false }) },

  setFanStore(storeId) {
    const that = this
    fansApi.updateStore(that.store.data.openid, storeId).then(res => {
      if (res.code === 1) that.store.data.userInfo.storeId = storeId
    })
  },

  onShareAppMessage() {
    const that = this
    const act = that.data.activity || {}
    const _path = '/pages/home/index?redirectUrl=' + encodeURIComponent('/saleAct/pages/bhsl/index?activity_id=' + that.data.activityId) +
      '&inviteOpenid=' + that.store.data.openid +
      (that.store.data.userInfo.storeId ? '&storeId=' + that.store.data.userInfo.storeId : '')
    return {
      title: act.share_title || '开！抢！啦！1000份超低价单品抢先购！',
      path: _path,
      imageUrl: act.share_image || 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhsl/sharechat.png'
    }
  },

  onShareTimeline() {
    const that = this
    const act = that.data.activity || {}
    return {
      title: act.share_title || '开！抢！啦！1000份超低价单品抢先购！',
      query: 'activity_id=' + that.data.activityId + '&inviteOpenid=' + that.store.data.openid +
        (that.store.data.userInfo.storeId ? '&storeId=' + that.store.data.userInfo.storeId : ''),
      imageUrl: act.share_timeline_image || 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhsl/shareline.png'
    }
  },

  goBack() {
    wx.navigateBack({
      delta: 1,
      fail: () => { wx.switchTab({ url: '/pages/home/index' }) }
    })
  },

  /**
   * cssStyle=2 九宫格转盘抽奖（先调接口拿到 lotteryindex，再启动动画落格）
   */
  getLotteryResult() {
    const that = this
    if (that.data.mode === '2') {
      wx.showToast({ title: '请点击右下角前往小程序参与', icon: 'none', duration: 2000 })
      return
    }
    if (that.checkTimeWindowDenied()) return
    // refs ISSUE-167 follow-up · BA 守卫必须在 isPrizeSend 之前（同 sendGifts）
    if (that.checkBaJoinDenied()) return
    if (that.data.isPrizeSend) { that.toVerification(); return }
    if (that.data.subKey) return
    that.setData({ subKey: true })

    lotteryActApi.getLotteryResult(that.data.activityId, that.store.data.openid).then(res => {
      if (res && res.code === 200 && res.data) {
        that.setData({
          isCheckInventory: true,
          isHaveInventory: true,
          prizeInfo: res.data,
          _finalPrize: res.data.lotteryindex
        })
        that.startLottery(res.data.lotteryindex)
      } else {
        that.setData({ subKey: false })
        that.handleLotteryRespDenied(res)
      }
    }).catch(() => { that.setData({ subKey: false }) })
  },

  /**
   * 九宫格转盘动画
   * prizeOrder 与老 bhsl 一致，顺时针 8 格（跳过中心 4）
   */
  startLottery(finalPrize) {
    if (finalPrize === undefined || finalPrize === null) {
      this.setData({ subKey: false, showPrize: true, isPrizeSend: true })
      return
    }
    const prizeOrder = [0, 1, 2, 5, 8, 7, 6, 3]
    let currentIndex = 0
    const finalIndex = prizeOrder.indexOf(Number(finalPrize))
    if (finalIndex < 0) {
      // 落点不在 8 格内（极端兜底）→ 直接显示中奖弹窗
      this.setData({ subKey: false, showPrize: true, isPrizeSend: true })
      return
    }
    let totalRotations = this.data.rounds * prizeOrder.length + finalIndex
    const that = this
    const animate = () => {
      if (totalRotations > 0) {
        currentIndex = (currentIndex + 1) % prizeOrder.length
        that.setData({ currentPrize: prizeOrder[currentIndex] })
        totalRotations--
        if (that.data.currentPrize !== Number(finalPrize) || totalRotations > 0) {
          setTimeout(animate, that.data.animationDuration)
        }
      }
    }
    animate()
    setTimeout(() => {
      that.setData({
        subKey: false,
        currentPrize: Number(finalPrize),
        showPrize: true,
        isPrizeSend: true
      })
    }, this.data.animationDuration * prizeOrder.length * this.data.rounds + 1000)
  }
})
