import mrzzapiCM from './mrzzapiCommon'

const mrzzapi = {}

mrzzapi._z = {
  storesortManage: {
    //  删除
    deleteRecord: function(params) {
      return new Promise(function(resolve, reject) {
        mrzzapiCM.getAjax('post', '/storesort.index/del', params).then(resolve, reject)
      })
    }
  },
  vmcMachineManage: {

    getPageRecord: function(params) {
      return new Promise(function(resolve, reject) {
        mrzzapiCM.getAjax('post', '/vmc.vmc_machine/getPageRecord', params).then(resolve, reject)
      })
    },
    recordDetail: function(params) {
      return new Promise(function(resolve, reject) {
        mrzzapiCM.getAjax('post', '/vmc.vmc_machine/recordDetail', params).then(resolve, reject)
      })
    },
    updateRecord: function(params) {
      return new Promise(function(resolve, reject) {
        mrzzapiCM.getAjax('post', '/vmc.vmc_machine/updateRecord', params).then(resolve, reject)
      })
    },
    onlineRecord: function(params) {
      return new Promise(function(resolve, reject) {
        mrzzapiCM.getAjax('post', '/vmc.vmc_machine/onlineRecord', params).then(resolve, reject)
      })
    },
    offlineRecord: function(params) {
      return new Promise(function(resolve, reject) {
        mrzzapiCM.getAjax('post', '/vmc.vmc_machine/offlineRecord', params).then(resolve, reject)
      })
    },
    deleteRecord: function(params) {
      return new Promise(function(resolve, reject) {
        mrzzapiCM.getAjax('post', '/vmc.vmc_machine/deleteRecord', params).then(resolve, reject)
      })
    },
    addRecord: function(params) {
      return new Promise(function(resolve, reject) {
        mrzzapiCM.getAjax('post', '/vmc.vmc_machine/addRecord', params).then(resolve, reject)
      })
    },
    getSelectList: function(params) {
      return new Promise(function(resolve, reject) {
        mrzzapiCM.getAjax('post', '/vmc.vmc_machine/getSelectList', params).then(resolve, reject)
      })
    },
    getStoreSelectList: function(params) {
      return new Promise(function(resolve, reject) {
        mrzzapiCM.getAjax('post', '/vmc.vmc_machine/getStoreSelectList', params).then(resolve, reject)
      })
    }
  },

  vmcAdmin: {
    getPageRecord: function(params) {
      return new Promise(function(resolve, reject) {
        mrzzapiCM.getAjax('post', '/vmc.vmc_admin/getPageRecord', params).then(resolve, reject)
      })
    },
    addRecord: function(params) {
      return new Promise(function(resolve, reject) {
        mrzzapiCM.getAjax('post', '/vmc.vmc_admin/addRecord', params).then(resolve, reject)
      })
    },
    deleteRecord: function(params) {
      return new Promise(function(resolve, reject) {
        mrzzapiCM.getAjax('post', '/vmc.vmc_admin/deleteRecord', params).then(resolve, reject)
      })
    }
  },

  vmcAc: {
    getPageRecord: function(params) {
      return new Promise(function(resolve, reject) {
        mrzzapiCM.getAjax('post', '/vmc.vmc_activity/getPageRecord', params).then(resolve, reject)
      })
    },
    addRecord: function(params) {
      return new Promise(function(resolve, reject) {
        mrzzapiCM.getAjax('post', '/vmc.vmc_activity/addRecord', params).then(resolve, reject)
      })
    },
    getSelectList: function(params) {
      return new Promise(function(resolve, reject) {
        mrzzapiCM.getAjax('post', '/vmc.vmc_activity/getSelectList', params).then(resolve, reject)
      })
    },
    recordDetail: function(params) {
      return new Promise(function(resolve, reject) {
        mrzzapiCM.getAjax('post', '/vmc.vmc_activity/recordDetail', params).then(resolve, reject)
      })
    },
    updateRecord: function(params) {
      return new Promise(function(resolve, reject) {
        mrzzapiCM.getAjax('post', '/vmc.vmc_activity/updateRecord', params).then(resolve, reject)
      })
    },
    onlineRecord: function(params) {
      return new Promise(function(resolve, reject) {
        mrzzapiCM.getAjax('post', '/vmc.vmc_activity/onlineRecord', params).then(resolve, reject)
      })
    },
    offlineRecord: function(params) {
      return new Promise(function(resolve, reject) {
        mrzzapiCM.getAjax('post', '/vmc.vmc_activity/offlineRecord', params).then(resolve, reject)
      })
    },
    deleteRecord: function(params) {
      return new Promise(function(resolve, reject) {
        mrzzapiCM.getAjax('post', '/vmc.vmc_activity/deleteRecord', params).then(resolve, reject)
      })
    }
  },

  vmcOrder: {
    getPageRecord: function(params) {
      return new Promise(function(resolve, reject) {
        mrzzapiCM.getAjax('post', '/vmc.vmc_order/getPageRecord', params).then(resolve, reject)
      })
    },
    exportOrder: function(params) {
      return new Promise(function(resolve, reject) {
        mrzzapiCM.getAjax('post', '/vmc.vmc_order/exportRecord', params, 'blob').then(resolve, reject)
      })
    }
  },

  exchangeGift: {
    exportRecord: function(params) {
      return new Promise(function(resolve, reject) {
        mrzzapiCM.getAjax('post', '/export.export/exportRecord', params, 'blob').then(resolve, reject)
      })
    }
  },

  // 25年3月-签到礼
  // 活动管理
  bhftSigninActivity: {
    addRecord: function(params) {
      return new Promise(function(resolve, reject) {
        mrzzapiCM.getAjax('post', '/bhftsignin.bhft_signin_activity/addRecord', params).then(resolve, reject)
      })
    },
    deleteRecord: function(params) {
      return new Promise(function(resolve, reject) {
        mrzzapiCM.getAjax('post', '/bhftsignin.bhft_signin_activity/deleteRecord', params).then(resolve, reject)
      })
    },
    updateRecord: function(params) {
      return new Promise(function(resolve, reject) {
        mrzzapiCM.getAjax('post', '/bhftsignin.bhft_signin_activity/updateRecord', params).then(resolve, reject)
      })
    },
    getPageRecord: function(params) {
      return new Promise(function(resolve, reject) {
        mrzzapiCM.getAjax('post', '/bhftsignin.bhft_signin_activity/getPageRecord', params).then(resolve, reject)
      })
    },
    onlineRecord: function(params) {
      return new Promise(function(resolve, reject) {
        mrzzapiCM.getAjax('post', '/bhftsignin.bhft_signin_activity/onlineRecord', params).then(resolve, reject)
      })
    },
    offlineRecord: function(params) {
      return new Promise(function(resolve, reject) {
        mrzzapiCM.getAjax('post', '/bhftsignin.bhft_signin_activity/offlineRecord', params).then(resolve, reject)
      })
    },
    recordDetail: function(params) {
      return new Promise(function(resolve, reject) {
        mrzzapiCM.getAjax('post', '/bhftsignin.bhft_signin_activity/recordDetail', params).then(resolve, reject)
      })
    },
    getSelectList: function(params) {
      return new Promise(function(resolve, reject) {
        mrzzapiCM.getAjax('post', '/bhftsignin.bhft_signin_activity/getSelectList', params).then(resolve, reject)
      })
    },
    getMyGiftSelectList: function(params) {
      return new Promise(function(resolve, reject) {
        mrzzapiCM.getAjax('post', '/bhftsignin.my_gifts/getSelectList', params).then(resolve, reject)
      })
    },
    getStoreSelectList: function(params) {
      return new Promise(function(resolve, reject) {
        mrzzapiCM.getAjax('post', '/bhftsignin.store/getSelectList', params).then(resolve, reject)
      })
    }
  },
  // 活动管理员
  bhftSigninAdministrator: {
    addRecord: function(params) {
      return new Promise(function(resolve, reject) {
        mrzzapiCM.getAjax('post', '/bhftsignin.bhft_signin_administrator/addRecord', params).then(resolve, reject)
      })
    },
    deleteRecord: function(params) {
      return new Promise(function(resolve, reject) {
        mrzzapiCM.getAjax('post', '/bhftsignin.bhft_signin_administrator/deleteRecord', params).then(resolve, reject)
      })
    },
    updateRecord: function(params) {
      return new Promise(function(resolve, reject) {
        mrzzapiCM.getAjax('post', '/bhftsignin.bhft_signin_administrator/updateRecord', params).then(resolve, reject)
      })
    },
    getPageRecord: function(params) {
      return new Promise(function(resolve, reject) {
        mrzzapiCM.getAjax('post', '/bhftsignin.bhft_signin_administrator/getPageRecord', params).then(resolve, reject)
      })
    },
    onlineRecord: function(params) {
      return new Promise(function(resolve, reject) {
        mrzzapiCM.getAjax('post', '/bhftsignin.bhft_signin_administrator/onlineRecord', params).then(resolve, reject)
      })
    },
    offlineRecord: function(params) {
      return new Promise(function(resolve, reject) {
        mrzzapiCM.getAjax('post', '/bhftsignin.bhft_signin_administrator/offlineRecord', params).then(resolve, reject)
      })
    },
    recordDetail: function(params) {
      return new Promise(function(resolve, reject) {
        mrzzapiCM.getAjax('post', '/bhftsignin.bhft_signin_administrator/recordDetail', params).then(resolve, reject)
      })
    },
    getSelectList: function(params) {
      return new Promise(function(resolve, reject) {
        mrzzapiCM.getAjax('post', '/bhftsignin.bhft_signin_administrator/getSelectList', params).then(resolve, reject)
      })
    }
  },
  // 活动记录
  bhftSigninRecord: {
    deleteRecord: function(params) {
      return new Promise(function(resolve, reject) {
        mrzzapiCM.getAjax('post', '/bhftsignin.bhft_signin_exchange_record/deleteRecord', params).then(resolve, reject)
      })
    },
    updateRecord: function(params) {
      return new Promise(function(resolve, reject) {
        mrzzapiCM.getAjax('post', '/bhftsignin.bhft_signin_exchange_record/updateRecord', params).then(resolve, reject)
      })
    },
    getPageRecord: function(params) {
      return new Promise(function(resolve, reject) {
        mrzzapiCM.getAjax('post', '/bhftsignin.bhft_signin_exchange_record/getPageRecord', params).then(resolve, reject)
      })
    },
    recordDetail: function(params) {
      return new Promise(function(resolve, reject) {
        mrzzapiCM.getAjax('post', '/bhftsignin.bhft_signin_exchange_record/recordDetail', params).then(resolve, reject)
      })
    },
    exportRecord: function(params) {
      return new Promise(function(resolve, reject) {
        mrzzapiCM.getAjax('post', '/bhftsignin.bhft_signin_exchange_record/exportRecord', params, 'blob').then(resolve, reject)
      })
    }
  },

  // BA考试
  baExamManage: {

    // 试卷分页
    getPageRecord: function(params) {
      return new Promise(function(resolve, reject) {
        mrzzapiCM.getAjax('post', '/bhfexam.admin_bhfexam/getPageRecord', params).then(resolve, reject)
      })
    },
    // 导出考试记录
    exportRecord: function(params) {
      return new Promise(function(resolve, reject) {
        mrzzapiCM.getAjax('post', '/export.export/exportBaExamRecord', params, 'blob').then(resolve, reject)
      })
    },
    // 试题分页
    getQuertionPageRecord: function(params) {
      return new Promise(function(resolve, reject) {
        mrzzapiCM.getAjax('post', '/bhfexam.admin_bhfexam/getQuertionPageRecord', params).then(resolve, reject)
      })
    },
    // 试题详情
    quertionRecordDetail: function(params) {
      return new Promise(function(resolve, reject) {
        mrzzapiCM.getAjax('post', '/bhfexam.admin_bhfexam/quertionRecordDetail', params).then(resolve, reject)
      })
    },
    // 新增试卷
    examAddRecord: function(params) {
      return new Promise(function(resolve, reject) {
        mrzzapiCM.getAjax('post', '/bhfexam.admin_bhfexam/examAddRecord', params).then(resolve, reject)
      })
    },
    // 试卷详情
    examRecordDetail: function(params) {
      return new Promise(function(resolve, reject) {
        mrzzapiCM.getAjax('post', '/bhfexam.admin_bhfexam/examRecordDetail', params).then(resolve, reject)
      })
    },
    // 编辑试卷
    examUpdateRecord: function(params) {
      return new Promise(function(resolve, reject) {
        mrzzapiCM.getAjax('post', '/bhfexam.admin_bhfexam/examUpdateRecord', params).then(resolve, reject)
      })
    },
    // 试卷选择列表
    getExamSelectList: function(params) {
      return new Promise(function(resolve, reject) {
        mrzzapiCM.getAjax('post', '/bhfexam.admin_bhfexam/getExamSelectList', params).then(resolve, reject)
      })
    },
    // 新增试卷
    addQuestionRecord: function(params) {
      return new Promise(function(resolve, reject) {
        mrzzapiCM.getAjax('post', '/bhfexam.admin_bhfexam/addQuestionRecord', params).then(resolve, reject)
      })
    },
    // 更新试题
    updateQuestionRecord: function(params) {
      return new Promise(function(resolve, reject) {
        mrzzapiCM.getAjax('post', '/bhfexam.admin_bhfexam/updateQuestionRecord', params).then(resolve, reject)
      })
    },
    // 导入试题
    importExcelToUpdate: function(params) {
      return new Promise(function(resolve, reject) {
        mrzzapiCM.getAjax('post', '/export.up_load/upLoadExcel', params, 'blob').then(resolve, reject)
      })
    },
    // 删除试题
    deleteQuestionRecord: function(params) {
      return new Promise(function(resolve, reject) {
        mrzzapiCM.getAjax('post', '/bhfexam.admin_bhfexam/deleteQuestionRecord', params).then(resolve, reject)
      })
    },
    // 批量删除试题
    batchDeleteQuestions: function(params) {
      return new Promise(function(resolve, reject) {
        mrzzapiCM.getAjax('post', '/bhfexam.admin_bhfexam/batchDeleteQuestions', params).then(resolve, reject)
      })
    },
    // 更新题目排序
    updateQuestionSort: function(params) {
      return new Promise(function(resolve, reject) {
        mrzzapiCM.getAjax('post', '/bhfexam.admin_bhfexam/updateQuestionSort', params).then(resolve, reject)
      })
    },
    // 增强导入试题（前端解析后JSON数据）
    importQuestions: function(params) {
      return new Promise(function(resolve, reject) {
        mrzzapiCM.getAjax('post', '/bhfexam.admin_bhfexam/importQuestions', params).then(resolve, reject)
      })
    },
    // === 统计相关 API ===
    // 统计总览
    getStatsSummary: function(params) {
      return new Promise(function(resolve, reject) {
        mrzzapiCM.getAjax('post', '/bhfexam.admin_bhfexam_stats/getSummary', params).then(resolve, reject)
      })
    },
    // 分数分布
    getScoreDistribution: function(params) {
      return new Promise(function(resolve, reject) {
        mrzzapiCM.getAjax('post', '/bhfexam.admin_bhfexam_stats/getScoreDistribution', params).then(resolve, reject)
      })
    },
    // 题目正确率
    getQuestionAccuracy: function(params) {
      return new Promise(function(resolve, reject) {
        mrzzapiCM.getAjax('post', '/bhfexam.admin_bhfexam_stats/getQuestionAccuracy', params).then(resolve, reject)
      })
    },
    // 答题时长分布
    getDurationDistribution: function(params) {
      return new Promise(function(resolve, reject) {
        mrzzapiCM.getAjax('post', '/bhfexam.admin_bhfexam_stats/getDurationDistribution', params).then(resolve, reject)
      })
    },
    // 参与人数趋势
    getParticipantTrend: function(params) {
      return new Promise(function(resolve, reject) {
        mrzzapiCM.getAjax('post', '/bhfexam.admin_bhfexam_stats/getParticipantTrend', params).then(resolve, reject)
      })
    },
    // 导出CSV
    exportRecordCsv: function(params) {
      return new Promise(function(resolve, reject) {
        mrzzapiCM.getAjax('post', '/bhfexam.admin_bhfexam/exportRecordCsv', params, 'blob').then(resolve, reject)
      })
    }
  },

  bhacManage: {
    // 试卷分页
    getPageRecord: function(params) {
      return new Promise(function(resolve, reject) {
        mrzzapiCM.getAjax('post', '/bhac.bhac_export/getPageRecord', params).then(resolve, reject)
      })
    },
    // 导出考试记录
    exportRecord: function(params) {
      return new Promise(function(resolve, reject) {
        mrzzapiCM.getAjax('post', '/export.export/exportBhacRecord', params, 'blob').then(resolve, reject)
      })
    }
  },
  bhTopicContributionManage: {
    // 导出记录
    exportRecord: function(params) {
      return new Promise(function(resolve, reject) {
        mrzzapiCM.getAjax('post', '/export.export/exportTopicContributionRecord', params, 'blob').then(resolve, reject)
      })
    }
  },

  // 话题置顶管理
  topicPinManage: {
    // 设置置顶
    setPin: function(params) {
      return new Promise(function(resolve, reject) {
        mrzzapiCM.getAjax('post', '/topic_pin/setPin', params).then(resolve, reject)
      })
    },
    // 取消置顶
    unpin: function(params) {
      return new Promise(function(resolve, reject) {
        mrzzapiCM.getAjax('post', '/topic_pin/unpin', params).then(resolve, reject)
      })
    },
    // 查询置顶
    getPinned: function(params) {
      return new Promise(function(resolve, reject) {
        mrzzapiCM.getAjax('post', '/topic_pin/getPinned', params).then(resolve, reject)
      })
    }
  },

  // 小程序用户管理
  userManage: {
    getUserList: function(params) {
      return new Promise(function(resolve, reject) {
        mrzzapiCM.getAjax('post', '/fans/getPageList', params).then(resolve, reject)
      })
    },
    // 用户分页列表（fans_manage，支持 snake_case 参数）
    getUserPageList: function(params) {
      return new Promise(function(resolve, reject) {
        mrzzapiCM.getAjax('post', 'fans_manage/getPageList', params).then(resolve, reject)
      })
    }
  },

  // refs ISSUE-OSM2-07 手机号变更（fans_id + target_phone → 双列对比 → 确认变更）
  // 后端实现：api 模块 zfs/FansPhoneChange（对齐兄弟 FansStoreRepair）
  // 完整 URL：https://mrzz.osmyxy.com/api/zfs/fans_phone_change/change_preview|change_submit
  fansPhoneChange: {
    // A · 预览：返回 current / duplicate / target_pos 三段
    preview: (params) => mrzzapiCM.getAjax('post', '/zfs/fans_phone_change/change_preview', params),
    // B · 提交：成功后返回 fans_id / new_phone / audit_id
    submit: (params) => mrzzapiCM.getAjax('post', '/zfs/fans_phone_change/change_submit', params)
  },

  // 修复小程序门店绑定
  fansStoreRepair: {
    problemStoreList: (p) => mrzzapiCM.getAjax('post', '/zfs/fans_store_repair/problemStoreList', p),
    scanProblemStores: (p) => mrzzapiCM.getAjax('post', '/zfs/fans_store_repair/scanProblemStores', p),
    addProblemStores: (p) => mrzzapiCM.getAjax('post', '/zfs/fans_store_repair/addProblemStores', p),
    excludeProblemStores: (p) => mrzzapiCM.getAjax('post', '/zfs/fans_store_repair/excludeProblemStores', p),
    preview: (p) => mrzzapiCM.getAjax('post', '/zfs/fans_store_repair/preview', p),
    start: (p) => mrzzapiCM.getAjax('post', '/zfs/fans_store_repair/start', p),
    runBatch: (p) => mrzzapiCM.getAjax('post', '/zfs/fans_store_repair/runBatch', p),
    cancel: (p) => mrzzapiCM.getAjax('post', '/zfs/fans_store_repair/cancel', p),
    runs: (p) => mrzzapiCM.getAjax('post', '/zfs/fans_store_repair/runs', p),
    items: (p) => mrzzapiCM.getAjax('post', '/zfs/fans_store_repair/items', p),
    retryFailed: (p) => mrzzapiCM.getAjax('post', '/zfs/fans_store_repair/retryFailed', p)
  },

  // 用户投稿
  contents: {
    getContributes: function(params) {
      return new Promise(function(resolve, reject) {
        mrzzapiCM.getAjax('post', '/contribution_record/getPageList', params).then(resolve, reject)
      })
    }
  },

  // 积分记录
  integralManage: {
    getIntegralRecord: function(params) {
      return new Promise(function(resolve, reject) {
        mrzzapiCM.getAjax('post', '/integral_details/getPageList', params).then(resolve, reject)
      })
    }
  },

  // 兑换记录
  giftManage: {
    getExchangeList: function(params) {
      return new Promise(function(resolve, reject) {
        mrzzapiCM.getAjax('post', '/exchange_gifts/getPageList', params).then(resolve, reject)
      })
    }
  },

  // 门店管理（PHP admin API）
  adminStore: {
    getStoreList: function(params) {
      return new Promise(function(resolve, reject) {
        mrzzapiCM.getAjax('post', 'nearby_store/getAdminStoreList', params).then(resolve, reject)
      })
    },
    getStoreDetail: function(params) {
      return new Promise(function(resolve, reject) {
        mrzzapiCM.getAjax('post', 'nearby_store/getAdminStoreDetail', params).then(resolve, reject)
      })
    },
    updateStore: function(params) {
      return new Promise(function(resolve, reject) {
        mrzzapiCM.getAjax('post', 'nearby_store/adminUpdateStore', params).then(resolve, reject)
      })
    },
    // PHP 重写新增门店——替代 Java store/addOrUp 的无去重新增路径
    // 行为差异：① 强制 (name, address) 去重 ② 不做地图反查 ③ 落库前 trim 防御
    addStore: function(params) {
      return new Promise(function(resolve, reject) {
        mrzzapiCM.getAjax('post', 'nearby_store/adminAddStore', params).then(resolve, reject)
      })
    }
  },

  // 秉坤 POS 门店刷新（store_type=2 + counter_code 非空才允许）
  // 后端：BingkunStore::syncOrg (全量) / refreshOneStore (单店)
  // 同步字段：counter_name + offline_org_id/parent_org_*/business_model/channel_*/org_type_code/status/sync_time + address
  bingkunStore: {
    syncOrg: function(params) {
      return new Promise(function(resolve, reject) {
        mrzzapiCM.getAjax('post', 'bingkun_store/syncOrg', params || {}).then(resolve, reject)
      })
    },
    refreshOneStore: function(params) {
      return new Promise(function(resolve, reject) {
        mrzzapiCM.getAjax('post', 'bingkun_store/refreshOneStore', params).then(resolve, reject)
      })
    }
  },

  // 门店上报管理
  storeReport: {
    getReportList: function(params) {
      return new Promise(function(resolve, reject) {
        mrzzapiCM.getAjax('post', 'nearby_store/getReportList', params).then(resolve, reject)
      })
    },
    handleReport: function(params) {
      return new Promise(function(resolve, reject) {
        mrzzapiCM.getAjax('post', 'nearby_store/handleReport', params).then(resolve, reject)
      })
    }
  },

  // 微信公众号管理
  wechatOA: {
    getConfig: (p) => mrzzapiCM.getAjax('get', 'wechat_official.wechat_official/getConfig', p),
    saveConfig: (p) => mrzzapiCM.getAjax('post', 'wechat_official.wechat_official/saveConfig', p),
    overview: (p) => mrzzapiCM.getAjax('get', 'wechat_official.wechat_official/overview', p),
    getUserList: (p) => mrzzapiCM.getAjax('get', 'wechat_official.wechat_official/getUserList', p),
    syncAllUsers: (p) => mrzzapiCM.getAjax('get', 'wechat_official.wechat_official/syncAllUsers', p),
    syncStatus: (p) => mrzzapiCM.getAjax('get', 'wechat_official.wechat_official/syncStatus', p),
    getMenu: (p) => mrzzapiCM.getAjax('get', 'wechat_official.wechat_official/getMenu', p),
    saveMenu: (p) => mrzzapiCM.getAjax('post', 'wechat_official.wechat_official/saveMenu', p),
    getReplyList: (p) => mrzzapiCM.getAjax('get', 'wechat_official.wechat_official/getReplyList', p),
    saveReply: (p) => mrzzapiCM.getAjax('post', 'wechat_official.wechat_official/saveReply', p),
    deleteReply: (p) => mrzzapiCM.getAjax('post', 'wechat_official.wechat_official/deleteReply', p),
    toggleReply: (p) => mrzzapiCM.getAjax('post', 'wechat_official.wechat_official/toggleReply', p),
    pushOrderNotify: (p) => mrzzapiCM.getAjax('post', 'wechat_official.wechat_official/pushOrderNotify', p),
    getPushBatchList: (p) => mrzzapiCM.getAjax('get', 'wechat_official.wechat_official/getPushBatchList', p),
    getPushLogList: (p) => mrzzapiCM.getAjax('get', 'wechat_official.wechat_official/getPushLogList', p),
    addSysUser: (p) => mrzzapiCM.getAjax('post', 'wechat_official.wechat_official/addSysUser', p),
    getPushStatus: (p) => mrzzapiCM.getAjax('get', 'wechat_official.wechat_official/getPushStatus', p),
    setPushStatus: (p) => mrzzapiCM.getAjax('post', 'wechat_official.wechat_official/setPushStatus', p),
    getSyncLogs: (p) => mrzzapiCM.getAjax('get', 'wechat_official.wechat_official/getSyncLogs', p),
    getSyncOverview: (p) => mrzzapiCM.getAjax('get', 'wechat_official.wechat_official/getSyncOverview', p),
    triggerSync: (p) => mrzzapiCM.getAjax('get', 'wechat_official.wechat_official/cronSync', p)
  },
  // 企业微信管理
  wecom: {
    getWecomConfig: (p) => mrzzapiCM.getAjax('get', 'wechat_official.wecom_manage/getWecomConfig', p),
    saveWecomConfig: (p) => mrzzapiCM.getAjax('post', 'wechat_official.wecom_manage/saveWecomConfig', p),
    syncDepartments: (p) => mrzzapiCM.getAjax('post', 'wechat_official.wecom_manage/syncDepartments', p),
    syncUsers: (p) => mrzzapiCM.getAjax('post', 'wechat_official.wecom_manage/syncUsers', p),
    syncTags: (p) => mrzzapiCM.getAjax('post', 'wechat_official.wecom_manage/syncTags', p),
    getDepartmentList: (p) => mrzzapiCM.getAjax('get', 'wechat_official.wecom_manage/getDepartmentList', p),
    getUserList: (p) => mrzzapiCM.getAjax('get', 'wechat_official.wecom_manage/getUserList', p),
    getTagList: (p) => mrzzapiCM.getAjax('get', 'wechat_official.wecom_manage/getTagList', p),
    getCallbackLogs: (p) => mrzzapiCM.getAjax('get', 'wechat_official.wecom_manage/getCallbackLogs', p),
    getUserStats: (p) => mrzzapiCM.getAjax('get', 'wechat_official.wecom_manage/getUserStats', p),
    createUser: (p) => mrzzapiCM.getAjax('post', 'wechat_official.wecom_manage/createUser', p),
    updateUser: (p) => mrzzapiCM.getAjax('post', 'wechat_official.wecom_manage/updateUser', p),
    deleteUser: (p) => mrzzapiCM.getAjax('post', 'wechat_official.wecom_manage/deleteUser', p),
    syncCorpTags: (p) => mrzzapiCM.getAjax('post', 'wechat_official.wecom_manage/syncCorpTags', p),
    getCorpTagList: (p) => mrzzapiCM.getAjax('get', 'wechat_official.wecom_manage/getCorpTagList', p),
    syncExternalContacts: (p) => mrzzapiCM.getAjax('post', 'wechat_official.wecom_manage/syncExternalContacts', p),
    getSyncProgress: (p) => mrzzapiCM.getAjax('get', 'wechat_official.wecom_manage/getSyncProgress', p),
    getExternalContactList: (p) => mrzzapiCM.getAjax('get', 'wechat_official.wecom_manage/getExternalContactList', p),
    getExternalStats: (p) => mrzzapiCM.getAjax('get', 'wechat_official.wecom_manage/getExternalStats', p),
    syncMiniTagToWecom: (p) => mrzzapiCM.getAjax('post', 'wechat_official.wecom_manage/syncMiniTagToWecom', p),
    exportUsers: (p) => mrzzapiCM.getAjax('get', 'wechat_official.wecom_manage/exportUsers', p, 'blob'),
    // 首页看板
    getHomeSummary: (p) => mrzzapiCM.getAjax('post', 'wechat_official.wecom_manage/getHomeSummary', p),
    getChannelOverlap: (p) => mrzzapiCM.getAjax('post', 'wechat_official.wecom_manage/getChannelOverlap', p),
    getUserGrowthTrend: (p) => mrzzapiCM.getAjax('post', 'wechat_official.wecom_manage/getUserGrowthTrend', p),
    getUserCustomerRanking: (p) => mrzzapiCM.getAjax('get', 'wechat_official.wecom_manage/getUserCustomerRanking', p),
    getReportDashboard: (p) => mrzzapiCM.getAjax('get', 'wechat_official.wecom_manage/getReportDashboard', p),
    getDepartmentRanking: (p) => mrzzapiCM.getAjax('get', 'wechat_official.wecom_manage/getDepartmentRanking', p),
    getMiniStoreRanking: (p) => mrzzapiCM.getAjax('get', 'wechat_official.wecom_manage/getMiniStoreRanking', p),
    getAddWayStats: (p) => mrzzapiCM.getAjax('get', 'wechat_official.wecom_manage/getAddWayStats', p),
    // POS 入会 → 绑小程序 → 加企微 漏斗（按月）
    posNewMemberFunnel: (p) => mrzzapiCM.getAjax('post', 'wechat_official.wecom_manage/posNewMemberFunnel', p),
    // POS 新会会员明细（导出 Excel 用）
    posNewMemberDetail: (p) => mrzzapiCM.getAjax('post', 'wechat_official.wecom_manage/posNewMemberDetail', p),
    // POS 首单 → 绑小程序 → 加企微 漏斗（按月,first_shop_time 维度,与入会漏斗镜像）
    posFirstShopFunnel: (p) => mrzzapiCM.getAjax('post', 'wechat_official.wecom_manage/posFirstShopFunnel', p),
    // POS 首单会员明细（导出 Excel 用,first_shop_time 维度）
    posFirstShopDetail: (p) => mrzzapiCM.getAjax('post', 'wechat_official.wecom_manage/posFirstShopDetail', p),
    // ISSUE-168: 当月 POS 首单门店级别漏斗（独立面板，5B 不动）refs ISSUE-168
    posFirstShopStoreFunnel: (p) => mrzzapiCM.getAjax('post', 'wechat_official.wecom_manage/posFirstShopStoreFunnel', p),
    // 当月生日会员 → 绑小程序 → 加企微 漏斗（含按等级拆分）
    birthdayFunnel: (p) => mrzzapiCM.getAjax('post', 'wechat_official.wecom_manage/birthdayFunnel', p),
    // 当月生日会员明细（导出 Excel 用）
    birthdayDetail: (p) => mrzzapiCM.getAjax('post', 'wechat_official.wecom_manage/birthdayDetail', p),
    // 当月生日会员漏斗 Excel 导出（服务端生成 xlsx，返回下载 URL）
    birthdayExport: (p) => mrzzapiCM.getAjax('post', 'wechat_official.wecom_manage/birthdayExport', p),
    // 当月生日会员漏斗（按门店 × 等级）
    birthdayFunnelByStore: (p) => mrzzapiCM.getAjax('post', 'wechat_official.wecom_manage/birthdayFunnelByStore', p),
    // 当月生日会员漏斗按门店 Excel 导出
    birthdayExportByStore: (p) => mrzzapiCM.getAjax('post', 'wechat_official.wecom_manage/birthdayExportByStore', p),
    // 生成成员的"联系我"二维码（ContactWay），后端会回写 contact_way_qr_code 到 wecom_user 表
    generateContactWayQrCode: (p) => mrzzapiCM.getAjax('post', 'wechat_official.wecom_manage/generateContactWayQrCode', p),
    // 部门-门店绑定管理
    getDeptStoreBindList: (p) => mrzzapiCM.getAjax('get', 'wechat_official.wecom_manage/getDeptStoreBindList', p),
    runDeptStoreAutoMatch: (p) => mrzzapiCM.getAjax('post', 'wechat_official.wecom_manage/runDeptStoreAutoMatch', p),
    bindDeptStore: (p) => mrzzapiCM.getAjax('post', 'wechat_official.wecom_manage/bindDeptStore', p),
    unbindDeptStore: (p) => mrzzapiCM.getAjax('post', 'wechat_official.wecom_manage/unbindDeptStore', p),
    getStoreOptionsForBind: (p) => mrzzapiCM.getAjax('get', 'wechat_official.wecom_manage/getStoreOptionsForBind', p),
    getDeptStoreBindStale: (p) => mrzzapiCM.getAjax('get', 'wechat_official.wecom_manage/getDeptStoreBindStale', p),
    cleanDeptStoreBindStale: (p) => mrzzapiCM.getAjax('post', 'wechat_official.wecom_manage/cleanDeptStoreBindStale', p),
    getDeptStoreFunnelMerged: (p) => mrzzapiCM.getAjax('get', 'wechat_official.wecom_manage/getDeptStoreFunnelMerged', p),
    // 运营自检 notices
    getDepartmentNotices: (p) => mrzzapiCM.getAjax('post', 'wechat_official.wecom_manage/getDepartmentNotices', p),
    getStoreReportNotices: (p) => mrzzapiCM.getAjax('post', 'wechat_official.wecom_manage/getStoreReportNotices', p)
  },
  // 预设头像管理
  presetAvatar: {
    getPageList: (p) => mrzzapiCM.getAjax('post', 'preset_avatar/getPageList', p),
    addOrUpdate: (p) => mrzzapiCM.getAjax('post', 'preset_avatar/addOrUpdate', p),
    delete: (p) => mrzzapiCM.getAjax('post', 'preset_avatar/delete', p),
    setStatus: (p) => mrzzapiCM.getAjax('post', 'preset_avatar/setStatus', p)
  },

  // 会员失效管理
  deactivateManage: {
    getPageList: (params) => mrzzapiCM.getAjax('post', 'fans_deactivate/getPageList', params),
    approve: (params) => mrzzapiCM.getAjax('post', 'fans_deactivate/approve', params),
    reject: (params) => mrzzapiCM.getAjax('post', 'fans_deactivate/reject', params),
    restore: (params) => mrzzapiCM.getAjax('post', 'fans_deactivate/restore', params),
    retryPosCoupons: (params) => mrzzapiCM.getAjax('post', 'fans_deactivate/retryPosCoupons', params),
    detail: (params) => mrzzapiCM.getAjax('get', 'fans_deactivate/detail', params)
  },
  // refs ISSUE-167 转盘抽奖活动（管理端）
  lotteryAct: {
    addRecord: (params) => mrzzapiCM.getAjax('post', '/zfs/lottery_activity/addRecord', params),
    updateRecord: (params) => mrzzapiCM.getAjax('post', '/zfs/lottery_activity/updateRecord', params),
    deleteRecord: (params) => mrzzapiCM.getAjax('post', '/zfs/lottery_activity/deleteRecord', params),
    getPageRecord: (params) => mrzzapiCM.getAjax('post', '/zfs/lottery_activity/getPageRecord', params),
    onlineRecord: (params) => mrzzapiCM.getAjax('post', '/zfs/lottery_activity/onlineRecord', params),
    offlineRecord: (params) => mrzzapiCM.getAjax('post', '/zfs/lottery_activity/offlineRecord', params),
    recordDetail: (params) => mrzzapiCM.getAjax('post', '/zfs/lottery_activity/recordDetail', params),
    getMyGiftSelectList: (params) => mrzzapiCM.getAjax('post', '/zfs/lottery_activity/getMyGiftSelectList', params),
    getExchangePageRecord: (params) => mrzzapiCM.getAjax('post', '/zfs/lottery_activity/getExchangePageRecord', params),
    getExchangeFilterOptions: (params) => mrzzapiCM.getAjax('post', '/zfs/lottery_activity/getExchangeFilterOptions', params)
  }
}

export default mrzzapi
