import mrzzapiCM from './mrzzapiCommon'
import mrzzapi_z from './mrzzapi_z'

const mrzzapi = {
  ...mrzzapi_z
}

mrzzapi.serverURL = mrzzapiCM.serverURL

mrzzapi.user = {
  login: function(params) {
    return mrzzapiCM.login(params)
  },
  getuserinfo: function(params) {
    return mrzzapiCM.getAjax('post', 'user/getDetailInfo', params)
  },
  logout: function(params) {
    return new Promise(function(resolve, reject) {
      return resolve({ err: 0 })
    })
  }
}

mrzzapi.vm = null
mrzzapi.setVM = function(vm) {
  mrzzapi.vm = vm
  window.tvm = vm
}

mrzzapi.mrzzapiCM = mrzzapiCM

// 秉坤数据看板
mrzzapi.bingkunDashboard = {
  // 图表聚合接口
  overview: (params) => mrzzapiCM.getAjax('post', '/bingkun_dashboard/overview', params),
  salesTrend: (params) => mrzzapiCM.getAjax('post', '/bingkun_dashboard/salesTrend', params),
  docTypeDistribution: (params) => mrzzapiCM.getAjax('post', '/bingkun_dashboard/docTypeDistribution', params),
  storeRanking: (params) => mrzzapiCM.getAjax('post', '/bingkun_dashboard/storeRanking', params),
  memberGrowth: (params) => mrzzapiCM.getAjax('post', '/bingkun_dashboard/memberGrowth', params),
  memberSegment: (params) => mrzzapiCM.getAjax('post', '/bingkun_dashboard/memberSegment', params),
  pointsFlow: (params) => mrzzapiCM.getAjax('post', '/bingkun_dashboard/pointsFlow', params),
  productRanking: (params) => mrzzapiCM.getAjax('post', '/bingkun_dashboard/productRanking', params),
  // 钻取明细接口
  salesDetail: (params) => mrzzapiCM.getAjax('post', '/bingkun_dashboard/salesDetail', params),
  memberList: (params) => mrzzapiCM.getAjax('post', '/bingkun_dashboard/memberList', params),
  pointDetail: (params) => mrzzapiCM.getAjax('post', '/bingkun_dashboard/pointDetail', params),
  storeDetail: (params) => mrzzapiCM.getAjax('post', '/bingkun_dashboard/storeDetail', params),
  // 导出接口
  exportOverview: (params) => mrzzapiCM.getAjax('post', '/bingkun_dashboard/exportOverview', params, 'blob'),
  exportSales: (params) => mrzzapiCM.getAjax('post', '/bingkun_dashboard/exportSales', params, 'blob'),
  exportMembers: (params) => mrzzapiCM.getAjax('post', '/bingkun_dashboard/exportMembers', params, 'blob'),
  exportStores: (params) => mrzzapiCM.getAjax('post', '/bingkun_dashboard/exportStores', params, 'blob')
}

// 秉坤数据看板 V2
mrzzapi.bingkunDashboardV2 = {
  // A. 总览
  overview: (params) => mrzzapiCM.getAjax('post', '/bingkun_dashboard_v2/overview', params),
  topRankings: (params) => mrzzapiCM.getAjax('post', '/bingkun_dashboard_v2/topRankings', params),
  docTypeDistribution: (params) => mrzzapiCM.getAjax('post', '/bingkun_dashboard_v2/docTypeDistribution', params),
  aiOverviewInsight: (params) => mrzzapiCM.getAjax('post', '/bingkun_dashboard_v2/aiOverviewInsight', params),
  // B. 销售
  salesOverview: (params) => mrzzapiCM.getAjax('post', '/bingkun_dashboard_v2/salesOverview', params),
  salesTrend: (params) => mrzzapiCM.getAjax('post', '/bingkun_dashboard_v2/salesTrend', params),
  docTypeTrend: (params) => mrzzapiCM.getAjax('post', '/bingkun_dashboard_v2/docTypeTrend', params),
  unitPriceAnalysis: (params) => mrzzapiCM.getAjax('post', '/bingkun_dashboard_v2/unitPriceAnalysis', params),
  // C. 产品
  productOverview: (params) => mrzzapiCM.getAjax('post', '/bingkun_dashboard_v2/productOverview', params),
  productRanking: (params) => mrzzapiCM.getAjax('post', '/bingkun_dashboard_v2/productRanking', params),
  productCategoryDistribution: (params) => mrzzapiCM.getAjax('post', '/bingkun_dashboard_v2/productCategoryDistribution', params),
  productABC: (params) => mrzzapiCM.getAjax('post', '/bingkun_dashboard_v2/productABC', params),
  productMixByStore: (params) => mrzzapiCM.getAjax('post', '/bingkun_dashboard_v2/productMixByStore', params),
  aiProductInsight: (params) => mrzzapiCM.getAjax('post', '/bingkun_dashboard_v2/aiProductInsight', params),
  // D. 导购
  baOverview: (params) => mrzzapiCM.getAjax('post', '/bingkun_dashboard_v2/baOverview', params),
  baRanking: (params) => mrzzapiCM.getAjax('post', '/bingkun_dashboard_v2/baRanking', params),
  baTrend: (params) => mrzzapiCM.getAjax('post', '/bingkun_dashboard_v2/baTrend', params),
  baStoreMatrix: (params) => mrzzapiCM.getAjax('post', '/bingkun_dashboard_v2/baStoreMatrix', params),
  baMemberAttribution: (params) => mrzzapiCM.getAjax('post', '/bingkun_dashboard_v2/baMemberAttribution', params),
  aiBaInsight: (params) => mrzzapiCM.getAjax('post', '/bingkun_dashboard_v2/aiBaInsight', params),
  // E. 会员（增强）
  memberOverview: (params) => mrzzapiCM.getAjax('post', '/bingkun_dashboard_v2/memberOverview', params),
  memberRFM: (params) => mrzzapiCM.getAjax('post', '/bingkun_dashboard_v2/memberRFM', params),
  couponAnalysis: (params) => mrzzapiCM.getAjax('post', '/bingkun_dashboard_v2/couponAnalysis', params),
  consumptionPatterns: (params) => mrzzapiCM.getAjax('post', '/bingkun_dashboard_v2/consumptionPatterns', params),
  aiMemberInsight: (params) => mrzzapiCM.getAjax('post', '/bingkun_dashboard_v2/aiMemberInsight', params),
  // F. 门店（增强）
  storeTrend: (params) => mrzzapiCM.getAjax('post', '/bingkun_dashboard_v2/storeTrend', params),
  geoDistribution: (params) => mrzzapiCM.getAjax('post', '/bingkun_dashboard_v2/geoDistribution', params),
  // G. 退货
  returnOverview: (params) => mrzzapiCM.getAjax('post', '/bingkun_dashboard_v2/returnOverview', params),
  returnTrend: (params) => mrzzapiCM.getAjax('post', '/bingkun_dashboard_v2/returnTrend', params),
  returnByProduct: (params) => mrzzapiCM.getAjax('post', '/bingkun_dashboard_v2/returnByProduct', params),
  returnByStore: (params) => mrzzapiCM.getAjax('post', '/bingkun_dashboard_v2/returnByStore', params),
  returnByBA: (params) => mrzzapiCM.getAjax('post', '/bingkun_dashboard_v2/returnByBA', params),
  returnDetail: (params) => mrzzapiCM.getAjax('post', '/bingkun_dashboard_v2/returnDetail', params),
  aiReturnInsight: (params) => mrzzapiCM.getAjax('post', '/bingkun_dashboard_v2/aiReturnInsight', params)
}

// 秉坤同步管理
mrzzapi.syncManage = {
  overview: (params) => mrzzapiCM.getAjax('post', 'store_consumer.sync_manage/overview', params),
  batchList: (params) => mrzzapiCM.getAjax('post', 'store_consumer.sync_manage/batchList', params),
  batchDetail: (params) => mrzzapiCM.getAjax('post', 'store_consumer.sync_manage/batchDetail', params),
  storeHistory: (params) => mrzzapiCM.getAjax('post', 'store_consumer.sync_manage/storeHistory', params),
  statistics: (params) => mrzzapiCM.getAjax('post', 'store_consumer.sync_manage/statistics', params),
  dataQuality: (params) => mrzzapiCM.getAjax('post', 'store_consumer.sync_manage/dataQuality', params),
  errorLogs: (params) => mrzzapiCM.getAjax('post', 'store_consumer.sync_manage/errorLogs', params)
}

// 秉坤同步任务
mrzzapi.syncTask = {
  start: (params) => mrzzapiCM.getAjax('post', 'store_consumer.sync_task/startSync', params),
  progress: (params) => mrzzapiCM.getAjax('post', 'store_consumer.sync_task/getSyncProgress', params),
  cancel: (params) => mrzzapiCM.getAjax('post', 'store_consumer.sync_task/cancelSync', params),
  resume: (params) => mrzzapiCM.getAjax('post', 'store_consumer.sync_task/resumeSync', params),
  lastSync: (params) => mrzzapiCM.getAjax('post', 'store_consumer.sync_task/getLastSync', params)
}

// 标签人群（PHP 后端）
mrzzapi.fansTagCrowd = {
  getList: (params) => mrzzapiCM.getAjax('post', 'store_consumer.fans_tag_crowd/getList', params),
  delTag: (params) => mrzzapiCM.getAjax('post', 'store_consumer.fans_tag_crowd/delTag', params)
}

// 礼品配置（PHP 后端）
mrzzapi.giftConfig = {
  getPageList: (params) => mrzzapiCM.getAjax('post', 'gift_config/getPageList', params),
  addOrUp: (params) => mrzzapiCM.getAjax('post', 'gift_config/addOrUp', params),
  getDetail: (params) => mrzzapiCM.getAjax('post', 'gift_config/getDetail', params),
  getDistinctActivities: (params) => mrzzapiCM.getAjax('post', 'gift_config/getDistinctActivities', params),
  delete: (params) => mrzzapiCM.getAjax('post', 'gift_config/delete', params),
  setStatus: (params) => mrzzapiCM.getAjax('post', 'gift_config/setStatus', params),
  selectList: (params) => mrzzapiCM.getAjax('post', 'gift_config/selectList', params)
}

// POS兑换记录
mrzzapi.posExchangeRecord = {
  getPageList: (params) => mrzzapiCM.getAjax('post', 'gift_config/posExchangeList', params),
  getBatchDetail: (params) => mrzzapiCM.getAjax('post', 'gift_config/posExchangeBatchDetail', params)
}

// 礼品关联活动（独立表管理）
mrzzapi.giftRelationActivity = {
  get: (params) => mrzzapiCM.getAjax('post', 'gift_relation_activity/get', params),
  save: (params) => mrzzapiCM.getAjax('post', 'gift_relation_activity/save', params),
  batchGet: (params) => mrzzapiCM.getAjax('post', 'gift_relation_activity/batchGet', params)
}

// 秉坤门店管理（PHP 后端替换 Java 接口）
mrzzapi.bingkunStore = {
  list: (params) => mrzzapiCM.getAjax('post', 'bingkun_store/list', params),
  offlineData: (params) => mrzzapiCM.getAjax('post', 'bingkun_store/offlineData', params),
  export: (params) => mrzzapiCM.getAjax('post', 'bingkun_store/export', params, 'blob'),
  exportOffline: (params) => mrzzapiCM.getAjax('post', 'bingkun_store/exportOffline', params, 'blob'),
  syncOrg: (params) => mrzzapiCM.getAjax('post', 'bingkun_store/syncOrg', params)
}

// 秉坤会员管理（PHP 后端替换 Java 接口）
mrzzapi.bingkunMember = {
  list: (params) => mrzzapiCM.getAjax('post', 'bingkun_member/list', params),
  purchaseList: (params) => mrzzapiCM.getAjax('post', 'bingkun_member/purchaseList', params),
  pointList: (params) => mrzzapiCM.getAjax('post', 'bingkun_member/pointList', params),
  exchangeList: (params) => mrzzapiCM.getAjax('post', 'bingkun_member/exchangeList', params),
  profile: (params) => mrzzapiCM.getAjax('post', 'bingkun_member/profile', params),
  exportList: (params) => mrzzapiCM.getAjax('post', 'bingkun_member/exportList', params, 'blob'),
  exportPurchase: (params) => mrzzapiCM.getAjax('post', 'bingkun_member/exportPurchase', params, 'blob'),
  exportPoint: (params) => mrzzapiCM.getAjax('post', 'bingkun_member/exportPoint', params, 'blob'),
  exportExchange: (params) => mrzzapiCM.getAjax('post', 'bingkun_member/exportExchange', params, 'blob'),
  searchStores: (params) => mrzzapiCM.getAjax('post', 'bingkun_member/searchStores', params),
  changeStore: (params) => mrzzapiCM.getAjax('post', 'bingkun_member/changeStore', params)
}

// 秉坤销量管理（PHP 后端替换 Java 接口）
mrzzapi.bingkunSales = {
  storeList: (params) => mrzzapiCM.getAjax('post', 'bingkun_sales/storeList', params),
  export: (params) => mrzzapiCM.getAjax('post', 'bingkun_sales/export', params, 'blob')
}

// 秉坤公共接口
mrzzapi.bingkunCommon = {
  orgTree: (params) => mrzzapiCM.getAjax('post', 'bingkun_common/orgTree', params),
  levelOptions: (params) => mrzzapiCM.getAjax('post', 'bingkun_common/levelOptions', params)
}

// 秉坤产品管理
mrzzapi.bingkunProduct = {
  extract: (params) => mrzzapiCM.getAjax('post', 'bingkun_product/extract', params),
  list: (params) => mrzzapiCM.getAjax('post', 'bingkun_product/list', params),
  detail: (params) => mrzzapiCM.getAjax('get', 'bingkun_product/detail', params),
  update: (params) => mrzzapiCM.getAjax('post', 'bingkun_product/update', params),
  batchUpdate: (params) => mrzzapiCM.getAjax('post', 'bingkun_product/batchUpdate', params),
  delete: (params) => mrzzapiCM.getAjax('post', 'bingkun_product/delete', params)
}

// 秉坤产品分组管理
mrzzapi.bingkunProductGroup = {
  list: (params) => mrzzapiCM.getAjax('post', 'bingkun_product_group/list', params),
  addOrUpdate: (params) => mrzzapiCM.getAjax('post', 'bingkun_product_group/addOrUpdate', params),
  delete: (params) => mrzzapiCM.getAjax('post', 'bingkun_product_group/delete', params),
  detail: (params) => mrzzapiCM.getAjax('get', 'bingkun_product_group/detail', params),
  bindProducts: (params) => mrzzapiCM.getAjax('post', 'bingkun_product_group/bindProducts', params),
  unbindProducts: (params) => mrzzapiCM.getAjax('post', 'bingkun_product_group/unbindProducts', params),
  allList: (params) => mrzzapiCM.getAjax('get', 'bingkun_product_group/allList', params)
}

// 门店转移
mrzzapi.storeTransfer = {
  searchStore: (params) => mrzzapiCM.getAjax('post', 'store_transfer/searchStore', params),
  lookupPosByCode: (params) => mrzzapiCM.getAjax('post', 'store_transfer/lookupPosByCode', params), // ISSUE-152: blur 失焦查 POS 真名 + 重复校验
  previewCrowd: (params) => mrzzapiCM.getAjax('post', 'store_transfer/previewCrowd', params),
  uploadPhones: (params) => {
    const token = document.cookie.replace(/(?:(?:^|.*;\s*)Mrzz-Token\s*=\s*([^;]*).*$)|^.*$/, '$1')
    return mrzzapiCM.ajax({
      method: 'post',
      url: 'store_transfer/uploadPhones',
      data: params,
      headers: { 'Token': token, 'Content-Type': 'multipart/form-data' }
    }).then(res => res.data)
  },
  createAndExecute: (params) => mrzzapiCM.getAjax('post', 'store_transfer/createAndExecute', params),
  list: (params) => mrzzapiCM.getAjax('post', 'store_transfer/list', params),
  detail: (params) => mrzzapiCM.getAjax('post', 'store_transfer/detail', params),
  progress: (params) => mrzzapiCM.getAjax('post', 'store_transfer/progress', params),
  retryFailed: (params) => mrzzapiCM.getAjax('post', 'store_transfer/retryFailed', params),
  exportDetail: (params) => mrzzapiCM.getAjax('post', 'store_transfer/exportDetail', params, 'blob'),
  downloadTemplate: () => mrzzapiCM.getAjax('post', 'store_transfer/downloadTemplate', {}, 'blob')
}

// 门店导出（PHP 替代 Java）
mrzzapi.storeExport = {
  exportStore: (params) => mrzzapiCM.getAjax('post', 'store_export/exportStore', params, 'blob')
}

// 站内信批量发送任务
mrzzapi.inboxSend = {
  searchTargetUser: (params) => mrzzapiCM.getAjax('post', 'inbox_send_task/searchTargetUser', params),
  previewTarget: (params) => mrzzapiCM.getAjax('post', 'inbox_send_task/previewTarget', params),
  createTask: (params) => mrzzapiCM.getAjax('post', 'inbox_send_task/createTask', params),
  getPageList: (params) => mrzzapiCM.getAjax('post', 'inbox_send_task/getPageList', params),
  getDetail: (params) => mrzzapiCM.getAjax('get', 'inbox_send_task/getDetail', params),
  getProgress: (params) => mrzzapiCM.getAjax('get', 'inbox_send_task/getProgress', params),
  recall: (params) => mrzzapiCM.getAjax('post', 'inbox_send_task/recall', params),
  retryFailed: (params) => mrzzapiCM.getAjax('post', 'inbox_send_task/retryFailed', params),
  uploadPhones: (formData) => {
    const token = document.cookie.replace(/(?:(?:^|.*;\s*)Mrzz-Token\s*=\s*([^;]*).*$)|^.*$/, '$1')
    return mrzzapiCM.ajax({
      method: 'post',
      url: 'inbox_send_task/uploadPhones',
      data: formData,
      headers: { 'Token': token, 'Content-Type': 'multipart/form-data' }
    }).then(res => res.data)
  },
  downloadTemplate: () => mrzzapiCM.getAjax('get', 'inbox_send_task/downloadTemplate', {}, 'blob')
}

// 礼品手动发放任务（对称 inboxSend，差异：携带 gift_id + send_notice）
mrzzapi.giftSend = {
  searchTargetUser: (params) => mrzzapiCM.getAjax('post', 'gift_send_task/searchTargetUser', params),
  previewTarget: (params) => mrzzapiCM.getAjax('post', 'gift_send_task/previewTarget', params),
  createTask: (params) => mrzzapiCM.getAjax('post', 'gift_send_task/createTask', params),
  getPageList: (params) => mrzzapiCM.getAjax('post', 'gift_send_task/getPageList', params),
  getDetail: (params) => mrzzapiCM.getAjax('get', 'gift_send_task/getDetail', params),
  getProgress: (params) => mrzzapiCM.getAjax('get', 'gift_send_task/getProgress', params),
  recall: (params) => mrzzapiCM.getAjax('post', 'gift_send_task/recall', params),
  retryFailed: (params) => mrzzapiCM.getAjax('post', 'gift_send_task/retryFailed', params),
  uploadPhones: (formData) => {
    const token = document.cookie.replace(/(?:(?:^|.*;\s*)Mrzz-Token\s*=\s*([^;]*).*$)|^.*$/, '$1')
    return mrzzapiCM.ajax({
      method: 'post',
      url: 'gift_send_task/uploadPhones',
      data: formData,
      headers: { 'Token': token, 'Content-Type': 'multipart/form-data' }
    }).then(res => res.data)
  },
  downloadTemplate: () => mrzzapiCM.getAjax('get', 'gift_send_task/downloadTemplate', {}, 'blob')
}

// 会员权益管理
mrzzapi.memberBenefit = {
  list: (params) => mrzzapiCM.getAjax('get', 'member_benefit/index', params),
  add: (params) => mrzzapiCM.getAjax('post', 'member_benefit/add', params),
  edit: (params) => mrzzapiCM.getAjax('post', 'member_benefit/edit', params),
  del: (params) => mrzzapiCM.getAjax('post', 'member_benefit/del', params),
  multi: (params) => mrzzapiCM.getAjax('post', 'member_benefit/multi', params),
  levelList: (params) => mrzzapiCM.getAjax('get', 'member_benefit/levelList', params)
}

// 会员政策开关
mrzzapi.memberPolicy = {
  getTree: (params) => mrzzapiCM.getAjax('post', 'member_policy/getTree', params),
  toggleVisible: (params) => mrzzapiCM.getAjax('post', 'member_policy/toggleVisible', params)
}

// 中奖记录（PHP 替代 Java，分页 + qrCode 一次返回 + 门店修复）
mrzzapi.awardedRecord = {
  selectPageList: (params) => mrzzapiCM.getAjax('post', 'zfs/awarded_record_api/selectPageList', params),
  getQrCode: (params) => mrzzapiCM.getAjax('get', 'zfs/awarded_record_api/getQrCode', params),
  getQrCodeBatch: (params) => mrzzapiCM.getAjax('post', 'zfs/awarded_record_api/getQrCodeBatch', params),
  storeRepairPreview: (params) => mrzzapiCM.getAjax('post', 'zfs/awarded_record_api/storeRepairPreview', params),
  storeRepairExecute: (params) => mrzzapiCM.getAjax('post', 'zfs/awarded_record_api/storeRepairExecute', params),
  // PHP 重做 Java awardedRecord/exportAwarded（22 列原版 + 用户手机号 + 6 个 POS 会员字段，共 29 列）
  exportAwarded: (params) => mrzzapiCM.getAjax('post', 'zfs/awarded_record_api/exportAwarded', params, 'blob')
}

// PHP 重做 Java activity/* 后台接口
mrzzapi.activity = {
  // 分页获取活动列表（PHP 替代 Java POST activity/getPageList，严格按 ActivityServiceImpl#getPageList 行为）
  getPageList: (params) => mrzzapiCM.getAjax('post', 'zfs/activity_api/getPageList', params)
}

// ISSUE-155 · 省市区维护
// 注意：mrzzUrl 已含 '/api/' 前缀（settings.js → 'https://mrzz.osmyxy.com/api/'），
// 因此下方 url 不再带 '/api/'。使用 areadata.area_data/tree 而非 /api/areadata.area_data/tree。
// getTree 走原生 axios 实例以支持 If-None-Match 头 + 304 状态码捕获（getAjax 不支持自定义 header）。
mrzzapi.apiArea = {
  // 公开接口（前端 cascader 消费 · 带 ETag 缓存）
  getTree: (etag) => {
    const token = document.cookie.replace(/(?:(?:^|.*;\s*)Mrzz-Token\s*=\s*([^;]*).*$)|^.*$/, '$1')
    const headers = { Token: token }
    if (etag) headers['If-None-Match'] = etag.indexOf('"') === 0 ? etag : `"${etag}"`
    return mrzzapiCM.ajax({
      method: 'get',
      url: 'areadata.area_data/tree',
      headers,
      // 把 304 视作成功，由调用方根据 status 判断
      validateStatus: (s) => (s >= 200 && s < 300) || s === 304
    }).then((res) => ({ status: res.status, data: res.data, etag: res.headers && res.headers.etag }))
  },
  // 后台维护（fa_user 鉴权 · Token header 由 getAjax 注入）
  adminList: (params) => mrzzapiCM.getAjax('get', 'areadata.area_data_admin/list', params),
  adminSetStatus: (params) => mrzzapiCM.getAjax('post', 'areadata.area_data_admin/setStatus', params),
  // UA-5 (2026-05-09) · 范围扩展 · 加新增 + 编辑功能
  adminAdd: (params) => mrzzapiCM.getAjax('post', 'areadata.area_data_admin/add', params),
  adminEdit: (params) => mrzzapiCM.getAjax('post', 'areadata.area_data_admin/edit', params),
  // ISSUE-161 · 跨层关键字搜索（扁平结果 + has_more · keyword 必传）
  adminSearch: (params) => mrzzapiCM.getAjax('get', 'areadata.area_data_admin/search', params)
}

export default mrzzapi
