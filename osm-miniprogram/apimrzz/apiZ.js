const { isTest } = require('../config.js')
import apiPub from '../apimrzz/apiPub';

import store from '../store/index'

var mrzzapi = {}

mrzzapi.twentysixThreeShare = {
  // 获取活动详情（状态：not_started / ongoing / ended）
  getActivityDetail: function (params) { return apiPub.getAjax("get", "api/twentysix.index/getActivityDetail", params) },
  // 绑定邀请人（被邀请人进入页面时调用）
  bindInviter: function (params) { return apiPub.getAjax("post", "api/twentysix.index/bindInviter", params) },
  // 更新小程序注册信息
  updateMiniRegisterInfo: function (params) { return apiPub.getAjax("post", "api/twentysix.index/updateMiniRegisterInfo", params) },
  // 更新POS注册信息
  updatePosRegisterInfo: function (params) { return apiPub.getAjax("post", "api/twentysix.index/updatePosRegisterInfo", params) },
  // 兑换礼品检查并创建兑换记录
  checkExchangeGift: function (params) { return apiPub.getAjax("post", "api/twentysix.index/checkExchangeGift", params) },
  // 更新兑换结果
  updateExchangeResult: function (params) { return apiPub.getAjax("post", "api/twentysix.index/updateExchangeResult", params) },
  // 获取邀约的双注册列表（邀约闺蜜列表）
  getDoubleRegisteredList: function (params) { return apiPub.getAjax("post", "api/twentysix.index/getDoubleRegisteredList", params) },
  // 是否已经领取了首单奖励
  hasReceivedFirstOrderReward: function (params) { return apiPub.getAjax("post", "api/twentysix.index/hasReceivedFirstOrderReward", params) },
  // 更新首单奖励发放状态
  updateFirstOrderRewardStatus: function (params) { return apiPub.getAjax("post", "api/twentysix.index/updateFirstOrderRewardStatus", params) },
}

mrzzapi.twentyfiveSpringFestical = {
  // 活动时间
  getActivityTime: function (params) { return apiPub.getAjax("get", "api/twentyfive.spring_festical/getActivityTime", params) },
  // 是否存在获奖记录
  isExistRecord: function (params) { return apiPub.getAjax("post", "api/twentyfive.spring_festical/isExistRecord", params) },
  // 获取中奖结果
  drawPrize: function (params) { return apiPub.getAjax("post", "api/twentyfive.spring_festical/drawPrize", params) },
}

mrzzapi.twentyfiveNewyearEvent = {
  // 规则-获取活动规则
  ruleConfig: function (params) { return apiPub.getAjax("get", "api/twentyfive.newyear_event/ruleConfig", params) },
  // 打卡记录-统计累计打卡天数
  countTotalPunchDays: function (params) { return apiPub.getAjax("post", "api/twentyfive.newyear_event/countTotalPunchDays", params) },
  // 打卡记录-全部记录
  listAllPunchRecords: function (params) { return apiPub.getAjax("post", "api/twentyfive.newyear_event/listAllPunchRecords", params) },
  // 活动主页配置
  indexConfig: function (params) { return apiPub.getAjax("get", "api/twentyfive.newyear_event/indexConfig", params) },
  // 是否今日已打卡
  isTodayPunched: function (params) { return apiPub.getAjax("post", "api/twentyfive.newyear_event/isTodayPunched", params) },
  // 打卡
  addPunchRecord: function (params) { return apiPub.getAjax("post", "api/twentyfive.newyear_event/addPunchRecord", params) },
  // 更新卡券
  updateCouponStatus: function (params) { return apiPub.getAjax("post", "api/twentyfive.newyear_event/updateCouponStatus", params) },
  // 是否可以领取最终大奖
  canReceiveFinalPrize: function (params) { return apiPub.getAjax("post", "api/twentyfive.newyear_event/canReceiveFinalPrize", params) },
}

mrzzapi.sharetiemline = {
  addRecord: function (params) { return apiPub.getAjax("post", "api/sharetimeline.init/addRecord", params) },
}

mrzzapi.bafans = {
  isBHba: function (params) { return apiPub.getAjax("post", "api/ba.fans/isBHba", params) },
}

mrzzapi.bhfexam = {
  loadExamInfo: function (params) { return apiPub.getAjax("post", "api/bhfexam.bhfexam_question/loadExamInfo", params) },
  getQuestionSelectList: function (params) { return apiPub.getAjax("post", "api/bhfexam.bhfexam_question/getQuestionSelectList", params) },
  // 是否存在进行中的考试
  isExistOnGoingRecord: function (params) { return apiPub.getAjax("post", "api/bhfexam.bhfexam_question/isExistOnGoingRecord", params) },
  // 是否存在已完成的考试
  isExistFinishRecord: function (params) { return apiPub.getAjax("post", "api/bhfexam.bhfexam_question/isExistFinishRecord", params) },
  // 新建考试记录
  createJoinRecord: function (params) { return apiPub.getAjax("post", "api/bhfexam.bhfexam_question/createJoinRecord", params) },
  getExamRecordDetail: function (params) { return apiPub.getAjax("post", "api/bhfexam.bhfexam_question/getExamRecordDetail", params) },
  submitChooseAnswer: function (params) { return apiPub.getAjax("post", "api/bhfexam.bhfexam_question/submitChooseAnswer", params) },
  submitExamPaper: function (params) { return apiPub.getAjax("post", "api/bhfexam.bhfexam_question/submitExamPaper", params) },
  getQuestionAndExamSelectList: function (params) { return apiPub.getAjax("post", "api/bhfexam.bhfexam_question/getQuestionAndExamSelectList", params) },
}

mrzzapi.contribution = {
  recordDetail: function (params) { return apiPub.getAjax("post", "api/contribution.contribution_record/recordDetail", params) },
  randomRecommendation: function (params) { return apiPub.getAjax("post", "api/contribution.contribution_record/randomRecommendation", params) },
  randomRecommendation1: function (params) { return apiPub.getAjax("post", "api/contribution.contribution_record/randomRecommendation1", params) },
  officialRecommendation: function (params) { return apiPub.getAjax("post", "api/contribution.contribution_record/officialRecommendation", params) },
  baOfficialRecommendation: function (params) { return apiPub.getAjax("post", "api/contribution.contribution_record/baOfficialRecommendation", params) },
  followRecommendation: function (params) { return apiPub.getAjax("post", "api/contribution.contribution_record/followRecommendation", params) },
  // 替代 Java contributionRecord 慢接口 (30s→170ms)
  getPageList: function (params) { return apiPub.getAjax("post", "api/contribution.contribution_record/getPageList", params) },
  getRecordByThemeId: function (params) { return apiPub.getAjax("post", "api/contribution.contribution_record/getRecordByThemeId", params) },
  getDetails: function (params) { return apiPub.getAjax("post", "api/contribution.contribution_record/getDetails", params) },
  getNewestUGC: function (params) { return apiPub.getAjax("post", "zfs/Contributionrecord/getNewestUGC", params) },
}

mrzzapi.bhfqa = {
  isExistRecord: function (params) { return apiPub.getAjax("post", "api/bhfqa.bhfqa_exchange_record/isExistRecord", params) },
  initRecord: function (params) { return apiPub.getAjax("post", "api/bhfqa.bhfqa_exchange_record/initRecord", params) },
  getGiftId: function (params) { return apiPub.getAjax("post", "api/bhfqa.bhfqa_exchange_record/getGiftId", params) },
  updateSendRecordFinish: function (params) { return apiPub.getAjax("post", "api/bhfqa.bhfqa_exchange_record/updateSendRecordFinish", params) },
}

mrzzapi.bhff = {
  isExistRecord: function (params) { return apiPub.getAjax("post", "api/bhff.exchange_gifts/isExistRecord", params) },
}

mrzzapi.bhsl = {
  isExistRecord: function (params) { return apiPub.getAjax("post", "api/bhsl.exchange_gifts/isExistRecord", params) },
  getLotteryResult: function (params) { return apiPub.getAjax("post", "api/bhsl.exchange_gifts/getLotteryResult", params) },
  pcAcDetail: function (params) { return apiPub.getAjax("post", "api/bhsl.punch_card/pcAcDetail", params) },
  pcIsExistRecord: function (params) { return apiPub.getAjax("post", "api/bhsl.punch_card/pcIsExistRecord", params) },
}

// refs ISSUE-167 转盘抽奖活动（新）
mrzzapi.lotteryAct = {
  getActivityDetail: function (params) { return apiPub.getAjax("post", "api/zfs/lottery_activity_mp/getActivityDetail", params) },
  isExistRecord: function (params) { return apiPub.getAjax("post", "api/zfs/lottery_activity_mp/isExistRecord", params) },
  getLotteryResult: function (params) { return apiPub.getAjax("post", "api/zfs/lottery_activity_mp/getLotteryResult", params) },
}

mrzzapi.bhftsignin = {
  // 百货2025年3月签到礼
  // 检查是否具备管理权限
  checkAdministratorPhone: function (params) { return apiPub.getAjax("post", "api/bhftsignin.mp_interface/checkAdministratorPhone", params) },
  // 检查可管理的活动清单
  getAdminAcSelectList: function (params) { return apiPub.getAjax("post", "api/bhftsignin.mp_interface/getAdminAcSelectList", params) },
  // 初始化订单
  initOrderRecord: function (params) { return apiPub.getAjax("post", "api/bhftsignin.mp_interface/initOrderRecord", params) },
  // 获得活动详情
  getAcDetail: function (params) { return apiPub.getAjax("post", "api/bhftsignin.mp_interface/getAcDetail", params) },
  // 更新订单
  changeStatusSend: function (params) { return apiPub.getAjax("post", "api/bhftsignin.mp_interface/changeStatusSend", params) },
  // 更新订单
  changeStatusFail: function (params) { return apiPub.getAjax("post", "api/bhftsignin.mp_interface/changeStatusFail", params) },
}

mrzzapi.bhfto = {
  // 百货2025年3月周边活动
  getPCSelectList: function (params) { return apiPub.getAjax("post", "api/bhfto.bhfto_area/getSelectList", params) },
  queryInventoryAndStores: function (params) { return apiPub.getAjax("post", "api/bhfto.bhfto_area/queryInventoryAndStores", params) },
  getStorePageList: function (params) { return apiPub.getAjax("post", "api/bhfto.bhfto_area/getStorePageList", params) },
  checkPhone: function (params) { return apiPub.getAjax("post", "api/bhfto.bhfto_area/checkPhone", params) },
  createOrderRecord: function (params) { return apiPub.getAjax("post", "api/bhfto.bhfto_area/createOrderRecord", params) },
  updateSendRecord: function (params) { return apiPub.getAjax("post", "api/bhfto.bhfto_area/updateSendRecord", params) },
  isHaveNums: function (params) { return apiPub.getAjax("post", "api/bhfto.bhfto_area/isHaveNums", params) },
  numsRelationCity: function (params) { return apiPub.getAjax("post", "api/bhfto.bhfto_area/queryInventory", params) },
  getSendPageList: function (params) { return apiPub.getAjax("post", "api/bhfto.bhfto_area/getSendPageList", params) },
  initLotteryRecord: function (params) { return apiPub.getAjax("post", "api/bhfto.bhfto_area/initLotteryRecord", params) },
  updateGiftStatus: function (params) { return apiPub.getAjax("post", "api/bhfto.bhfto_area/updateGiftStatus", params) },
  // 钥匙扣
  queryInventoryAndStores2: function (params) { return apiPub.getAjax("post", "api/bhfto.bhfto_area/queryInventoryAndStores2", params) },
  createOrderRecord2: function (params) { return apiPub.getAjax("post", "api/bhfto.bhfto_area/createOrderRecord2", params) },
  updateSendRecord2: function (params) { return apiPub.getAjax("post", "api/bhfto.bhfto_area/updateSendRecord2", params) },
  isHaveNums2: function (params) { return apiPub.getAjax("post", "api/bhfto.bhfto_area/isHaveNums2", params) },
  initLotteryRecord2: function (params) { return apiPub.getAjax("post", "api/bhfto.bhfto_area/initLotteryRecord2", params) },
  numsRelationCity2: function (params) { return apiPub.getAjax("post", "api/bhfto.bhfto_area/queryInventory2", params) },
}

//首页
mrzzapi.home = {
  // 百货2025年3月周边活动
  getPCSelectList: function (params) { return apiPub.getAjax("get", "api/bhfto.bhfto_area/getSelectList", params) },
  //测试接口
  getScreenAdvert: function (params) { return apiPub.getAjax("get", "api/tmp/test", params) },
  // 百货2024年520活动查询接口
  // 查询是否已发券，查询是否已阅读
  getBaihuoFTZActivity: function (params) { return apiPub.getAjax("post", "api/zfs.fans/getFansInfo", params) },
  // 设置已读
  setReadExchangeGifts: function (params) { return apiPub.getAjax("post", "api/zfs.fans/setReadExchangeGifts", params) },
  // 获取热门banner列表（品牌活动区域）
  getHotBannerList: function (params) { return apiPub.getAjax("post", "api/osm_top_content/getList", params) },
  // 检查话题活动是否在有效期内
  checkTopicActive: function (params) { return apiPub.getAjax("post", "api/osm_top_content/checkActive", params) },
}

// 积分盲盒 - 2024除夕
mrzzapi.pfglonyeActivity = {
  // 翻灯笼
  // 获取详情
  getPfglDetail: function (params) { return apiPub.getAjax("post", "api/pfglonye.pfglonye_record/recordDetail", params) },
  updatePfgl: function (params) { return apiPub.getAjax("post", "api/pfglonye.pfglonye_record/updateRecord", params) },
  updateSendPfgl: function (params) { return apiPub.getAjax("post", "api/pfglonye.pfglonye_record/updateSendRecord", params) },
  // 红包
  isHaveInventory: function (params) { return apiPub.getAjax("post", "api/pfglonye.pfglonye_re_record/isHaveInventory", params) },
  // 红包获取详情
  getReDetail: function (params) { return apiPub.getAjax("post", "api/pfglonye.pfglonye_re_record/recordDetail", params) },
  updateRe: function (params) { return apiPub.getAjax("post", "api/pfglonye.pfglonye_re_record/updateRecord", params) },
  updateSendRe: function (params) { return apiPub.getAjax("post", "api/pfglonye.pfglonye_re_record/updateSendRecord", params) },
}

// 派样机 - 2024末尾
mrzzapi.vmc = {
  // 用户端
  // 是否存在派样机取货码记录
  isExistVmcRecord: function (params) { return apiPub.getAjax("post", "api/vmc.mp_inter/isExistVmcRecord", params) },
  // 用户端
  // 派样机取货码是否已使用
  isUsed: function (params) { return apiPub.getAjax("post", "api/vmc.mp_inter/isUsed", params) },
  // 用户端
  // 活动详情
  acDetail: function (params) { return apiPub.getAjax("post", "api/vmc.mp_inter/getActivityDetail", params) },
  // 用户端
  // 生成一个取货码
  createOrder: function (params) { return apiPub.getAjax("post", "api/vmc.mp_inter/createOrder", params) },
  // 用户端
  // 是否有手机号
  isExistPhone: function (params) { return apiPub.getAjax("post", "api/vmc.mp_inter/isExistPhone", params) },
  // 用户端
  // 是否过期
  isExpire: function (params) { return apiPub.getAjax("post", "api/vmc.mp_inter/isExpire", params) },
  // 用户端
  // 获得订单信息
  orderDetail: function (params) { return apiPub.getAjax("post", "api/vmc.mp_inter/orderDetail", params) },
  // 管理端
  // 获取订单分页记录
  getPageRecord: function (params) { return apiPub.getAjax("post", "api/vmc.mp_inter/getPageRecord", params) },
  // 管理端
  // 获得订单状态概览
  getStatusOverview: function (params) { return apiPub.getAjax("post", "api/vmc.mp_inter/getStatusOverview", params) },
  // 管理端
  // 是否为管理员
  isAdmin: function (params) { return apiPub.getAjax("post", "api/vmc.mp_inter/isAdmin", params) },
  // 管理端
  // 管理员信息
  adminDetail: function (params) { return apiPub.getAjax("post", "api/vmc.mp_inter/adminDetail", params) },
  // 管理端
  // 获得全部的获得
  getAcSelectList: function (params) { return apiPub.getAjax("post", "api/vmc.mp_inter/getAcSelectList", params) },
  // 管理端
  // 查询取货码是否存在
  isExistOrder: function (params) { return apiPub.getAjax("post", "api/vmc.mp_inter/isExistOrder", params) },
  // 管理端
  // 在线核销一个取货码
  inputOrder: function (params) { return apiPub.getAjax("post", "api/vmc.mp_inter/inputOrder", params) },
  // 生成一个随机的取货码
  createOrderSystem: function (params) { return apiPub.getAjax("post", "api/vmc.mp_inter/createOrderSystem", params) },
}

// 积分盲盒 - 2024双旦
mrzzapi.dbActivity = {
  // 获取详情
  getDetail: function (params) { return apiPub.getAjax("post", "api/de.index/getTodayActivity", params) },
  // 检查是否满足兑换要求
  checkScoreEnough: function (params) { return apiPub.getAjax("post", "api/de.index/checkScoreEnough", params) },
  // 兑换前扣除积分、库存 获取抽奖结果
  getLotteryResult: function (params) { return apiPub.getAjax("post", "api/de.index/getLotteryResult", params) },
  // 更新礼品发放结果
  updateGiftStatus: function (params) { return apiPub.getAjax("post", "api/de.index/updateGiftStatus", params) },
  // 获得礼品发放记录
  getExchangeRecord: function (params) { return apiPub.getAjax("post", "api/de.index/getExchangeRecord", params) },
}

// 红包雨 - 2024 双十二
mrzzapi.redenveloperain = {
  // 是否已经参与活动
  isJoinRecord: function (params) { return apiPub.getAjax("post", "api/redenveloperain.red_envelope_rain/isJoinRecord", params) },
  // 是否已经完成活动
  isDoneRecord: function (params) { return apiPub.getAjax("post", "api/redenveloperain.red_envelope_rain/isDoneRecord", params) },
  // 初始化
  initRecord: function (params) { return apiPub.getAjax("post", "api/redenveloperain.red_envelope_rain/initRecord", params) },
  // 更新奖励
  updateRecord: function (params) { return apiPub.getAjax("post", "api/redenveloperain.red_envelope_rain/updateRecord", params) },
  // 获取详情
  getRecordDetail: function (params) { return apiPub.getAjax("post", "api/redenveloperain.red_envelope_rain/getRecordDetail", params) },
}

// 公众号会员解绑 - 2024
mrzzapi.unbindOfficialMember = {
  // 是否存在公众号会员绑定
  isExistRecord: function (params) { return apiPub.getAjax("post", "api/unbind.ums_member/isExistRecord", params) },
  // 公众号会员详情
  recordDetail: function (params) { return apiPub.getAjax("post", "api/unbind.ums_member/recordDetail", params) },
  // 公众号会员解绑
  upBindMember: function (params) { return apiPub.getAjax("post", "api/unbind.ums_member/upBindMember", params) },
  // 管理
  // 是否有管理权限
  isMaExistRecord: function (params) { return apiPub.getAjax("post", "api/unbind.ums_member_ma/isExistRecord", params) },
  // 获取全部管理员
  getMaUserAllList: function (params) { return apiPub.getAjax("post", "api/unbind.ums_member_ma/allRecord", params) },
  // 新增管理员
  addMaUser: function (params) { return apiPub.getAjax("post", "api/unbind.ums_member_ma/addRecord", params) },
  // 删除管理员
  delMaUser: function (params) { return apiPub.getAjax("post", "api/unbind.ums_member_ma/deleteRecord", params) },
  // 查询会员绑定记录
  selectRecord: function (params) { return apiPub.getAjax("post", "api/unbind.ums_member/selectRecord", params) },
}

// 奖品转赠 - 2024年
mrzzapi.transfer = {
  // 获取当前用户是否白名单
  getRecordCheck: function (params) { return apiPub.getAjax("post", "api/transfer.exchange_transfer/getRecordCheck", params) },
  // 获取当前用户卡券池列表
  getPageList: function (params) { return apiPub.getAjax("post", "api/transfer.exchange_transfer/pageList", params) },
  // 初始化用户卡券池
  initRecord: function (params) { return apiPub.getAjax("post", "api/transfer.exchange_transfer/initRecord", params) },
  // 兑现卡券
  exchangeGift: function (params) { return apiPub.getAjax("post", "api/transfer.exchange_transfer/exchangeGift", params) },
  // 生成赠送链接
  transferGift: function (params) { return apiPub.getAjax("post", "api/transfer.exchange_transfer/transferGift", params) },
  // 撤回赠送
  withdrawGift: function (params) { return apiPub.getAjax("post", "api/transfer.exchange_transfer/withdrawGift", params) },
  // 领取卡券
  getRecord: function (params) { return apiPub.getAjax("post", "api/transfer.exchange_transfer/getRecord", params) },
  // 领取卡券的卡券详情
  logDetail: function (params) { return apiPub.getAjax("post", "api/transfer.exchange_transfer/logDetail", params) },
  // 获取可变更的核销门店清单
  getChooseStoreList: function (params) { return apiPub.getAjax("post", "api/transfer.exchange_transfer/getChooseStoreList", params) },
  // 变更核销码
  changeExchangeStore: function (params) { return apiPub.getAjax("post", "api/transfer.exchange_transfer/changeExchangeStore", params) },
  getIsChangeStore: function (params) { return apiPub.getAjax("post", "api/transfer.exchange_transfer/getIsChangeStore", params) },
  // 打标签
  addTag: function (params) { return apiPub.getAjax("post", "api/transfer.exchange_transfer/addTag", params) },
  getStoreDetail: function (params) { return apiPub.getAjax("post", "api/osm_store/getStoreDetail", params) },
}

// 卡路里-2024年双十一
mrzzapi.kaluli = {
  // 是否存在游戏记录
  isExistRecord: function (params) { return apiPub.getAjax("post", "api/kaluli.kaluli_game/isExistRecord", params) },
  // 新增游戏记录
  addRecord: function (params) { return apiPub.getAjax("post", "api/kaluli.kaluli_game/addRecord", params) },
  // 查询当前卡路里总数
  getKaluliTotal: function (params) { return apiPub.getAjax("post", "api/kaluli.kaluli_game/getKaluliTotal", params) },
  // 开始抽奖
  startLottery: function (params) { return apiPub.getAjax("post", "api/kaluli.kaluli_game/lottery", params) },
  // 查询本次抽奖所需卡路里值
  getLotteryCountInterface: function (params) { return apiPub.getAjax("post", "api/kaluli.kaluli_game/getLotteryCountInterface", params) },
}

// 中秋 - 2024
mrzzapi.tfzq = {
  // 初始化
  initRecord: function (params) { return apiPub.getAjax("post", "api/activity_bhzq/initRecord", params) },
  // 更新
  updataRecord: function (params) { return apiPub.getAjax("post", "api/activity_bhzq/updataRecord", params) },
  // 发放积分
  finishRecord: function (params) { return apiPub.getAjax("post", "api/activity_bhzq/finishRecord", params) },
}

// 七夕 - 2024年
mrzzapi.qixi = {
  // 新增记录
  addRecord: function (params) { return apiPub.getAjax("post", "api/qixi.index/addRecord", params) },
  // 数据概览
  getProbability: function (params) { return apiPub.getAjax("post", "api/qixi.index/getProbability", params) },
  // 记录详情
  getRecord: function (params) { return apiPub.getAjax("post", "api/qixi.index/getRecord", params) },
  // 是否存在记录
  isExistRecord: function (params) { return apiPub.getAjax("post", "api/qixi.index/isExistRecord", params) },
}

// 国庆 - 2024年
mrzzapi.guoqin = {
  /**
   * 绑定门店
   * 瑚琏 <zhangzhiwei1038@163.com>
   * 2024-09-26 
   */
  bindStore: function (params) { return apiPub.getAjax("post", "api/zfs.fans/bindStore", params) },
  /**
   * 是否为百货门店
   * 瑚琏 <zhangzhiwei1038@163.com>
   * 2024-09-26 
   */
  isBhStore: function (params) { return apiPub.getAjax("post", "api/zfs.store/isBhStore", params) },
}

mrzzapi.integral = {
  // 获取积分兑换商品详情
  getGiftsInfo: function (params) { return apiPub.getAjax("post", "api/my_gifts/getGiftsInfo", params) },
  // 新增一条子礼品兑换记录
  addOneExchangeSubgifts: function (params) { return apiPub.getAjax("post", "api/my_gifts/addOneExchangeSubgifts", params) },
  // 查询子礼品兑换次数
  getExchangeNumByGiftId: function (params) { return apiPub.getAjax("post", "api/my_gifts/getExchangeNumByGiftId", params) },
  // 查询是否核销
  isWriteOffExchange: function (params) { return apiPub.getAjax("post", "api/my_gifts/isWriteOffExchange", params) },
  // 删除一条兑换记录
  deleteExchangeGifts: function (params) { return apiPub.getAjax("post", "api/my_gifts/deleteExchangeGifts", params) },
}

mrzzapi.qr = {
  // 获取二维码详情
  getGenerateQrCodeDetail: function (params) { return apiPub.getAjax("post", "api/generate_qr_code/getGenerateQrCodeDetail", params) },
  // 传入base64格式的图片，获取二维码图片
  uploadImg: function (params) { return apiPub.getAjax("post", "api/cs.Activitysigninrecord/uploadImg", params) },
  // 获取二维码详情
  getQrDetail: function (params) { return apiPub.getAjax("post", "api/osm_generate_qr_code/getDetail", params) },
}

mrzzapi.live = {
  // 获取直播间中奖记录
  getPriceListByUserId: function (params) { return apiPub.getAjax("post", "api/live.lotteryrecord/getPriceListByUserId", params) },
  // 传入scene，获取配置详情
}

mrzzapi.paymall = {
  // 获取商品列表
  getGoodsPageList: function (params) { return apiPub.getAjax("post", "api/paymall.goods/getGoodsPageList", params) },
  // 加入购物车
  addOneCarts: function (params) { return apiPub.getAjax("post", "api/paymall.carts/addOne", params) },
  // 获取当前购物车数量及总价 
  getCartsCount: function (params) { return apiPub.getAjax("post", "api/paymall.carts/getCartsCount", params) },
  // 获取当前购物车数量及总价通过城市
  getCartsCountByCity: function (params) { return apiPub.getAjax("post", "api/paymall.carts/getCartsCountByCity", params) },
  // 查询商品详情
  getGoodsById: function (params) { return apiPub.getAjax("post", "api/paymall.goods/getGoodsById", params) },
  // 查询用户购物车列表
  getNormalListByUserId: function (params) { return apiPub.getAjax("post", "api/paymall.carts/getNormalListByUserId", params) },
  // 删除一条购物车列表
  cartsDeleteOne: function (params) { return apiPub.getAjax("post", "api/paymall.carts/deleteOne", params) },
  // 清空购物车列表
  cartsDeleteAllById: function (params) { return apiPub.getAjax("post", "api/paymall.carts/deleteAllById", params) },
  // 对一条购物车记录的商品数量+1
  cartsAddOneNums: function (params) { return apiPub.getAjax("post", "api/paymall.carts/addOneNums", params) },
  // 删除一条购物车列表
  cartsReduceOneNums: function (params) { return apiPub.getAjax("post", "api/paymall.carts/reduceOneNums", params) },
  // 生成一条待支付订单
  orderAddOne: function (params) { return apiPub.getAjax("post", "api/paymall.order/addOne", params) },
  // 微信支付 获取支付参数
  getWeChatPay: function (params) { return apiPub.getAjax("post", "api/Shop/getWeChatPay", params) },
  // 根据条件查询订单信息,需求携带用户id
  getOrderListByWhere: function (params) { return apiPub.getAjax("post", "api/paymall.order/getOrderListByWhere", params) },
  // 根据条件查询订单信息，不需要携带任何
  getOrderListByWhereWithNothingRule: function (params) { return apiPub.getAjax("post", "api/paymall.order/getOrderListByWhereWithNothingRule", params) },
  // 更新订单状态为已支付
  updateOrderStateToPayDone: function (params) { return apiPub.getAjax("post", "api/paymall.order/updateOrderStateToPayDone", params) },
  // 传入订单号，查询订单详情
  getOrderInfoByOrderSn: function (params) { return apiPub.getAjax("post", "api/paymall.order/getOrderInfoByOrderSn", params) },
  // 传入订单号，发起退款
  applyRefund: function (params) { return apiPub.getAjax("post", "api/paymall.order/applyRefund", params) },
  // 传入订单号，更新订单状态为已退款
  updateOrderStateToRefundDone: function (params) { return apiPub.getAjax("post", "api/paymall.order/updateOrderStateToRefundDone", params) },
  // 传入规格id，查询绑定的赠品清单
  getGiftsBySpecificationsId: function (params) { return apiPub.getAjax("post", "api/paymall.goods/getGiftsBySpecificationsId", params) },
  // 查询是否可生成订单
  checkStock: function (params) { return apiPub.getAjax("post", "api/paymall.order/checkStock", params) },
  // 查询门店订单
  getStoreOrderListByStoreId: function (params) { return apiPub.getAjax("post", "api/paymall.order/getStoreOrderListByStoreId", params) },
  // 查询门店不同状态订单的数量
  getOrderStateCountBySpecificationName: function (params) { return apiPub.getAjax("post", "api/paymall.order/getOrderStateCountBySpecificationName", params) },
  // 传入订单号，更新订单状态为已发货
  updateOrderStateToDelivered: function (params) { return apiPub.getAjax("post", "api/paymall.order/updateOrderStateToDelivered", params) },
}

mrzzapi.cs = {
  // 添加一条签到记录
  addRecord: function (params) { return apiPub.getAjax("post", "api/cs.Activitysigninrecord/addRecord", params) },
  // 查询门店签到明细
  getRecordList: function (params) { return apiPub.getAjax("post", "api/cs.Activitysigninrecord/getRecordList", params) },
  // 获取积分商城商品列表
  getCsGiftList: function (params) { return apiPub.getAjax("post", "api/cs_crm.csgift/getList", params) },
  // 获取积分商城商品详情
  getCsGiftDetail: function (params) { return apiPub.getAjax("post", "api/cs_crm.csgift/getDetail", params) },
}

//用户相关接口
mrzzapi.fans = {
  //新增标签
  insertFansTag: function (params) { return apiPub.getAjax("post", "zfs/fans_tag/insertFansTag", params) },
  //标签是否存在
  isExistFansTag: function (params) { return apiPub.getAjax("post", "zfs/fans_tag/isExistFansTag", params) },
  //活动积分排行榜
  getActivityIntegralTop: function (params) { return apiPub.getAjax("get", "zfs/activity_integral_top/getTop", params) },
  //地址新增
  addressAdd: function (params) { return apiPub.getAjax("post", "api/zfs.user_address/addressAdd", params) },
  //地址新增
  retentionAddressAdd: function (params) { return apiPub.getAjax("post", "api/zfs.user_address/retentionAddressAdd", params) },
  // 获取用户地址列表
  userAddressList: function (params) { return apiPub.getAjax("post", "api/zfs.user_address/userAddressList", params) },
  // 获取用户地址详情
  userAddressDetail: function (params) { return apiPub.getAjax("post", "api/zfs.user_address/userAddressDetail", params) },
  //更新用户地址信息
  addressEdit: function (params) { return apiPub.getAjax("post", "api/zfs.user_address/addressEdit", params) },
  //更新用户地址信息
  delUserAddress: function (params) { return apiPub.getAjax("post", "api/zfs.user_address/delUserAddress", params) },
  //获取用户的默认地址
  getDefaultAddress: function (params) { return apiPub.getAjax("post", "api/zfs.user_address/getDefaultAddress", params) },
  //设置用户的默认地址
  setDefaultAddress: function (params) { return apiPub.getAjax("post", "api/zfs.user_address/setDefaultAddress", params) },
  //检查门店是否是百货门店
  getStoreInfo: function (params) { return apiPub.getAjax("post", "api/zfs.store/getStoreInfo", params) },
  // 检查门店是否是德州230919活动门店
  getStoreCountForDZCj: function (params) { return apiPub.getAjax("post", "api/zfs.store/getStoreCountForDZCj", params) },
  // 新增618百货抽奖二维码访问记录
  addLog: function (params) { return apiPub.getAjax("post", "api/baihuosllog/addLog", params) },
  //618百货抽奖二维码查询
  getQr: function (params) { return apiPub.getAjax("post", "api/surlo/getQr", params) },
  //618百货抽奖二维码地址查询
  getQrUrl: function (params) { return apiPub.getAjax("post", "api/surlo/getQrUrl", params) },
  // 获取珍珠币明细
  getIntegralDetails: function (params) { return apiPub.getAjax("post", "api/integral_details/getIntegralDetails", params) },
  // 获取品牌产品分类及模板名称
  getProdDetails: function (params) { return apiPub.getAjax("post", "api/zfs.brand_products/getInfoById", params) },
  // 获取门店详情（门店信息、经纬度及BA清单）
  getStoreInfoByid: function (params) { return apiPub.getAjax("post", "api/store/getStoreInfo", params) },
  // 获取门店详情（门店信息、渠道）
  getStoreInfoOnlyContentByid: function (params) { return apiPub.getAjax("post", "api/store/getStoreInfoOnlyContent", params) },
  // 获取物流信息
  getPollQuery: function (params) { return apiPub.getAjax("post", "api/Synquery/PollQuery", params) },
  // 获取某个题库的一个随机问卷
  getRandomOneQuestion: function (params) { return apiPub.getAjax("post", "api/qa.question/getRandomOne", params) },
  // 通过手机号获取用户详情
  getFansInfoByPhone: function (params) { return apiPub.getAjax("post", "api/zfs.fans/getFansInfoByPhone", params) },
  // 传入手机号获取用户角色（管理侧）
  getFansRoleByPhone: function (params) { return apiPub.getAjax("post", "api/mini_ma.user_storerole/getRoleListByPhone", params) },
  // 传入角色编码，获取角色详情
  getRoleInfoByRoleCode: function (params) { return apiPub.getAjax("post", "api/mini_ma.user_storerole/getRoleInfoByRoleCode", params) },
  // 传入角色编码，获取同层级用户列表及关联组织架构
  getUserAndDeptInfo: function (params) { return apiPub.getAjax("post", "api/mini_ma.user_storerole/getUserAndDeptInfo", params) },
  // 修改默认角色
  addOrUpdateDefaultRole: function (params) { return apiPub.getAjax("post", "api/mini_ma.user_storerole/addOrUpdateDefaultRole", params) },
  // 传入sortId，获取该部门下的用户列表（非门店）
  getUserListBySortId: function (params) { return apiPub.getAjax("post", "api/mini_ma.user_storerole/getUserListBySortId", params) },
  // 传入id，获取该部门下的用户列表（门店）
  getStoreRoleList: function (params) { return apiPub.getAjax("post", "api/mini_ma.user_storerole/getStoreRoleList", params) },
  // 传入sortId，获取该部门下消费者的数量
  getFansCount: function (params) { return apiPub.getAjax("post", "api/mini_ma.user_storerole/storeQueryParam", params) },
  // 传入sortId，获取该部门下的子部门列表
  getUserListAndDeptInfoBySortId: function (params) { return apiPub.getAjax("post", "api/mini_ma.user_storerole/getUserListAndDeptInfoBySortId", params) },
  // 传入sortId，获取父id
  getParentIdBySortId: function (params) { return apiPub.getAjax("post", "api/mini_ma.user_storerole/getParentIdBySortId", params) },
  // 获取组织架构顶层列表
  getHeadquartersList: function (params) { return apiPub.getAjax("post", "api/mini_ma.user_storerole/getHeadquartersList", params) },
  // 新增组织架构
  addNewSort: function (params) { return apiPub.getAjax("post", "api/mini_ma.user_storerole/addNewSort", params) },
  // 新增组织架构
  addNewStore: function (params) { return apiPub.getAjax("post", "api/mini_ma.user_storerole/addNewStore", params) },
  // 获取某一分店组下的全部门店
  getStoreListBySortBranchGroup: function (params) { return apiPub.getAjax("post", "api/mini_ma.user_storerole/getStoreListBySortBranchGroup", params) },
  // 新增角色与用户关联关系
  addNewUserStorerole: function (params) { return apiPub.getAjax("post", "api/mini_ma.user_storerole/addNewUserStorerole", params) },
  // 查询流程申请记录
  getOaPageList: function (params) { return apiPub.getAjax("post", "api/mini_ma.oa/getOaPageList", params) },
  // 查询流程详情
  getOaDetail: function (params) { return apiPub.getAjax("post", "api/mini_ma.oa/getOaDetail", params) },
  // 查询待办流程申请记录
  getUnDoOaPageList: function (params) { return apiPub.getAjax("post", "api/mini_ma.oa/getUnDoOaPageList", params) },
  // 查询已办流程申请记录
  getDoOaPageList: function (params) { return apiPub.getAjax("post", "api/mini_ma.oa/getDoOaPageList", params) },
  // 查询待办流程数量
  getUnDoOaNumByPhone: function (params) { return apiPub.getAjax("post", "api/mini_ma.oa/getUnDoOaNumByPhone", params) },
  // 审批流程
  approval: function (params) { return apiPub.getAjax("post", "api/mini_ma.oa/approval", params) },
  // 更新重填
  updateOaByUser: function (params) { return apiPub.getAjax("post", "api/mini_ma.oa/updateOaByUser", params) },
  // 更新重填
  getUserSort: function (params) { return apiPub.getAjax("post", "api/mini_ma.oa/getUserSort", params) },
  // 获取某个门店下的所有用户
  getUserListByStoreId: function (params) { return apiPub.getAjax("post", "api/cs_crm.Store/getUserListByStoreId", params) },
  // 点赞积分
  // api/osm_mnpintegrationrecord/addOne
  addMnpintegrationrecord: function (params) { return apiPub.getAjax("post", "api/osm_mnpintegrationrecord/addOne", params) },
  // POS会员自动绑定门店（通过柜台编码匹配）
  autoBindStoreByCounter: function (params) { return apiPub.getAjax("post", "api/zfs.fans/autoBindStoreByCounter", params) },
  // 获取用户积分/信用等其他信息
  getUserOtherInfo: function (openid) { return apiPub.getAjax("get", "zfs/fans/getUserOtherInfo/openid/" + openid, {}) },
  // 更新用户百货会员信息
  updateUserBaihuoInfo: function (params) { return apiPub.getAjax("post", "zfs/fans/updateUserBaihuoInfo", params) },
  // 更新用户门店
  updateUserStore: function (params) { return apiPub.getAjax("post", "zfs/fans/updateUserStore", params) },
  // 获取用户ID
  getUserId: function (openid) { return apiPub.getAjax("get", "zfs/fans/getuserid/openid/" + openid, {}) },
  // 删除粉丝标签
  deleteFansTag: function (params) { return apiPub.getAjax("post", "zfs/fans_tag/deleteFansTag", params) },
}

mrzzapi.crm_coupon = {
  // 获取消费者可用的优惠券
  getAvailableCoupon: function (params) { return apiPub.getAjax("post", "api/cs_crm.diycoupon/getAvailableCoupon", params) },
  // 发放一张优惠券
  addDiycoupon: function (params) { return apiPub.getAjax("post", "api/cs_crm.diycoupon/addDiycoupon", params) },
  // 核销一张优惠券
  writeOffCoupon: function (params) { return apiPub.getAjax("post", "api/cs_crm.diycoupon/writeOffCoupon", params) },
}

// 开单助手相关接口
mrzzapi.crm = {
  /**
   * 权限模块
   */
  // 是否存在开单助手权限
  isExist: function (params) { return apiPub.getAjax("post", "api/cs_crm/diycrm_store_list/isExist", params) },
  // 是否有门店自定义权限
  isHaveMa: function (params) { return apiPub.getAjax("post", "api/cs_crm/diycrm_store_config/getValue", params) },
  // 适配商品库模式
  getProductMode: function (params) { return apiPub.getAjax("post", "api/cs_crm/diycrm_product_config/getType", params) },
  // 更新商品库模式
  updateProductMode: function (params) { return apiPub.getAjax("post", "api/cs_crm/diycrm_product_config/updateType", params) },

  /**
   * 商品库
   */
  // 厂家商品库系列分组
  getGroupBySeriesNameResult: function (params) { return apiPub.getAjax("post", "api/cs_crm/item_price/getGroupBySeriesNameResult ", params) },
  // 厂家商品库系列清单
  getItemListBySeriesName: function (params) { return apiPub.getAjax("post", "api/cs_crm/item_price/getItemListBySeriesName ", params) },
  // 门店商品库系列分组
  getStoreGroupBySeriesNameResult: function (params) { return apiPub.getAjax("post", "api/cs_crm/item_price_store/getGroupBySeriesNameResult ", params) },
  // 门店商品库系列清单
  getStoreItemListBySeriesName: function (params) { return apiPub.getAjax("post", "api/cs_crm/item_price_store/getItemListBySeriesName ", params) },
  // 新增商品库
  addOneStoreProduct: function (params) { return apiPub.getAjax("post", "api/cs_crm/item_price_store/addOne ", params) },
  // 录单查询商品库
  getCodeList: function (params) { return apiPub.getAjax("post", "api/cs_crm/item_price/getCodeList ", params) },

  /**
   * 会员模块
   */
  // 是否为开单助手会员
  isMember: function (params) { return apiPub.getAjax("post", "api/cs_crm.user/isMember", params) },
  // 获取会员信息详情
  getMemberDetail: function (params) { return apiPub.getAjax("post", "api/cs_crm.user/memberDetail", params) },

  /**
   * 订单模块
   */
  // 获取消费者订单列表
  getOrderList: function (params) { return apiPub.getAjax("post", "api/diyorder/orderListByMemberId", params) },
  // 获取门店销售数据统计
  getCartsCount: function (params) { return apiPub.getAjax("post", "api/cs_crm.Order/getCartsCount", params) },
  // 获取活动清单
  getActivityList: function (params) { return apiPub.getAjax("post", "api/cs_crm.Activity/getActivityList", params) },
  // 获取德州4家门店销售统计
  getSalesDataAll: function (params) { return apiPub.getAjax("post", "api/cs_crm.Order/getSalesDataAll", params) },
  // 获取具体门店销售统计
  getSalesDataByStore: function (params) { return apiPub.getAjax("post", "api/cs_crm.Order/getSalesDataByStore", params) },
}

// 企业微信相关接口
mrzzapi.wecom = {
  // code2Session
  code2Session: function (params) { return apiPub.getAjax("post", "api/wework.wework/code2Session", params) },
  // getFansInfo
  getFansInfo: function (params) { return apiPub.getAjax("post", "api/customer.customer/getFansInfo", params) },
  // 获取相关记录
  getRecord: function (params) { return apiPub.getAjax("post", "api/customer.customer/getRecord", params) },
  // 获取相关记录详情
  getInfoDetail: function (params) { return apiPub.getAjax("post", "api/customer.customer/getInfoDetail", params) },
  // 获取我的企微二维码状态
  getMyQrCodeStatus: function (params) { return apiPub.getAjax("post", "api/wechat_official/wecom_manage/getMyQrCodeStatus", params) },
  // 生成我的「联系我」二维码
  generateMyContactWayQrCode: function (params) { return apiPub.getAjax("post", "api/wechat_official/wecom_manage/generateMyContactWayQrCode", params) },
  // 获取渠道覆盖状态
  getChannelStatus: function (params) { return apiPub.getAjax("post", "api/wechat_official/wecom_manage/getChannelStatus", params) },
}

// 临时活动接口
mrzzapi.tmp = {
  // getStoreQWCode
  getStoreQWCode: function (params) { return apiPub.getAjax("post", "api/tmp/getStoreQWCode", params) },
  // api/osm_fans/isFansInStoreBH
  isFansInStoreBH: function (params) { return apiPub.getAjax("post", "api/osm_fans/isFansInStoreBH", params) },
  // api/share.share_pull_new/getSharePullNewList
  // 查询拉新活动的拉新记录
  getSharePullNewList: function (params) { return apiPub.getAjax("post", "api/share.share_pull_new/getSharePullNewList", params) },
}

// 培训通
mrzzapi.train = {
  /**
   * 朋友圈
   */
  // 新增动态
  addFriendShare: function (params) { return apiPub.getAjax("post", "api/train.friend_share/add", params) },
  // 删除动态
  deleteFriendShare: function (params) { return apiPub.getAjax("post", "api/train.friend_share/delete", params) },
  // 获得动态列表
  getFriendSharePageList: function (params) { return apiPub.getAjax("post", "api/train.friend_share/getList", params) },
  // 动态点赞
  addFriendShareLike: function (params) { return apiPub.getAjax("post", "api/train.friend_share_praise/add", params) },
  // 朋友圈评论
  // api/train.friend_share_comment/add
  addFriendShareComment: function (params) { return apiPub.getAjax("post", "api/train.friend_share_comment/add", params) },
  // 查看某人的朋友圈
  // api/train.friend_share/queryAllNode
  queryAllNode: function (params) { return apiPub.getAjax("post", "api/train.friend_share/queryAllNode", params) },
}

// 我敲蚌游戏
mrzzapi.muyu = {
  // 查询游戏配置
  getGameConfig: function (params) { return apiPub.getAjax("post", "api/muyu/muyu/getConfigDetail", params) },
  // 获取卡片配置
  getCardList: function (params) { return apiPub.getAjax("post", "api/muyu/muyu/getCardList", params) },
  // 查询用户当前每种卡片的数量
  getCardStock: function (params) { return apiPub.getAjax("post", "api/muyu/muyu/getCardStock", params) },
  // 随机获得一个卡片
  getOneCard: function (params) { return apiPub.getAjax("post", "api/muyu/muyu/getOneCard", params) },
  // 新增一次敲击记录
  addOneBeat: function (params) { return apiPub.getAjax("post", "api/muyu/muyu/addOneBeat", params) },
  // 查询总敲击次数
  getBeatCount: function (params) { return apiPub.getAjax("post", "api/muyu/muyu/getBeatCount", params) },
  // 新增一条中奖记录
  addOneAwardedRecord: function (params) { return apiPub.getAjax("post", "api/muyu/muyu/addOneAwardedRecord", params) },
  // 发起一个卡片赠送
  sendCardToFriend: function (params) { return apiPub.getAjax("post", "api/muyu/muyu/sendCardToFriend", params) },
  // 领取好友一张卡片
  giveCardToFriend: function (params) { return apiPub.getAjax("post", "api/muyu/muyu/giveCardToFriend", params) },
  // 获取领取的卡片详情
  getGiveCardDetail: function (params) { return apiPub.getAjax("post", "api/muyu/muyu/getGiveCardDetail", params) },
  // 获取动态清单
  getLogList: function (params) { return apiPub.getAjax("post", "api/muyu/muyu/getLogList", params) },
  // 查询赠送记录
  getSendCardList: function (params) { return apiPub.getAjax("post", "api/muyu/muyu/getSendCardList", params) },
  // 查询领取记录
  getGiveCardList: function (params) { return apiPub.getAjax("post", "api/muyu/muyu/getGiveCardList", params) },
  // 撤回一张卡片
  revokeCard: function (params) { return apiPub.getAjax("post", "api/muyu/muyu/revokeCard", params) },
  // 获取音乐配置
  getMusicConfig: function (params) { return apiPub.getAjax("post", "api/muyu/muyu/getMusicConfig", params) },
  // 保存用户音乐配置
  saveOrUpdateMusicConfig: function (params) { return apiPub.getAjax("post", "api/muyu/muyu/saveOrUpdateMusicConfig", params) },
  // 查询用户音乐配置
  getMusicRelationByOpenid: function (params) { return apiPub.getAjax("post", "api/muyu/muyu/getMusicRelationByOpenid", params) },
  // 合成大福卡
  mergeCard: function (params) { return apiPub.getAjax("post", "api/muyu/muyu/mergeCard", params) },
  // 页面访问埋点
  addPageVisit: function (params) { return apiPub.getAjax("post", "api/muyu/muyu_statistics/addPageVisit", params) },
}

// AI
mrzzapi.ai = {
  // 查询AI结果
  getBaseTestResult: function (params) { return apiPub.getAjax("post", "api/aiskin.base/getBaseTestResult", params) },
  // 查询本地结果
  getBaseTestResultLocal: function (params) { return apiPub.getAjax("post", "api/aiskin.base/getBaseTestResultLocal", params) },
  // 获得图片生成结果
  getPicTurn: function (params) { return apiPub.getAjax("post", "api/ai.feishu/getCreate", params) },
  // 获得图片生成历史记录
  getPicTurnHisList: function (params) { return apiPub.getAjax("post", "api/ai.feishu/getHisPageList", params) },
  // 查询是否已获得过奖品
  // api/ai.feishu/getIsExchaneg
  getIsExchaneg: function (params) { return apiPub.getAjax("post", "api/ai.feishu/getIsExchaneg", params) },
}

// 门店
mrzzapi.store = {
  // 获得门店活动清单
  getStoreActivityList: function (params) { return apiPub.getAjax("post", "api/osm_store_activity/getList", params) },
  // 检查当前用户是否具备参与资格
  checkAct: function (params) { return apiPub.getAjax("post", "api/osm_store_activity/checkAct", params) },
  // 门店活动详情
  getActivityDetail: function (params) { return apiPub.getAjax("post", "api/osm_store_activity/getDetail", params) },
  // 新增一条扫码记录
  addOneScanLog: function (params) { return apiPub.getAjax("post", "api/osm_store_activity_log/addOne", params) },
  // 传入分店组id，获取该组下的门店列表
  // api/osm_store/getStoreLsitByBranchGroup
  getStoreLsitByBranchGroup: function (params) { return apiPub.getAjax("post", "api/osm_store/getStoreLsitByBranchGroup", params) },
}

// 肌肤测试
mrzzapi.skintest = {
  // 获取肌肤测试完成奖励配置及是否已领取
  // api/osm_skin_test_config/getConfigAndIsGet
  getConfigAndIsGet: function (params) { return apiPub.getAjax("post", "api/osm_skin_test_config/getConfigAndIsGet", params) },
}

// BA排行榜
mrzzapi.baRanking = {
  // 获取排行榜清单
  // api/osm_ba_ranking_class/getRankingClassList
  getRankingClassList: function (params) { return apiPub.getAjax("post", "api/osm_ba_ranking_class/getRankingClassList", params) },
  // 获取月份清单
  // api/osm_ba_ranking_tag/getRankingTagList
  getRankingTagList: function (params) { return apiPub.getAjax("post", "api/osm_ba_ranking_tag/getRankingTagList", params) },
  // 获取属性清单
  // api/osm_ba_ranking_subtag/getRankingSubtagList
  getRankingSubtagList: function (params) { return apiPub.getAjax("post", "api/osm_ba_ranking_subtag/getRankingSubtagList", params) },
  // 获取排行榜
  // api/osm_ba_ranking/getRankingList
  getRankingList: function (params) { return apiPub.getAjax("post", "api/osm_ba_ranking/getRankingList", params) },
  // 获取banner
  // api/osm_ba_ranking_banner/getRankingBannerList
  getRankingBannerList: function (params) { return apiPub.getAjax("post", "api/osm_ba_ranking_banner/getRankingBannerList", params) },
}

// 培训通积分
mrzzapi.trainFansPointRecord = {
  // 课程积分明细
  // api/train_fans_points_record/getNormalList
  getNormalList: function (params) { return apiPub.getAjax("post", "api/train_fans_points_record/getNormalList", params) },
  // 课程积分概览
  // api/train_fans_points_record/getNormalSummary
  getNormalSummary: function (params) { return apiPub.getAjax("post", "api/train_fans_points_record/getNormalSummary", params) },

}

// 培训通证书
mrzzapi.trainCertificateRecord = {
  // 证书获取明细
  // api/train_certificate_record/getNormalList
  getNormalList: function (params) { return apiPub.getAjax("post", "api/train_certificate_record/getNormalList", params) },

}

// 培训通排行榜
mrzzapi.trainRanking = {
  // 获取榜单清单
  // api/train_ranking_class/getRankingClassList
  getRankingClassList: function (params) { return apiPub.getAjax("post", "api/train_ranking_class/getRankingClassList", params) },
  // 获取分类类别
  // api/train_ranking_tag/getRankingTagList
  getRankingTagList: function (params) { return apiPub.getAjax("post", "api/train_ranking_tag/getRankingTagList", params) },
  // 获取维度列表
  // api/train_ranking_subtag/getRankingSubtagList
  getRankingSubtagList: function (params) { return apiPub.getAjax("post", "api/train_ranking_subtag/getRankingSubtagList", params) },
  // 获取排行榜
  // api/train_ranking/getRankingList
  getRankingList: function (params) { return apiPub.getAjax("post", "api/train_ranking/getRankingList", params) },
}

// 培训通评估问卷
mrzzapi.feedback = {
  // 获取评估问卷
  // api/train_feedback/getFeedbackInfo
  getFeedbackInfo: function (params) { return apiPub.getAjax("post", "api/train_feedback/getFeedbackInfo", params) },
  // 获取签到活动信息
  // api/train_activity_sign_in/getTrainActivitySignInInfo
  getTrainActivitySignInInfo: function (params) { return apiPub.getAjax("post", "api/train_activity_sign_in/getTrainActivitySignInInfo", params) },
  // 新增评价记录
  // api/train_feedback_question_answer/addOne
  addOne: function (params) { return apiPub.getAjax("post", "api/train_feedback_question_answer/addOne", params) },
  // 是否已评价
  // api/train_feedback_question_answer_record/getNormalCount
  getNormalCount: function (params) { return apiPub.getAjax("post", "api/train_feedback_question_answer_record/getNormalCount", params) },
  // 获取记录详情
  // api/train_feedback_question_answer_record/getRecordInfo
  getRecordInfo: function (params) { return apiPub.getAjax("post", "api/train_feedback_question_answer_record/getRecordInfo", params) },
}

// 培训通学习
mrzzapi.trainStudyHistory = {
  // 获取学习记录
  // api/train_study_history/getStudyHistoryList
  getStudyHistoryList: function (params) { return apiPub.getAjax("post", "api/train_study_history/getStudyHistoryList", params) },
  // 获取学习记录数据概览
  // api/train_study_history/getStudyHistoryOverview
  getStudyHistoryOverview: function (params) { return apiPub.getAjax("post", "api/train_study_history/getStudyHistoryOverview", params) },
  // 待完成学习列表
  // getUndoNormalList
  getUndoNormalList: function (params) { return apiPub.getAjax("post", "api/train_study_history/getUndoNormalList", params) },
},

  // 培训通考试
  mrzzapi.exam = {
    // 获取某个考试的结果
    // api/train_exam_user/getExamUserCount
    getExamUserCount: function (params) { return apiPub.getAjax("post", "api/train_exam_user/getExamUserCount", params) },
    // 获取考试记录详情
    // api/train_exam_user/getExamUserInfo
    getExamUserInfo: function (params) { return apiPub.getAjax("post", "api/train_exam_user/getExamUserInfo", params) },
  }

// 培训通受欢迎课程
mrzzapi.trainPolularCourse = {
  // 获取受欢迎课程列表
  // api/train_popular_course/getCourseList
  getCourseList: function (params) { return apiPub.getAjax("post", "api/train_popular_course/getCourseList", params) },
}

// 培训通分类课程
mrzzapi.trainCategoryCourse = {
  // 获取分类课程列表
  // api/train_course_classification_associated_courses/getCourseList
  getCourseList: function (params) { return apiPub.getAjax("post", "api/train_course_classification_associated_courses/getCourseList", params) },
}

// 培训通课程路线
mrzzapi.trainCourseRoute = {
  // 获取课程路线列表
  // api/train_course_route_stages_associated_courses/getCourseList
  getCourseList: function (params) { return apiPub.getAjax("post", "api/train_course_route_stages_associated_courses/getCourseList", params) },
  // 获得课程路线完成情况概况
  // api/train_course_path/getStageSummary
  getStageSummary: function (params) { return apiPub.getAjax("post", "api/train_course_path/getStageSummary", params) },
}

// 管理通
mrzzapi.minimaOa = {
  // api/mini_ma.user_storerole_agents/getAgentsList
  // 获取D类角色关联的代理商
  getAgentsList: function (params) { return apiPub.getAjax("post", "api/mini_ma.user_storerole_agents/getAgentsList", params) },
  // 获得流程的评论
  getCommentList: function (params) { return apiPub.getAjax("post", "api/mini_ma.oa_comment/getCommentList", params) },
  // 新增流程的评论
  addComment: function (params) { return apiPub.getAjax("post", "api/mini_ma.oa_comment/addComment", params) },
}

// 25年9月大中小促抽奖
mrzzapi.sweepCodeLottery = {
  addOneScanLog: function (params) { return apiPub.getAjax("post", "api/osm_baihuo_sweep_code_lottery/addOne", params) },
  isExsitRecord: function (params) { return apiPub.getAjax("post", "api/osm_baihuo_sweep_code_lottery/isExsitRecord", params) },
  lotteryResult: function (params) { return apiPub.getAjax("post", "api/osm_baihuo_sweep_code_lottery/lotteryResult", params) },
  getGiftInfo: function (params) { return apiPub.getAjax("post", "api/osm_baihuo_sweep_code_lottery/getGiftInfo", params) },
  updateOne: function (params) { return apiPub.getAjax("post", "api/osm_baihuo_sweep_code_lottery/updateOne", params) },
}

// 25年9月中秋抽奖
mrzzapi.tf = {
  acDetail: function (params) { return apiPub.getAjax("post", "api/tf.index/acDetail", params) },
  isExsitRecord: function (params) { return apiPub.getAjax("post", "api/tf.index/isExsitExchangeRecord", params) },
  inventoryCheck: function (params) { return apiPub.getAjax("post", "api/tf.index/inventoryCheck", params) },
  lotteryResult: function (params) { return apiPub.getAjax("post", "api/tf.index/lotteryResult", params) },
  getGiftInfo: function (params) { return apiPub.getAjax("post", "api/tf.index/getGiftInfo", params) },
}

// 25年10月积分兑换
mrzzapi.tfexchange = {
  acDetail: function (params) { return apiPub.getAjax("post", "api/tfexchange.index/acDetail", params) },
  acDetail2: function (params) { return apiPub.getAjax("post", "api/tfexchange.index/acDetail2", params) },
}


// 积分兑换记录查询与奖品详情
mrzzapi.tfexchangeRecord = {
  getRecordList: function (params) { return apiPub.getAjax("post", "api/exchange.index/isExistRecord", params) },
  getGiftInfo: function (params) { return apiPub.getAjax("post", "api/exchange.index/getGiftDetail", params) },
  updateExchangeRecord: function (params) { return apiPub.getAjax("post", "api/exchange.index/updateExchangeRecord", params) },
}

// 模板追踪（统计点击来源）
mrzzapi.template = {
  getTemplateName: function (params) { return apiPub.getAjax("post", "api/zfs.different_template/getTemplateName", params) },
}


// POS（秉坤）统一代理 —— 所有 POS 请求走 PHP 后端代理，自动管理 token
mrzzapi.posProxy = {
  // @deprecated 即将废弃，请使用 memberLocal 或 memberQuery
  memberFindOne: function (params) { return apiPub.getAjax("post", "api/pos.proxy/memberFindOne", params) },
  // 查询会员信息（query API，返回列表）
  memberQuery: function (params) { return apiPub.getAjax("post", "api/pos.proxy/memberQuery", params) },
  // 查询本地缓存会员信息
  memberLocal: function (params) { return apiPub.getAjax("post", "api/pos.proxy/memberLocal", params) },
  // 注册会员
  memberRegister: function (params) { return apiPub.getAjax("post", "api/pos.proxy/memberRegister", params) },
  // [ISSUE-110] 按 storeId 查 osm_store.offline_org_id（用于派生 organizationId）
  resolveOrgIdByStoreId: function (params) { return apiPub.getAjax("post", "api/pos.proxy/resolveOrgIdByStoreId", params) },
  // 积分变动明细
  pointChangeList: function (params) { return apiPub.getAjax("post", "api/pos.proxy/pointChangeList", params) },
  // 消费记录
  saleListQuery: function (params) { return apiPub.getAjax("post", "api/pos.proxy/saleListQuery", params) },
  // 优惠券查询
  couponQuery: function (params) { return apiPub.getAjax("post", "api/pos.proxy/couponQuery", params) },
  // 更新会员信息
  memberUpdate: function (params) { return apiPub.getAjax("post", "api/pos.proxy/memberUpdate", params) },
  // 积分信息
  pointInfo: function (params) { return apiPub.getAjax("post", "api/pos.proxy/pointInfo", params) },
  // 等级信息
  levelInfo: function (params) { return apiPub.getAjax("post", "api/pos.proxy/levelInfo", params) },
  // 等级列表
  levelList: function (params) { return apiPub.getAjax("post", "api/pos.proxy/levelList", params) },
}

// 门店消费者管理
mrzzapi.storeConsumer = {
  // 精确搜索会员（手机号或会员卡号）
  searchMember: function (params) { return apiPub.getAjax("post", "api/store_consumer/store_consumer/searchMember", params) },
  // 消费者列表（含统计）
  getList: function (params) { return apiPub.getAjax("post", "api/store_consumer/store_consumer/getList", params) },
  // 消费者详情
  getDetail: function (params) { return apiPub.getAjax("post", "api/store_consumer/store_consumer/getDetail", params) },
  // 消费记录
  getPurchaseRecords: function (params) { return apiPub.getAjax("post", "api/store_consumer/store_consumer/getPurchaseRecords", params) },
  // 数据分析
  getAnalytics: function (params) { return apiPub.getAjax("post", "api/store_consumer/store_consumer/getAnalytics", params) },
  // AI 智能分析
  getAiAnalysis: function (params) { return apiPub.getAjax("post", "api/store_consumer/store_consumer/getAiAnalysis", params) },
  // 消费统计（近1年/同比环比/排名）
  getConsumerStats: function (params) { return apiPub.getAjax("post", "api/store_consumer/store_consumer/getConsumerStats", params) },
  // 门店AI分析
  getStoreAiAnalysis: function (params) { return apiPub.getAjax("post", "api/store_consumer/store_consumer/getStoreAiAnalysis", params) },
  // 标签树（标签组+标签列表）
  getTagTree: function (params) { return apiPub.getAjax("post", "api/store_consumer/store_consumer/getTagTree", params) },
  // 会员标签查询（含选中状态）
  getMemberTags: function (params) { return apiPub.getAjax("post", "api/store_consumer/store_consumer/getMemberTags", params) },
  // 添加会员标签
  addMemberTag: function (params) { return apiPub.getAjax("post", "api/store_consumer/store_consumer/addMemberTag", params) },
  // 删除会员标签
  removeMemberTag: function (params) { return apiPub.getAjax("post", "api/store_consumer/store_consumer/removeMemberTag", params) },
}

// 门店会员同步任务
mrzzapi.syncTask = {
  // 开始全量同步
  startSync: function (params) { return apiPub.getAjax("post", "api/store_consumer/sync_task/startSync", params) },
  // 查询同步进度
  getSyncProgress: function (params) { return apiPub.getAjax("get", "api/store_consumer/sync_task/getSyncProgress", params) },
  // 取消同步
  cancelSync: function (params) { return apiPub.getAjax("post", "api/store_consumer/sync_task/cancelSync", params) },
  // 恢复同步（断点续传）
  resumeSync: function (params) { return apiPub.getAjax("post", "api/store_consumer/sync_task/resumeSync", params) },
  // 获取最后同步信息
  getLastSync: function (params) { return apiPub.getAjax("get", "api/store_consumer/sync_task/getLastSync", params) },
}

// 附近门店模块
mrzzapi.nearbyStore = {
  getProvinces: function () { return apiPub.getAjax("get", "api/nearby_store/getProvinces", {}) },
  getSchemaArray: function () { return apiPub.getAjax("get", "api/nearby_store/getSchemaArray", {}) },
  getSchemaArrayV2: function () { return apiPub.getAjax("get", "api/nearby_store/getSchemaArrayV2", {}) },
  getStoreList: function (params) { return apiPub.getAjax("post", "api/nearby_store/getStoreList", params) },
  getStoreDetail: function (params) { return apiPub.getAjax("post", "api/nearby_store/getStoreDetail", params) },
  searchStore: function (params) { return apiPub.getAjax("post", "api/nearby_store/searchStore", params) },
  getSearchHistory: function (params) { return apiPub.getAjax("post", "api/nearby_store/getSearchHistory", params) },
  addSearchHistory: function (params) { return apiPub.getAjax("post", "api/nearby_store/addSearchHistory", params) },
  deleteSearchHistory: function (params) { return apiPub.getAjax("post", "api/nearby_store/deleteSearchHistory", params) },
  clearSearchHistory: function (params) { return apiPub.getAjax("post", "api/nearby_store/clearSearchHistory", params) },
  reportLocation: function (params) { return apiPub.getAjax("post", "api/nearby_store/reportLocation", params) },
  updateStoreExtras: function (params) { return apiPub.getAjax("post", "api/nearby_store/updateStoreExtras", params) },
}

// 粉丝兑换记录模块
mrzzapi.fansExchangeLog = {
  giftList: function (params) { return apiPub.getAjax("post", "api/fans_exchange_log/giftList", params) },
  couponList: function (params) { return apiPub.getAjax("post", "api/fans_exchange_log/couponList", params) },
  memberGiftList: function (params) { return apiPub.getAjax("post", "api/fans_exchange_log/memberGiftList", params) },
}

// 礼品配置模块（POS 积分兑换）
mrzzapi.giftConfig = {
  // 查询 POS 积分余额
  getPosPoints: function (params) {return apiPub.getAjax("post", "api/gift_config/getPosPoints", params)},
  // POS 积分兑换
  posExchange: function (params) {return apiPub.getAjax("post", "api/gift_config/posExchange", params)},
  // 获取礼品分页列表（支持 mallType 筛选）
  getPageList: function (params) {return apiPub.getAjax("post", "api/gift_config/getPageList", params)},
  // 获取礼品详情（含多券信息）
  getDetail: function (params) {return apiPub.getAjax("post", "api/gift_config/getDetail", params)},
}

mrzzapi.topicPin = {
  // 获取置顶话题
  getPinned: function (params) { return apiPub.getAjax("post", "api/topic_pin/getPinned", params)},
}

// 百货会员集成
mrzzapi.bingkun = {
  // 检查百货会员是否存在
  getCustomerInfoByPhoneExist: function (phone) { return apiPub.getAjax("get", "bingkun/customer/getCustomerInfoByPhoneExist/phone/" + phone, {})},
  // 获取百货会员信息
  getCustomerInfoByPhone: function (phone) { return apiPub.getAjax("get", "bingkun/customer/getcustomerInfobyphone/phone/" + phone, {})},
  // 检查会员购买记录
  getSaleListByMembercodeExist: function (memberCode) { return apiPub.getAjax("get", "bingkun/sale/getSaleListByMembercodeExist/memberCode/" + memberCode, {})},
}

// 商品条码查询
mrzzapi.dlab = {
  // 根据条码获取商品信息
  getItemInfo: function (code69) { return apiPub.getAjax("get", "dlab/Itemprice/getItemInfo/code69/" + code69, {})},
}

// 微信门店接口（DQscTeNvFx 入口）
mrzzapi.wechatStore = {
  getStroeInfo: function (controllerName, params) { return apiPub.getAjax("post", "DQscTeNvFx.php/wechat." + controllerName + "/getStroeInfo", params)},
  getStoreBAList: function (controllerName, params) { return apiPub.getAjax("post", "DQscTeNvFx.php/wechat." + controllerName + "/getStoreBAList", params)},
}

// 产品分类
mrzzapi.productsSort = {
  // 获取分类名称
  getSortNameById: function (params) { return apiPub.getAjax("post", "zfs/products_sort/getSortNameById", params)},
}

// 兑换数量检查
mrzzapi.exchangeGifts = {
  // 检查兑换数量
  checkExchangeCount: function (params) { return apiPub.getAjax("post", "zfs/exchangegifts/checkexchangecount", params)},
}

// 珍珠敲蚌
mrzzapi.muyuPearl = {
  // 获取当前活动
  getActiveActivity: function (params) { return apiPub.getAjax("post", "api/muyu/muyu_pearl/getActiveActivity", params) },
  // [未使用] 获取活动配置
  getActivityConfig: function (params) { return apiPub.getAjax("post", "api/muyu/muyu_pearl/getActivityConfig", params) },
  // 新增珍珠
  addPearl: function (params) { return apiPub.getAjax("post", "api/muyu/muyu_pearl/addPearl", params) },
  // 获取珍珠库存
  getPearlStock: function (params) { return apiPub.getAjax("post", "api/muyu/muyu_pearl/getPearlStock", params) },
  // 兑换珍珠
  exchangePearl: function (params) { return apiPub.getAjax("post", "api/muyu/muyu_pearl/exchangePearl", params) },
  // 抽奖
  drawLottery: function (params) { return apiPub.getAjax("post", "api/muyu/muyu_pearl/drawLottery", params) },
  // [未使用] 获取抽奖结果
  getLotteryResult: function (params) { return apiPub.getAjax("post", "api/muyu/muyu_pearl/getLotteryResult", params) },
  // 检查抽奖资格
  checkLotteryEligibility: function (params) { return apiPub.getAjax("post", "api/muyu/muyu_pearl/checkLotteryEligibility", params) },
  // 回滚抽奖（sendGift失败时调用）
  rollbackLottery: function (params) { return apiPub.getAjax("post", "api/muyu/muyu_pearl/rollbackLottery", params) },
  // 木鱼统计埋点
  addPageVisit: function (params) { return apiPub.getAjax("post", "api/muyu/muyu_statistics/addPageVisit", params) },
}

// 木鱼统计埋点
mrzzapi.muyuStatistics = {
  addPageVisit: function (params) { return apiPub.getAjax("post", "api/muyu/muyu_statistics/addPageVisit", params) },
}


mrzzapi.fansDeactivate = {
  sendCode: function() {
    return apiPub.getAjax('post', 'api/fans_deactivate/sendCode', { openid: store.data.openid });
  },
  apply: function(params) {
    var data = { openid: store.data.openid };
    for (var k in params) { if (params.hasOwnProperty(k)) data[k] = params[k]; }
    return apiPub.getAjax('post', 'api/fans_deactivate/apply', data);
  },
  getStatus: function() {
    return apiPub.getAjax('get', 'api/fans_deactivate/status', { openid: store.data.openid });
  },
  getInfo: function() {
    return apiPub.getAjax('get', 'api/fans_deactivate/info', { openid: store.data.openid });
  },
};

mrzzapi.presetAvatar = {
  getList: function() { return apiPub.getAjax('get', 'api/preset_avatar/getList', {}) },
};

mrzzapi.userFeedback = {
  addOrUp: function(params) { return apiPub.getAjax('post', 'api/feedback/addOrUp', params) },
};

// 我的导购模块
mrzzapi.myGuide = {
  getMyGuideList: function(params) { return apiPub.getAjax('post', 'api/my_guide/getMyGuideList', params) },
};

// 会员政策
mrzzapi.memberPolicy = {
  getVisibleList: function(params) { return apiPub.getAjax('get', 'api/member_policy/getVisibleList', params) },
};

module.exports = mrzzapi