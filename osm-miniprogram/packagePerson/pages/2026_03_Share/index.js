import create from '../../../utils/create'
import store from '../../../store/index'
import mrzzapi from '../../../apimrzz/mrzzapi'
import subapi from '../../../api/subapi'
const fansApi = require('../../../apimrzz/modules/fans')
const exchangeGiftsApi = require('../../../apimrzz/modules/exchangeGifts')
const app = getApp()

create.Page(store, {
  use: ['userInfo', 'openid', 'isVip'],

  /**
   * 页面的初始数据
   */
  data: {
    // ── 图片资源 ──
    logoImg: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/2026_03_Share/logo.png',
    topImg: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/2026_03_Share/top.png',
    prizeIconImg: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/2026_03_Share/prize.png',
    peoplesIconImg: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/2026_03_Share/peoples.png',
    magicWandIconImg: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/2026_03_Share/magicWand.png',
    bonusImg: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/2026_03_Share/bonus.png',
    bottomImg: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/2026_03_Share/bottom.png',
    subTitleImg: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/2026_03_Share/subTitle.png',
    dialogBgImg: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/2026_03_Share/dialogBg.png',
    buttonBgImg: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/2026_03_Share/buttonBg.png',
    wechatImg: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/2026_03_Share/wechat.png',
    timelineImg: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/2026_03_Share/timeline.png',

    // ── 页面状态 ──
    isScrolled: false,
    loading: true,
    pageReady: false,       // 数据就绪，触发入场动画

    // ── 活动数据 ──
    currentScore: 0,
    maxScore: 100,
    invitedCount: 0,
    unlockedRewards: 0,
    progressPercent: 0,

    // ── 奖品列表 ──
    prizeList: [
      {
        id: "b49eae0e64ba4f17835fdcd452b49bbd",
        scoreRequired: 20,
        title: '任意珍源系列中样 1 支',
        description: '20分兑',
        image: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/2026_03_Share/prize1.jpg',
        unlocked: false,
        exchanged: false,
      },
      {
        id: "e9f72778504a4cb2b8976781ececc024",
        scoreRequired: 50,
        title: '任意珍源系列中样 3 支',
        description: '50分兑',
        image: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/2026_03_Share/prize1.jpg',
        unlocked: false,
        exchanged: false,
      },
      {
        id: "484a261f33fd40b8af9e67fbde55d0b2",
        scoreRequired: 100,
        title: '净透提亮洁颜泡沫正装 1 支',
        description: '100分兑',
        image: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/2026_03_Share/prize2.jpg',
        unlocked: false,
        exchanged: false,
      },
    ],

    // ── 加码奖励 ──
    bonusInfo: {
      title: '新人首单消费实付满688元',
      subtitle: '闺蜜二人分别得珍珠饰品1份',
      eligible: false,
      claimed: false,
      rules: [
        '*任意邀约新人闺蜜入会并首单消费实付满688元，两人分别获得珍珠饰品一份（每人限领1份）',
        '*消费成功后（订单录入系统后）第二日后可在小程序提交收货地址，珍珠饰品直接快递到家',
        '*珍珠饰品总计100份，先到先得，送完即止',
      ],
      remaining: 100,
    },

    // ── 首单满赠 ──
    firstOrderGiftId: '30792225ae70474ca2976c8c1450dab0',
    firstOrderReward: {
      has_record: false,    // 是否存在记录
      underway: false,      // 待领取 is_send=1
      wait_address: false,  // 待填写地址 is_send=2
      finished: false,      // 已完成 is_send=3
    },
    showBonusAddress: false,        // 显示首单奖励地址表单
    bonusExchangeId: '',            // 首单奖励兑换ID（用于地址提交）
    bonusClaimLoading: false,       // 领取按钮loading
    defaultAddress: {
      name: '',
      phone: '',
      address: '',
      pcd: [],
    },

    // ── 弹窗 ──
    showRuleDialog: false,
    showExchangeDialog: false,
    showResultDialog: false,
    showInvitedDialog: false,
    showRegisterDialog: false,
    showSharePanel: false,      // 分享选择面板（校验通过后才弹出）
    showTimelineNotice: false,  // 朋友圈分享提示（右上角三个点）
    anyDialogOpen: false,       // push-back联动
    menuBtnTop: 0,
    menuBtnRight: 0,
    menuBtnBottom: 0,
    menuBtnWidth: 0,

    // ── 邀约闺蜜列表 ──
    invitedList: [],
    exchangeTarget: null,       // 当前兑换目标奖品
    resultType: 'success',      // success | fail

    // ── 会员注册（统一） ──
    isPOSMember: false,
    posMemberCode: '',
    posMemberInfo: null,
    registerLoading: false,
    registerStep: 'unified',  // 'unified' 小程序+POS 一起注册 | 'pos_only' 仅补注册POS
    phoneCode: '',             // wx.login code，用于解密手机号
    defaultAvatarUrl: 'https://mmbiz.qpic.cn/mmbiz/icTdbqWNOwNRna42FI242Lcia07jQodd2FJGIYQfG0LAJGFxM4FbnQP6yfMxBgJ0F3YRqJCJ1aPAK2dQagdusBZg/0',
    registerForm: {
      avatarUrl: '',
      nickName: '',
      phone: '',
      name: '',
      gender: '0',       // 0未知 1男 2女
      birthYear: '',
      birthDay: '',
    },
    genderOptions: ['未知', '男', '女'],

    // ── 兑换记录 ──
    exchangeRecords: [],

    // ── 按钮状态 ──
    inviteBtnLoading: false,
    exchangeBtnLoading: false,

    // ── 活动信息 ──
    mode: 1,                    // 1 正常模式 2 朋友圈模式
    activityActive: true,           // 活动是否进行中（ended/not_started 时为 false）
    mpAuthorization: '',
    actStart: '2026-02-28 00:00:00',
    actEnd: '2026-03-31 23:59:59',

    // ── 活动规则 ──
    ruleList: [
      '活动时间：2026年3月1日 - 3月31日',
      '活动期间，通过小程序邀请身边的朋友/家人/同事等成为欧诗漫会员及小程序珍粉，与自己组成「满分闺蜜」拍档',
      '每邀约成功 1 位闺蜜可得 10 分，满分为 100 分',
      '积分达到对应门槛即可解锁相应礼包兑换资格',
      '每个奖品兑换后不可退换',
      '活动解释权归欧诗漫所有',
    ],

    // ── 结果反馈 ──
    prizeInfo: {},

    // ── Mock 调试面板 ──
    showMockPanel: false,
    mockMode: false,          // 已关闭 mock 模式
  },

  /* ================================================================
   *  Mock 调试面板
   * ================================================================ */

  toggleMockPanel() {
    this.setData({ showMockPanel: !this.data.showMockPanel })
  },

  /** 切换小程序会员状态 */
  mockToggleVip() {
    const next = !this.store.data.isVip
    this.store.data.isVip = next
    if (!next) {
      this.store.data.userInfo = { ...this.store.data.userInfo, phone: '' }
    } else {
      this.store.data.userInfo = { ...this.store.data.userInfo, phone: this.store.data.userInfo.phone || '13800138000' }
    }
    this.setData({ '$.isVip': next, '$.userInfo': this.store.data.userInfo })
    wx.showToast({ title: '小程序会员: ' + (next ? 'ON' : 'OFF'), icon: 'none', duration: 800 })
  },

  /** 切换 POS 会员状态 */
  mockTogglePOS() {
    const next = !this.data.isPOSMember
    this.setData({
      isPOSMember: next,
      posMemberCode: next ? 'MOCK_POS_001' : '',
    })
    wx.showToast({ title: '品牌会员: ' + (next ? 'ON' : 'OFF'), icon: 'none', duration: 800 })
  },

  /** 一键：全未注册 */
  mockResetAll() {
    this.store.data.isVip = false
    this.store.data.userInfo = { ...this.store.data.userInfo, phone: '' }
    this.setData({ isPOSMember: false, posMemberCode: '', '$.isVip': false, '$.userInfo': this.store.data.userInfo })
    wx.showToast({ title: '已重置: 全部未注册', icon: 'none', duration: 800 })
  },

  /** 一键：全已注册 */
  mockSetAll() {
    this.store.data.isVip = true
    this.store.data.userInfo = { ...this.store.data.userInfo, phone: this.store.data.userInfo.phone || '13800138000' }
    this.setData({ isPOSMember: true, posMemberCode: 'MOCK_POS_001', '$.isVip': true, '$.userInfo': this.store.data.userInfo })
    wx.showToast({ title: '已设置: 全部已注册', icon: 'none', duration: 800 })
  },

  /** 场景：小程序已注册 + POS未注册 */
  mockVipOnly() {
    this.store.data.isVip = true
    this.store.data.userInfo = { ...this.store.data.userInfo, phone: this.store.data.userInfo.phone || '13800138000' }
    this.setData({ isPOSMember: false, posMemberCode: '', '$.isVip': true, '$.userInfo': this.store.data.userInfo })
    wx.showToast({ title: '场景: 仅小程序会员', icon: 'none', duration: 800 })
  },

  /** 场景：小程序未注册 + POS已注册（理论上不应出现，但可测） */
  mockPosOnly() {
    this.store.data.isVip = false
    this.store.data.userInfo = { ...this.store.data.userInfo, phone: '' }
    this.setData({ isPOSMember: true, posMemberCode: 'MOCK_POS_001', '$.isVip': false, '$.userInfo': this.store.data.userInfo })
    wx.showToast({ title: '场景: 仅POS会员', icon: 'none', duration: 800 })
  },

  /* ================================================================
   *  Mock API（mockMode 为 true 时使用，上线前改为 false）
   * ================================================================ */

  _mockDelay(ms = 800) {
    return new Promise(resolve => setTimeout(resolve, ms))
  },

  /* ================================================================
   *  测试方法（开发者工具控制台调用）
   * ================================================================ */

  /**
   * 模拟一个被邀请人完成双注册流程，验证邀请人能否获得积分
   * 在开发者工具控制台执行：
   *   getCurrentPages().pop().runRegisterTest()
   */
  async runRegisterTest() {
    const myOpenid = this.store.data.openid
    if (!myOpenid) { console.error('❌ 当前用户未登录，请先进入页面'); return }

    const testOpenid = 'test_bee_' + Date.now()
    const testPhone = '139' + String(Date.now()).slice(-8)
    const now = this._localTimeStr()

    console.log('==========================================')
    console.log('🧪 开始注册测试')
    console.log('  邀请人 (你): ', myOpenid)
    console.log('  模拟被邀请人: ', testOpenid)
    console.log('  模拟手机号:   ', testPhone)
    console.log('  当前时间:     ', now)
    console.log('==========================================')

    // Step 1: 绑定邀请关系
    console.log('\n📌 Step 1: bindInviter')
    try {
      const r1 = await mrzzapi.twentysixThreeShare.bindInviter({
        openid: testOpenid,
        invite_openid: myOpenid,
        phone: testPhone,
      })
      console.log('  ✅ 结果:', JSON.stringify(r1))
    } catch (e) {
      console.error('  ❌ 失败:', e)
      return
    }

    // Step 2: 上报小程序注册
    console.log('\n📌 Step 2: updateMiniRegisterInfo')
    try {
      const r2 = await mrzzapi.twentysixThreeShare.updateMiniRegisterInfo({
        openid: testOpenid,
        phone: testPhone,
        mini_register_status: '1',
        mini_register_time: now,
      })
      console.log('  ✅ 结果:', JSON.stringify(r2))
      console.log('  register_type:', r2.data && r2.data.register_type)
      console.log('  is_double_registered:', r2.data && r2.data.is_double_registered)
    } catch (e) {
      console.error('  ❌ 失败:', e)
      return
    }

    // Step 3: 上报 POS 注册
    console.log('\n📌 Step 3: updatePosRegisterInfo')
    try {
      const r3 = await mrzzapi.twentysixThreeShare.updatePosRegisterInfo({
        openid: testOpenid,
        phone: testPhone,
        pos_register_status: '1',
        pos_register_time: now,
      })
      console.log('  ✅ 结果:', JSON.stringify(r3))
      console.log('  register_type:', r3.data && r3.data.register_type)
      console.log('  is_double_registered:', r3.data && r3.data.is_double_registered)
    } catch (e) {
      console.error('  ❌ 失败:', e)
      return
    }

    // Step 4: 查询积分
    console.log('\n📌 Step 4: getDoubleRegisteredList (查询你的积分)')
    try {
      const r4 = await mrzzapi.twentysixThreeShare.getDoubleRegisteredList({
        invite_openid: myOpenid,
      })
      console.log('  ✅ 结果:', JSON.stringify(r4))
      if (r4.data) {
        console.log('  📊 有效邀约人数:', r4.data.total)
        console.log('  📊 当前可用积分:', r4.data.current_score)
        console.log('  📊 邀约列表:', JSON.stringify(r4.data.list, null, 2))
      }
    } catch (e) {
      console.error('  ❌ 失败:', e)
    }

    console.log('\n==========================================')
    console.log('🧪 测试完成！刷新页面查看积分变化')
    console.log('==========================================')
  },

  /* ================================================================
   *  真实 API 封装
   * ================================================================ */

  /** 绑定邀请关系（被邀请人进入页面时调用） */
  async _bindInviter() {
    const openid = this.store.data.openid
    const inviteOpenid = this._inviteOpenid
    if (!openid || !inviteOpenid || openid === inviteOpenid) {
      console.log('[满分闺蜜] 🔗 bindInviter 跳过:', !openid ? '无openid' : !inviteOpenid ? '无inviteOpenid' : '自己邀请自己')
      return
    }
    try {
      const params = { openid, invite_openid: inviteOpenid }
      if (this.store.data.userInfo.phone) params.phone = this.store.data.userInfo.phone
      console.log('[满分闺蜜] 🔗 API调用: bindInviter')
      console.log('[满分闺蜜]   ├ 被邀请人openid:', openid)
      console.log('[满分闺蜜]   ├ 邀请人openid:', inviteOpenid)
      console.log('[满分闺蜜]   └ phone:', params.phone || '(无)')
      const res = await mrzzapi.twentysixThreeShare.bindInviter(params)
      console.log('[满分闺蜜] 🔗 bindInviter ✅ 结果:', JSON.stringify(res))
    } catch (err) {
      console.error('[满分闺蜜] 🔗 bindInviter ❌ 失败:', err)
    }
  },

  /** 上报小程序注册状态（需先 bindInviter 创建记录，否则后端 400） */
  async _reportMiniRegister() {
    const openid = this.store.data.openid
    const phone = this.store.data.userInfo.phone
    console.log('[满分闺蜜] 📝 _reportMiniRegister 开始')
    console.log('[满分闺蜜]   ├ openid:', openid || '(无)')
    console.log('[满分闺蜜]   ├ phone:', phone || '(无)')
    console.log('[满分闺蜜]   └ inviteOpenid:', this._inviteOpenid || '(无)')
    if (!openid || !phone || !this._inviteOpenid) {
      console.log('[满分闺蜜] 📝 reportMiniRegister ⏭️ 跳过: 缺少必要参数')
      return
    }
    // 使用真实小程序注册时间 userInfo.createAt（如 "2026-02-15T14:42:26"）
    const rawTime = this.store.data.userInfo.createAt || this.store.data.userInfo.createTime || ''
    const regTime = this._normalizeTimeStr(rawTime)
    console.log('[满分闺蜜]   ├ 原始注册时间 createAt:', rawTime || '(无)')
    console.log('[满分闺蜜]   ├ 标准化后:', regTime || '(解析失败)')
    console.log('[满分闺蜜]   ├ 活动时间: ', this.data.actStart, '~', this.data.actEnd)
    if (!regTime) {
      console.log('[满分闺蜜] 📝 reportMiniRegister ⏭️ 跳过: 无法获取小程序注册时间')
      return
    }
    const inPeriod = this._isWithinActivityPeriod(regTime)
    console.log('[满分闺蜜]   └ 在活动期间内:', inPeriod ? '✅ 是' : '❌ 否')
    if (!inPeriod) {
      console.log('[满分闺蜜] 📝 reportMiniRegister ⏭️ 跳过: 注册时间不在活动期间内 →', regTime)
      return
    }
    try {
      console.log('[满分闺蜜] 📝 API调用: updateMiniRegisterInfo')
      const res = await mrzzapi.twentysixThreeShare.updateMiniRegisterInfo({
        openid,
        phone,
        mini_register_status: '1',
        mini_register_time: regTime,
      })
      console.log('[满分闺蜜] 📝 reportMiniRegister ✅ 成功, regTime:', regTime, '返回:', JSON.stringify(res))
    } catch (err) {
      console.error('[满分闺蜜] 📝 reportMiniRegister ❌ 失败:', err)
    }
  },

  /** 上报 POS 注册状态（需先 bindInviter 创建记录，否则后端 400） */
  async _reportPosRegister() {
    const openid = this.store.data.openid
    const phone = this.store.data.userInfo.phone
    console.log('[满分闺蜜] 🏷️ _reportPosRegister 开始')
    console.log('[满分闺蜜]   ├ openid:', openid || '(无)')
    console.log('[满分闺蜜]   ├ phone:', phone || '(无)')
    console.log('[满分闺蜜]   └ inviteOpenid:', this._inviteOpenid || '(无)')
    if (!openid || !phone || !this._inviteOpenid) {
      console.log('[满分闺蜜] 🏷️ reportPosRegister ⏭️ 跳过: 缺少必要参数')
      return
    }
    // 使用真实 POS 注册时间 posMemberInfo.joinDateStr（如 "2021-06-15 00:00:00"）
    const posInfo = this.data.posMemberInfo || {}
    const rawTime = posInfo.joinDateStr || ''
    const regTime = this._normalizeTimeStr(rawTime)
    console.log('[满分闺蜜]   ├ 原始POS注册时间 joinDateStr:', rawTime || '(无)')
    console.log('[满分闺蜜]   ├ 标准化后:', regTime || '(解析失败)')
    console.log('[满分闺蜜]   ├ 活动时间:', this.data.actStart, '~', this.data.actEnd)
    if (!regTime) {
      console.log('[满分闺蜜] 🏷️ reportPosRegister ⏭️ 跳过: 无法获取POS注册时间')
      return
    }
    const inPeriod = this._isWithinActivityPeriod(regTime)
    console.log('[满分闺蜜]   └ 在活动期间内:', inPeriod ? '✅ 是' : '❌ 否')
    if (!inPeriod) {
      console.log('[满分闺蜜] 🏷️ reportPosRegister ⏭️ 跳过: POS注册时间不在活动期间内 →', regTime)
      return
    }
    try {
      console.log('[满分闺蜜] 🏷️ API调用: updatePosRegisterInfo')
      const res = await mrzzapi.twentysixThreeShare.updatePosRegisterInfo({
        openid,
        phone,
        pos_register_status: '1',
        pos_register_time: regTime,
      })
      console.log('[满分闺蜜] 🏷️ reportPosRegister ✅ 成功, regTime:', regTime, '返回:', JSON.stringify(res))
    } catch (err) {
      console.error('[满分闺蜜] 🏷️ reportPosRegister ❌ 失败:', err)
    }
  },

  /** 判断指定时间（或当前时间）是否在活动期间内 */
  _isWithinActivityPeriod(timeStr) {
    const target = timeStr ? new Date(timeStr.replace(/-/g, '/')) : new Date()
    const start = new Date(this.data.actStart.replace(/-/g, '/'))
    const end = new Date(this.data.actEnd.replace(/-/g, '/'))
    return target >= start && target <= end
  },

  /** 将各种时间格式统一为 "YYYY-MM-DD HH:mm:ss"（兼容 ISO 8601 "T" 分隔符） */
  _normalizeTimeStr(raw) {
    if (!raw) return ''
    // "2026-02-15T14:42:26" → "2026-02-15 14:42:26"
    const s = String(raw).replace('T', ' ').replace(/\.\d+$/, '').trim()
    // 简单校验格式
    if (/^\d{4}-\d{2}-\d{2}/.test(s)) {
      // 补全缺失的时间部分
      return s.length >= 19 ? s.substring(0, 19) : s + ' 00:00:00'
    }
    return ''
  },

  /** 生成本地时间字符串 YYYY-MM-DD HH:mm:ss（与后端 date('Y-m-d H:i:s') 一致） */
  _localTimeStr() {
    const d = new Date()
    const pad = n => String(n).padStart(2, '0')
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
  },

  /* ================================================================
   *  会员检查 & 统一注册（小程序 + POS）
   * ================================================================ */

  /** 检查当前用户是否已注册 POS 会员（直接调用 offlineMember 获取完整数据） */
  async checkPOSMember() {
    const phone = this.store.data.userInfo.phone
    console.log('[满分闺蜜] 🏷️ checkPOSMember 开始, phone:', phone || '(无)')
    if (!phone) {
      console.log('[满分闺蜜] 🏷️ checkPOSMember ⏭️ 跳过: 无手机号')
      return false
    }
    try {
      console.log('[满分闺蜜] 🏷️ API调用: offlineMember({ mobile:', phone, '})')
      const res = await subapi.offlineMember({ mobile: phone })
      if (res.err === 0 && res.data && res.data.memberCode) {
        console.log('[满分闺蜜] 🏷️ checkPOSMember ✅ 是POS会员')
        console.log('[满分闺蜜]   ├ memberCode:', res.data.memberCode)
        console.log('[满分闺蜜]   ├ name:', res.data.name || '(无)')
        console.log('[满分闺蜜]   ├ joinDateStr:', res.data.joinDateStr || '(无)')
        console.log('[满分闺蜜]   └ gender:', res.data.gender || '(无)')
        this.setData({
          isPOSMember: true,
          posMemberCode: res.data.memberCode,
          posMemberInfo: res.data,
        })
        return true
      } else {
        console.log('[满分闺蜜] 🏷️ checkPOSMember ❎ 不是POS会员, res:', JSON.stringify(res).substring(0, 200))
        this.setData({ isPOSMember: false, posMemberCode: '' })
        return false
      }
    } catch (err) {
      console.error('[满分闺蜜] 🏷️ checkPOSMember ❌ 接口异常:', err)
      return false
    }
  },

  /** 打开注册弹窗（智能预填：复用小程序会员 + POS 会员已有信息） */
  openRegisterDialog(step) {
    console.log('[满分闺蜜] 📝 openRegisterDialog, step:', step || 'unified')
    const ui = this.store.data.userInfo || {}
    const posInfo = this.data.posMemberInfo || {}
    const phone = ui.phone || posInfo.mobilePhone || ''
    console.log('[满分闺蜜]   ├ 预填来源 - 小程序会员:', ui.nickName || '(无)', ', phone:', ui.phone || '(无)')
    console.log('[满分闺蜜]   └ 预填来源 - POS会员:', posInfo.name || '(无)', ', joinDate:', posInfo.joinDateStr || '(无)')

    // ── 预填逻辑：从 POS 会员数据 + 小程序会员信息 合并取最优 ──
    const prefillName = posInfo.name || (ui.nickName ? decodeURIComponent(ui.nickName) : '')
    let prefillGender = '0'
    if (posInfo.gender && posInfo.gender !== '0') {
      prefillGender = String(posInfo.gender)
    } else if (ui.sex == 1 || ui.sex == 2) {
      prefillGender = String(ui.sex)
    }
    let prefillBirthYear = posInfo.birthYear || ''
    let prefillBirthDay = posInfo.birthDay || ''
    if ((!prefillBirthYear || !prefillBirthDay) && ui.birthday) {
      const parts = String(ui.birthday).split(/[-/T]/)
      if (parts.length >= 3) {
        if (!prefillBirthYear) prefillBirthYear = parts[0]
        if (!prefillBirthDay) prefillBirthDay = parts[1].padStart(2, '0') + parts[2].substring(0, 2).padStart(2, '0')
      }
    }

    this.setData({
      showRegisterDialog: true,
      registerStep: step || 'unified',
      registerForm: {
        avatarUrl: ui.headimgurl || this.data.defaultAvatarUrl,
        nickName: ui.nickName || '',
        phone: phone,
        name: prefillName,
        gender: prefillGender,
        birthYear: prefillBirthYear,
        birthDay: prefillBirthDay,
      },
    })
    this._syncDialogState();
  },

  closeRegisterDialog() {
    this.setData({ showRegisterDialog: false })
    this._syncDialogState();
  },

  // ── 注册表单输入 ──
  onRegChooseAvatar(e) {
    const that = this
    app.uploadMyFile(e.detail.avatarUrl).then(function (res) {
      const res2 = JSON.parse(res.data)
      if (res2.err == 0) {
        that.setData({ 'registerForm.avatarUrl': res2.data })
      } else if (res2.err == 87014) {
        wx.showToast({ title: '图片违规', icon: 'none' })
      } else {
        wx.showToast({ title: res2.msg || '上传失败', icon: 'none' })
      }
    })
  },
  onRegNickNameInput(e) {
    this.setData({ 'registerForm.nickName': e.detail.value })
  },
  onRegGetPhoneNumber(e) {
    const that = this
    if (!e.detail.iv) {
      console.log('授权失败，用户取消')
      return
    }
    const buildOdata = (code) => ({
      encryptedData: e.detail.encryptedData,
      iv: e.detail.iv,
      code,
    })
    if (that.data.phoneCode) {
      that._decryptPhone(buildOdata(that.data.phoneCode))
    } else {
      wx.login({
        success: (res) => {
          that._decryptPhone(buildOdata(res.code))
        },
      })
    }
  },
  _decryptPhone(odata) {
    const that = this
    subapi.personal.getPhone(odata).then(function (res) {
      if (res.err == 0 && res.data) {
        that.setData({ 'registerForm.phone': res.data })
        that.data.phoneCode = ''
      } else {
        wx.showToast({ title: '获取手机号失败，请重试', icon: 'none' })
      }
    })
  },
  onRegNameInput(e) {
    this.setData({ 'registerForm.name': e.detail.value })
  },
  onRegGenderChange(e) {
    const idx = e.detail.value
    this.setData({ 'registerForm.gender': String(idx) })
  },
  onRegBirthYearInput(e) {
    this.setData({ 'registerForm.birthYear': e.detail.value })
  },
  onRegBirthDayInput(e) {
    this.setData({ 'registerForm.birthDay': e.detail.value })
  },

  /** 生成随机昵称 */
  _randomNickName() {
    const chars = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'
    let s = ''
    for (let i = 0; i < 8; i++) {
      s += chars[Math.floor(Math.random() * chars.length)]
    }
    return '用户' + s
  },

  /** 统一提交注册 */
  async submitRegister() {
    const { registerStep, registerForm } = this.data
    const isUnified = registerStep === 'unified'
    console.log('[满分闺蜜] 📋 ======== submitRegister ========')
    console.log('[满分闺蜜]   ├ registerStep:', registerStep, isUnified ? '(统一注册: 小程序+POS)' : '(仅补POS)')
    console.log('[满分闺蜜]   ├ phone:', registerForm.phone || '(无)')
    console.log('[满分闺蜜]   ├ name:', registerForm.name || '(无)')
    console.log('[满分闺蜜]   ├ gender:', registerForm.gender)
    console.log('[满分闺蜜]   └ birth:', registerForm.birthYear + '-' + registerForm.birthDay)

    // ── 校验 ──
    if (isUnified) {
      if (!registerForm.phone) {
        wx.showToast({ title: '请先授权手机号', icon: 'none' })
        return
      }
      // 昵称为空时自动生成，用户无需手动填写
      if (!registerForm.nickName || !registerForm.nickName.trim()) {
        registerForm.nickName = this._randomNickName()
      }
    }
    if (!registerForm.name || !registerForm.name.trim()) {
      wx.showToast({ title: '请输入姓名', icon: 'none' })
      return
    }

    const phone = isUnified ? registerForm.phone : this.store.data.userInfo.phone
    if (!phone) {
      wx.showToast({ title: '未获取到手机号', icon: 'none' })
      return
    }

    this.setData({ registerLoading: true })

    try {
      // ── Step 1: 小程序会员注册（仅 unified 模式）──
      if (isUnified) {
        console.log('[满分闺蜜] 📋 Step1: 小程序会员注册…')
        await this._registerMiniProgramMember(registerForm, phone)
        console.log('[满分闺蜜] 📋 Step1: 小程序会员注册 ✅ 完成')
      } else {
        console.log('[满分闺蜜] 📋 Step1: 跳过(非unified模式)')
      }

      // ── Step 2: POS 会员注册 ──
      // 小程序注册后才刚获得手机号，先查一次 POS 是否已存在
      console.log('[满分闺蜜] 📋 Step2: 检查POS会员是否已存在…')
      const alreadyPOS = await this.checkPOSMember()
      if (!alreadyPOS) {
        console.log('[满分闺蜜] 📋 Step2: 不是POS会员，开始POS注册…')
        // 用最新的 store.data.userInfo 补全注册信息，优先使用用户填写的字段
        const latestUI = this.store.data.userInfo || {}
        const mergedForm = {
          ...registerForm,
          name: registerForm.name || (latestUI.nickName ? decodeURIComponent(latestUI.nickName) : ''),
          gender: registerForm.gender !== '0' ? registerForm.gender : (latestUI.sex == 1 || latestUI.sex == 2 ? String(latestUI.sex) : '0'),
        }
        // 如果用户没填 birthYear/birthDay，尝试从小程序 birthday 字段提取
        if (!mergedForm.birthYear && latestUI.birthday) {
          const parts = String(latestUI.birthday).split(/[-/T]/)
          if (parts.length >= 3) {
            mergedForm.birthYear = parts[0]
            mergedForm.birthDay = mergedForm.birthDay || (parts[1].padStart(2, '0') + parts[2].substring(0, 2).padStart(2, '0'))
          }
        }
        await this._registerPOSMember(mergedForm, phone)
        console.log('[满分闺蜜] 📋 Step2: POS注册 ✅ 完成')
      } else {
        console.log('[满分闺蜜] 📋 Step2: 已是POS会员，跳过注册')
      }

      console.log('[满分闺蜜] 📋 ✅ 全部注册流程完成')
      this.setData({ registerLoading: false, showRegisterDialog: false })
      this._syncDialogState();
      wx.showToast({ title: '注册成功', icon: 'success' })
    } catch (err) {
      console.error('[满分闺蜜] 📋 submitRegister ❌ 异常:', err.message || err)
      this.setData({ registerLoading: false })
      if (err && err.message !== '_abort_') {
        wx.showToast({ title: err.message || '注册失败，请重试', icon: 'none' })
      }
    }
  },

  /** 小程序会员注册（参考 logint.js 流程：isGuide → saveInfos → register） */
  _registerMiniProgramMember(form, phone) {
    const that = this
    console.log('[满分闺蜜] 📋 _registerMiniProgramMember 开始')
    console.log('[满分闺蜜]   ├ phone:', phone)
    console.log('[满分闺蜜]   ├ nickName:', form.nickName || '(无)')
    console.log('[满分闺蜜]   ├ avatarUrl:', form.avatarUrl ? '(有)' : '(默认)')
    console.log('[满分闺蜜]   └ inviteOpenid:', that.store.data.inviteOpenid || '(无)')
    return new Promise(async (resolve, reject) => {
      try {
        // 1. 检查是否导购
        console.log('[满分闺蜜] 📋 MiniReg-Step1: API调用 isGuide')
        const guideOdata = { phone }
        if (that.store.data.inviteOpenid) {
          guideOdata.invitePeople = that.store.data.inviteOpenid
        }
        let guideStore = ''
        try {
          const guideRes = await subapi.personal.isGuide(guideOdata)
          if (guideRes.err == 0 && guideRes.data) {
            that.store.data.isGuide = guideRes.data.isGuide == '1'
            if (guideRes.data.isGuide == '2') {
              guideStore = guideRes.data.name
            }
          } else {
            that.store.data.isGuide = false
          }
        } catch (e) {
          that.store.data.isGuide = false
        }
        console.log('[满分闺蜜] 📋 MiniReg-Step1: isGuide=' + that.store.data.isGuide + ', guideStore=' + (guideStore || '无'))

        // 2. 保存用户信息 (saveInfos)
        console.log('[满分闺蜜] 📋 MiniReg-Step2: API调用 saveInfos')
        let nickName = form.nickName.trim()
        if (nickName === '微信用户') {
          nickName = that._randomNickName()
        }
        const saveData = {
          avatarUrl: form.avatarUrl || that.data.defaultAvatarUrl,
          city: '',
          country: '',
          gender: 0,
          language: 'zh_CN',
          nickName: decodeURIComponent(nickName),
          openId: that.store.data.openid,
          province: '',
          storeId: that.store.data.userInfo.storeId || '',
        }
        if (that.store.data.channelType) saveData.channelType = that.store.data.channelType
        if (that.store.data.registerChannel) saveData.registerChannel = that.store.data.registerChannel

        const saveRes = await subapi.personal.saveInfos(saveData)
        console.log('[满分闺蜜] 📋 MiniReg-Step2: saveInfos 返回 err=' + saveRes.err)
        if (saveRes.err != 0) {
          reject(new Error(saveRes.msg || '保存用户信息失败'))
          return
        }
        that.store.data.userInfo = saveRes.data
        that.store.data.userInfo.nickName = decodeURIComponent(that.store.data.userInfo.nickName)
        that.store.data.fansType = 3
        app.setUserPower(saveRes.data)

        // 3. 注册粉丝 (register)
        console.log('[满分闺蜜] 📋 MiniReg-Step3: API调用 register')
        const regData = {
          openid: that.store.data.openid,
          phone: phone,
          userType: 1,
          storeId: that.store.data.inviteStoreId || that.store.data.userInfo.storeId || '',
        }
        if (that.store.data.inviteOpenid) regData.invitePeople = that.store.data.inviteOpenid
        if (that.store.data.activityId) regData.activityId = that.store.data.activityId
        if (guideStore) regData.csStore = guideStore
        if (that.store.data.fmsource == 'taskCenter') regData.distributionId = that.store.data.activityId
        if (that.store.data.channelType) regData.channelType = that.store.data.channelType
        if (that.store.data.registerChannel) regData.registerChannel = that.store.data.registerChannel

        const regRes = await subapi.personal.register(regData)
        console.log('[满分闺蜜] 📋 MiniReg-Step3: register 返回 err=' + regRes.err + ', fansType → ' + (regRes.err == 0 ? '4' : '未变'))
        if (regRes.err == 0) {
          that.store.data.userInfo = regRes.data
          that.store.data.fansType = 4
          app.setUserPower(regRes.data)
          // 上报小程序注册状态
          console.log('[满分闺蜜] 📋 小程序注册成功(fansType=4), 准备上报 _reportMiniRegister')
          that._reportMiniRegister()
          // 拉新记录
          if (that.store.data.inviteOpenid && that.store.data.activityId) {
            const pullData = {
              activityId: regRes.data.activityId,
              invitedOpenid: regRes.data.invitePeople,
              openid: regRes.data.openid,
            }
            if (regRes.data.storeId) pullData.storeId = regRes.data.storeId
            subapi.analysis.addSharePullNew(pullData).catch(() => {})
          }
          resolve()
        } else if (regRes.err == 508) {
          reject(new Error('_abort_'))
          wx.showToast({ title: regRes.msg || '注册失败', icon: 'none' })
        } else {
          reject(new Error(regRes.msg || '注册失败'))
        }
      } catch (err) {
        reject(err)
      }
    })
  },

  /** POS 会员注册（委托 app.js 全局方法） */
  async _registerPOSMember(form, phone) {
    // 如果已经是 POS 会员，直接跳过
    if (this.data.isPOSMember) {
      console.log('[满分闺蜜] 📋 _registerPOSMember ⏭️ 跳过: 已是POS会员')
      return
    }

    console.log('[满分闺蜜] 📋 _registerPOSMember 开始')
    console.log('[满分闺蜜]   ├ phone:', phone)
    console.log('[满分闺蜜]   ├ name:', form.name || '(无)')
    console.log('[满分闺蜜]   ├ gender:', form.gender)
    console.log('[满分闺蜜]   └ birth:', (form.birthYear || '?') + '-' + (form.birthDay || '?'))
    console.log('[满分闺蜜] 📋 API调用: silentRegisterPOS')
    const posRes = await app.silentRegisterPOS({
      name: form.name ? form.name.trim() : '',
      gender: form.gender || '0',
      mobilePhone: phone,
      birthYear: form.birthYear || '',
      birthDay: form.birthDay || '',
      nickName: this.store.data.userInfo.nickName || form.nickName || '',
    })

    console.log('[满分闺蜜] 📋 silentRegisterPOS 返回:', JSON.stringify(posRes).substring(0, 200))
    if (posRes.success) {
      console.log('[满分闺蜜] 📋 POS注册 ✅ 成功, memberCode:', posRes.memberCode)
      this.setData({ isPOSMember: true, posMemberCode: posRes.memberCode || '' })
      // 上报 POS 注册状态
      this._reportPosRegister()
    } else {
      console.log('[满分闺蜜] 📋 POS注册 ❌ 失败:', posRes.msg)
      throw new Error(posRes.msg || 'POS注册失败')
    }
  },

  /* ================================================================
   *  页面事件
   * ================================================================ */

  goBack() {
    wx.navigateBack({
      delta: 1,
      fail: () => {
        wx.switchTab({ url: '/pages/home/index' })
      },
    })
  },

  // 监听页面滚动（scroll-view）
  onPageScroll(e) {
    const scrollTop = e.detail.scrollTop
    const isScrolled = scrollTop > 50
    if (this.data.isScrolled !== isScrolled) {
      this.setData({ isScrolled })
    }
  },

  // ── 规则弹窗 ──
  showRules() {
    this.setData({ showRuleDialog: true })
    this._syncDialogState();
  },
  closeRuleDialog() {
    this.setData({ showRuleDialog: false })
    this._syncDialogState();
  },

  // ── 邀约闺蜜列表弹窗 ──
  async showInvitedList() {
    console.log('[满分闺蜜] 📜 showInvitedList 开始')
    try {
      const openid = this.store.data.openid
      if (!openid) {
        wx.showToast({ title: '未获取到用户信息', icon: 'none' })
        return
      }
      const res = await mrzzapi.twentysixThreeShare.getDoubleRegisteredList({
        invite_openid: openid,
      })
      if (res.code == 1 && res.data) {
        const rawList = res.data.list || []
        const list = rawList.map(item => ({
          phone: item.phone || item.openid,
          time: item.create_at || item.mini_register_time || '',
          maskedPhone: (item.phone || item.openid || '').replace(/(\d{3})\d{4}(\d{4})/, '$1xxxx$2'),
        }))
        this.setData({ invitedList: list, showInvitedDialog: true })
        this._syncDialogState();
      } else {
        wx.showToast({ title: '暂无邀约记录', icon: 'none' })
      }
    } catch (err) {
      console.error('showInvitedList failed:', err)
      wx.showToast({ title: '加载失败', icon: 'none' })
    }
  },
  closeInvitedDialog() {
    this.setData({ showInvitedDialog: false })
    this._syncDialogState();
  },

  // ── 兑换记录 ──
  showExchangeRecords() {
    wx.navigateTo({
      url: '/pages/coupon/index?tab=gift'
    })
  },

  // ── 兑换奖品 ──
  onExchange(e) {
    // 活动未在进行中 → 禁止兑换
    if (!this.data.activityActive) {
      wx.showToast({ title: '活动未在进行中', icon: 'none' })
      return
    }
    const { index } = e.currentTarget.dataset
    const prize = this.data.prizeList[index]
    if (!prize || !prize.unlocked || prize.exchanged) return

    this.setData({
      showExchangeDialog: true,
      exchangeTarget: prize,
    })
    this._syncDialogState();
  },

  async confirmExchange() {
    const prize = this.data.exchangeTarget
    if (!prize) return

    const openid = this.store.data.openid
    if (!openid) {
      wx.showToast({ title: '未获取到用户信息', icon: 'none' })
      return
    }

    console.log('[满分闺蜜] 🎁 ======== confirmExchange 兑换奖品 ========')
    console.log('[满分闺蜜]   ├ 奖品:', prize.title, '(', prize.description, ')')
    console.log('[满分闺蜜]   ├ giftId:', prize.id)
    console.log('[满分闺蜜]   ├ 需要积分:', prize.scoreRequired)
    console.log('[满分闺蜜]   └ 当前积分:', this.data.currentScore)

    this.setData({ exchangeBtnLoading: true })
    try {
      // ── Step 1: 校验 + 扣分 + 创建兑换记录 ──
      console.log('[满分闺蜜] 🎁 Step1: API调用 checkExchangeGift')
      const checkRes = await mrzzapi.twentysixThreeShare.checkExchangeGift({
        openid,
        gift_id: prize.id,
        scene: 'twentysix_three_share',
      })

      console.log('[满分闺蜜] 🎁 Step1 返回:', JSON.stringify(checkRes))
      if (checkRes.code != 1 || !checkRes.data) {
        console.log('[满分闺蜜] 🎁 Step1 ❌ 校验失败:', checkRes.msg)
        this.setData({ exchangeBtnLoading: false, showExchangeDialog: false, showResultDialog: true, resultType: 'fail' })
        wx.showToast({ title: checkRes.msg || '兑换失败', icon: 'none' })
        return
      }

      const { can_exchange, exchange_id, reason } = checkRes.data
      console.log('[满分闺蜜] 🎁 Step1 结果: can_exchange=' + can_exchange + ', exchange_id=' + exchange_id + ', reason=' + (reason || '无'))
      if (!can_exchange) {
        const reasonMap = { stock_not_enough: '库存不足', score_not_enough: '积分不足' }
        console.log('[满分闺蜜] 🎁 Step1 ⛔ 不可兑换, reason:', reason)
        this.setData({ exchangeBtnLoading: false, showExchangeDialog: false, showResultDialog: true, resultType: 'fail' })
        wx.showToast({ title: reasonMap[reason] || '兑换条件不满足', icon: 'none' })
        return
      }

      // ── Step 2: 调平台接口发放礼品 ──
      console.log('[满分闺蜜] 🎁 Step2: API调用 _sendGift, giftId:', prize.id)
      const sendRes = await this._sendGift(prize.id)
      console.log('[满分闺蜜] 🎁 Step2 sendGift 返回: err=' + sendRes.err + ', id=' + (sendRes.data && sendRes.data.id || '无'))

      if (sendRes.err == 0 && sendRes.data) {
        // 发放成功 → 通知后端标记成功，回写平台 exchangeId
        const platformExchangeId = sendRes.data.id || ''
        console.log('[满分闺蜜] 🎁 Step3: 发放成功 → API调用 updateExchangeResult(is_success=1)')
        console.log('[满分闺蜜]   ├ exchange_id:', exchange_id)
        console.log('[满分闺蜜]   └ exchange_gift_id:', platformExchangeId)
        await mrzzapi.twentysixThreeShare.updateExchangeResult({
          exchange_id,
          is_success: '1',
          write_off_openid: openid,
          remark: 'platform_exchange_id:' + platformExchangeId,
          exchange_gift_id: platformExchangeId,
        }).catch(err => console.error('updateExchangeResult success callback failed:', err))

        const prizeList = this.data.prizeList.map(p =>
          p.id === prize.id ? { ...p, exchanged: true } : p
        )
        const afterScore = checkRes.data.after_score != null ? checkRes.data.after_score : (this.data.currentScore - prize.scoreRequired)
        const progressPercent = Math.min((afterScore / this.data.maxScore) * 100, 100)
        console.log('[满分闺蜜] 🎁 ✅ 兑换成功! 积分变化:', this.data.currentScore, '→', afterScore)
        this.setData({
          prizeList,
          currentScore: afterScore,
          progressPercent,
          showExchangeDialog: false,
          exchangeBtnLoading: false,
          showResultDialog: true,
          resultType: 'success',
          prizeInfo: prize,
        })
      } else {
        // 发放失败 → 通知后端回退积分
        console.log('[满分闺蜜] 🎁 Step3: 发放失败 → API调用 updateExchangeResult(is_success=0, 回退积分)')
        console.log('[满分闺蜜]   └ 失败原因:', sendRes.msg || '未知')
        await mrzzapi.twentysixThreeShare.updateExchangeResult({
          exchange_id,
          is_success: '0',
          remark: sendRes.msg || '平台发放失败',
        }).catch(err => console.error('updateExchangeResult rollback failed:', err))

        let failMsg = '兑换失败'
        if (sendRes.err == 507) {
          failMsg = '工作人员无法参与兑换'
        } else if (sendRes.msg) {
          failMsg = sendRes.msg
        }
        this.setData({ exchangeBtnLoading: false, showExchangeDialog: false, showResultDialog: true, resultType: 'fail' })
        wx.showToast({ title: failMsg, icon: 'none' })
      }
    } catch (err) {
      console.error('[满分闺蜜] 🎁 confirmExchange ❌ 异常:', err)
      this.setData({ exchangeBtnLoading: false })
      wx.showToast({ title: '网络异常，请稍后再试', icon: 'none' })
    }
  },

  /** 调用平台接口发放礼品（已切换至 PHP 后端 exchangeGiftsApi） */
  _sendGift(giftId) {
    console.log('[满分闺蜜] _sendGift 开始')
    console.log('[满分闺蜜]   giftId:', giftId)
    console.log('[满分闺蜜]   fansId:', this.store.data.openid)
    // PHP 后端返回 { code: 1, msg, data: { id, ... } }
    // 为保持调用方兼容，将 PHP 响应映射为旧 Java 格式 { err, msg, data }
    return exchangeGiftsApi.addExchangeGifts(this.store.data.openid, giftId).then(res => {
      console.log('[满分闺蜜] sendGift 平台返回:', JSON.stringify(res).substring(0, 300))
      return {
        err: res.code === 1 ? 0 : (res.code === 0 ? 507 : res.code),
        msg: res.msg || '',
        data: res.data || {},
      }
    }).catch(err => {
      console.error('sendGift request failed:', err)
      throw err
    })
  },

  cancelExchange() {
    this.setData({
      showExchangeDialog: false,
      exchangeTarget: null,
    })
    this._syncDialogState();
  },

  closeResultDialog() {
    this.setData({ showResultDialog: false })
    this._syncDialogState();
  },

  // ── 首单满赠：检查奖励状态 ──
  async checkFirstOrderReward() {
    const openid = this.store.data.openid
    if (!openid) return
    try {
      console.log('[满分闺蜜] 🎁 checkFirstOrderReward, openid:', openid)
      const res = await mrzzapi.twentysixThreeShare.hasReceivedFirstOrderReward({ openid })
      console.log('[满分闺蜜] 🎁 hasReceivedFirstOrderReward 返回:', JSON.stringify(res))
      if (res.code == 1 && res.data) {
        const r = res.data
        const giftRecordId = (r.gift_record && r.gift_record.id) ? r.gift_record.id : ''
        this.setData({
          firstOrderReward: {
            has_record: !!r.has_record,
            underway: !!r.underway,
            wait_address: !!r.wait_address,
            finished: !!r.finished,
          },
          bonusExchangeId: giftRecordId || this.data.bonusExchangeId,
          'bonusInfo.eligible': !!r.has_record && !r.finished,
          'bonusInfo.claimed': !!r.finished,
        })
        console.log('[满分闺蜜] 🎁 首单奖励状态:', r.has_record ? '有记录' : '无记录',
          r.underway ? '| 待领取' : '', r.wait_address ? '| 待填地址' : '', r.finished ? '| 已完成' : '',
          '| bonusExchangeId:', giftRecordId || this.data.bonusExchangeId)
      }
    } catch (err) {
      console.error('[满分闺蜜] 🎁 checkFirstOrderReward ❌:', err)
    }
  },

  // ── 首单满赠：领取按钮 ──
  async onClaimBonus() {
    const { firstOrderReward } = this.data
    const openid = this.store.data.openid

    console.log('[满分闺蜜] 🎁 ======== onClaimBonus 点击领取 ========')
    console.log('[满分闺蜜]   ├ firstOrderReward:', JSON.stringify(firstOrderReward))
    console.log('[满分闺蜜]   └ openid:', openid)

    if (!openid) {
      wx.showToast({ title: '请先登录', icon: 'none' })
      return
    }

    // 已完成发放 → 跳转兑换详情
    if (firstOrderReward.finished) {
      const id = this.data.bonusExchangeId
      if (id) {
        wx.navigateTo({ url: '/pages/integral/changeDetail?id=' + id })
      } else {
        wx.showToast({ title: '已领取完成', icon: 'none' })
      }
      return
    }

    // 待填写地址（已发放礼品，仅需补填地址）
    if (firstOrderReward.wait_address) {
      console.log('[满分闺蜜] 🎁 状态=待填地址 → 直接打开地址表单')
      this._showBonusAddressForm()
      return
    }

    // 待领取（需先发放礼品）
    if (firstOrderReward.underway) {
      console.log('[满分闺蜜] 🎁 状态=待领取 → 发放礼品')
      this.setData({ bonusClaimLoading: true })
      try {
        // Step 1: 发放礼品
        console.log('[满分闺蜜] 🎁 Step1: _sendGift, giftId:', this.data.firstOrderGiftId)
        const sendRes = await this._sendGift(this.data.firstOrderGiftId)
        console.log('[满分闺蜜] 🎁 Step1 sendGift 返回:', JSON.stringify(sendRes).substring(0, 300))

        if (sendRes.err == 0 && sendRes.data) {
          const exchangeId = sendRes.data.id || ''
          console.log('[满分闺蜜] 🎁 发放成功, exchangeId:', exchangeId)
          this.setData({ bonusExchangeId: exchangeId })

          // Step 2: 更新后端状态为「待填写地址」
          console.log('[满分闺蜜] 🎁 Step2: updateFirstOrderRewardStatus → is_send=2')
          await mrzzapi.twentysixThreeShare.updateFirstOrderRewardStatus({
            openid,
            is_send: '2',
          }).catch(err => console.error('[满分闺蜜] updateFirstOrderRewardStatus ❌:', err))

          this.setData({ bonusClaimLoading: false })

          // Step 3: 重新拉取后端状态 + 弹出地址填写表单
          console.log('[满分闺蜜] 🎁 Step3: 重新拉取状态 & 打开地址表单')
          await this.checkFirstOrderReward()
          this._showBonusAddressForm()
        } else {
          this.setData({ bonusClaimLoading: false })
          const msg = sendRes.err == 507 ? (sendRes.msg || '工作人员无法参与') : (sendRes.msg || '领取失败')
          wx.showToast({ title: msg, icon: 'none' })
        }
      } catch (err) {
        console.error('[满分闺蜜] 🎁 onClaimBonus ❌:', err)
        this.setData({ bonusClaimLoading: false })
        wx.showToast({ title: '网络异常，请重试', icon: 'none' })
      }
      return
    }

    // 无记录（不满足条件）
    wx.showToast({ title: '暂未满足首单消费条件', icon: 'none' })
  },

  // ── 首单满赠：获取用户默认地址（预填表单） ──
  getDefaultAddress() {
    const openid = this.store.data.openid
    if (!openid) return
    mrzzapi.fans.getDefaultAddress({ openid }).then(res => {
      if (res.code == 200 && res.data && res.data.currentCount > 0) {
        const d = res.data.list
        this.setData({
          defaultAddress: {
            name: d.name || '',
            phone: d.phone || '',
            address: d.address || '',
            pcd: [d.province, d.city, d.district],
          },
        })
        console.log('[满分闺蜜] 🎁 默认地址已加载:', d.name)
      }
    }).catch(err => {
      console.error('[满分闺蜜] 🎁 getDefaultAddress ❌:', err)
    })
  },

  // ── 首单满赠：显示地址表单 ──
  _showBonusAddressForm() {
    this.getDefaultAddress()   // 预填用户已有地址
    this.setData({ showBonusAddress: true })
    // 不调用 isAddAddress(2)，因为礼品已经通过 _sendGift 发放
    // addOrder 保持 false，submit 直接保存地址
  },

  // ── 首单满赠：地址提交成功回调 ──
  async onBonusAddressSubmitted() {
    console.log('[满分闺蜜] 🎁 地址提交成功回调 → 更新状态为已完成')
    const openid = this.store.data.openid
    try {
      await mrzzapi.twentysixThreeShare.updateFirstOrderRewardStatus({
        openid,
        is_send: '3',
      })
      console.log('[满分闺蜜] 🎁 updateFirstOrderRewardStatus → is_send=3 ✅')
    } catch (err) {
      console.error('[满分闺蜜] 🎁 updateFirstOrderRewardStatus(3) ❌:', err)
    }
    this.setData({ showBonusAddress: false })
    // 重新从后端拉取最新状态
    await this.checkFirstOrderReward()
    wx.showToast({ title: '提交成功，奖品将快递到家', icon: 'success', duration: 2500 })
  },

  // ── 邀请闺蜜 ──
  async onInvite() {
    console.log('[满分闺蜜] 🎯 ======== onInvite 点击邀请闺蜜 ========')
    console.log('[满分闺蜜]   ├ mode:', this.data.mode, this.data.mode === 2 ? '(朋友圈)' : '(正常)')
    console.log('[满分闺蜜]   ├ activityActive:', this.data.activityActive)
    console.log('[满分闺蜜]   ├ isVip(小程序会员):', this.store.data.isVip)
    console.log('[满分闺蜜]   └ isPOSMember(品牌会员):', this.data.isPOSMember)

    if (this.data.mode === 2) {
      console.log('[满分闺蜜] 🎯 ⏭️ 朋友圈模式，提示用户前往小程序')
      wx.showToast({ title: '请点击右下角前往小程序参与', icon: 'none', duration: 2000 })
      return
    }

    // 活动未开始或已结束 → 禁止邀约
    if (!this.data.activityActive) {
      console.log('[满分闺蜜] 🎯 ⛔ 活动未在进行中，禁止邀约')
      wx.showToast({ title: '活动未在进行中', icon: 'none' })
      return
    }

    // 检查小程序会员是否注册
    if (!this.store.data.isVip) {
      console.log('[满分闺蜜] 🎯 → 非小程序会员，弹出统一注册弹窗(unified)')
      // 新用户：统一注册（小程序 + POS 一步完成）
      this.openRegisterDialog('unified')
      return
    }

    // 已是小程序会员，检查 POS 会员
    if (!this.data.isPOSMember) {
      console.log('[满分闺蜜] 🎯 → 已是小程序会员但非POS会员，实时查POS状态…')
      // 实时查一次（可能在 logint 中已静默注册成功）
      const isMember = await this.checkPOSMember()
      if (!isMember) {
        // 尝试静默注册（用小程序会员已有信息自动注册，无需再弹弹窗）
        wx.showLoading({ title: '信息确认中…', mask: true })
        const ui = this.store.data.userInfo || {}
        const posOpts = {
          name: ui.nickName ? decodeURIComponent(ui.nickName) : '',
          mobilePhone: ui.phone,
          nickName: ui.nickName || '',
        }
        // 复用小程序性别 (sex: 1=男 2=女 → POS gender: 1/2)
        if (ui.sex == 1 || ui.sex == 2) posOpts.gender = String(ui.sex)
        // 复用小程序生日提取 birthYear / birthDay
        if (ui.birthday) {
          const parts = String(ui.birthday).split(/[-/T]/)
          if (parts.length >= 3) {
            posOpts.birthYear = parts[0]
            posOpts.birthDay = parts[1].padStart(2, '0') + parts[2].substring(0, 2).padStart(2, '0')
          }
        }
        console.log('[满分闺蜜] 🎯 → 尝试静默POS注册…')
        const posRes = await app.silentRegisterPOS(posOpts)
        wx.hideLoading()

        if (posRes.success) {
          console.log('[满分闺蜜] 🎯 → 静默POS注册 ✅ 成功, memberCode:', posRes.memberCode)
          this.setData({ isPOSMember: true, posMemberCode: posRes.memberCode || '' })
          this._reportPosRegister()
        } else {
          console.log('[满分闺蜜] 🎯 → 静默POS注册 ❌ 失败:', posRes.msg, '→ 弹出POS补充注册弹窗')
          // 静默注册失败，弹出 POS 补充注册表单让用户手动填写
          this.openRegisterDialog('pos_only')
          return
        }
      }
    }

    // 都已注册 → 弹出分享选择面板
    console.log('[满分闺蜜] 🎯 ✅ 双注册检查通过 → 弹出分享面板')
    this.setData({ showSharePanel: true })
    this._syncDialogState();
  },

  closeSharePanel() {
    this.setData({ showSharePanel: false })
    this._syncDialogState();
  },

  /** 朋友圈分享：关闭面板，弹出右上角提示 */
  onShareToTimeline() {
    this.setData({
      showSharePanel: false,
      showTimelineNotice: true,
    })
    this._syncDialogState();
  },

  onCloseTimelineNotice() {
    this.setData({ showTimelineNotice: false })
  },

  /* ================================================================
   *  数据加载
   * ================================================================ */

  async fetchActivityData() {
    console.log('[满分闺蜜] 📊 ======== fetchActivityData ========')
    this.setData({ loading: true })
    try {
      const openid = this.store.data.openid

      // 1. 获取活动状态
      console.log('[满分闺蜜] 📊 Step1: API调用 getActivityDetail')
      const detailRes = await mrzzapi.twentysixThreeShare.getActivityDetail()
      if (detailRes.code == 1 && detailRes.data) {
        const ad = detailRes.data
        const isActive = ad.activity_status === 'ongoing'
        console.log('[满分闺蜜] 📊 活动状态:', ad.activity_status, isActive ? '✅ 进行中' : '⚠️ 非进行中')
        console.log('[满分闺蜜]   ├ start_time:', ad.start_time)
        console.log('[满分闺蜜]   └ end_time:', ad.end_time)
        if (ad.activity_status === 'not_started') {
          wx.showToast({ title: '活动尚未开始', icon: 'none', duration: 2000 })
        } else if (ad.activity_status === 'ended') {
          wx.showToast({ title: '活动已结束', icon: 'none', duration: 2000 })
        }
        this.setData({
          activityActive: isActive,
          actStart: ad.start_time || this.data.actStart,
          actEnd: ad.end_time || this.data.actEnd,
        })
      } else {
        console.log('[满分闺蜜] 📊 getActivityDetail 返回异常:', JSON.stringify(detailRes))
      }

      // 2. 获取邀约双注册列表（积分和邀约人数）
      let currentScore = 0
      let invitedCount = 0
      if (openid) {
        try {
          console.log('[满分闺蜜] 📊 Step2: API调用 getDoubleRegisteredList, invite_openid:', openid)
          const listRes = await mrzzapi.twentysixThreeShare.getDoubleRegisteredList({
            invite_openid: openid,
          })
          if (listRes.code == 1 && listRes.data) {
            invitedCount = listRes.data.total || 0
            // 直接使用后端计算的真实可用积分（已获得 - 已扣除）
            currentScore = listRes.data.current_score != null
              ? listRes.data.current_score
              : Math.min(invitedCount * 10, this.data.maxScore)
            console.log('[满分闺蜜] 📊 积分数据:')
            console.log('[满分闺蜜]   ├ current_score(后端):', listRes.data.current_score)
            console.log('[满分闺蜜]   ├ total(有效邀约数):', invitedCount)
            console.log('[满分闺蜜]   └ list:', JSON.stringify(listRes.data.list || []))
          }
        } catch (e) {
          console.error('[满分闺蜜] 📊 getDoubleRegisteredList ❌ 失败:', e)
        }
      }

      // 3. 根据积分更新奖品解锁状态
      const prizeList = this.data.prizeList.map(p => ({
        ...p,
        unlocked: currentScore >= p.scoreRequired,
      }))
      const unlockedRewards = prizeList.filter(p => p.unlocked).length
      const progressPercent = Math.min((currentScore / this.data.maxScore) * 100, 100)
      console.log('[满分闺蜜] 📊 最终状态: 积分=' + currentScore + ', 邀约数=' + invitedCount + ', 已解锁=' + unlockedRewards + ', 进度=' + progressPercent.toFixed(1) + '%')

      this.setData({
        currentScore,
        invitedCount,
        unlockedRewards,
        prizeList,
        progressPercent,
        loading: false,
      })

      // 延迟触发入场动画
      setTimeout(() => this.setData({ pageReady: true }), 100)

      // 4. 检查首单满赠奖励状态
      this.checkFirstOrderReward()
    } catch (err) {
      console.error('fetchActivityData failed:', err)
      this.setData({ loading: false })
      wx.showToast({ title: '加载失败，请重试', icon: 'none' })
    }
  },

  /* ================================================================
   *  生命周期
   * ================================================================ */

  onLoad(options) {
    console.log('[满分闺蜜] ======== onLoad ========')
    console.log('[满分闺蜜] 📥 页面参数 options:', JSON.stringify(options))
    if (options && options.storeId) {
      this._shareStoreId = options.storeId
      console.log('[满分闺蜜]   └ 分享门店ID:', options.storeId)
    }
    if (options && options.inviteOpenid) {
      this._inviteOpenid = options.inviteOpenid
      this.store.data.inviteOpenid = options.inviteOpenid
      console.log('[满分闺蜜]   └ 邀请人openid:', options.inviteOpenid)
      console.log('[满分闺蜜]   └ 👤 我的角色: 【被邀请人】（通过他人分享链接进入）')
    } else {
      console.log('[满分闺蜜]   └ 👤 我的角色: 【邀请人/自主访问】（无inviteOpenid）')
    }

    // 获取右上角胶囊按钮位置，用于朋友圈分享提示定位
    try {
      const menuBtn = wx.getMenuButtonBoundingClientRect()
      this.setData({
        menuBtnTop: menuBtn.top,
        menuBtnRight: wx.getWindowInfo().windowWidth - menuBtn.right,
        menuBtnBottom: menuBtn.bottom,
        menuBtnWidth: menuBtn.width,
      })
    } catch (e) {
      console.warn('getMenuButtonBoundingClientRect fail:', e)
    }
  },

  onReady() {},

  onShow() {
    console.log('[满分闺蜜] ======== onShow ========')
    let scene = wx.getLaunchOptionsSync().scene
    console.log('[满分闺蜜] 🎬 场景值:', scene, scene === 1154 ? '(朋友圈单页模式)' : '(正常模式)')
    if (scene === 1154) {
      console.log('[满分闺蜜] ⚠️ 朋友圈模式 → 仅展示，不加载数据')
      this.setData({ mode: 2, loading: false })
      setTimeout(() => this.setData({ pageReady: true }), 300)
    } else {
      app.checkLogin(async () => {
        const openid = this.store.data.openid
        const ui = this.store.data.userInfo || {}
        console.log('[满分闺蜜] 🔑 登录完成')
        console.log('[满分闺蜜]   ├ openid:', openid)
        console.log('[满分闺蜜]   ├ isVip(小程序会员):', this.store.data.isVip)
        console.log('[满分闺蜜]   ├ phone:', ui.phone || '(无)')
        console.log('[满分闺蜜]   ├ nickName:', ui.nickName || '(无)')
        console.log('[满分闺蜜]   ├ createAt:', ui.createAt || ui.createTime || '(无)')
        console.log('[满分闺蜜]   └ inviteOpenid:', this._inviteOpenid || '(无，我是邀请人)')

        if (app.showDialog('2026-03-满分闺蜜')) return

        // 从 tiemLineObj 读取 inviteOpenid（朋友圈场景兜底）
        if (!this._inviteOpenid && app.globalData.tiemLineObj && app.globalData.tiemLineObj.inviteOpenid) {
          this._inviteOpenid = app.globalData.tiemLineObj.inviteOpenid
          this.store.data.inviteOpenid = app.globalData.tiemLineObj.inviteOpenid
          console.log('[满分闺蜜] 📌 从 tiemLineObj 补获 inviteOpenid:', this._inviteOpenid)
        }

        // 绑定门店
        if (!this.store.data.userInfo.storeId) {
          const shareStoreId = this._shareStoreId || (app.globalData.tiemLineObj && app.globalData.tiemLineObj.storeId)
          if (shareStoreId) {
            console.log('[满分闺蜜] 🏪 绑定门店:', shareStoreId)
            this.setFanStore(shareStoreId)
          }
        }

        wx.showShareMenu({
          withShareTicket: true,
          menus: ['shareAppMessage', 'shareTimeline'],
        })

        // 先绑定邀请关系（后端要求 report 前必须有 bind 记录）
        if (this._inviteOpenid) {
          console.log('[满分闺蜜] 🔗 [被邀请人] 开始绑定邀请关系…')
          await this._bindInviter()
        } else {
          console.log('[满分闺蜜] ℹ️ 无 inviteOpenid，跳过 bindInviter（我是邀请人或自主访问）')
        }

        // 注意：不在此处为已有会员自动上报
        // 只有活动期间内新注册的才算，老会员不上报
        console.log('[满分闺蜜] 📊 开始加载活动数据…')
        this.fetchActivityData()

        console.log('[满分闺蜜] 🏷️ 开始检查 POS 会员状态…')
        this.checkPOSMember()

        // 刷新 phoneCode 供后续注册表单解密手机号
        wx.login({
          success: (res) => { this.data.phoneCode = res.code },
          fail: () => {},
        })
      })
    }
  },

  onHide() {},

  onUnload() {},

  /* ================================================================
   *  门店绑定
   * ================================================================ */

  setFanStore(store_id) {
    let that = this
    fansApi.updateStore(that.store.data.openid, store_id).then(res => {
      if (res.code === 1) {
        that.store.data.userInfo.storeId = store_id
      }
    })
  },

  /* ================================================================
   *  分享
   * ================================================================ */

  onShareAppMessage() {
    let that = this
    let _path =
      '/pages/home/index?redirectUrl=' +
      encodeURIComponent('/packagePerson/pages/2026_03_Share/index') +
      '&inviteOpenid=' + that.store.data.openid +
      (that.store.data.userInfo.storeId ? '&storeId=' + that.store.data.userInfo.storeId : '')
    console.log('[满分闺蜜] 📤 onShareAppMessage')
    console.log('[满分闺蜜]   ├ 分享者openid:', that.store.data.openid)
    console.log('[满分闺蜜]   └ path:', _path)
    return {
      title: '邀约好友成搭档，赢取珍珠好礼',
      path: _path,
      imageUrl: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/2026_03_Share/wechat.png',
    }
  },

  onShareTimeline() {
    let that = this
    const query = 'redirectUrl=' +
      encodeURIComponent('/packagePerson/pages/2026_03_Share/index') +
      '&inviteOpenid=' + that.store.data.openid +
      (that.store.data.userInfo.storeId ? '&storeId=' + that.store.data.userInfo.storeId : '')
    console.log('[满分闺蜜] 📤 onShareTimeline')
    console.log('[满分闺蜜]   ├ 分享者openid:', that.store.data.openid)
    console.log('[满分闺蜜]   └ query:', query)
    return {
      title: '邀约好友成搭档，赢取珍珠好礼',
      query,
      imageUrl: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/2026_03_Share/timeline.png',
    }
  },

  // ======== push-back 联动 ========
  _syncDialogState() {
    let d = this.data;
    let any = d.showRuleDialog || d.showExchangeDialog || d.showResultDialog || d.showInvitedDialog || d.showRegisterDialog || d.showSharePanel;
    if (!!any !== d.anyDialogOpen) {
      this.setData({ anyDialogOpen: !!any });
    }
  },
})