import create from '../../utils/create'
import store from '../../store/index'
import subapi from '../../api/subapi'
import mrzzapi from '../../apimrzz/mrzzapi'
const moment = require('../../utils/moment.min.js');

//获取应用实例
const app = getApp()

/**
 * 合并短时间内多次 setData 为一次调用
 * 用法: 在 onShow 等并行回调场景下，调用 this._bufferSetData(obj)
 * 100ms 窗口内的多次调用会合并为单次 setData
 *
 * [perf] 从 200ms 降为 100ms — 平衡合并效率与首屏渲染延迟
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
      }, 100)
    }
  }
}

create.Page(store, {
  use: [
    'screenHeight',
    'topLift',
    'bottomLift',     //底部需要提升高度
    'isGuide',        //是否导购
    'isBan',          //是否封禁
    'isVip',          //是否会员
    'isLogin',        //成功获取个人信息
    'userInfo',       //个人信息
    'inviteOpenid',   //邀请人openid
    'openid',
    'signRule',
    'unReadNum',      //未读消息
    'siteResources',
    'lotteryInfo',
    'censusPower',
    'userIdentity'
  ],

  /**
   * 页面的初始数据
   *
   * [perf] 以下变量未在 WXML 模板中绑定，移至 onShow 中以 this._xxx 赋初始值:
   *   followCount, fansCount, favoriteCount — 社交计数（UI已移除）
   *   newBtnText, showNewBtn — 新品预约按钮（UI已移除）
   *   nurseBtnText — 护理预约按钮文案（UI使用硬编码文本）
   *   showCSMemberBtn — CS会员中心入口（UI已移除）
   *   offlineBtnText — 线下数据按钮文案（UI已移除）
   *   showOfflineBtn — 线下数据按钮可见性（UI已移除）
   *   roleValue, powerArr, isOfflineData, isTestUser — 仅JS逻辑使用
   *   isShowbaihuoLo, showDZActiviy, isBhFto — 未在WXML中绑定
   *   vmcAdminUrl, vmcCodeUrl, bhftoUrl, bhftoButtonUrl, bhftSigninButtonUrl — 静态URL未在WXML中使用
   *   unbindUrl, unbindAdminUrl — 静态URL未在WXML中使用
   */
  data: {
    integral: '',              //当前积分
    recordCount: 0,            //动态数
    tag: '',                   //等级标签
    scrollTopNum: '',
    isSign: false,             //是否签到
    storeQrcode: '',           //门店二维码
    storeQrPopup: false,       //门店二维码浮层
    isSkeleton: true,          //显示骨架屏
    pageReady: false,
    showNurseBtn: false,      //显示护理预约按钮（WXML中使用 wx:if）
    offlineMemberInfo: null,  //线下会员信息
    profileIncomplete: false, //POS会员信息不完整，需补全
    // 会员资料是否已确定（getMemberInfo 接口完成 / 未登录 / 已有缓存数据）
    // false 时会员卡区域渲染骨架屏，避免"注册会员卡→member-card"闪跳（ISSUE-078 第三轮）
    memberInfoReady: false,
    baihuoLoQrurl: '',         //百货活动二维码（WXML中使用）
    defaultHeadImg: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/9e2ba227-8513-495e-b1d1-c9a89cd87408.png',
    isHavingManager: false,   //是否有管理侧权限（WXML中使用 wx:if）
    platform: {
      isIos: false,
    },
    unReadNum: 0,
    vmcAdmin: false,
    isVmcCode: false,

    // 公众号解绑
    isRegisterOfficialBHMember: false, //是否注册公众号百货会员
    isManagerOfficialBHMember: false, //是否有公众号百货会员管理权限
    showUnBindPopup: false,
    RegisterOfficialBHMemberInfo: {
      id: '',
      nickName: '',
      phone: '',
      registerTime: '',
      memberCode: '',
      headimgurl: '',
    },
    isBhFtSignin: false,
    unbindIcon: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/b9883119-39b5-44f4-b2d5-b2e8b0ba7bcc.png",

    // ===== 新增: UI 改造相关 =====
    companionDays: 0,          // 陪伴天数
    settingsOpen: false,       // 设置下拉菜单
    _autoBindTriggered: false, // 自动绑定门店防重入标志

    // ===== 门店详情弹窗 =====
    showStorePopup: false,
    // ===== 我的导购弹窗 =====
    showMyGuidePopup: false,

    // ===== Lucide SVG Icons (base64 data URIs) =====
    // 会员中心 (#48484A)
    iconReceipt: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9IiM0ODQ4NEEiIHN0cm9rZS13aWR0aD0iMS4yIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik00IDJ2MjBsMi0xIDIgMSAyLTEgMiAxIDItMSAyIDEgMi0xIDIgMVYybC0yIDEtMi0xLTIgMS0yLTEtMiAxLTItMS0yIDFaIi8+PHBhdGggZD0iTTE2IDhoLTZhMiAyIDAgMSAwIDAgNGg0YTIgMiAwIDEgMSAwIDRIOCIvPjxwYXRoIGQ9Ik0xMiAxNy41di0xMSIvPjwvc3ZnPg==',
    iconTicket: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9IiM0ODQ4NEEiIHN0cm9rZS13aWR0aD0iMS4yIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0yIDlhMyAzIDAgMCAxIDAgNnYyYTIgMiAwIDAgMCAyIDJoMTZhMiAyIDAgMCAwIDItMnYtMmEzIDMgMCAwIDEgMC02VjdhMiAyIDAgMCAwLTItMkg0YTIgMiAwIDAgMC0yIDJaIi8+PHBhdGggZD0iTTEzIDV2MiIvPjxwYXRoIGQ9Ik0xMyAxN3YyIi8+PHBhdGggZD0iTTEzIDExdjIiLz48L3N2Zz4=',
    iconShoppingBag: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9IiM0ODQ4NEEiIHN0cm9rZS13aWR0aD0iMS4yIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik02IDIgMyA2djE0YTIgMiAwIDAgMCAyIDJoMTRhMiAyIDAgMCAwIDItMlY2bC0zLTRaIi8+PHBhdGggZD0iTTMgNmgxOCIvPjxwYXRoIGQ9Ik0xNiAxMGE0IDQgMCAwIDEtOCAwIi8+PC9zdmc+',
    // ISSUE-105 直播订单 — Lucide tv + play shape, stroke #48484A to match amber group
    iconLiveOrder: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9IiM0ODQ4NEEiIHN0cm9rZS13aWR0aD0iMS4yIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxyZWN0IHdpZHRoPSIyMCIgaGVpZ2h0PSIxNSIgeD0iMiIgeT0iNyIgcng9IjIiLz48cG9seWxpbmUgcG9pbnRzPSIxNyAyIDEyIDcgNyAyIi8+PHBhdGggZD0ibTEwIDEyIDUgMi41LTUgMi41WiIgZmlsbD0iIzQ4NDg0QSIgc3Ryb2tlPSJub25lIi8+PC9zdmc+',
    // 我的服务 (#48484A)
    iconUserCheck: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9IiM0ODQ4NEEiIHN0cm9rZS13aWR0aD0iMS4yIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0xNiAyMXYtMmE0IDQgMCAwIDAtNC00SDZhNCA0IDAgMCAwLTQgNHYyIi8+PGNpcmNsZSBjeD0iOSIgY3k9IjciIHI9IjQiLz48cG9seWxpbmUgcG9pbnRzPSIxNiAxMSAxOCAxMyAyMiA5Ii8+PC9zdmc+',
    iconCoins: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9IiM0ODQ4NEEiIHN0cm9rZS13aWR0aD0iMS4yIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxjaXJjbGUgY3g9IjgiIGN5PSI4IiByPSI2Ii8+PHBhdGggZD0iTTE4LjA5IDEwLjM3QTYgNiAwIDEgMSAxMC4zNCAxOCIvPjxwYXRoIGQ9Ik03IDZoMXY0Ii8+PHBhdGggZD0ibTE2LjcxIDEzLjg4LjcuNzEtMi44MiAyLjgyIi8+PC9zdmc+',
    iconNotebookPen: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9IiM0ODQ4NEEiIHN0cm9rZS13aWR0aD0iMS4yIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0xMy40IDJINmEyIDIgMCAwIDAtMiAydjE2YTIgMiAwIDAgMCAyIDJoMTJhMiAyIDAgMCAwIDItMnYtNy40Ii8+PHBhdGggZD0iTTIgNmg0Ii8+PHBhdGggZD0iTTIgMTBoNCIvPjxwYXRoIGQ9Ik0yIDE0aDQiLz48cGF0aCBkPSJNMiAxOGg0Ii8+PHBhdGggZD0iTTIxLjM3OCA1LjYyNmExIDEgMCAxIDAtMy4wMDQtMy4wMDRsLTUuMDEgNS4wMTJhMiAyIDAgMCAwLS41MDYuODU0bC0uODM3IDIuODdhLjUuNSAwIDAgMCAuNjIuNjJsMi44Ny0uODM3YTIgMiAwIDAgMCAuODU0LS41MDZ6Ii8+PC9zdmc+',
    iconStore: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9IiM4Njg2OEIiIHN0cm9rZS13aWR0aD0iMS41IiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Im0yIDcgNC40MS00LjQxQTIgMiAwIDAgMSA3LjgzIDJoOC4zNGEyIDIgMCAwIDEgMS40Mi41OUwyMiA3Ii8+PHBhdGggZD0iTTQgMTJ2OGEyIDIgMCAwIDAgMiAyaDEyYTIgMiAwIDAgMCAyLTJ2LTgiLz48cGF0aCBkPSJNMTUgMjJ2LTRhMiAyIDAgMCAwLTItMmgtMmEyIDIgMCAwIDAtMiAydjQiLz48cGF0aCBkPSJNMiA3aDIwIi8+PHBhdGggZD0iTTIyIDdhNSA1IDAgMCAxLTUgNSA1IDUgMCAwIDEtNS01IDUgNSAwIDAgMS01IDUgNSA1IDAgMCAxLTUtNSIvPjwvc3ZnPg==',
    iconGem: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9IiM0ODQ4NEEiIHN0cm9rZS13aWR0aD0iMS4yIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik02IDNoMTJsNCA2LTEwIDEzTDIgOVoiLz48cGF0aCBkPSJNMTEgM2wxIDEwTDIgOSIvPjxwYXRoIGQ9Ik0xMiAxMyAyMiA5Ii8+PHBhdGggZD0ibTEyIDMgMSAxMCIvPjwvc3ZnPg==',
    iconCalendarCheckGray: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9IiM0ODQ4NEEiIHN0cm9rZS13aWR0aD0iMS4yIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik04IDJ2NCIvPjxwYXRoIGQ9Ik0xNiAydjQiLz48cmVjdCB3aWR0aD0iMTgiIGhlaWdodD0iMTgiIHg9IjMiIHk9IjQiIHJ4PSIyIi8+PHBhdGggZD0iTTMgMTBoMTgiLz48cGF0aCBkPSJtOSAxNiAyIDIgNC00Ii8+PC9zdmc+',
    // 门店中心 (#5A7362)
    iconScan: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9IiM1QTczNjIiIHN0cm9rZS13aWR0aD0iMS4yIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0zIDdWNWEyIDIgMCAwIDEgMi0yaDIiLz48cGF0aCBkPSJNMTcgM2gyYTIgMiAwIDAgMSAyIDJ2MiIvPjxwYXRoIGQ9Ik0yMSAxN3YyYTIgMiAwIDAgMS0yIDJoLTIiLz48cGF0aCBkPSJNNyAyMUg1YTIgMiAwIDAgMS0yLTJ2LTIiLz48L3N2Zz4=',
    iconCrownGreen: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9IiM1QTczNjIiIHN0cm9rZS13aWR0aD0iMS4yIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0xMS41NjIgMy4yNjZhLjUuNSAwIDAgMSAuODc2IDBMMTUuMzkgOC44N2ExIDEgMCAwIDAgMS41MTYuMjk0TDIxLjE4MyA1LjVhLjUuNSAwIDAgMSAuNzk4LjUxOWwtMi44MzQgMTAuMjQ2YTEgMSAwIDAgMS0uOTU2LjczNEg1LjgxYTEgMSAwIDAgMS0uOTU3LS43MzRMMi4wMiA2LjAyYS41LjUgMCAwIDEgLjc5OC0uNTE5bDQuMjc2IDMuNjY0YTEgMSAwIDAgMCAxLjUxNi0uMjk0eiIvPjxwYXRoIGQ9Ik01IDIxaDE0Ii8+PC9zdmc+',
    // 功能管理 (#6B5B7B)
    iconDroplets: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9IiM2QjVCN0IiIHN0cm9rZS13aWR0aD0iMS4yIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik03IDE2LjNjMi4yIDAgNC0xLjgzIDQtNC4wNSAwLTEuMTYtLjU3LTIuMjYtMS43MS0zLjE5UzcuMjkgNi43NSA3IDUuM2MtLjI5IDEuNDUtMS4xNCAyLjg0LTIuMjkgMy43NlMzIDExLjEgMyAxMi4yNWMwIDIuMjIgMS44IDQuMDUgNCA0LjA1eiIvPjxwYXRoIGQ9Ik0xMi41NiA2LjZBMTAuOTcgMTAuOTcgMCAwIDAgMTQgMy4wMmMuNSAyLjUgMiA0LjkgNCA2LjVzMyAzLjUgMyA1LjVhNi45OCA2Ljk4IDAgMCAxLTExLjkxIDQuOTciLz48L3N2Zz4=',
    iconCalendarCheck: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9IiM2QjVCN0IiIHN0cm9rZS13aWR0aD0iMS4yIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik04IDJ2NCIvPjxwYXRoIGQ9Ik0xNiAydjQiLz48cmVjdCB3aWR0aD0iMTgiIGhlaWdodD0iMTgiIHg9IjMiIHk9IjQiIHJ4PSIyIi8+PHBhdGggZD0iTTMgMTBoMTgiLz48cGF0aCBkPSJtOSAxNiAyIDIgNC00Ii8+PC9zdmc+',
    iconUnlink: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9IiM2QjVCN0IiIHN0cm9rZS13aWR0aD0iMS4yIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Im0xOC44NCAxMi4yNSAxLjcyLTEuNzFoLS4wMmE1LjAwNCA1LjAwNCAwIDAgMC0uMTItNy4wNyA1LjAwNiA1LjAwNiAwIDAgMC02Ljk1IDBsLTEuNzIgMS43MSIvPjxwYXRoIGQ9Im01LjE3IDExLjc1LTEuNzEgMS43MWE1LjAwNCA1LjAwNCAwIDAgMCAuMTIgNy4wNyA1LjAwNiA1LjAwNiAwIDAgMCA2Ljk1IDBsMS43MS0xLjcxIi8+PGxpbmUgeDE9IjgiIHgyPSI4IiB5MT0iMiIgeTI9IjUiLz48bGluZSB4MT0iMiIgeDI9IjUiIHkxPSI4IiB5Mj0iOCIvPjxsaW5lIHgxPSIxNiIgeDI9IjE2IiB5MT0iMTkiIHkyPSIyMiIvPjxsaW5lIHgxPSIxOSIgeDI9IjIyIiB5MT0iMTYiIHkyPSIxNiIvPjwvc3ZnPg==',
    iconManage: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9IiM2QjVCN0IiIHN0cm9rZS13aWR0aD0iMS4yIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0xMi4yMiAyaC0uNDRhMiAyIDAgMCAwLTIgMnYuMThhMiAyIDAgMCAxLTEgMS43M2wtLjQzLjI1YTIgMiAwIDAgMS0yIDBsLS4xNS0uMDhhMiAyIDAgMCAwLTIuNzMuNzNsLS4yMi4zOGEyIDIgMCAwIDAgLjczIDIuNzNsLjE1LjFhMiAyIDAgMCAxIDEgMS43MnYuNTFhMiAyIDAgMCAxLTEgMS43NGwtLjE1LjA5YTIgMiAwIDAgMC0uNzMgMi43M2wuMjIuMzhhMiAyIDAgMCAwIDIuNzMuNzNsLjE1LS4wOGEyIDIgMCAwIDEgMiAwbC40My4yNWEyIDIgMCAwIDEgMSAxLjczVjIwYTIgMiAwIDAgMCAyIDJoLjQ0YTIgMiAwIDAgMCAyLTJ2LS4xOGEyIDIgMCAwIDEgMS0xLjczbC40My0uMjVhMiAyIDAgMCAxIDIgMGwuMTUuMDhhMiAyIDAgMCAwIDIuNzMtLjczbC4yMi0uMzlhMiAyIDAgMCAwLS43My0yLjczbC0uMTUtLjA4YTIgMiAwIDAgMS0xLTEuNzR2LS41YTIgMiAwIDAgMSAxLTEuNzRsLjE1LS4wOWEyIDIgMCAwIDAgLjczLTIuNzNsLS4yMi0uMzhhMiAyIDAgMCAwLTIuNzMtLjczbC0uMTUuMDhhMiAyIDAgMCAxLTIgMGwtLjQzLS4yNWEyIDIgMCAwIDEtMS0xLjczVjRhMiAyIDAgMCAwLTItMnoiLz48Y2lyY2xlIGN4PSIxMiIgY3k9IjEyIiByPSIzIi8+PC9zdmc+',
    iconQrCode: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9IiM2QjVCN0IiIHN0cm9rZS13aWR0aD0iMS4yIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxyZWN0IHdpZHRoPSI1IiBoZWlnaHQ9IjUiIHg9IjMiIHk9IjMiIHJ4PSIxIi8+PHJlY3Qgd2lkdGg9IjUiIGhlaWdodD0iNSIgeD0iMTYiIHk9IjMiIHJ4PSIxIi8+PHJlY3Qgd2lkdGg9IjUiIGhlaWdodD0iNSIgeD0iMyIgeT0iMTYiIHJ4PSIxIi8+PHBhdGggZD0iTTIxIDE2aC0zYTIgMiAwIDAgMC0yIDJ2MyIvPjxwYXRoIGQ9Ik0yMSAyMXYuMDEiLz48cGF0aCBkPSJNMTIgN3YzYTIgMiAwIDAgMS0yIDJINyIvPjxwYXRoIGQ9Ik0zIDEyaC4wMSIvPjxwYXRoIGQ9Ik0xMiAzaC4wMSIvPjxwYXRoIGQ9Ik0xMiAxNnYuMDEiLz48cGF0aCBkPSJNMTYgMTJoMSIvPjxwYXRoIGQ9Ik0yMSAxMnYuMDEiLz48cGF0aCBkPSJNMTIgMjF2LTEiLz48L3N2Zz4=',
    iconActivity: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9IiM2QjVCN0IiIHN0cm9rZS13aWR0aD0iMS4yIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik02IDlINC41YTIuNSAyLjUgMCAwIDEgMC01SDYiLz48cGF0aCBkPSJNMTggOWgxLjVhMi41IDIuNSAwIDAgMCAwLTVIMTgiLz48cGF0aCBkPSJNNCAyMmgxNiIvPjxwYXRoIGQ9Ik0xMCAxNC42NlYxN2MwIC41NS0uNDcuOTgtLjk3IDEuMjFDNy44NSAxOC43NSA3IDIwLjI0IDcgMjIiLz48cGF0aCBkPSJNMTQgMTQuNjZWMTdjMCAuNTUuNDcuOTguOTcgMS4yMUMxNi4xNSAxOC43NSAxNyAyMC4yNCAxNyAyMiIvPjxwYXRoIGQ9Ik0xOCAySDZ2N2E2IDYgMCAwIDAgMTIgMFYyWiIvPjwvc3ZnPg==',
    // 通用 icons
    iconUser: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9IiNBRUFFQjIiIHN0cm9rZS13aWR0aD0iMS4yIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0xOSAyMXYtMmE0IDQgMCAwIDAtNC00SDlhNCA0IDAgMCAwLTQgNHYyIi8+PGNpcmNsZSBjeD0iMTIiIGN5PSI3IiByPSI0Ii8+PC9zdmc+',
    iconSettings: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9IiM0ODQ4NEEiIHN0cm9rZS13aWR0aD0iMS40IiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0xMi4yMiAyaC0uNDRhMiAyIDAgMCAwLTIgMnYuMThhMiAyIDAgMCAxLTEgMS43M2wtLjQzLjI1YTIgMiAwIDAgMS0yIDBsLS4xNS0uMDhhMiAyIDAgMCAwLTIuNzMuNzNsLS4yMi4zOGEyIDIgMCAwIDAgLjczIDIuNzNsLjE1LjFhMiAyIDAgMCAxIDEgMS43MnYuNTFhMiAyIDAgMCAxLTEgMS43NGwtLjE1LjA5YTIgMiAwIDAgMC0uNzMgMi43M2wuMjIuMzhhMiAyIDAgMCAwIDIuNzMuNzNsLjE1LS4wOGEyIDIgMCAwIDEgMiAwbC40My4yNWEyIDIgMCAwIDEgMSAxLjczVjIwYTIgMiAwIDAgMCAyIDJoLjQ0YTIgMiAwIDAgMCAyLTJ2LS4xOGEyIDIgMCAwIDEgMS0xLjczbC40My0uMjVhMiAyIDAgMCAxIDIgMGwuMTUuMDhhMiAyIDAgMCAwIDIuNzMtLjczbC4yMi0uMzlhMiAyIDAgMCAwLS43My0yLjczbC0uMTUtLjA4YTIgMiAwIDAgMS0xLTEuNzR2LS41YTIgMiAwIDAgMSAxLTEuNzRsLjE1LS4wOWEyIDIgMCAwIDAgLjczLTIuNzNsLS4yMi0uMzhhMiAyIDAgMCAwLTIuNzMtLjczbC0uMTUuMDhhMiAyIDAgMCAxLTIgMGwtLjQzLS4yNWEyIDIgMCAwIDEtMS0xLjczVjRhMiAyIDAgMCAwLTItMnoiLz48Y2lyY2xlIGN4PSIxMiIgY3k9IjEyIiByPSIzIi8+PC9zdmc+',
    iconMapPin: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9IiM4Njg2OEIiIHN0cm9rZS13aWR0aD0iMS41IiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0yMCAxMGMwIDQuOTkzLTUuNTM5IDEwLjE5My03LjM5OSAxMS43OTlhMSAxIDAgMCAxLTEuMjAyIDBDOS41MzkgMjAuMTkzIDQgMTQuOTkzIDQgMTBhOCA4IDAgMCAxIDE2IDAiLz48Y2lyY2xlIGN4PSIxMiIgY3k9IjEwIiByPSIzIi8+PC9zdmc+',
    // 下拉菜单 icons
    iconBell: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9IiM0ODQ4NEEiIHN0cm9rZS13aWR0aD0iMS40IiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0xMC4yNjggMjFhMiAyIDAgMCAwIDMuNDY0IDAiLz48cGF0aCBkPSJNMy4yNjIgMTUuMzI2QTEgMSAwIDAgMCA0IDE3aDE2YTEgMSAwIDAgMCAuNzQtMS42NzNDMTkuNDEgMTMuOTU2IDE4IDEyLjQ5OSAxOCA4QTYgNiAwIDAgMCA2IDhjMCA0LjQ5OS0xLjQxMSA1Ljk1Ni0yLjczOCA3LjMyNiIvPjwvc3ZnPg==',
    iconHome: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9IiM0ODQ4NEEiIHN0cm9rZS13aWR0aD0iMS40IiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0xNSAyMXYtOGExIDEgMCAwIDAtMS0xaC00YTEgMSAwIDAgMC0xIDF2OCIvPjxwYXRoIGQ9Ik0zIDEwYTIgMiAwIDAgMSAuNzA5LTEuNTI4bDctNS45OTlhMiAyIDAgMCAxIDIuNTgyIDBsNyA1Ljk5OUEyIDIgMCAwIDEgMjEgMTB2OWEyIDIgMCAwIDEtMiAySDVhMiAyIDAgMCAxLTItMnoiLz48L3N2Zz4=',
    iconUnlinkMenu: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9IiM0ODQ4NEEiIHN0cm9rZS13aWR0aD0iMS40IiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Im0xOC44NCAxMi4yNSAxLjcyLTEuNzFoLS4wMmE1LjAwNCA1LjAwNCAwIDAgMC0uMTItNy4wNyA1LjAwNiA1LjAwNiAwIDAgMC02Ljk1IDBsLTEuNzIgMS43MSIvPjxwYXRoIGQ9Im01LjE3IDExLjc1LTEuNzEgMS43MWE1LjAwNCA1LjAwNCAwIDAgMCAuMTIgNy4wNyA1LjAwNiA1LjAwNiAwIDAgMCA2Ljk1IDBsMS43MS0xLjcxIi8+PGxpbmUgeDE9IjgiIHgyPSI4IiB5MT0iMiIgeTI9IjUiLz48bGluZSB4MT0iMiIgeDI9IjUiIHkxPSI4IiB5Mj0iOCIvPjxsaW5lIHgxPSIxNiIgeDI9IjE2IiB5MT0iMTkiIHkyPSIyMiIvPjxsaW5lIHgxPSIxOSIgeDI9IjIyIiB5MT0iMTYiIHkyPSIxNiIvPjwvc3ZnPg==',
    iconFeedback: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9IiM0ODQ4NEEiIHN0cm9rZS13aWR0aD0iMS4yIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik03LjkgMjBBOSA5IDAgMSAwIDQgMTYuMUwyIDIyWiIvPjxwYXRoIGQ9Ik0xMiA4djQiLz48cGF0aCBkPSJNMTIgMTZoLjAxIi8+PC9zdmc+',
    iconDeactivate: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9IiNFNTRENDIiIHN0cm9rZS13aWR0aD0iMS40IiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0xNiAyMXYtMmE0IDQgMCAwIDAtNC00SDVhNCA0IDAgMCAwLTQgNHYyIi8+PGNpcmNsZSBjeD0iOC41IiBjeT0iNyIgcj0iNCIvPjxsaW5lIHgxPSIxOCIgeDI9IjIzIiB5MT0iMTEiIHkyPSIxMSIvPjwvc3ZnPg==',
  },

  // ===== 新增: 跳转收件地址 =====
  goAddress() {
    wx.navigateTo({
      url: '/saleAct/pages/myAddress/list',
    })
  },

  // ===== 新增: 账户失效入口 =====
  goDeactivate() {
    this.setData({ settingsOpen: false })
    if (store.data.isPendingDeactivate) {
      wx.navigateTo({ url: '/pages/personal/deactivate/pending' })
      return
    }
    wx.navigateTo({ url: '/pages/personal/deactivate/index' })
  },

  // 功能尚未开放提示
  showNotOpen() {
    wx.showToast({
      title: '功能尚未开放',
      icon: 'none'
    })
  },

  // ===== 我的导购弹窗 =====
  goMyGuide() {
    this.setData({ showMyGuidePopup: true })
  },

  onCloseMyGuidePopup() {
    this.setData({ showMyGuidePopup: false })
  },

  // ===== 新增: 设置下拉菜单切换 =====
  toggleSettings() {
    this.setData({
      settingsOpen: !this.data.settingsOpen
    })
  },

  closeSettings() {
    if (this.data.settingsOpen) {
      this.setData({ settingsOpen: false })
    }
  },

  // ===== 门店详情弹窗 =====
  openStorePopup() {
    var storeId = this.store.data.userInfo.storeId;
    if (!storeId) {
      app.myShowToast('暂无门店信息');
      return;
    }
    this.setData({ showStorePopup: true });
  },

  onCloseStorePopup() {
    this.setData({ showStorePopup: false });
  },

  // ===== 新增: 计算陪伴天数 =====
  calcCompanionDays(dateStrArg) {
    // dateStrArg: 可直接传入日期字符串（避免 _bufferSetData 延迟导致 this.data 未更新）
    var offInfo = this.data.offlineMemberInfo
    var dateStr = dateStrArg || (offInfo && offInfo.joinDateStr) || (offInfo && offInfo.registerTime) || (this.store.data.userInfo && this.store.data.userInfo.createAt) || ''
    if (dateStr) {
      var createDate = new Date(String(dateStr).replace(/-/g, '/'))
      var now = new Date()
      var days = Math.floor((now - createDate) / (1000 * 60 * 60 * 24))
      this._bufferSetData({ companionDays: days > 0 ? days : 1 })
    }
  },

  isVmcAdmin() {
    let that = this;
    let odata = {};
    odata.phone = that.store.data.userInfo.phone;
    if(odata.phone == null || odata.phone == ''){
      that._bufferSetData({
        vmcAdmin: false
      })
    }else{
      mrzzapi.vmc.isAdmin(odata).then(res => {
        if (res.code == 200) {
          that._bufferSetData({
            vmcAdmin: res.data
          })
        }
      })

    }

  },


  goUnbind() {
    wx.navigateTo({
      url: '/packagePerson/pages/unbind/index',
    })
  },

  closeUnBind() {
    this.setData({
      showUnBindPopup: false
    })
  },

  // 打开企业微信客服
  showCustomerServiceChat() {
    let that = this;
    wx.openCustomerServiceChat({
      extInfo: { url: 'https://work.weixin.qq.com/kfid/kfcef9c120ca04ca8b6' },
      corpId: 'wwc0567604d533d582',
      showMessageCard: true,
      sendMessageTitle: '账户信息',
      sendMessagePath: 'packagePerson/pages/Custom/userInfo?nickName=' + that.store.data.userInfo.nickName + '&phone=' + that.store.data.userInfo.phone + '&id=' + that.store.data.userInfo.id + '&memberCode=' + that.store.data.userInfo.memberCode,
      sendMessageImg: 'https://mmbiz.qpic.cn/mmbiz_jpg/QMbMDviasJAcLpxLQ55srVoiawtF7fZZb9AeMn9gZuFJFAH54Vpwle3lJbIZx3ViarbcFNs9hIVG4icD4CNHD6evvg/0',
      success(res) { },
      fail(res) { },
      complete(res) { },
    })
  },

  // 是否展示德州活动按钮
  isShowTexas() {
    let that = this;
    let storeId = that.store.data.userInfo.storeId;
    if (storeId != null && storeId != '') {
      if (
        storeId == '8e91afe2b80049f896c271d50bf55a3f' ||
        storeId == 'cf329e7cd8f3463c9df2ed547a923268' ||
        storeId == '8f3e1295ad104b649e3aec6bebd09eb5' ||
        storeId == 'e48ffa72de1f4858bd4b48c839552285' ||
        storeId == '8e5972cc2ea6450ea75ce7c7117a2bb9'
      ) {
        // [perf] showDZActiviy 未在WXML中使用，改为实例属性
        that._showDZActiviy = true;
      }
    }
  },

  //获取个人未读消息数量
  getUnRead() {
    let that = this;
    subapi.personal.getUnRead({}).then(function (res) {
      if (res.err == 0) {
        that._bufferSetData({
          unReadNum: res.data
        })
      }
    })
  },

  //回顶部
  goScrollTop() {
    this.setData({
      scrollTopNum: 0
    })
  },

  //获取签到是否开启
  getsignRule() {
    let that = this;
    subapi.integral.getsignRule({}).then(function (res) {
      if (res.err == 0) {
        if (res.data.list.length > 0) {
          that.store.data.signRule = res.data.list[0]
        }
      } else {
        app.myShowToast(res.msg);
      }
    })
  },

  goStoreMa() {
    let isVip = this.store.data.isVip;
    let isBan = this.store.data.isBan;
    if (!isVip || isBan) {
      wx.switchTab({ url: '/pages/home/maps' });
      return;
    }
    let _link = '/packagePerson/pages/index/index';
    wx.navigateTo({
      url: _link,
      fail() {
        wx.switchTab({
          url: _link,
        })
      }
    })
  },

  goMa() {
    let _link = '/packagePerson/pages/ma/index';
    wx.navigateTo({
      url: _link,
      fail() {
        wx.switchTab({
          url: _link,
        })
      }
    })
  },


  //获取是否已签到
  getBeSignIn() {
    let that = this;
    subapi.integral.getBeSignIn({ openid: that.store.data.openid }).then(function (res) {
      if (res.err == 0) {
        that._bufferSetData({
          isSign: res.data
        })
      } else {
        app.myShowToast(res.msg);
      }
    })
  },

  //点击签到
  goSign() {
    wx.navigateTo({
      url: '/pages/integral/signin?pageSource=WD&id=' + this.store.data.signRule.id,
    })
  },

  goBhftoba(){
    wx.navigateTo({
      url: '/saleAct/pages/bhfto/ba',
    })
  },

  goBhftoba2(){
    wx.navigateTo({
      url: '/saleAct/pages/bhfto/ba2',
    })
  },
  //获取个人信息
  getInfos() {
    let that = this;
    subapi.personal.getFansDetail({ id: that.store.data.openid }).then(function (res) {
      if (res.err == 0) {

        if (res.data) {
          res.data.signature = res.data.signature ? app.signBranch(res.data.signature, 20) : '';

          // [perf] 批量设置 store 属性，减少 OBAA 观察者触发次数
          // 先在临时变量上操作，最后一次性赋值给 store
          var ui = res.data;
          ui.headimgurl = ui.headimgurl || '';
          ui.nickName = ui.nickName ? decodeURIComponent(ui.nickName) : '';
          that.store.data.userInfo = ui;

          app.setUserPower(res.data);
          that.store.data.registerTime = moment(res.data.createAt).format('YYYY-MM');

          // [perf] 以下字段仅JS逻辑使用，不在WXML中绑定，改为实例属性
          that._powerArr = JSON.parse(JSON.stringify(that.store.data.censusPower));
          that.store.data.censusPower = [];
          let _censusPower = JSON.stringify(that.store.data.censusPower);
          if (res.data.storeAuthority == 1 && _censusPower.indexOf('门店会员') == -1) {
            that.store.data.censusPower.push({
              value: 1,
              label: '门店会员'
            })
          }
          if (res.data.middleGroundAuthority == 1 && _censusPower.indexOf('中台活动') == -1) {
            that.store.data.censusPower.push({
              value: 2,
              label: '中台活动'
            })
          }
          if (res.data.dailySales == 1 && _censusPower.indexOf('日常销售') == -1) {
            that.store.data.censusPower.push({
              value: 3,
              label: '日常销售'
            })
          }

          // [perf] 仅传入 WXML 实际使用的字段，followCount/fansCount/favoriteCount
          // 已从模板移除，改为实例属性
          that._followCount = res.data.followCount || 0;
          that._fansCount = res.data.fansCount || 0;
          that._favoriteCount = res.data.favoriteCount || 0;

          that._bufferSetData({
            integral: res.data.integral || 0,
            recordCount: res.data.recordCount || 0,
            tag: res.data.titleTag ? res.data.titleTag.name : '',
            storeQrcode: res.data.storeQrCode && res.data.storeQrCode.qrCode ? 'data:image/png;base64,' + res.data.storeQrCode.qrCode.replace(/[\r\n]/g, "") : '',
            isSkeleton: false,
            pageReady: true
          })

          // [perf] 仅JS逻辑使用的字段，改为实例属性赋值
          that._roleValue = that.store.data.userInfo.shoppingGuide ? that.store.data.siteResources.roles.find(function (item) { return item.id == that.store.data.userInfo.shoppingGuide }).value : '';
          that._powerArr = that.store.data.censusPower;
          that._isOfflineData = res.data.isOfflineData;

          that.newOrderButton(3);
          that.checkUser();
          // 计算陪伴天数
          that.calcCompanionDays();
          // that.isShowTexas();
        }
      } else {
        app.myShowToast(res.msg);
      }
    })
  },

  //修改个人信息
  goEdit() {
    wx.navigateTo({
      url: '/pages/personal/editMyInfo',
    })
  },

  // 跳转到信息补全（编辑页）
  goCompleteProfile() {
    wx.navigateTo({
      url: '/pages/personal/editMyInfo?from=profileComplete',
    })
  },

  //查看专柜会员详情
  goOfflineMember() {
    wx.navigateTo({
      url: '/packagePerson/pages/offlineMember/index/index?memberCode',
    })
  },

  //去入会（静默注册POS会员）
  async goRegisterPOS() {
    let that = this;
    let ui = that.store.data.userInfo || {};
    if (!ui.phone) {
      app.myShowToast('请先登录');
      return;
    }
    wx.showLoading({ title: '注册中...', mask: true });
    try {
      let posRes = await app.silentRegisterPOS({
        name: ui.nickName ? decodeURIComponent(ui.nickName) : '',
        gender: ui.sex ? String(ui.sex) : '0',
        mobilePhone: ui.phone,
        nickName: ui.nickName || '',
      });
      wx.hideLoading();
      if (posRes.success) {
        wx.showToast({ title: '入会成功', icon: 'success' });
        that.getMemberInfo();
      } else {
        app.myShowToast(posRes.msg || '注册失败，请稍后再试');
      }
    } catch (err) {
      wx.hideLoading();
      app.myShowToast('注册异常，请稍后再试');
    }
  },

  // 前往员工榜单
  goTrain() {
    wx.navigateTo({
      url: '/packagePerson/pages/staffLeaderboard/index',
    })
  },

  //不是Vip显示注册会员浮层
  showVip() {
    if (app.showDialog('我的导航页')) { return };
  },

  //导购核销扫码
  scanCode() {
    wx.scanCode({
      onlyFromCamera: true,
      success(res) {
        if (res.result) {
          wx.navigateTo({
            url: '/pages/integral/verification?id=' + res.result.split(',')[0] + '&type=' + res.result.split(',')[1],
          })
        } else {
          app.myShowToast('扫码失败');
        }
      }
    })
  },

  //显示门店二维码浮层
  showStoreQrPopup() {
    if (!this.data.storeQrcode) {
      app.myShowToast('暂无二维码');
    } else {
      this.setData({
        storeQrPopup: true
      })
    }
  },

  //显示门店二维码浮层
  showBaihuoLoQrPopup() {
    if (!this.data.baihuoLoQrurl) {
      app.myShowToast('该门店暂无二维码');
    } else {
      this.setData({
        BaihuoLoQrPopup: true
      })
    }
  },


  //关闭门店二维码浮层
  hideStoreQrPopup() {
    this.setData({
      storeQrPopup: false
    })
  },

  //关闭门店二维码浮层
  hideBaihuoLoQrPopup() {
    this.setData({
      BaihuoLoQrPopup: false
    })
  },

  //查看门店数据
  goStatistics() {
    if (!this.store.data.userInfo.csStore) {
      app.myShowToast('请先绑定门店');
      return
    }
    wx.navigateTo({
      url: '/packagePerson/pages/statistics/index/index',
    })
  },

  //获取新品预约、护理预约按钮  type  1 新品   2 护理   3 线下数据
  newOrderButton(type) {
    let that = this;
    subapi.subscribe.newOrderButton({ type: type }).then(function (res) {
      if (res.err == 0) {
        if (type == 1) {
          // [perf] showNewBtn/newBtnText 未在WXML中使用，改为实例属性
          that._newBtnText = (res.data.list.length > 0 && res.data.list[0].buttonName) ? res.data.list[0].buttonName : '新品预约';
          that._showNewBtn = res.data.list.length > 0 ? true : false;
          return;
        }
        if (type == 2) {
          // [perf] nurseBtnText 未在WXML中使用，改为实例属性；showNurseBtn 在WXML中使用，保留setData
          that._nurseBtnText = (res.data.list.length > 0 && res.data.list[0].buttonName) ? res.data.list[0].buttonName : '护理预约';
          that._bufferSetData({
            showNurseBtn: res.data.list.length > 0 ? true : false,
          })
          return;
        }
        if (type == 3) {
          if (res.data.list.length > 0) {
            // [perf] offlineBtnText/showOfflineBtn 未在WXML中使用，改为实例属性
            that._offlineBtnText = '会员中心';
            that._showOfflineBtn = true;
            that.getMemberInfo();
          } else {
            that._showOfflineBtn = false;
            // 线下会员功能未开启：直接结束骨架屏（ISSUE-078 第三轮）
            that._memberInfoChecked = true
            if (!that.data.memberInfoReady) {
              that.setData({ memberInfoReady: true })
            }
          }
          return
        }
      } else {
        // type==3 时 API 出错也需结束骨架屏（ISSUE-078 第三轮）
        if (type == 3) {
          that._memberInfoChecked = true
          if (!that.data.memberInfoReady) {
            that.setData({ memberInfoReady: true })
          }
        }
        app.myShowToast(res.msg)
      }
    }).catch(function () {
      // type==3 时网络异常也需结束骨架屏（ISSUE-078 第三轮）
      if (type == 3) {
        that._memberInfoChecked = true
        if (!that.data.memberInfoReady) {
          that.setData({ memberInfoReady: true })
        }
      }
    })
  },

  //获取线下会员信息
  getMemberInfo() {
    let that = this;
    let phone = that.store.data.userInfo.phone;
    if (!phone) {
      // 无手机号直接标记已就绪
      that._memberInfoChecked = true
      if (!that.data.memberInfoReady) {
        that.setData({ memberInfoReady: true })
      }
      return;
    }
    subapi.offlineMember({ mobile: phone }).then(function (res) {
      if (res.err == 0) {
        if (res.data && res.data.memberCode) {
          // [perf] showOfflineBtn 未在WXML中使用，改为实例属性
          that._showOfflineBtn = true;
          // 保存 memberFindOne 原始返回数据，用于信息完整性判断
          that._rawMemberData = res.data;
          // 判断会员信息是否不完整（同时参考小程序端 userInfo，避免 POS 同步延迟导致误判）
          var ui = that.store.data.userInfo || {}
          var nameIncomplete = !res.data.name || /^珍粉/.test(res.data.name);
          var birthIncomplete = (!res.data.birthYear || !res.data.birthDay) && !ui.birthday;
          var genderIncomplete = (!res.data.gender || res.data.gender === '0' || res.data.gender === 0) && (!ui.sex || ui.sex === 0);
          that._memberInfoChecked = true
          that._bufferSetData({
            memberInfoReady: true,
            profileIncomplete: nameIncomplete || birthIncomplete || genderIncomplete,
            offlineMemberInfo: {
              name: res.data.name,
              totalPoint: res.data.totalPoint || 0,
              levelName: res.data.levelName || '',
              levelCode: res.data.levelCode != null ? String(res.data.levelCode) : '',
              memberCode: res.data.memberCode,
              totalSaleAmount: res.data.totalSaleAmount || '0',
              isMaxLevel: false,
              nextLevelName: '',
              nextLevelDiff: '',
              grade: 1,
              joinDateStr: res.data.joinDateStr || '',
              registerTime: res.data.registerTime || res.data.createTime || res.data.registDate || '',
            }
          })
          // 使用会员入会日期重算陪伴天数（直传参数，避免 _bufferSetData 延迟）
          that.calcCompanionDays(res.data.joinDateStr || res.data.registerTime || '')
          // 自动绑定门店（拆分为独立方法，含防重入 + 完整字段同步）
          that.tryAutoBindStore(res.data)
          // 获取等级详情（距下一阶段积分）
          mrzzapi.posProxy.levelInfo({ memberCode: res.data.memberCode }).then(function(levelRes){
            if (levelRes.err == 0 && levelRes.data) {
              const ld = levelRes.data
              const isSameLevel = ld.curLevelCode === ld.nextLevelCode
              that._bufferSetData({
                'offlineMemberInfo.isMaxLevel': isSameLevel,
                'offlineMemberInfo.nextLevelName': (!isSameLevel && ld.nextLevelName) ? ld.nextLevelName : '',
                'offlineMemberInfo.nextLevelDiff': ld.nextLevelDiff || '',
              })
            }
          })
        } else {
          // 接口成功但无 memberCode（非会员）：结束骨架屏
          that._memberInfoChecked = true
          if (!that.data.memberInfoReady) {
            that.setData({ memberInfoReady: true })
          }
        }
      } else {
        // 接口返回 err != 0：结束骨架屏
        that._memberInfoChecked = true
        if (!that.data.memberInfoReady) {
          that.setData({ memberInfoReady: true })
        }
        app.myShowToast(res.msg)
      }
    }).catch(function () {
      // 网络异常：结束骨架屏
      that._memberInfoChecked = true
      if (!that.data.memberInfoReady) {
        that.setData({ memberInfoReady: true })
      }
    })
  },

  /**
   * 自动绑定门店（POS会员柜台编码 → 补充 storeId/省市区）
   * offlineStoreName 已由 Java 后端写入 userInfo，此处仅做绑定同步
   */
  tryAutoBindStore(memberData) {
    var that = this;
    if (that.data._autoBindTriggered) return;
    var counterCode = memberData.belongCounterCode || memberData.openCardCounterCode || '';
    if (!counterCode) return;

    that.data._autoBindTriggered = true;
    mrzzapi.fans.autoBindStoreByCounter({
      counterCode: counterCode,
      openid: that.store.data.openid
    }).then(function(bindRes) {
      if (bindRes.code == 1 && bindRes.data) {
        that.store.data.userInfo.storeId = bindRes.data.storeId;
        if (bindRes.data.storeProvince) that.store.data.userInfo.storeProvince = bindRes.data.storeProvince;
        if (bindRes.data.storeCity) that.store.data.userInfo.storeCity = bindRes.data.storeCity;
        if (bindRes.data.storeArea) that.store.data.userInfo.storeArea = bindRes.data.storeArea;
        that._bufferSetData({});
      }
    }).catch(function(err) {
      console.warn('[autoBindStore] 绑定接口失败:', err);
      that.data._autoBindTriggered = false;
    })
  },

  // member-card 组件等级加载完成回调
  onMemberLevelLoaded(e) {
    var detail = e.detail || {}
    this._bufferSetData({
      'offlineMemberInfo.isMaxLevel': detail.isMaxLevel || false,
      'offlineMemberInfo.grade': detail.grade || 1,
    })
  },

  // 获取618活动二维码
  get618Qrcode() {
    let that = this;
    if (that.store.data.isGuide) {
      let openid = wx.getStorageSync('openid');
      let storeid = that.store.data.userInfo.storeId ? that.store.data.userInfo.storeId : '';
      let odata = {
        baopenid: openid,
        belongstoreid: storeid,
      }
      mrzzapi.fans.getQrUrl(odata).then(res => {
        if (res.code == 200 && res.data != null) {
          // [perf] isShowbaihuoLo 未在WXML中使用，改为实例属性
          that._isShowbaihuoLo = true;
          that._bufferSetData({
            baihuoLoQrurl: res.data.qrcode
          })
        }
      })
    }
  },
  //是否是开单助手会员
  isCRMMember() {
    let that = this;
    let obj = {}
    obj.phone = that.store.data.userInfo.phone;
    if(obj.phone == null || obj.phone == ''){
      // [perf] showCSMemberBtn 未在WXML中使用，改为实例属性
      that._showCSMemberBtn = false;
    }else{
      mrzzapi.crm.isMember(obj).then(function (res) {
        if (res.code == 200) {
          that._showCSMemberBtn = res.data.isMember;
        } else {
          app.myShowToast('获取会员资料失败');
        }
      })
    }

  },
  // 获取用户角色信息（管理侧）
  getFansRoleByPhone() {
    let that = this
    let phone = that.store.data.userInfo.phone
    if (phone != null && phone != '') {
      let odata = {
        phone: phone
      }
      mrzzapi.fans.getFansRoleByPhone(odata).then(res => {
        if (res.code == 200) {
          let dataLength = res.data.total
          if (dataLength > 0) {
            that._bufferSetData({
              isHavingManager: true
            })

          }
        }
      })
    }
  },

  showTest() {
    let that = this
    let phone = that.store.data.userInfo.phone
    if (phone == '13821610652') {
      that._test = true
    }
  },
  //临时匹配数据看板权限用户
  checkUser() {
    let arr = this.store.data.siteResources.storeDataPowerList;
    // [perf] isTestUser 未在WXML中使用，改为实例属性
    this._isTestUser = arr.includes(this.store.data.userInfo.phone);
  },

  // 公众号会员解绑管理权限
  //
  // [perf] 简化: 默认值 false 在 data 初始化中已设置,
  //   只在检测到权限时才需要 setData(true)，减少无效 setData 调用
  getIsMaUnbindOfficialMember() {
    let that = this;
    if (that.store.data.userInfo.phone != null && that.store.data.userInfo.phone != '') {
      let odata = {
        phone: that.store.data.userInfo.phone
      }
      mrzzapi.unbindOfficialMember.isMaExistRecord(odata).then(res => {
        that._bufferSetData({
          isManagerOfficialBHMember: !!(res.code == 200 && res.data != null)
        })
      })
    }
  },

  // 公众号会员解绑-是否存在公众号会员绑定
  //
  // [perf] 简化: 无手机号时默认 isRegisterOfficialBHMember=false 已在 data 中初始化,
  //   无需额外 _bufferSetData
  getUnbindOfficialMember() {
    let that = this;
    if (that.store.data.userInfo.phone != null && that.store.data.userInfo.phone != '') {
      let odata = {
        phone: that.store.data.userInfo.phone
      }
      mrzzapi.unbindOfficialMember.isExistRecord(odata).then(res => {
        if (res.code == 200 && res.data != null) {
          let RegisterOfficialBHMemberInfo = that.data.RegisterOfficialBHMemberInfo;
          RegisterOfficialBHMemberInfo.id = res.data;
          that._bufferSetData({
            isRegisterOfficialBHMember: true,
            RegisterOfficialBHMemberInfo: RegisterOfficialBHMemberInfo
          })
        } else {
          that._bufferSetData({
            isRegisterOfficialBHMember: false
          })
        }
      })
    }
  },

  // 展示公众号会员信息
  showUnBind(){
    let that = this;
    if (that.data.RegisterOfficialBHMemberInfo.id == '') {
      app.myShowToast('暂无公众号会员信息');
      return
    }
    let odata = {
      id: that.data.RegisterOfficialBHMemberInfo.id
    }
    mrzzapi.unbindOfficialMember.recordDetail(odata).then(res => {
      if (res.code == 200) {
        let RegisterOfficialBHMemberInfo = that.data.RegisterOfficialBHMemberInfo;
        RegisterOfficialBHMemberInfo.nickName = res.data.wx_nick;
        RegisterOfficialBHMemberInfo.headimgurl = res.data.wx_headimgurl;
        RegisterOfficialBHMemberInfo.memberCode = res.data.member_code;
        RegisterOfficialBHMemberInfo.registerTime = res.data.create_time;
        RegisterOfficialBHMemberInfo.phone = res.data.phone;
        that.setData({
          showUnBindPopup: true,
          settingsOpen: false,
          RegisterOfficialBHMemberInfo: RegisterOfficialBHMemberInfo
        })
      } else {
        app.myShowToast(res.msg);
      }
    })
  },

  // 公众号会员解绑
  unbindOfficialMember() {
    let that = this;
    let odata = {
      id: that.data.RegisterOfficialBHMemberInfo.id,
      phone: that.data.RegisterOfficialBHMemberInfo.phone,
      member_code: that.data.RegisterOfficialBHMemberInfo.memberCode
    }
    mrzzapi.unbindOfficialMember.upBindMember(odata).then(res => {
      if (res.code == 200) {
        app.myShowToast('解绑成功');
        let RegisterOfficialBHMemberInfo = {
          id: '',
          nickName: '',
          phone: '',
          registerTime: '',
          memberCode: '',
          headimgurl: '',
        }
        that.setData({
          showUnBindPopup: false,
          RegisterOfficialBHMemberInfo: RegisterOfficialBHMemberInfo
        })
        that.getUnbindOfficialMember();
      } else {
        app.myShowToast(res.msg);
        that.setData({
          showUnBindPopup: false
        })
      }
    })
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function () {
    let that = this;
    that.setData({
      platform: {
        isIos: that.store.data.isIos
      }
    })
  },

  /**
   * 生命周期函数--监听页面显示
   *
   * [perf] 优化 setData 调用频率:
   * - 第一批: 核心数据（getInfos 内部已合并 setData）
   * - newOrderButton(1) 已改为实例属性赋值，不再触发 setData
   * - 第二批 (300ms延迟): 次要数据，多数已改为实例属性赋值
   */
  onShow: function () {
    let that = this;
    if (typeof this.getTabBar === 'function' && this.getTabBar()) {
      this.getTabBar().setData({ selected: 4 })
    }
    if (!that._bufferSetData) installBufferedSetData(that);

    // [perf] 初始化实例属性（非WXML绑定变量）
    that._followCount = 0;
    that._fansCount = 0;
    that._favoriteCount = 0;
    that._newBtnText = '';
    that._showNewBtn = false;
    that._nurseBtnText = '';
    that._showCSMemberBtn = false;
    that._offlineBtnText = '';
    that._showOfflineBtn = false;
    that._roleValue = '';
    that._powerArr = [];
    that._isOfflineData = 2;
    that._isTestUser = false;

    // memberInfoReady 策略（ISSUE-078 第三轮）：
    //   - 已有 offlineMemberInfo 缓存（子页返回）→ true，直接渲染最终态
    //   - 已查过会员信息（上次结果是非会员）→ true，不重显骨架屏
    //   - 其余情况（冷启动 / 已登录但未查完会员）→ false，显示骨架屏
    if (that.data.offlineMemberInfo) {
      // 已有缓存数据（会员），保持最终态
    } else if (that._memberInfoChecked) {
      // 已查过会员信息（上次结果是非会员），不再显示骨架屏
    } else {
      that.setData({ memberInfoReady: false })
    }

    app.checkLogin(function () {
      // 第一批: 核心数据
      that.getInfos();
      that.getBeSignIn();
      that.getsignRule();
      that.getUnRead();
      that.newOrderButton(1);
      that.newOrderButton(2);
      // 第二批: 延迟加载次要数据，避免 setData 频率过高
      setTimeout(function () {
        that.get618Qrcode();
        that.getFansRoleByPhone();
        that.showTest();
        that.isCRMMember();
        that.getUnbindOfficialMember()
        that.getIsMaUnbindOfficialMember()
        that.isVmcAdmin();
        that.checkVmcSessionCode();
        that.checkPhone();
        that.checkPhone2();
      }, 300)
    })
  },

    checkPhone() {
      let that = this;
      let odata = {}
      if (that.store.data.userInfo.phone) {
        // 已注册
        odata.phone = that.store.data.userInfo.phone
      } else {

        return;
      }

      // 查询手机号是否有权限
      mrzzapi.bhfto.checkPhone(odata).then(res => {
        if (res.code == 200) {
          // [perf] isBhFto 未在WXML中使用，改为实例属性
          that._isBhFto = !!res.data;
        }
      })
    },
    checkPhone2() {
      let that = this;
      let odata = {}
      if (that.store.data.userInfo.phone) {
        // 已注册
        odata.phone = that.store.data.userInfo.phone
      } else {
        return;
      }
      // 查询手机号是否有权限
      mrzzapi.bhftsignin.checkAdministratorPhone(odata).then(res => {
        if (res.code == 200) {
          that._bufferSetData({
            isBhFtSignin: res.data.status == 'ok'
          })
        }
      })
    },
  goVmcAdmin() {
    wx.navigateTo({
      url: '/packagePerson/pages/vmc/admin',
    })
  },



  goVmcCode() {
    wx.navigateTo({
      url: '/packagePerson/pages/vmc/index?id=1',
    })
  },

  goBhftSignin(){
    wx.navigateTo({
      url: '/saleAct/pages/bhftsignin/adminmain',
    })
  },

  goMyNotice(){
    wx.navigateTo({
      url: '/pages/personal/myNotice',
    })
  },

  checkVmcSessionCode() {
    let that = this;
    let odata = {};
    odata.openid = that.store.data.openid;
    mrzzapi.vmc.isExistVmcRecord(odata).then(res => {
      if (res.code == 200) {
        that._bufferSetData({
          isVmcCode: res.data
        })
      }
    })
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function () {

  }
})
