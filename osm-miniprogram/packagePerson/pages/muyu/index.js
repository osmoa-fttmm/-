import create from '../../../utils/create'
import store from '../../../store/index'
import mrzzapi from '../../../apimrzz/mrzzapi'
import subapi from '../../../api/subapi'

const app = getApp()
var _avatarPools = {
  male: [
    'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/avatars/%E7%94%B7%E6%80%A7_1.png',
    'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/avatars/%E7%94%B7%E6%80%A7_2.png',
    'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/avatars/%E7%94%B7%E6%80%A7_3.png',
    'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/avatars/%E7%94%B7%E6%80%A7_4.png',
    'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/avatars/%E7%94%B7%E6%80%A7_5.png',
  ],
  female: [
    'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/avatars/%E5%A5%B3%E6%80%A7_1.png',
    'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/avatars/%E5%A5%B3%E6%80%A7_2.png',
    'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/avatars/%E5%A5%B3%E6%80%A7_3.png',
    'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/avatars/%E5%A5%B3%E6%80%A7_4.png',
    'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/avatars/%E5%A5%B3%E6%80%A7_5_2.png',
    'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/avatars/%E5%A5%B3%E6%80%A7_6.png',
  ],
  neutral: [
    'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/avatars/%E4%B8%AD%E6%80%A7_1.png',
    'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/avatars/%E4%B8%AD%E6%80%A7_2.png',
    'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/avatars/%E4%B8%AD%E6%80%A7_3.png',
    'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/avatars/%E4%B8%AD%E6%80%A7_4.png',
  ]
}
function _pickAvatar(gender) {
  var pool = gender == 1 ? _avatarPools.male : gender == 2 ? _avatarPools.female : _avatarPools.neutral
  return pool[Math.floor(Math.random() * pool.length)]
}
var defaultAvatarUrl = _pickAvatar(0)

// 硬编码 fallback 值
const FALLBACK_IMAGES = {
  bg: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/61791399-2885-4915-ab3b-a3cec84f0755.png',
  bgVideo: '', // TODO: 上传压缩后的视频到 OSS 后填入 URL
  clam: [
    'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/c633eaad-d1a4-43f2-bf76-a55122722311.png',
    'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/911ad877-63e4-4b52-a72e-dd699800ce24.png',
    'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/76e28992-cfdf-47e8-9b60-7459380b8569.png',
    'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/35056536-d974-4150-a8dd-7db91a2ab7c9.png'
  ],
  sideBtnTrends: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/b7de27f9-3769-49a3-9229-a9bdb5d43cf6.png',
  sideBtnNotice: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/e7750568-fbd9-428b-8243-8e0b6d6da6d7.png',
  sideBtnMussel: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/177243cf-9849-4a40-a082-06b1a3991a3d.png',
  clickGif: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/aaddee8b-4431-416a-9d9b-fd28a7f05bd6.gif',
  card: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/88fc6c44-10dc-45c4-adc9-2b1733e55a42.gif',
  poster: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/77e5d80d-18c2-4952-9452-62db4a608c26.jpg',
  share: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/522bb8f1-cdd9-4e4a-8291-76fa4c6db69a.jpg',
  clamIcon: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/35056536-d974-4150-a8dd-7db91a2ab7c9.png',
  defaultMusic: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/assets/1%E6%9C%8811%E6%97%A5.MP3',
  winMusic: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/assets/%E5%8F%AF%E7%88%B1%E6%8F%90%E7%A4%BA.MP3',
}

// 处理富文本：包裹防溢出容器 + 清除内联白色背景
function wrapRichText(html) {
  if (!html) return ''
  // 移除内联 background 白色系（white / #fff / #ffffff / rgb(255,255,255)）
  let cleaned = html.replace(/background(-color)?\s*:\s*(white|#fff(fff)?|rgb\(\s*255\s*,\s*255\s*,\s*255\s*\))\s*;?/gi, '')
  // 包裹容器限制溢出，图片/表格等不超出
  return '<div style="max-width:100%;overflow:hidden;word-break:break-all;">'
    + '<style>img{max-width:100%!important;height:auto!important;}table{max-width:100%!important;table-layout:fixed;word-break:break-all;}pre,code{white-space:pre-wrap;word-break:break-all;}p,div,span,section{max-width:100%!important;overflow-wrap:break-word;box-sizing:border-box;}</style>'
    + cleaned
    + '</div>'
}

create.Page(store, {
  use: [
    'screenHeight',
    'topLift',
    'bottomLift',     //底部需要提升高度
    'isBan',          //是否封禁
    'isVip',          //是否会员
    'isLogin',        //成功获取个人信息
    'userInfo',       //个人信息
    'userIdentity',   //用户身份
    'isGuide',        //是否导购
    'inviteOpenid',   //邀请人openid
    'openid',
    'deviceModel',     //设备型号
    'isTapShare',
    'isWxChat',
  ],
  /**
   * 页面的初始数据
   */
  data: {
    pageReady: false,          // 页面数据就绪
    loadingDismissed: false,   // 加载屏已移除
    loadingTip: '正在准备中...',
    mode: 1,                   // 活动模式：1=集卡 2=珍珠（默认集卡）
    sceneMode: 1,              // 场景模式：1=正常 2=朋友圈
    gameConfig: {},            // 游戏配置（集卡模式）
    cardList: [],              // 卡片配置

    // 活动配置（珍珠模式 + 图片动态化）
    activityConfig: null,
    bgImage: FALLBACK_IMAGES.bg,
    bgVideo: FALLBACK_IMAGES.bgVideo,
    sideBtnTrends: FALLBACK_IMAGES.sideBtnTrends,
    sideBtnNotice: FALLBACK_IMAGES.sideBtnNotice,
    sideBtnMussel: FALLBACK_IMAGES.sideBtnMussel,
    clickGifUrl: FALLBACK_IMAGES.clickGif,
    clamIconUrl: FALLBACK_IMAGES.clamIcon,

    // 珍珠模式
    pearlStock: { white: 0, gold: 0, black: 0 },
    lotteryEligibility: { eligible: false, hasDrawn: false, drawCount: 0, maxTimes: 1, pearlStock: { white: 0, gold: 0, black: 0 } },
    lotteryResult: null,
    showGuide: true,           // 珍珠模式引导按钮
    showMergeReward: false,    // 合成奖励弹窗（聚合珍珠库存+兑换+抽奖）
    showExchange: false,
    showLottery: false,
    showLotteryResult: false,
    showPearlAnim: false,      // 珍珠获得动画
    pearlAnimType: 1,          // 珍珠动画类型 1白 2金 3黑
    pearlFlying: false,        // 珍珠正在飞行
    pearlFlyDX: 0,             // 飞行水平位移(px)
    pearlFlyDY: 0,             // 飞行垂直位移(px)
    mergeReceive: false,       // 合成按钮接收脉冲
    exchangeLoading: false,    // 兑换中防重
    lotteryLoading: false,     // 抽奖中防重

    clickHistoryNum: 0,        // 总敲击次数
    clickNum: 0,               // 敲击次数+1（用来计算上传）
    currentNewClickNum: 0,     // 敲击次数+1（用来计算中奖）
    randomNum: 0,              // 随机敲击需求次数
    maxNeedClickNum: 20,       // 最大敲击次数
    minNeedClickNum: 10,       // 最小敲击次数

    extraClasses1: '',         // 功德文字动画
    gongde: '',                // 功德文案
    niceTextList: [
      '万事如意', '心想事成', '龙马精神', '吉星高照',
      '财源广进', '鸿运当头', '步步高升', '金玉满堂',
      '一帆风顺', '岁岁平安', '五福临门', '六六大顺'
    ],

    // innerAudioContext 已移至 this._audioCtx（避免 setData 序列化原生对象）
    currentCoverImage: FALLBACK_IMAGES.clam[0],
    frameSrcA: FALLBACK_IMAGES.clam[0],   // 交叉淡入A层
    frameSrcB: FALLBACK_IMAGES.clam[0],   // 交叉淡入B层
    frameFlip: false,                      // A/B层翻转标记
    clamImageList: FALLBACK_IMAGES.clam.slice(),
    isAnimation: false,        // 是否正在动画

    // 点击动效状态
    clamPressed: false,        // 蚌壳按压态
    clamBounceBack: false,     // 蚌壳回弹
    showRipple: false,         // 涟漪
    showParticles: false,      // 粒子
    counterBounce: false,      // 计数器弹跳
    btnMorph: false,           // 按钮形变
    uploadSuccess: false,      // 上传成功态

    showResult: false,         // 是否显示结果（中奖）
    showCard: false,           // 是否显示中奖卡片
    cardImage: FALLBACK_IMAGES.card,
    score: 0,                  // 中奖分数
    minScore: 0,               // 最小中奖分数
    maxScore: 0,               // 最大中奖分数
    priceType: 1,              // 中奖类型 1卡片 2积分 4祝福语

    showMusicChoose: false,
    radio: '1949f14bc4caf14b915f15336a519113',
    musicList: [],
    currentMusicSrc: FALLBACK_IMAGES.defaultMusic,
    isShowNoticeDetail: false,
    noticeClosing: false,      // 动态弹窗关闭动画
    logList: [],               // 动态记录
    isLayer: false,            // 是否显示弹层
    noticeLoadText: '没有更多了~',
    logTotalPage: 1,           // 动态记录总页数
    isLogLastPage: false,      // 动态记录是否最后一页
    logPage: 1,                // 动态记录当前页数
    priceText: '万事如意',     // 祝福语
    showShare: false,          // 是否显示分享
    options: [
      { name: '微信', icon: 'wechat', openType: 'share' },
      { name: '分享海报', icon: 'poster' },
    ],
    shareImageUrl: FALLBACK_IMAGES.share,
    posterImageUrl: FALLBACK_IMAGES.poster,
    posterTitle: '一起来敲蚌~',

    // ── 注册弹窗 ──
    showRegPopup: false,
    showMomentsHint: false,
    regPhone: '', regPhoneCode: '', regRealName: '', regBirthday: '',
    regIsPOSMember: false, regIsAgreen: false, regSubKey: true,
    regNicknameStr: '', regAvatarUrl: defaultAvatarUrl,
    showRegBirthdayPicker: false,
    regBirthdayTimestamp: new Date(new Date().getFullYear() - 18, 0, 1).getTime(),
    regMinDate: new Date(1920, 0, 1).getTime(),
    regMaxDate: new Date().getTime(),
    regPrivacyShow: false, regPrivacyTexts: '',
    iconPhone: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9IiNBRUFFQjIiIHN0cm9rZS13aWR0aD0iMS41IiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0yMiAxNi45MnYzYTIgMiAwIDAgMS0yLjE4IDIgMTkuNzkgMTkuNzkgMCAwIDEtOC42My0zLjA3IDE5LjUgMTkuNSAwIDAgMS02LTYgMTkuNzkgMTkuNzkgMCAwIDEtMy4wNy04LjY3QTIgMiAwIDAgMSA0LjExIDJoM2EyIDIgMCAwIDEgMiAxLjcyIDEyLjg0IDEyLjg0IDAgMCAwIC43IDIuODEgMiAyIDAgMCAxLS40NSAyLjExTDguMDkgOS45MWExNiAxNiAwIDAgMCA2IDZsMS4yNy0xLjI3YTIgMiAwIDAgMSAyLjExLS40NSAxMi44NCAxMi44NCAwIDAgMCAyLjgxLjdBMiAyIDAgMCAxIDIyIDE2LjkyeiIvPjwvc3ZnPg==',
    iconUser: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9IiNBRUFFQjIiIHN0cm9rZS13aWR0aD0iMS41IiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0xOSAyMXYtMmE0IDQgMCAwIDAtNC00SDlhNCA0IDAgMCAwLTQgNHYyIi8+PGNpcmNsZSBjeD0iMTIiIGN5PSI3IiByPSI0Ii8+PC9zdmc+',
    iconCalendar: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9IiNBRUFFQjIiIHN0cm9rZS13aWR0aD0iMS41IiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik04IDJ2NCIvPjxwYXRoIGQ9Ik0xNiAydjQiLz48cmVjdCB3aWR0aD0iMTgiIGhlaWdodD0iMTgiIHg9IjMiIHk9IjQiIHJ4PSIyIi8+PHBhdGggZD0iTTMgMTBoMTgiLz48L3N2Zz4=',
    iconCheck: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9IiNGRkZGRkYiIHN0cm9rZS13aWR0aD0iMi41IiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwb2x5bGluZSBwb2ludHM9IjIwIDYgOSAxNyA0IDEyIi8+PC9zdmc+',
  },

  // ── 注册弹窗守卫 ──
  _checkMemberGuard() {
    if (this.store.data.isVip) return true
    if (this.data.sceneMode == 2) {
      this.setData({ showMomentsHint: true })
      return false
    }
    this.setData({ showRegPopup: true })
    this._refreshRegLoginCode()
    return false
  },
  closeRegPopup() { this.setData({ showRegPopup: false }) },
  noop() {},
  closeMomentsHint() { this.setData({ showMomentsHint: false }) },
  // loading 结束统一入口：若有待弹注册弹窗则此时弹出
  _onLoadingDismissed() {
    this.setData({ loadingDismissed: true })
    if (this._pendingRegPopup) {
      this._pendingRegPopup = false
      this.setData({ showRegPopup: true })
    }
  },
  _refreshRegLoginCode() {
    var that = this
    wx.login({ success: function (res) { that.data.regPhoneCode = res.code } })
  },
  _randomRegNickname() {
    var nums = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'
    var s = ''
    for (var i = 0; i < 8; i++) s += nums.charAt(Math.floor(Math.random() * nums.length))
    this.setData({ regNicknameStr: '珍粉' + s })
  },
  _getRegPrivacyTexts() {
    var that = this
    subapi.home.getPrivacy({}).then(function (res) {
      if (res.err == 0 && res.data && res.data.list && res.data.list.length > 0) {
        that.setData({ regPrivacyTexts: res.data.list[0].privacy.replace(/\<p>/gi, '<p class="p-txt">') || '' })
      }
    })
  },
  regGetPhoneNumber(e) {
    var that = this
    if (!e.detail.iv) return
    var build = function (code) {
      that._regGetMyphone({ encryptedData: e.detail.encryptedData, iv: e.detail.iv, code: code })
    }
    if (that.data.regPhoneCode) { build(that.data.regPhoneCode) }
    else { wx.login({ success: function (res) { build(res.code) } }) }
  },
  _regGetMyphone(odata) {
    var that = this
    subapi.personal.getPhone(odata).then(function (res) {
      if (res.err == 0 && res.data) {
        that.data.regPhoneCode = ''
        that.setData({ regPhone: res.data })
        that._regCheckPOSMember(res.data)
      }
    })
  },
  _regCheckPOSMember(phone) {
    var that = this
    app.checkPOSMember(phone).then(function (r) {
      if (r.isMember && r.data) {
        var d = r.data, u = { regIsPOSMember: true }
        if (d.name) u.regRealName = d.name
        if (d.birthYear && d.birthDay) {
          var bd = String(d.birthDay).replace(/-/g, ''), mm = bd.substring(0, 2), dd = bd.substring(2, 4)
          u.regBirthday = d.birthYear + '-' + mm + '-' + dd
          u.regBirthdayTimestamp = new Date(parseInt(d.birthYear), parseInt(mm) - 1, parseInt(dd)).getTime()
        }
        if (d.gender) u.regAvatarUrl = _pickAvatar(parseInt(d.gender))
        that.setData(u)
        wx.showToast({ title: '专柜会员，您好', icon: 'none', duration: 1500 })
      } else { that.setData({ regIsPOSMember: false }) }
    }).catch(function () { that.setData({ regIsPOSMember: false }) })
  },
  regBindNameInput(e) { this.setData({ regRealName: e.detail.value }) },
  regShowBirthdayPicker() {
    if (this.data.regIsPOSMember && this.data.regBirthday) return
    this.setData({ showRegBirthdayPicker: true })
  },
  regCloseBirthdayPicker() { this.setData({ showRegBirthdayPicker: false }) },
  regConfirmBirthday(e) {
    var t = e.detail, d = new Date(t)
    this.setData({
      regBirthday: d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2),
      regBirthdayTimestamp: t, showRegBirthdayPicker: false
    })
  },
  regClickAgreen() { this.setData({ regIsAgreen: !this.data.regIsAgreen }) },
  regShowPrivacy() { this.setData({ regPrivacyShow: true }) },
  regOnSave() {
    var that = this
    if (that.store.data.isVip) { wx.showToast({ title: '您已是会员', icon: 'success' }); that.setData({ showRegPopup: false }); return }
    if (!that.data.regPhone) { app.myShowToast('请完善手机号快捷登录'); return }
    if (!that.data.regRealName) { app.myShowToast('请填写姓名'); return }
    if (!that.data.regBirthday) { app.myShowToast('请选择生日'); return }
    if (!that.data.regIsAgreen) { app.myShowToast('请先勾选同意用户隐私及使用条款'); return }
    that._regIsGuide()
  },
  _regIsGuide() {
    var that = this, odata = {}
    if (that.store.data.inviteOpenid) odata.invitePeople = that.store.data.inviteOpenid
    if (that.data.regPhone) odata.phone = that.data.regPhone
    subapi.personal.isGuide(odata).then(function (res) {
      if (res.err == 0) {
        if (res.data) {
          that.store.data.isGuide = res.data.isGuide == '1'
          if (res.data.isGuide == '2') { that.data.regGuideStore = res.data.name; that.data.regStoreId = res.data.id }
        } else { that.store.data.isGuide = false }
        that._regSaveUserInfo()
      } else { app.myShowToast(res.msg) }
    })
  },
  _regSaveUserInfo() {
    var that = this
    var odata = {
      avatarUrl: that.data.regAvatarUrl, city: '', country: '', gender: 0, language: 'zh_CN',
      nickName: decodeURIComponent(that.data.regNicknameStr), openId: that.store.data.openid,
      province: '', storeId: that.store.data.userInfo.storeId || '',
    }
    if (that.data.regBirthday) odata.birthday = that.data.regBirthday
    if (that.store.data.channelType) odata.channelType = that.store.data.channelType
    if (that.store.data.registerChannel) odata.registerChannel = that.store.data.registerChannel
    subapi.personal.saveInfos(odata).then(function (res) {
      if (res.err == 0) {
        that.store.data.userInfo = res.data
        that.store.data.userInfo.nickName = decodeURIComponent(that.store.data.userInfo.nickName)
        that.store.data.fansType = 3; app.setUserPower(res.data); that._regSubForm()
      } else { app.myShowToast(res.msg) }
    })
  },
  _regSubForm() {
    var that = this
    if (!that.data.regSubKey) return
    that.data.regSubKey = false
    var odata = { openid: that.store.data.openid, phone: that.data.regPhone, userType: 1 }
    if (that.store.data.inviteOpenid) odata.invitePeople = that.store.data.inviteOpenid
    if (that.store.data.activityId) odata.activityId = that.store.data.activityId
    if (that.data.regGuideStore) odata.csStore = that.data.regGuideStore
    odata.storeId = that.store.data.inviteStoreId || that.store.data.userInfo.storeId
    if (that.store.data.fmsource == 'taskCenter') odata.distributionId = that.store.data.activityId
    if (that.store.data.channelType) odata.channelType = that.store.data.channelType
    if (that.store.data.registerChannel) odata.registerChannel = that.store.data.registerChannel
    subapi.personal.register(odata).then(function (res) {
      if (res.err == 0) {
        that.store.data.userInfo = res.data; that.store.data.fansType = 4; app.setUserPower(res.data)
        if (that.store.data.inviteOpenid && that.store.data.activityId) {
          var o2 = { activityId: res.data.activityId, invitedOpenid: res.data.invitePeople, openid: res.data.openid }
          if (res.data.storeId) o2.storeId = res.data.storeId
          subapi.analysis.addSharePullNew(o2).then(function () {})
        }
        var posOpts = { mobilePhone: that.data.regPhone }
        if (that.data.regRealName) posOpts.name = that.data.regRealName
        if (that.data.regBirthday) { var bp = that.data.regBirthday.split('-'); posOpts.birthYear = bp[0]; posOpts.birthDay = bp[1] + bp[2] }
        app.silentRegisterPOS(posOpts)
        subapi.personal.getFansDetail({ id: that.store.data.openid }).then(function (dr) {
          if (dr.err == 0 && dr.data) { that.store.data.userInfo = dr.data; if (dr.data.nickName) that.store.data.userInfo.nickName = decodeURIComponent(dr.data.nickName); app.setUserPower(dr.data) }
        }).catch(function () {})
        wx.showToast({ title: '注册成功' + (res.data.score ? (' +' + res.data.score + '币') : ''), icon: 'success', duration: 1000, mask: true })
        that.setData({ showRegPopup: false })
        // 注册成功后，珍珠模式刷新用户数据
        if (that.data.mode == 2) {
          that.loadPearlStock()
          that.checkLotteryStatus()
        }
      } else {
        app.myShowToast(res.msg)
        if (res.err == 508) setTimeout(function () { wx.redirectTo({ url: '/pages/home/advert' }) }, 1000)
      }
      that.data.regSubKey = true
    }).catch(function () { that.data.regSubKey = true })
  },

  // === 点击动效 ===
  onClamTouchStart() {
    this.setData({ clamPressed: true, clamBounceBack: false })
  },

  onClamTouchEnd() {
    this.setData({ clamPressed: false, clamBounceBack: true })
    this._timerBounceBack = setTimeout(() => {
      this.setData({ clamBounceBack: false })
    }, 300)
  },

  // 触发涟漪和粒子
  _triggerClickEffects() {
    this.setData({ showRipple: true, showParticles: true })
    this._timerRipple = setTimeout(() => {
      this.setData({ showRipple: false, showParticles: false })
    }, 600)
  },

  // 计数器弹跳
  _triggerCounterBounce() {
    this.setData({ counterBounce: true })
    this._timerCounterBounce = setTimeout(() => {
      this.setData({ counterBounce: false })
    }, 400)
  },

  showShareBox() {
    this.setData({ showShare: true })
  },

  onCloseShowShareBox() {
    this.setData({ showShare: false })
  },

  creatPoster(event){
    const child = this.selectComponent('#creatSharePoster');
    child.creatPoster('1', 24);
  },

  // 返回上一页，失败则跳首页
  goBack() {
    if (getCurrentPages().length > 1) {
      wx.navigateBack()
    } else {
      wx.switchTab({ url: '/pages/home/index' })
    }
  },

  //检查权限（使用弹窗代替跳转）
  checkActJoin() {
    this._checkMemberGuard()
  },

  showRule() {
    this.setData({ isLayer: true })
  },

  closeRule() {
    this.setData({ isLayer: false })
  },

  // 前往卡包（集卡模式专用）
  goCard() {
    wx.navigateTo({ url: '/packagePerson/pages/muyu/card' })
  },

  // 展示动态明细 — 带入场动画
  showNoticeDetail() {
    this.setData({
      logList: [],
      logPage: 1,
      isLogLastPage: false,
      noticeClosing: false
    })
    this.getLogList();
    this.setData({ isShowNoticeDetail: true })
  },

  // 关闭动态明细 — pop-back 退场
  closeNoticeDetail() {
    this.setData({ noticeClosing: true })
    this._timerCloseNotice = setTimeout(() => {
      this.setData({
        isShowNoticeDetail: false,
        noticeClosing: false
      })
    }, 280)
  },

  // 变更音频
  onChange(event) {
    let that = this;
    let radio = event.currentTarget.dataset.name;

    let musicSrc = '';
    let musicList = that.data.musicList;
    for (let i = 0; i < musicList.length; i++) {
      if (musicList[i].id == radio) {
        musicSrc = musicList[i].src;
      }
    }
    that.setData({ radio: radio });
    that._audioCtx.src = musicSrc;
    that._audioCtx.play()
    // 立即保存到本地缓存，确保即使网络失败也能持久
    wx.setStorageSync('muyu_music_id', radio)
    wx.setStorageSync('muyu_music_src', musicSrc)
    that.saveMusic(radio)
  },

  // 保存用户选择的音乐
  saveMusic(radio) {
    let that = this;
    let openid = that.store.data.userInfo.openid
    if (!openid) {
      console.warn('[muyu] saveMusic: openid 为空，跳过保存')
      return
    }
    let odata = {
      openid: openid,
      musicId: radio,
    }
    mrzzapi.muyu.saveOrUpdateMusicConfig(odata).then(res => {
      if (res.code != 200) {
        console.warn('[muyu] saveMusic 失败:', res.msg || res)
        wx.showToast({ title: '音效保存失败，请重试', icon: 'none' })
      }
    }).catch(err => {
      console.warn('[muyu] saveMusic 网络异常:', err)
      wx.showToast({ title: '网络异常，音效将在下次自动恢复', icon: 'none' })
    })
  },

  // 展示音乐选择（朋友圈模式禁止）
  musicChoose() {
    if (this.data.sceneMode == 2) return
    this.setData({ showMusicChoose: true })
  },

  // 关闭音乐选择
  onCloseMusicChoose() {
    this.setData({ showMusicChoose: false })
  },

  // ============================================
  //  模式路由：根据 activityConfig.mode 分发逻辑
  // ============================================

  // 加载活动配置（入口）
  loadActivityConfig(activityId) {
    let that = this;
    let params = activityId ? { activityId: activityId } : {}
    mrzzapi.muyuPearl.getActiveActivity(params).then(res => {
      if (res.code == 1 && res.data) {
        let config = res.data
        that.setData({ activityConfig: config, mode: config.mode || 1 })
        that._applyDynamicImages(config)
        // 页面访问埋点
        that._trackPageVisit(config.id)
        if (config.mode == 2) {
          that.loadPearlMode(config)
        } else {
          that.loadCardMode()
        }
      } else {
        // fallback: 无珍珠活动时走集卡模式
        that.loadCardMode()
      }
    }).catch(() => {
      // 网络异常 fallback
      that.loadCardMode()
    })
  },

  // 页面访问埋点（每次 loadActivityConfig 成功时调用一次）
  _trackPageVisit(activityId) {
    if (!activityId || this._pageVisitTracked) return
    this._pageVisitTracked = true
    let openid = this.store.data.openid || (this.store.data.userInfo && this.store.data.userInfo.openid)
    if (!openid) return
    mrzzapi.muyuStatistics.addPageVisit({
      openid: openid,
      activity_id: activityId,
      page_name: 'muyu_index',
    }).catch(() => {})
  },

  // 动态图片应用（从活动配置覆盖硬编码）
  _applyDynamicImages(config) {
    let updates = {}
    if (config.clam_images && config.clam_images.length > 0) {
      updates.clamImageList = config.clam_images
      updates.currentCoverImage = config.clam_images[0]
      updates.frameSrcA = config.clam_images[0]
      updates.frameSrcB = config.clam_images[0]
      updates.frameFlip = false
    }
    if (config.bg_image) {
      updates.bgImage = config.bg_image
    }
    if (config.bg_video) {
      updates.bgVideo = config.bg_video
      // 3秒超时兜底：视频加载太慢则跳过等待
      setTimeout(() => {
        if (!this._videoLoaded && !this.data.pageReady && this._dataReady) {
          this._videoLoaded = true
          this.setData({ pageReady: true })
          setTimeout(() => { this._onLoadingDismissed() }, 900)
        }
      }, 3000)
    }
    if (config.side_btn_images) {
      if (config.side_btn_images.trends) updates.sideBtnTrends = config.side_btn_images.trends
      if (config.side_btn_images.notice) updates.sideBtnNotice = config.side_btn_images.notice
      if (config.side_btn_images.mussel) updates.sideBtnMussel = config.side_btn_images.mussel
    }
    if (config.click_gif) updates.clickGifUrl = config.click_gif
    if (config.card_image) updates.cardImage = config.card_image
    if (config.poster_image) updates.posterImageUrl = config.poster_image
    if (config.share_image) updates.shareImageUrl = config.share_image
    if (config.share_title) updates.posterTitle = config.share_title
    if (Object.keys(updates).length > 0) {
      this.setData(updates)
    }
  },

  // 视频背景加载失败：隐藏视频，保留静态背景图，并触发页面就绪
  onBgVideoError() {
    this._videoLoaded = true
    this.setData({ bgVideo: '' })
    if (this._dataReady && !this.data.pageReady) {
      this.setData({ pageReady: true })
      setTimeout(() => { this._onLoadingDismissed() }, 900)
    }
  },

  // 集卡模式初始化（原有逻辑）
  loadCardMode() {
    this.getGameConfig();
    // 朋友圈模式跳过需要 openid 的用户接口
    if (this.data.sceneMode != 2) {
      this.getMusicConfig();
      this.getCardConfig();
      this.getTotalClickNum();
      let clickNum = wx.getStorageSync('clickNum');
      let currentNewClickNum = wx.getStorageSync('currentNewClickNum');
      let restoreData = {};
      if (clickNum) {
        restoreData.clickNum = clickNum;
      }
      if (currentNewClickNum) {
        restoreData.currentNewClickNum = currentNewClickNum;
      }
      if (Object.keys(restoreData).length > 0) {
        this.setData(restoreData);
      }
    }
  },

  // 珍珠模式初始化
  loadPearlMode(config) {
    let that = this
    // 设置敲击参数
    let minNeedClickNum = config.beat_min || 10
    let maxNeedClickNum = config.beat_max || 20
    let randomNum = Math.floor(Math.random() * (maxNeedClickNum - minNeedClickNum + 1) + minNeedClickNum)
    that.setData({
      minNeedClickNum: minNeedClickNum,
      maxNeedClickNum: maxNeedClickNum,
      randomNum: randomNum,
      ruleTexts: wrapRichText(config.rule),
    })
    that.pearlClickCount = 0
    // 朋友圈模式只加载展示数据，跳过需要 openid 的用户接口
    if (that.data.sceneMode != 2) {
      that.loadPearlStock()
      that.checkLotteryStatus()
      // 先加载音乐列表，再获取用户偏好（确保 musicList 已就绪供默认音乐匹配）
      that._loadMusicThenUserPref()
    }
    // 标记页面就绪
    that._checkPageReady()
  },

  // ============================================
  //  珍珠模式核心逻辑
  // ============================================

  // 加载珍珠库存
  loadPearlStock() {
    let that = this
    if (!that.data.activityConfig) return
    if (!that.store.data.userInfo || !that.store.data.userInfo.openid) return
    mrzzapi.muyuPearl.getPearlStock({
      activityId: that.data.activityConfig.id,
      openid: that.store.data.userInfo.openid
    }).then(res => {
      if (res.code == 1) that.setData({ pearlStock: res.data })
    })
  },

  // 珍珠模式敲击计数
  computePearlResult() {
    let that = this
    if (!that.pearlClickCount) that.pearlClickCount = 0
    that.pearlClickCount++
    let config = that.data.activityConfig
    let beatCount = config.pearl_beat_count || 10
    // console.log('[珍珠敲击]', that.pearlClickCount + '/' + beatCount)
    if (that.pearlClickCount >= beatCount) {
      that.getPearl().then(() => {
        that.pearlClickCount = 0
      }).catch(() => {
        // 失败时保留计数，下次敲击仍能触发
      })
    }
  },

  // 获得珍珠（后端决定珍珠类型）
  getPearl() {
    let that = this
    if (!that.store.data.userInfo || !that.store.data.userInfo.openid) return Promise.reject()
    if (!that._pearlStats) that._pearlStats = { total: 0, white: 0, gold: 0, black: 0 }
    return mrzzapi.muyuPearl.addPearl({
      activityId: that.data.activityConfig.id,
      openid: that.store.data.userInfo.openid
    }).then(res => {
      if (res.code == 1) {
        let pearlType = res.data.pearl_type
        that.showPearlAnimation(pearlType)
        that.loadPearlStock()
      } else {
        // 限频错误静默忽略，不打断用户体验
        let msg = res.msg || ''
        if (msg.indexOf('频繁') === -1) {
          wx.showToast({ title: msg || '获取珍珠失败', icon: 'none' })
        }
      }
    }).catch(() => {
      wx.showToast({ title: '网络异常，请稍后再试', icon: 'none' })
    })
  },

  // 珍珠获得动画 — 弹入 → 弧线飞入合成抽奖按钮
  showPearlAnimation(pearlType) {
    let that = this
    // 计算飞行终点（合成抽奖按钮中心）
    that._getMergeButtonPos().then(rect => {
      let sysInfo = that._sysInfo || wx.getSystemInfoSync()
      let startX = sysInfo.windowWidth / 2
      let rpxRatio = sysInfo.windowWidth / 750
      let startY = sysInfo.windowHeight * 0.35 + 200 * rpxRatio
      let dx = 0, dy = -200
      if (rect) {
        dx = (rect.left + rect.width / 2) - startX
        dy = (rect.top + rect.height / 2) - startY
      }
      that.setData({
        showPearlAnim: true,
        pearlAnimType: pearlType,
        pearlFlying: false,
        mergeReceive: false,
        pearlFlyDX: dx,
        pearlFlyDY: dy
      })
      that._playWinSound()
      // Phase 2: 开始飞行（弹入动画完成后）
      that._timerPearlFly = setTimeout(() => {
        that.setData({ pearlFlying: true })
      }, 500)
      // Phase 3: 合成按钮接收脉冲
      that._timerPearlArrive = setTimeout(() => {
        that.setData({ mergeReceive: true })
      }, 1200)
      // Phase 4: 清理（不清除 mergeReceive，避免移除类时重触发 entry-slide-down 入场动画）
      that._timerPearlAnim = setTimeout(() => {
        that.setData({ showPearlAnim: false, pearlFlying: false })
      }, 1800)
    })
  },

  // 获取合成抽奖按钮位置
  _getMergeButtonPos() {
    return new Promise(resolve => {
      wx.createSelectorQuery()
        .select('.pearl-merge-wrap')
        .boundingClientRect(rect => {
          resolve(rect)
        })
        .exec()
    })
  },

  // 播放获奖音效（独立实例，播完自动销毁）
  _playWinSound() {
    let that = this
    // 暂停点击音效，防止两个音频同时播放互相干扰
    if (that._audioCtx) {
      that._audioCtx.stop()
    }
    that._winSoundPlaying = true
    // 销毁上一次的获奖音频
    if (that._winAudioCtx) {
      that._winAudioCtx.stop()
      that._winAudioCtx.destroy()
    }
    let ctx = wx.createInnerAudioContext({ useWebAudioImplement: true })
    ctx.src = FALLBACK_IMAGES.winMusic
    ctx.onEnded(() => {
      ctx.destroy()
      if (that._winAudioCtx === ctx) {
        that._winAudioCtx = null
        that._winSoundPlaying = false
      }
    })
    ctx.onError(() => {
      ctx.destroy()
      if (that._winAudioCtx === ctx) {
        that._winAudioCtx = null
        that._winSoundPlaying = false
      }
    })
    ctx.play()
    that._winAudioCtx = ctx
    // H-2: 超时保底重置，防止 iOS 静音模式下 onEnded/onError 均不触发导致永远静音
    that._timerWinSound = setTimeout(() => {
      that._winSoundPlaying = false
    }, 5000)
  },

  // 打开合成奖励弹窗
  openMergeReward() {
    if (this.data.sceneMode == 2) {
      wx.showToast({ title: '请点击右下角前往小程序参与', icon: 'none' })
      return
    }
    this.checkLotteryStatus()
    this.setData({ showMergeReward: true })
  },

  // 关闭合成奖励弹窗
  closeMergeReward() {
    this.setData({ showMergeReward: false })
  },

  // 打开兑换弹窗
  openExchange() {
    this.setData({ showExchange: true })
  },

  // 关闭兑换弹窗
  closeExchange() {
    this.setData({ showExchange: false })
  },

  // 打开抽奖弹窗
  openLottery() {
    this.checkLotteryStatus()
    this.setData({ showLottery: true })
  },

  // 关闭抽奖弹窗
  closeLottery() {
    this.setData({ showLottery: false })
  },

  // 关闭中奖结果弹窗
  closeLotteryResult() {
    this.setData({ showLotteryResult: false, lotteryResult: null })
  },

  // 中奖结果跳转：参与奖→积分明细，一二三等奖→兑换记录
  goLotteryRecord() {
    let result = this.data.lotteryResult
    if (!result) return
    this.setData({ showLotteryResult: false, showMergeReward: false, showLottery: false })
    if (result.prize_level == 4) {
      wx.navigateTo({ url: '/pages/integral/index' })
    } else {
      wx.navigateTo({ url: '/pages/integral/exchange' })
    }
  },

  // 已抽奖状态跳转查看记录
  goViewLotteryRecord() {
    let eligibility = this.data.lotteryEligibility
    // 通过 prize_level 判断，若无则默认跳兑换记录
    if (eligibility && eligibility.prize_level == 4) {
      wx.navigateTo({ url: '/pages/integral/index' })
    } else {
      wx.navigateTo({ url: '/pages/integral/exchange' })
    }
  },

  // 珍珠兑换：白→金
  exchangeWhiteToGold() {
    if (this.data.lotteryEligibility.hasDrawn) return wx.showToast({ title: '您已完成抽奖', icon: 'none' })
    let need = this.data.activityConfig.pearl_merge_white || 5
    if (this.data.pearlStock.white < need) return wx.showToast({ title: '白珍珠不足，需要' + need + '颗', icon: 'none' })
    this.doExchange(1)
  },

  // 珍珠兑换：金→黑
  exchangeGoldToBlack() {
    if (this.data.lotteryEligibility.hasDrawn) return wx.showToast({ title: '您已完成抽奖', icon: 'none' })
    let need = this.data.activityConfig.pearl_merge_gold || 5
    if (this.data.pearlStock.gold < need) return wx.showToast({ title: '金珍珠不足，需要' + need + '颗', icon: 'none' })
    this.doExchange(2)
  },

  // 执行兑换
  doExchange(type) {
    let that = this
    if (that.data.exchangeLoading) return
    if (!that.store.data.userInfo || !that.store.data.userInfo.openid) return
    // 活动时间校验
    if (!that._checkActivityTime()) return
    // 会员注册校验
    if (!that._checkMemberGuard()) return
    that.setData({ exchangeLoading: true })
    mrzzapi.muyuPearl.exchangePearl({
      activityId: that.data.activityConfig.id,
      openid: that.store.data.userInfo.openid,
      type: type
    }).then(res => {
      that.setData({ exchangeLoading: false })
      if (res.code == 1) {
        that.setData({ pearlStock: res.data })
        wx.showToast({ title: '兑换成功', icon: 'success' })
        that.checkLotteryStatus()
      } else {
        wx.showToast({ title: res.msg || '兑换失败', icon: 'none' })
      }
    }).catch(() => {
      that.setData({ exchangeLoading: false })
      wx.showToast({ title: '网络异常，请稍后再试', icon: 'none' })
    })
  },

  // 检查抽奖资格
  checkLotteryStatus() {
    let that = this
    if (!that.store.data.userInfo || !that.store.data.userInfo.openid) return
    mrzzapi.muyuPearl.checkLotteryEligibility({
      activityId: that.data.activityConfig.id,
      openid: that.store.data.userInfo.openid
    }).then(res => {
      if (res.code == 1) that.setData({ lotteryEligibility: res.data })
    })
  },

  // 执行抽奖
  doDrawLottery() {
    let that = this
    if (that.data.lotteryLoading) return
    if (!that.store.data.userInfo || !that.store.data.userInfo.openid) return
    // 活动时间校验
    if (!that._checkActivityTime()) return
    // 会员注册校验
    if (!that._checkMemberGuard()) return
    that.setData({ lotteryLoading: true })
    mrzzapi.muyuPearl.drawLottery({
      activityId: that.data.activityConfig.id,
      openid: that.store.data.userInfo.openid
    }).then(res => {
      if (res.code == 1) {
        if (res.data.pearl_stock) {
          that.setData({ pearlStock: res.data.pearl_stock })
        }
        // 一二三等奖：先调 sendGift 发放礼品券，成功后再显示结果
        if (res.data.gift_id && res.data.prize_level != 4) {
          that.sendGift(res.data.gift_id, res.data)
        } else {
          // 参与奖：直接显示结果
          that.setData({ lotteryLoading: false })
          that._showLotteryResult(res.data)
        }
      } else {
        that.setData({ lotteryLoading: false })
        wx.showToast({ title: res.msg || '抽奖失败', icon: 'none' })
      }
    }).catch(() => {
      that.setData({ lotteryLoading: false })
      wx.showToast({ title: '网络异常，请稍后再试', icon: 'none' })
    })
  },

  // 显示中奖结果弹窗
  _showLotteryResult(data) {
    this.setData({
      showLottery: false,
      showMergeReward: false,
      showLotteryResult: true,
      lotteryResult: data,
      // 立即更新 lotteryEligibility，不等异步
      'lotteryEligibility.hasDrawn': true,
      'lotteryEligibility.eligible': false,
      'lotteryEligibility.prize_level': data.prize_level,
      'lotteryEligibility.prize_name': data.prize_name,
    })
    this.checkLotteryStatus()
  },

  // 调用 PHP 后端发放礼品券，成功后再显示中奖结果
  sendGift(giftId, lotteryData) {
    let that = this
    mrzzapi.exchangeGifts.addExchangeGifts(
      that.store.data.openid,
      giftId
    ).then(res => {
      if (res.code == 1) {
        console.log('珍珠抽奖：礼品发放成功', giftId)
        that.setData({ lotteryLoading: false })
        that._showLotteryResult(lotteryData)
      } else {
        // 业务明确拒绝（如礼品库存不足）→ 回滚
        console.error('珍珠抽奖：礼品发放被拒绝', res)
        that._rollbackLottery()
      }
    }).catch(err => {
      // 网络层失败（超时/断网）→ 不回滚，提示联系客服
      console.error('珍珠抽奖：sendGift 网络失败', err)
      that.setData({ lotteryLoading: false })
      that.checkLotteryStatus()
      wx.showToast({ title: '网络异常，请联系客服确认奖品', icon: 'none' })
    })
  },

  // sendGift 失败后回滚：删除中奖记录 + 恢复珍珠
  _rollbackLottery() {
    let that = this
    if (!that.store.data.userInfo || !that.store.data.userInfo.openid) return
    mrzzapi.muyuPearl.rollbackLottery({
      activityId: that.data.activityConfig.id,
      openid: that.store.data.userInfo.openid
    }).then(res => {
      that.setData({ lotteryLoading: false })
      if (res.code == 1 && res.data.pearl_stock) {
        that.setData({ pearlStock: res.data.pearl_stock })
      }
      that.checkLotteryStatus()
      wx.showToast({ title: '礼品库存不足，珍珠已退还', icon: 'none' })
    }).catch(() => {
      that.setData({ lotteryLoading: false })
      that.checkLotteryStatus()
      wx.showToast({ title: '出现了点问题，请联系客服', icon: 'none' })
    })
  },

  // ============================================
  //  集卡模式逻辑（原有）
  // ============================================

  // 查询游戏配置
  getGameConfig() {
    let that = this;
    mrzzapi.muyu.getGameConfig().then(res => {
      if (res.code == 200) {
        let minNeedClickNum = res.data.beat_min;
        let maxNeedClickNum = res.data.beat_max;
        let randomNum = Math.floor(Math.random() * (maxNeedClickNum - minNeedClickNum + 1) + minNeedClickNum);
        that.setData({
          gameConfig: res.data,
          randomNum: randomNum,
          maxNeedClickNum: maxNeedClickNum,
          minNeedClickNum: minNeedClickNum,
          minScore: res.data.score_min,
          maxScore: res.data.score_max,
          ruleTexts: wrapRichText(res.data.rule),
        })
        if (res.data.music_config && res.data.music_config.src) {
          that._audioCtx.src = res.data.music_config.src
        }
        // 朋友圈模式无需加载用户音乐偏好
        if (that.data.sceneMode != 2) {
          that.getUserMusic();
        }
        // 标记页面就绪
        that._checkPageReady();
      }
    }).catch(() => {
      // 网络异常仍需标记页面就绪，避免卡在骨架屏
      that._checkPageReady();
    })
  },

  // 检查页面就绪
  _checkPageReady() {
    if (this.data.pageReady) return
    // 有视频背景时，等视频加载完再显示
    if (this.data.bgVideo && !this._videoLoaded) {
      this._dataReady = true
      return
    }
    this.setData({ pageReady: true })
    // 等 fade-out 动画结束后移除加载屏 DOM
    setTimeout(() => {
      this._onLoadingDismissed()
    }, 900)
  },

  // 视频背景加载完成
  onBgVideoLoaded() {
    this._videoLoaded = true
    if (this._dataReady) {
      this.setData({ pageReady: true })
      setTimeout(() => {
        this._onLoadingDismissed()
      }, 900)
    }
  },

  // 视频每次播放时随机变速（0.7~1.0），减少重复感
  onBgVideoPlay() {
    if (!this._bgVideoCtx) {
      this._bgVideoCtx = wx.createVideoContext('bgVideo', this)
    }
    const rate = 0.7 + Math.random() * 0.3 // 0.7 ~ 1.0
    // playbackRate 只支持 0.5/0.8/1.0/1.25/1.5/2.0，取最近档位
    const steps = [0.5, 0.8, 1.0]
    const nearest = steps.reduce((prev, curr) =>
      Math.abs(curr - rate) < Math.abs(prev - rate) ? curr : prev
    )
    this._bgVideoCtx.playbackRate(nearest)
  },

  // 加载提示文字轮播
  _startLoadingTips() {
    const tips = [
      '正在准备中...',
      '加载活动数据...',
      '正在渲染场景...',
      '即将进入...',
    ]
    let i = 0
    this._tipTimer = setInterval(() => {
      i = (i + 1) % tips.length
      if (!this.data.pageReady) {
        this.setData({ loadingTip: tips[i] })
      } else {
        clearInterval(this._tipTimer)
      }
    }, 1200)
  },

  // 查询用户本身选择的音乐
  getUserMusic() {
    let that = this;
    let odata = { openid: that.store.data.userInfo.openid }
    mrzzapi.muyu.getMusicRelationByOpenid(odata).then(res => {
      if (res.code == 200) {
        if (res.data.haveData) {
          that._audioCtx.src = res.data.musicInfo.src
          that.setData({ radio: res.data.musicInfo.id })
          // 同步到本地缓存
          wx.setStorageSync('muyu_music_id', res.data.musicInfo.id)
          wx.setStorageSync('muyu_music_src', res.data.musicInfo.src)
        } else {
          // 用户无保存偏好时，尝试读取后台默认配置
          that._loadDefaultClickMusic()
        }
      }
    }).catch(() => {
      // 网络异常时从本地缓存恢复
      that._restoreMusicFromCache()
    })
  },

  // 加载后台配置的默认点击音效
  _loadDefaultClickMusic() {
    let that = this
    // 先检查本地缓存
    let cachedSrc = wx.getStorageSync('muyu_music_src')
    let cachedId = wx.getStorageSync('muyu_music_id')
    if (cachedSrc && cachedId) {
      that._audioCtx.src = cachedSrc
      that.setData({ radio: cachedId })
      return
    }
    // 珍珠模式：从活动配置的 music_id 匹配音乐列表
    let config = that.data.activityConfig
    if (config && config.music_id) {
      let musicList = that.data.musicList || []
      let matched = musicList.find(function (m) { return m.id == config.music_id })
      if (matched && matched.src) {
        that._audioCtx.src = matched.src
        that.setData({ radio: matched.id })
      }
      return
    }
    // fallback：集卡模式或无活动配置时走老接口
    mrzzapi.muyu.getGameConfig().then(res => {
      if (res.code == 200 && res.data.music_config && res.data.music_config.src) {
        that._audioCtx.src = res.data.music_config.src
        if (res.data.music_config.id) {
          that.setData({ radio: res.data.music_config.id })
        }
      }
    }).catch(() => {})
  },

  // 从本地缓存恢复音乐偏好
  _restoreMusicFromCache() {
    let cachedSrc = wx.getStorageSync('muyu_music_src')
    let cachedId = wx.getStorageSync('muyu_music_id')
    if (cachedSrc && cachedId) {
      this._audioCtx.src = cachedSrc
      this.setData({ radio: cachedId })
    }
  },

  // 查询音乐配置
  getMusicConfig() {
    let that = this;
    return mrzzapi.muyu.getMusicConfig({}).then(res => {
      if (res.code == 200) {
        that.setData({ musicList: res.data })
      }
    }).catch(() => {})
  },

  // 先加载音乐列表，再获取用户偏好（保证 musicList 就绪）
  _loadMusicThenUserPref() {
    let that = this
    that.getMusicConfig().then(function () {
      that.getUserMusic()
    }).catch(function () {
      that.getUserMusic()
    })
  },

  // 查询卡片配置
  getCardConfig() {
    let that = this;
    mrzzapi.muyu.getCardList().then(res => {
      if (res.code == 200) {
        that.setData({ cardList: res.data })
      }
    }).catch(() => {})
  },

  // 查询总敲击次数
  getTotalClickNum() {
    let that = this;
    let odata = { openid: that.store.data.userInfo.openid }
    mrzzapi.muyu.getBeatCount(odata).then(res => {
      if (res.code == 200) {
        that.setData({ clickHistoryNum: res.data })
      }
    }).catch(() => {})
  },

  // 活动时间前端校验
  _checkActivityTime() {
    let config = this.data.activityConfig
    if (!config || !config.start_time || !config.end_time) return true
    let now = new Date()
    let start = new Date(config.start_time.replace(/-/g, '/'))
    let end = new Date(config.end_time.replace(/-/g, '/'))
    if (now < start) {
      wx.showToast({ title: '活动尚未开始', icon: 'none' })
      return false
    }
    if (now > end) {
      wx.showToast({ title: '活动已结束', icon: 'none' })
      return false
    }
    return true
  },

  // ①敲击事件 — 增强动效
  clickClam() {
    let that = this;
    // 朋友圈模式禁止交互
    if (that.data.sceneMode == 2) {
      wx.showToast({ title: '请点击右下角前往小程序参与', icon: 'none' })
      return
    }
    if (that._animLock || that.data.isAnimation) return;
    // H-3: 中奖展示期间阻止敲击，防止二次中奖音效冲突
    if (that.data.showResult || that.data.showCard || that.data.showPearlAnim) return;
    // 会员注册校验
    if (!that._checkMemberGuard()) return
    that._animLock = true;

    // 触发点击特效
    that._triggerClickEffects();

    let updateData = { isAnimation: true }
    // 珍珠模式：首次点击隐藏引导按钮
    if (that.data.mode == 2 && !that._guideHidden) {
      that._guideHidden = true
      updateData.showGuide = false
    }
    if (that.data.mode == 2) {
      // 珍珠模式：敲击显示+1，抽取珍珠时不显示（避免重复提示）
      let beatCount = (that.data.activityConfig && that.data.activityConfig.pearl_beat_count) || 10
      let nextCount = (that.pearlClickCount || 0) + 1
      if (nextCount < beatCount) {
        updateData.gongde = '+1'
        updateData.extraClasses1 = 'gongdejiayi gongde-pearl'
      }
    } else {
      let niceTextList = that.data.niceTextList;
      let niceTextIndex = Math.floor(Math.random() * niceTextList.length);
      updateData.gongde = niceTextList[niceTextIndex]
      updateData.extraClasses1 = 'gongdejiayi'
    }
    that.setData(updateData)
    let index = 0;
    let length = that.data.clamImageList.length;
    // 获奖音效播放期间不播放点击音效，避免互相干扰
    if (!that._winSoundPlaying) {
      that._audioCtx.play()
    }
    that.changeImage(index, length);
  },

  // ②动画 — 双层交叉淡入淡出
  changeImage(index, length) {
    let that = this;
    if (index >= length) {
      let resetSrc = that.data.clamImageList[0]
      that.setData({
        isAnimation: false,
        currentCoverImage: resetSrc,
        frameSrcA: resetSrc,
        frameSrcB: resetSrc,
        frameFlip: false,
        clickNum: this.data.clickNum + 1,
        currentNewClickNum: this.data.currentNewClickNum + 1,
        gongde: "",
        extraClasses1: '',
      })
      // 计数器弹跳
      that._triggerCounterBounce();
      wx.setStorageSync('clickNum', that.data.clickNum);
      wx.setStorageSync('currentNewClickNum', that.data.currentNewClickNum);
      that._animLock = false;
      that.computeResult();
      return;
    }

    // 交替写入 A/B 层并翻转可见层
    let nextSrc = that.data.clamImageList[index++]
    let flip = that.data.frameFlip
    let updates = { currentCoverImage: nextSrc, frameFlip: !flip }
    if (flip) {
      updates.frameSrcA = nextSrc  // 当前B层可见，写入A层，然后翻转让A可见
    } else {
      updates.frameSrcB = nextSrc  // 当前A层可见，写入B层，然后翻转让B可见
    }
    that.setData(updates);
    this._timerChangeImage = setTimeout(function () {
      that.changeImage(index, length);
    }, 80);
  },

  // ③计算是否中奖 — 模式路由
  computeResult() {
    if (this.data.mode == 2) {
      this.computePearlResult()
    } else {
      this.computeCardResult()
    }
  },

  // 集卡模式中奖逻辑（原 computeResult）
  computeCardResult() {
    let that = this;
    let isWin = false;
    let randomType = Math.floor(Math.random() * 3 + 1);
    if (that.data.currentNewClickNum >= that.data.randomNum) {
      isWin = true;
      let randomNum = Math.floor(Math.random() * (that.data.maxNeedClickNum - that.data.minNeedClickNum + 1) + that.data.minNeedClickNum);
      if (randomType == 1) {
        that.getCard();
      }
      if (randomType == 2) {
        that.getScore();
      }
      if (randomType == 3) {
        that.getPriceText();
      }

      that.setData({
        currentNewClickNum: 0,
        randomNum: randomNum,
        priceType: randomType
      })
      wx.setStorageSync('currentNewClickNum', that.data.currentNewClickNum);
    }
    if (isWin) {
      that.setData({ showResult: true })
      that._timerShowResult = setTimeout(function () {
        // 用独立音频实例播放获奖音效，不修改点击音效的 src
        that._playWinSound()
        that.setData({
          showResult: false,
          showCard: true
        })
      }, 2000);
    }
  },

  // 上传敲击次数 — 按钮形变反馈
  uploadNumebr() {
    let that = this;
    if (that.data.clickNum == 0 || that._uploading) return;
    that._uploading = true;

    // 按钮形变
    that.setData({ btnMorph: true })

    let odata = {
      openid: that.store.data.userInfo.openid,
      updateBy: that.store.data.userInfo.openid,
      createBy: that.store.data.userInfo.openid,
      beatCount: that.data.clickNum
    }
    // 携带 activityId 用于统计归属
    if (that.data.activityConfig && that.data.activityConfig.id) {
      odata.activityId = that.data.activityConfig.id
    }
    mrzzapi.muyu.addOneBeat(odata).then(res => {
      that._uploading = false;
      if (res.code == 200) {
        that.setData({
          clickNum: 0,
          btnMorph: false,
          uploadSuccess: true
        })
        that.getTotalClickNum();
        wx.setStorageSync('clickNum', 0);
        // 成功态 → 恢复
        that._timerBtnSuccess = setTimeout(() => {
          that.setData({ uploadSuccess: false })
        }, 1500)
      } else {
        that.setData({ btnMorph: false })
      }
    }).catch(() => {
      that._uploading = false;
      that.setData({ btnMorph: false })
    })
  },

  // 降级为祝福语（复用：达到上限 / cardList 空 / 直接祝福语中奖）
  _fallbackToBlessing() {
    let list = this.data.niceTextList
    let text = list[Math.floor(Math.random() * list.length)]
    this.setData({ priceType: 3, priceText: text })
  },

  // 祝福语中奖
  getPriceText() {
    this._fallbackToBlessing()
  },

  // 卡片中奖
  getCard() {
    let that = this;
    let cardList = that.data.cardList;
    if (!cardList || cardList.length === 0) {
      that._fallbackToBlessing()
      return
    }
    let cardIndex = Math.floor(Math.random() * cardList.length);
    let cardInfo = cardList[cardIndex];
    let odata = {
      openid: that.store.data.userInfo.openid,
      giftCategory: 1,
      updateBy: that.store.data.userInfo.openid,
      createBy: that.store.data.userInfo.openid,
      cardId: cardInfo.id,
      name: cardInfo.name,
      cardNumber: cardInfo.card_number,
    }
    mrzzapi.muyu.addOneAwardedRecord(odata).then(res => {
      if (res.code == 200) {
        if (res.data == '达到上限') {
          that._fallbackToBlessing()
        } else {
          that.setData({ cardImage: cardInfo.picture })
        }
      }
    })
  },

  // 中奖积分
  getScore() {
    let that = this;
    let score = Math.floor(Math.random() * (that.data.maxScore - that.data.minScore + 1) + that.data.minScore);
    let odata = {
      openid: that.store.data.userInfo.openid,
      giftCategory: 2,
      updateBy: that.store.data.userInfo.openid,
      createBy: that.store.data.userInfo.openid,
      score: score
    }
    mrzzapi.muyu.addOneAwardedRecord(odata).then(res => {
      if (res.code == 200) {
        if (res.data == '达到上限') {
          that._fallbackToBlessing()
        } else {
          that.setData({ score: score })
        }
      }
    })
  },

  // 关闭卡片 — push-back 退场
  closeCard() {
    this.setData({ showCard: false, cardImage: '', score: 0 })
  },

  // 获取动态记录
  getLogList() {
    let that = this;
    let odata = {
      openid: that.store.data.userInfo.openid,
      page: that.data.logPage,
      limit: 10
    }
    mrzzapi.muyu.getLogList(odata).then(res => {
      if (res.code == 200) {
        let logList = that.data.logList;
        logList = logList.concat(res.data.list);
        that.setData({
          logList: logList,
          totalPage: res.data.totalPage,
          isLogLastPage: res.data.totalPage > that.data.logPage ? false : true,
          noticeLoadText: res.data.totalPage > that.data.logPage ? '点击加载更多~' : '没有更多了~'
        })
      }
    })
  },

  getMoreLog() {
    if (this.data.isLogLastPage) return;
    this.setData({ logPage: this.data.logPage + 1 })
    this.getLogList();
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    let that = this;
    that._hasLoaded = false
    that._startLoadingTips()
    const innerAudioContext = wx.createInnerAudioContext({
      useWebAudioImplement: true
    })
    innerAudioContext.src = FALLBACK_IMAGES.defaultMusic
    that._audioCtx = innerAudioContext
    // 缓存系统信息（避免多次调用 getSystemInfoSync）
    that._sysInfo = wx.getSystemInfoSync()
    // 保存分享链路参数
    that._activityId = options && options.activityId ? options.activityId : null
    if (options && options.inviteOpenid) {
      that._inviteOpenid = options.inviteOpenid
      that.store.data.inviteOpenid = options.inviteOpenid
    }
    if (options && options.storeId) {
      that._shareStoreId = options.storeId
    }
    // 初始化注册弹窗数据
    that._randomRegNickname()
    that._getRegPrivacyTexts()
  },

  onReady() { },

  onShow() {
    let that = this;
    let scene = wx.getLaunchOptionsSync().scene
    // 朋友圈单页模式：加载活动配置用于展示，但禁止交互操作
    if (scene == 1154) {
      that.setData({ sceneMode: 2 })
      // 朋友圈模式仍需加载活动配置（图片、规则等），否则页面空白
      if (!that._hasLoaded) {
        that._hasLoaded = true
        that.loadActivityConfig(that._activityId)
      }
      return
    }
    app.checkLogin(function () {
      if (!that.store.data.isVip) {
        // 标记需要弹注册弹窗，等 loading 结束后再显示
        that._pendingRegPopup = true
        that._refreshRegLoginCode()
        // 仍需加载活动配置（否则页面空白）
        if (!that._hasLoaded) {
          that._hasLoaded = true
          that.loadActivityConfig(that._activityId)
        }
        return
      }

      // 从 tiemLineObj 补获 inviteOpenid（朋友圈场景 onLoad 可能拿不到）
      if (!that._inviteOpenid && app.globalData.tiemLineObj && app.globalData.tiemLineObj.inviteOpenid) {
        that._inviteOpenid = app.globalData.tiemLineObj.inviteOpenid
        that.store.data.inviteOpenid = app.globalData.tiemLineObj.inviteOpenid
      }

      // 门店绑定（分享链路携带 storeId）
      if (!that.store.data.userInfo.storeId) {
        let shareStoreId = that._shareStoreId || (app.globalData.tiemLineObj && app.globalData.tiemLineObj.storeId)
        if (shareStoreId) {
          that.store.data.userInfo.storeId = shareStoreId
        }
      }

      wx.showShareMenu({
        withShareTicket: true,
        menus: ['shareAppMessage', 'shareTimeline'],
      })

      if (that._hasLoaded) {
        // 已加载过，刷新关键数据（不重置敲击计数）
        if (that.data.mode == 2) {
          that.loadPearlStock()
          that.checkLotteryStatus()
        } else {
          // 集卡模式也刷新关键数据
          that.getTotalClickNum()
          that.getCardConfig()
        }
        // 恢复音乐偏好（从缓存快速恢复，避免等待网络）
        that._restoreMusicFromCache()
        return
      }
      that._hasLoaded = true
      // 先尝试加载活动配置（自动路由模式）
      that.loadActivityConfig(that._activityId)
    });
  },

  onHide() {
    this.uploadNumebr();
  },

  onUnload() {
    this.uploadNumebr();
    this._clearAllTimers();
    if (this._tipTimer) clearInterval(this._tipTimer)
    if (this._audioCtx) {
      this._audioCtx.stop();
      this._audioCtx.destroy();
    }
    if (this._winAudioCtx) {
      this._winAudioCtx.stop();
      this._winAudioCtx.destroy();
      this._winAudioCtx = null;
    }
    this._winSoundPlaying = false;
  },

  // 清理所有定时器
  _clearAllTimers() {
    const timers = [
      '_timerChangeImage', '_timerShowResult', '_timerGetUserMusic',
      '_timerBounceBack', '_timerRipple', '_timerCounterBounce',
      '_timerCloseNotice', '_timerBtnSuccess', '_timerPearlAnim',
      '_timerPearlFly', '_timerPearlArrive', '_timerWinSound'
    ];
    timers.forEach(key => {
      if (this[key]) {
        clearTimeout(this[key]);
        this[key] = null;
      }
    });
    // 重置动画锁，防止中断动画后锁死
    this._animLock = false;
    if (this.data.isAnimation) {
      this.setData({ isAnimation: false })
    }
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {
    let that = this;
    that.store.data.isTapShare = true;
    let config = that.data.activityConfig;
    var imageUrl = (config && config.share_image) ? config.share_image : that.data.shareImageUrl;
    var title = (config && config.share_title) ? config.share_title : '一起来敲蚌~';
    var _path = '/pages/home/index?redirectUrl=' + encodeURIComponent("/packagePerson/pages/muyu/index")
      + (config && config.id ? '&activityId=' + config.id : '')
      + (that.store.data.userInfo && that.store.data.userInfo.openid ? '&inviteOpenid=' + that.store.data.userInfo.openid : '')
      + (that.store.data.userInfo.storeId ? '&storeId=' + that.store.data.userInfo.storeId : '');
    return {
      title: title,
      path: _path,
      imageUrl: imageUrl,
    }
  },

  onShareTimeline() {
    let that = this;
    let config = that.data.activityConfig;
    let query = 'redirectUrl=' + encodeURIComponent('/packagePerson/pages/muyu/index')
      + (config && config.id ? '&activityId=' + config.id : '')
      + (that.store.data.userInfo && that.store.data.userInfo.openid ? '&inviteOpenid=' + that.store.data.userInfo.openid : '')
      + (that.store.data.userInfo.storeId ? '&storeId=' + that.store.data.userInfo.storeId : '')
    return {
      title: (config && config.share_timeline_title) ? config.share_timeline_title : '我在敲蚌~',
      query: query,
      imageUrl: (config && config.share_timeline_image) ? config.share_timeline_image : ((config && config.share_image) ? config.share_image : that.data.shareImageUrl)
    }
  }
})
