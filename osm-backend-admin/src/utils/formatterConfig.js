/* options */

// 发布状态
export const IssueStatus = {
  0: '待审核',
  1: '发布中',
  2: '未通过',
  3: '未发布',
}
// 是否有视频
export const VideoStatus = {
  0: '否',
  1: '是'
}
// 稿件分类
export const ManuscriptType = {
  1: '关注',
  2: '推荐',
  3: '最新',
  4: '官方'
}
// 品牌/产品故事发布状态
export const BrandStoryStatus = {
  1: '发布中',
  2: '未发布'
}
// banner图位置
export const BannerPosition = {
  1: '主banner',
  2: '左副banner',
  3: '右副banner',
  4: '培训通首页banner'
}

// banner类型
export const BannerType = {
  1: '社区笔记banner',
  2: '会员活动banner',
  3: '开单助手积分商城banner',
  4: '培训通首页banner',
  5: '会员首页banner'
}

// 珍珠币商城类型
export const MallType = {
  1: '通用珍珠币商城',
  2: '开单助手珍珠币商城',
  3: 'POS积分商城'
}

// banner类型
export const LinkType = {
  1: '本小程序内页面',
  2: '公众号文章',
  3: '其他小程序'
}

// banner类型
export const ThemeType = {
  1: '产品种草',
  2: '生活分享',
  3: '（官方）产品介绍',
  4: '（官方）产品搭配',
  5: '（官方）功效讲解',
  6: '（官方）护肤课堂',
}

// 砍价模式
export const BargainType = {
  '1': '必须砍价成功',
  '2': '砍多少算多少',
  '3': '自定义-砍多少算多少'
}

// 头衔等级
export const TitleLevel = {
  1: 'Level-1',
  2: 'Level-2',
  3: 'Level-3'
}
// 活动类型
export const ActivityType = {
  1: '抽奖',
  2: '集赞',
  3: '拉新',
  4: '排行榜',
  5: '问卷',
  6: '砍价',
  7: '拼团',
  8: '盲盒',
  9: '活跃排行榜',
  10: '培训通打卡',
  11: '培训通考试',
}

// 活动类型
export const ActivityTypeSelect = [{
  name: '抽奖',
  label: '抽奖',
  value: '1'
}, {
  name: '集赞',
  label: '集赞',
  value: '2'
}, {
  name: '拉新',
  label: '拉新',
  value: '3'
}, {
  name: '拉新',
  label: '拉新',
  value: '4'
}, {
  name: '问卷',
  label: '问卷',
  value: '5'
}, {
  name: '砍价',
  label: '砍价',
  value: '6'
}, {
  name: '拼团',
  label: '拼团',
  value: '7'
}, {
  name: '盲盒',
  label: '盲盒',
  value: '8'
}, {
  name: '活跃排行榜',
  label: '活跃排行榜',
  value: '9'
}, {
  name: '培训通打卡',
  label: '培训通打卡',
  value: '10'
}, {
  name: '培训通考试',
  label: '培训通考试',
  value: '11'
}]
//举报类型
export const ReportType = {
  1: '违法违禁',
  2: '色情低俗',
  3: '人身攻击',
  4: '有害信息',
  5: '其他',
}
//RMF类型
export const RfmType = {
  1: '重要价值用户',
  2: '重要发展用户',
  3: '重要保持用户',
  4: '重要挽留用户',
  5: '一般价值用户',
  6: '一般发展用户',
  7: '一般保持用户',
  8: '一般挽留用户',
}

//门店级别
export const StoreLevel = [
  {
    label: "总部",
    value: 1
  },
  {
    label: "品牌",
    value: 2
  },
  {
    label: "渠道",
    value: 3
  },
  {
    label: "战区",
    value: 10
  },
  {
    label: "大区",
    value: 4
  },
  {
    label: "省份",
    value: 5
  },
  {
    label: "城市组",
    value: 6
  },
  {
    label: "城市",
    value: 7
  },
  {
    label: "门店组",
    value: 8
  },
  {
    label: "总店",
    value: 11
  },
  {
    label: "分店组",
    value: 12
  },
  {
    label: "门店",
    value: 9
  }
]

//门店分类
export const StoreSortType = {
  1: '总部',
  2: '品牌',
  3: '渠道',
  4: '大区',
  5: '省份',
  6: '城市组',
  7: '城市',
  8: '门店组',
  11: '总店',
  12: '分店组',
  10: '战区/销售部',
  9: '分店/门店',
}

//用户身份
export const UserRole = {
  1: '门店BA--G',
  2: '普通用户--H',
  3: '门店店主/柜长--F',
  4: '城市门店管理/代理商督导--E2',
  5: '城市门店管理--E1',
  6: '代城市经理/主管--D2',
  7: '城市经理/主管--D1',
  8: '省区--C2',
  9: '区域培训师--C1',
  10: '大区--B2',
  11: '总部经理级--B1',
  12: '总经理--A',
  13: '渠道总经理--S',
}

//用户身份V2
export const UserRoleV2 = [
  {
    label: "品牌中心-消费者运营部-总监",
    value: 'PLUS1'
  },
  {
    label: "品牌中心-消费者运营部-经理",
    value: 'PLUS11'
  },
  {
    label: "品牌中心-消费者运营部-职员",
    value: 'PLUS12'
  },
  {
    label: "品牌总经理",
    value: 'S1'
  },
  {
    label: "CS-渠道总经理",
    value: 'A1'
  },
  {
    label: "百货-渠道总经理",
    value: 'A2'
  },
  {
    label: "百货-战区-总监",
    value: 'B1'
  },
  {
    label: "百货-战区-职员",
    value: 'B11'
  },
  {
    label: "CS-总经办-总经理",
    value: 'B2'
  },
  {
    label: "CS-总经办-副总经理",
    value: 'B21'
  },
  {
    label: "CS-总经办-高级活动执行经理",
    value: 'B22'
  },
  {
    label: "CS-总经办-高级稽查执行经理",
    value: 'B23'
  },
  {
    label: "CS-采购办-高级采购执行经理",
    value: 'B3'
  },
  {
    label: "CS-采购办-职员",
    value: 'B31'
  },
  {
    label: "CS-销售支持部-部长",
    value: 'B4'
  },
  {
    label: "CS-销售支持部-职员",
    value: 'B41'
  },
  {
    label: "CS-销售支持部-职员",
    value: 'B5'
  },
  {
    label: "CS-销售部-职员",
    value: 'B51'
  },
  {
    label: "CS-渠道研究部-渠道策略副总监",
    value: 'B6'
  },
  {
    label: "CS-行政人事部-部长",
    value: 'B7'
  },
  {
    label: "CS-行政人事部-职员",
    value: 'B71'
  },
  {
    label: "CS-销售策划部-部长",
    value: 'B8'
  },
  {
    label: "CS-销售策划部-职员",
    value: 'B81'
  },
  {
    label: "CS-新媒体运营部-部长",
    value: 'B9'
  },
  {
    label: "CS-新媒体运营部-职员",
    value: 'B91'
  },
  {
    label: "CS-客服部-部长",
    value: 'B10'
  },
  {
    label: "CS-客服部-职员",
    value: 'B101'
  },
  {
    label: "CS-形象推广部-部长",
    value: 'B-1'
  },
  {
    label: "CS-形象推广部-职员",
    value: 'B-11'
  },
  {
    label: "CS-促销培训部-总监",
    value: 'B-2'
  },
  {
    label: "CS-促销培训部-后台管理员",
    value: 'B-21'
  },
  {
    label: "CS-促销培训部-职员",
    value: 'B-22'
  },
  {
    label: "CS-新零售管理部-总监",
    value: 'B-3'
  },
  {
    label: "CS-新零售管理部-职员",
    value: 'B-31'
  },
  {
    label: "百货-大区",
    value: 'C1'
  },
  {
    label: "百货-区域培训经理",
    value: 'D1'
  },
  {
    label: "百货-省区",
    value: 'D2'
  },
  {
    label: "百货-城市经理/主管",
    value: 'E1'
  },
  {
    label: "百货-代城市经理/主管",
    value: 'F1'
  },
  {
    label: "百货-城市门店管理",
    value: 'G1'
  },
  {
    label: "百货-代理商督导",
    value: 'G2'
  },
  {
    label: "总店老板",
    value: 'H1'
  },
  {
    label: "总店店长",
    value: 'H11'
  },
  {
    label: "总店职员",
    value: 'H12'
  },
  {
    label: "分店组老板",
    value: 'I1'
  },
  {
    label: "分店组店长",
    value: 'I11'
  },
  {
    label: "分店组职员",
    value: 'I12'
  },
  {
    label: "门店老板",
    value: 'J1'
  },
  {
    label: "门店店长/专柜柜长",
    value: 'J11'
  },
  {
    label: "门店店员/美容顾问/导购",
    value: 'J12'
  },
]

//角色限制列表范围
export const RoleRange = [
  {
    name: "S-渠道总经理",
    id: '13',
    value: '13'
  },
  {
    name: "A-总经理",
    id: '12',
    value: '12'
  },
  {
    name: "B1-总部经理级",
    id: '11',
    value: '11'
  },
  {
    name: "B2-大区",
    id: '10',
    value: '10'
  },
  {
    name: "C1-区域培训老师",
    id: '9',
    value: '9'
  },
  {
    name: "C2-省区",
    id: '8',
    value: '8'
  },
  {
    name: "D1-城市经理/主管",
    id: '7',
    value: '7'
  },
  {
    name: "D2-代城市经理/主管",
    id: '6',
    value: '6'
  },
  {
    name: "E1-城市门店管理",
    id: '5',
    value: '5'
  },
  {
    name: "E2-城市门店管理/代理商督导",
    id: '4',
    value: '4'
  },
  {
    name: "F-门店店主/柜长",
    id: '3',
    value: '3'
  },
  {
    name: "G-门店BA",
    id: '1',
    value: '1'
  },
  {
    name: "H-普通用户",
    id: '2',
    value: '2'
  }
]

export const RoleLimit = [{
  name: "S",
  value: '13'
},
{
  name: "A",
  value: '12'
},
{
  name: "B1",
  value: '11'
},
{
  name: "B2",
  value: '10'
},
{
  name: "C1",
  value: '9'
},
{
  name: "C2",
  value: '8'
},
{
  name: "D1",
  value: '7'
},
{
  name: "D2",
  value: '6'
},
{
  name: "E1",
  value: '5'
},
{
  name: "E2",
  value: '4'
},
{
  name: "F",
  value: '3'
},
{
  name: "G",
  value: '1'
},
{
  name: "H",
  value: '2'
}
]
export const MapRole = {
  '13': "S",
  '12': "A",
  '11': "B1",
  '10': "B2",
  '9': "C1",
  '8': "C2",
  '7': "D1",
  '6': "D2",
  '5': "E1",
  '4': "E2",
  '3': "F",
  '1': "G",
  '2': "H"
}
//拉新类型
export const pullNewType = {
  "1": "限时拉新",
  "2": "日常拉新"
}

//点击人点击时的状态
export const fansType = {
  1: "新游客",
  2: "游客",
  3: "浅注册",
  4: "深注册",
}

//点击人点击时的状态
// export const FansRole = {
//   1: "BA",
//   2: "非BA",
//   3: "总监",
//   4: "大区经理",
//   5: "门店负责人"
// }

// 惊喜配置类型
export const SurpriseType = {
  1: '抽奖',
  2: '拉新',
  3: '签到',
  4: '问卷',
}
// 活动状态
export const ActivityStatus = {
  1: '未开始',
  2: '进行中',
  3: '已结束',
}

//访问来源key
export const access_source_key = {
  1: "小程序历史列表",
  2: "搜索",
  3: "会话",
  4: "扫一扫二维码",
  5: "公众号主页",
  6: "聊天顶部",
  7: "系统桌面",
  8: "小程序主页",
  9: "附近的小程序",
  10: "其他",
  11: "模板消息",
  12: "客服消息",
  13: "公众号菜单",
  14: "APP分享",
  15: "支付完成页",
  16: "长按识别二维码",
  17: "相册选取二维码",
  18: "公众号文章",
  19: "钱包",
  20: "卡包",
  21: "小程序内卡券",
  22: "其他小程序",
  23: "其他小程序返回",
  24: "卡券适用门店列表",
  25: "搜索框快捷入口",
  26: "小程序客服消息",
  27: "公众号下发",
  28: "系统会话菜单",
  29: "任务栏-最近使用",
  30: "长按小程序菜单圆点",
  31: "连wifi成功页",
  32: "城市服务",
  33: "微信广告",
  34: "其他移动应用",
  35: "发现入口-我的小程序",
  36: "任务栏-我的小程序",
  37: "微信圈子",
  38: "手机充值",
  39: "H5",
  40: "插件",
  41: "大家在用",
  42: "发现页",
  43: "浮窗",
  44: "附近的人",
  45: "看一看",
  46: "朋友圈",
  47: "企业微信",
  48: "视频",
  49: "收藏",
  50: "微信红包",
  51: "微信游戏中心",
  52: "摇一摇",
  53: "公众号导购消息",
  54: "识物",
  55: "小程序订单",
  56: "小程序直播",
  57: "群工具",
}
//访问时长key
export const access_staytime_key = {
  1: "0-2s",
  2: "3-5s",
  3: "6-10s",
  4: "11-20s",
  5: "20-30s",
  6: "30-50s",
  7: "50-100s",
  8: ">100s",
}
//访问深度key
export const access_depth_key = {
  1: "1页",
  2: "2页",
  3: "3页",
  4: "4页",
  5: "5页",
  6: "6-10页",
  7: ">10页",
}

//访问分布类型
export const IndexCode = {
  'access_source_session_cnt': "访问来源分布",
  'access_staytime_info': "访问时长分布",
  'access_depth_info': "访问深度分布",
  'access_source_visit_uv': "场景id访问uv",
}

// 积分来源
export const IntegralType = {
  0: '礼品兑换',
  1: '转发',
  2: '评论',
  3: '首次发布内容奖励',
  4: '官方推荐',
  5: '完善资料',
  6: '活动积分',
  7: '深注册',
  8: '日常签到',
  9: '连续签到7天',
  10: '连续签到14天',
  11: '连续签到30天',
  12: '补签',
  13: '抢沙发评论（第一条)',
  14: '关注1位内容作者',
  15: '每日评论10篇内容',
  16: '日常发布图文稿件1篇',
  17: '日常发布视频稿件1篇',
  18: '官方指定话题',
  19: '每月连续发布稿件天数>=7',
  20: '邀请5位成功注册',
  21: '新秀',
  22: '达人',
  23: '王者',
  24: '积分变动',
  25: '每月连续发布稿件天数>=15',
  26: '抽奖',
  27: '集赞',
  28: '拉新',
  29: '排行榜',
  30: '问卷调查',
  31: '盲盒',
  32: '24好玩',
  33: '每日发文',
  34: '话题广场',
  35: '收藏文稿',
  36: '完成核销',
  37: '砍价',
  38: '拼团',
  39: '二级分销',
  40: '新品预约',
  41: '护理预约',
  42: '评论官方稿件额外奖励',
  43: '课程奖励',
  44: '敲蚌游戏奖励',
}
// 积分来源选择
export const IntegralTypeSelect = [{
  name: '礼品兑换',
  label: '礼品兑换',
  value: '0'
},
{
  name: '转发',
  label: '转发',
  value: '1'
},
{
  name: '评论',
  label: '评论',
  value: '2'
},
{
  name: '首次发布内容奖励',
  label: '首次发布内容奖励',
  value: '3'
},
{
  name: '官方推荐',
  label: '官方推荐',
  value: '4'
},
{
  name: '完善资料',
  label: '完善资料',
  value: '5'
},
{
  name: '活动积分',
  label: '活动积分',
  value: '6'
},
{
  name: '深注册',
  label: '深注册',
  value: '7'
},
{
  name: '日常签到',
  label: '日常签到',
  value: '8'
},
{
  name: '连续签到7天',
  label: '连续签到7天',
  value: '9'
},
{
  name: '连续签到14天',
  label: '连续签到14天',
  value: '10'
},
{
  name: '连续签到30天',
  label: '连续签到30天',
  value: '11'
},
{
  name: '补签',
  label: '补签',
  value: '12'
},
{
  name: '抢沙发评论（第一条)',
  label: '抢沙发评论（第一条)',
  value: '13'
},
{
  name: '关注1位内容作者',
  label: '关注1位内容作者',
  value: '14'
},
{
  name: '每日评论10篇内容',
  label: '每日评论10篇内容',
  value: '15'
},
{
  name: '日常发布图文稿件1篇',
  label: '日常发布图文稿件1篇',
  value: '16'
},
{
  name: '日常发布视频稿件1篇',
  label: '日常发布视频稿件1篇',
  value: '17'
},
{
  name: '官方指定话题',
  label: '官方指定话题',
  value: '18'
},
{
  name: '每月连续发布稿件天数>=7',
  label: '每月连续发布稿件天数>=7',
  value: '19'
},
{
  name: '邀请5位成功注册',
  label: '邀请5位成功注册',
  value: '20'
},
{
  name: '新秀',
  label: '新秀',
  value: '21'
},
{
  name: '达人',
  label: '达人',
  value: '22'
},
{
  name: '王者',
  label: '王者',
  value: '23'
},
{
  name: '积分变动',
  label: '积分变动',
  value: '24'
},
{
  name: '每月连续发布稿件天数>=15',
  label: '每月连续发布稿件天数>=15',
  value: '25'
},
{
  name: '抽奖',
  label: '抽奖',
  value: '26'
},
{
  name: '集赞',
  label: '集赞',
  value: '27'
},
{
  name: '拉新',
  label: '拉新',
  value: '28'
},
{
  name: '排行榜',
  label: '排行榜',
  value: '29'
},
{
  name: '问卷调查',
  label: '问卷调查',
  value: '30'
},
{
  name: '盲盒',
  label: '盲盒',
  value: '31'
},
{
  name: '24好玩',
  label: '24好玩',
  value: '32'
},
{
  name: '每日发文',
  label: '每日发文',
  value: '33'
},
{
  name: '话题广场',
  label: '话题广场',
  value: '34'
},
{
  name: '收藏文稿',
  label: '收藏文稿',
  value: '35'
},
{
  name: '完成核销',
  label: '完成核销',
  value: '36'
},
{
  name: '砍价',
  label: '砍价',
  value: '37'
},
{
  name: '拼团',
  label: '拼团',
  value: '38'
},
{
  name: '二级分销',
  label: '二级分销',
  value: '39'
},
{
  name: '新品预约',
  label: '新品预约',
  value: '40'
},
{
  name: '护理预约',
  label: '护理预约',
  value: '41'
},
{
  name: '评论官方稿件额外奖励',
  label: '评论官方稿件额外奖励',
  value: '42'
},
{
  name: '课程奖励',
  label: '课程奖励',
  value: '43'
},
{
  name: '敲蚌游戏奖励',
  label: '敲蚌游戏奖励',
  value: '44'
},
]



//任务类型
export const TaskType = {
  1: "每日发文",
  2: "话题广场",
  3: "完成核销【BA专享】",
  4: "排行榜",
  5: "集赞",
  6: "拉新",
  7: "砍价",
  8: '拼团',
  9: '盲盒',
  10: '关注用户',
  11: '评论文稿',
  12: '收藏文稿',
  13: '游戏',
  14: '分享',
  15: '线下购买核销',
  16: '签到',
}
export const TaskTypeList = [{
  name: "每日发文",
  value: "1"
},
{
  name: "话题广场",
  value: "2"
},
{
  name: "完成核销【BA专享】",
  value: "3"
},
{
  name: "排行榜",
  value: "4"
},
{
  name: "集赞",
  value: "5"
},
{
  name: "拉新",
  value: "6"
},
{
  name: "砍价",
  value: "7"
},
{
  name: "拼团",
  value: "8"
},
{
  name: "盲盒",
  value: "9"
},
{
  name: "关注用户",
  value: "10"
},
{
  name: "评论文稿",
  value: "11"
},
{
  name: "收藏文稿",
  value: "12"
},
{
  name: "游戏",
  value: "13"
},
{
  name: "分享",
  value: "14"
},
{
  name: "线下购买核销",
  value: "15"
},
{
  name: "签到",
  value: "16"
},
]

export const ChannelType = {
  0: "其他",
  1: "百货渠道",
  2: "线上渠道",
  3: "活动",
  4: "公众号",
  5: "门店",
}

export const OrderstateType = {
  0: "待支付",
  1: "已支付/待发货/待提货",
  2: "已发货",
  3: "已完成/已核销",
  4: "已退款",
}

export const EmsStateType = {
  0: "在途",
  1: "揽收",
  2: "疑难",
  3: "签收",
  4: "退签",
  5: "派件",
  6: "退回",
  7: "转投",
  8: "清关",
  14: "拒签",
}

export const IncentiveTemplateType = {
  1: "课程积分",
  2: "头衔",
  3: "珍珠币",
  4: "小程序内礼品",
  5: "口头奖励",
}

export const IncentiveTemplateTypeButtonType = {
  1: "el-tag--primary",
  2: "el-tag--success",
  3: "el-tag--warning",
  4: "el-tag--danger",
  5: "el-tag--info",
}

export const multimediaType = {
  1: "视频",
  2: "直播",
  3: "图片",
  4: "富文本",
  5: "多图片",
}

export const multimediaButtonType = {
  1: "el-tag--primary el-icon-video-camera-solid",
  2: "el-tag--success el-icon-camera-solid",
  3: "el-tag--warning el-icon-picture",
  4: "el-tag--danger el-icon-s-order",
  5: "el-tag--info el-icon-s-grid",
}


export const questionsButtonType = {
  1: "el-tag--primary el-icon-help",
  2: "el-tag--success el-icon-more-outline",
  3: "el-tag--warning el-icon-check"
}

export const examButtonType = {
  0: "el-tag--warning",
  1: "el-tag--primary",
  2: "el-tag--success"
}

export const diyCRMCouponConfigButtonType = {
  1: "el-tag--primary el-icon-shopping-cart-full",
  2: "el-tag--success el-icon-price-tag",
  3: "el-tag--warning el-icon-user"
}

export const diyCRMCouponConfigButtonType2 = {
  1: "el-tag--info plain el-icon-refresh-right",
  2: "el-tag--danger plain el-icon-timer",
}

export const diyCRMCouponConfigButtonType3 = {
  1: "el-tag--success dark",
  2: "el-tag--danger dark",
}


export const downloadFileType = [
  {
    name: "图片",
    value: "image"
  },
  {
    name: "ppt文件",
    value: "ppt"
  },
  {
    name: "百度网盘分享链接",
    value: "baiduwangpan"
  },
  {
    name: "pdf文件",
    value: "pdf"
  }, 
  {
    name: "excel文件",
    value: "excel"
  }, 
  {
    name: "word文件",
    value: "word"
  }, 
  {
    name: "视频",
    value: "video"
  }, 
  {
    name: "其他",
    value: "other"
  },
]
/* 字段 */
// export const FieldTypeOps = [{
//     name: '输入框',
//     value: "input"
//   },
//   {
//     name: '多行文本框',
//     value: "textarea"
//   },
//   {
//     name: '日期',
//     value: "date"
//   },
//   {
//     name: '下拉框',
//     value: "select"
//   },
//   {
//     name: '中心代码',
//     value: "code"
//   },
//   {
//     name: '视频',
//     value: "video"
//   },
//   {
//     name: '图片',
//     value: "pics"
//   },
//   {
//     name: '单选框',
//     value: "radio"
//   },
//   {
//     name: '多选框',
//     value: "checkbox"
//   }
// ]
// export const FieldTypeVals = {
//   "input": "输入框",
//   "textarea": "多行文本框",
//   "date": "日期",
//   "select": "下拉框",
//   "code": "中心代码",
//   "video": "视频",
//   "pics": "图片",
//   "radio": "单选框",
//   "checkbox": "多选框",
// }

/* 输入框type */
// export const FieldIptTypeOps = [{
//     name: '文本输入键盘',
//     value: "text"
//   },
//   {
//     name: '数字输入键盘',
//     value: "number"
//   },
//   {
//     name: '身份证输入键盘',
//     value: "idcard"
//   },
//   {
//     name: '带小数点的数字键盘',
//     value: "digit"
//   }
// ]
