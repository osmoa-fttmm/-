const { isTest } = require('../../config.js')
import apiPub from '../apiPub';

var subapi = {}

  //数据统计
subapi.analysis = {
    //新增活动转发记录
    addActivityForward: function (params) {
      return new Promise(function (resolve, reject) {
        if (isTest) {
          setTimeout(function () {
            resolve({
              err: 0,
              data: {
              }
            });
          }, 1000)
        } else {
          apiPub.getAjax("post", "activityForward/add", params).then(resolve, reject)
        }
      })
    },
    //新增浏览时长，手机型号记录
    addDurationForward: function (params) {
      return new Promise(function (resolve, reject) {
        if (isTest) {
          setTimeout(function () {
            resolve({
              err: 0,
              data: {
              }
            });
          }, 1000)
        } else {
          apiPub.getAjax("post", "durationPhone/add", params).then(resolve, reject)
        }
      })
    },
    //新增分享点击记录
    addShareClick: function (params) {
      return new Promise(function (resolve, reject) {
        if (isTest) {
          setTimeout(function () {
            resolve({
              err: 0,
              data: {
              }
            });
          }, 1000)
        } else {
          apiPub.getAjax("post", "activityShareClick/add", params).then(resolve, reject)
        }
      })
    },
    //新增分享拉新记录
    addSharePullNew: function (params) {
      return new Promise(function (resolve, reject) {
        if (isTest) {
          setTimeout(function () {
            resolve({
              err: 0,
              data: {
              }
            });
          }, 1000)
        } else {
          apiPub.getAjax("post", "sharePullNew/add", params).then(resolve, reject)
        }
      })
    },
    //获取门店会员数
    getMemberByStoreId: function (params) {
      return new Promise(function (resolve, reject) {
        if (isTest) {
          setTimeout(function () {
            resolve({
              err: 0,
              data: {
              }
            });
          }, 1000)
        } else {
          apiPub.getAjax("post", "dataStatistics/getMemberByStoreId", params).then(resolve, reject)
        }
      })
    },
    //根据用户数据权限获取拉新数量
    getPullNewByPower: function (params) {
      return new Promise(function (resolve, reject) {
        if (isTest) {
          setTimeout(function () {
            resolve({
              err: 0,
              data: {
              }
            });
          }, 1000)
        } else {
          apiPub.getAjax("post", "dataStatistics/getPullNew", params).then(resolve, reject)
        }
      })
    },
    //获取全部Ba拉新
    getBaAllPullNew: function (params) {
      return new Promise(function (resolve, reject) {
        if (isTest) {
          setTimeout(function () {
            resolve({
              err: 0,
              data: {
              }
            });
          }, 1000)
        } else {
          apiPub.getAjax("post", "dataStatistics/getBaAllPullNew", params).then(resolve, reject)
        }
      })
    },
    //获取Ba拉新明细
    getBAPullNewDetailed: function (params) {
      return new Promise(function (resolve, reject) {
        if (isTest) {
          setTimeout(function () {
            resolve({
              err: 0,
              data: {
              }
            });
          }, 1000)
        } else {
          apiPub.getAjax("post", "dataStatistics/getBAPullNewDetailed", params).then(resolve, reject)
        }
      })
    },
    //获取中台活动数据 activityType：1--8，1抽奖，2集赞，3拉新，4排行榜，5问卷，6砍价，7拼团，8盲盒
    getOneToEightActivity: function (params) {
      return new Promise(function (resolve, reject) {
        if (isTest) {
          setTimeout(function () {
            resolve({
              err: 0,
              data: {
              }
            });
          }, 1000)
        } else {
          apiPub.getAjax("post", "dataStatistics/getOneToEightActivity", params).then(resolve, reject)
        }
      })
    },
    //获取中台活动数据 activityType：9，签到
    getSignInActivity: function (params) {
      return new Promise(function (resolve, reject) {
        if (isTest) {
          setTimeout(function () {
            resolve({
              err: 0,
              data: {
              }
            });
          }, 1000)
        } else {
          apiPub.getAjax("post", "dataStatistics/getSignInActivity", params).then(resolve, reject)
        }
      })
    },
    //获取中台活动数据 activityType：10，游戏
    getFunActivity: function (params) {
      return new Promise(function (resolve, reject) {
        if (isTest) {
          setTimeout(function () {
            resolve({
              err: 0,
              data: {
              }
            });
          }, 1000)
        } else {
          apiPub.getAjax("post", "dataStatistics/getFunActivity", params).then(resolve, reject)
        }
      })
    },
    //获取中台活动数据 activityType：11，护理预约
    getNursActivity: function (params) {
      return new Promise(function (resolve, reject) {
        if (isTest) {
          setTimeout(function () {
            resolve({
              err: 0,
              data: {
              }
            });
          }, 1000)
        } else {
          apiPub.getAjax("post", "dataStatistics/getNursingAppointmentActivity", params).then(resolve, reject)
        }
      })
    },
    //获取中台活动数据 activityType：12，小程序分享
    getAppletShareActivity: function (params) {
      return new Promise(function (resolve, reject) {
        if (isTest) {
          setTimeout(function () {
            resolve({
              err: 0,
              data: {
              }
            });
          }, 1000)
        } else {
          apiPub.getAjax("post", "dataStatistics/getAppletShareActivity", params).then(resolve, reject)
        }
      })
    },
    //中台活动----活动参与人数明细【activityType：1--8，1抽奖，2集赞，3拉新，4排行榜，5问卷，6砍价，7拼团，8盲盒】
    getActivityParticipateInPageList: function (params) {
      return new Promise(function (resolve, reject) {
        if (isTest) {
          setTimeout(function () {
            resolve({
              err: 0,
              data: {
              }
            });
          }, 1000)
        } else {
          apiPub.getAjax("post", "dataStatistics/getActivityParticipateInPageList", params).then(resolve, reject)
        }
      })
    },
    //中台活动----活动参与人人次明细【activityType：1--8，1抽奖，2集赞，3拉新，4排行榜，5问卷，6砍价，7拼团，8盲盒】
    getActivityPersonTimePageList: function (params) {
      return new Promise(function (resolve, reject) {
        if (isTest) {
          setTimeout(function () {
            resolve({
              err: 0,
              data: {
              }
            });
          }, 1000)
        } else {
          apiPub.getAjax("post", "dataStatistics/getActivityPersonTimePageList", params).then(resolve, reject)
        }
      })
    },
    //中台活动----活动参与人数明细【activityType：9，签到】
    getSignInParticipateInPageList: function (params) {
      return new Promise(function (resolve, reject) {
        if (isTest) {
          setTimeout(function () {
            resolve({
              err: 0,
              data: {
              }
            });
          }, 1000)
        } else {
          apiPub.getAjax("post", "dataStatistics/getSignInParticipateInPageList", params).then(resolve, reject)
        }
      })
    },
    //中台活动----活动参与人次明细【 activityType：9，签到】
    getSignInPersonTimePageList: function (params) {
      return new Promise(function (resolve, reject) {
        if (isTest) {
          setTimeout(function () {
            resolve({
              err: 0,
              data: {
              }
            });
          }, 1000)
        } else {
          apiPub.getAjax("post", "dataStatistics/getSignInPersonTimePageList", params).then(resolve, reject)
        }
      })
    },
    //中台活动----活动参与人数明细【 activityType：10，游戏】
    getFunParticipateInPageList: function (params) {
      return new Promise(function (resolve, reject) {
        if (isTest) {
          setTimeout(function () {
            resolve({
              err: 0,
              data: {
              }
            });
          }, 1000)
        } else {
          apiPub.getAjax("post", "dataStatistics/getFunParticipateInPageList", params).then(resolve, reject)
        }
      })
    },
    //中台活动----活动参与人次明细【 activityType：10，游戏】
    getFunPersonTimePageList: function (params) {
      return new Promise(function (resolve, reject) {
        if (isTest) {
          setTimeout(function () {
            resolve({
              err: 0,
              data: {
              }
            });
          }, 1000)
        } else {
          apiPub.getAjax("post", "dataStatistics/getFunPersonTimePageList", params).then(resolve, reject)
        }
      })
    },
    //中台活动----活动参与人数明细【 activityType：11，护理预约】
    getNursParticipateInPageList: function (params) {
      return new Promise(function (resolve, reject) {
        if (isTest) {
          setTimeout(function () {
            resolve({
              err: 0,
              data: {
              }
            });
          }, 1000)
        } else {
          apiPub.getAjax("post", "dataStatistics/getNursingParticipateInPageList", params).then(resolve, reject)
        }
      })
    },
    //中台活动----活动参与人次明细【 activityType：11，护理预约】
    getNursPersonTimePageList: function (params) {
      return new Promise(function (resolve, reject) {
        if (isTest) {
          setTimeout(function () {
            resolve({
              err: 0,
              data: {
              }
            });
          }, 1000)
        } else {
          apiPub.getAjax("post", "dataStatistics/getNursingPersonTimePageList", params).then(resolve, reject)
        }
      })
    },
    //中台活动----活动参与人数明细【 activityType：12，小程序分享】
    getScanCodeParticipateInPageList: function (params) {
      return new Promise(function (resolve, reject) {
        if (isTest) {
          setTimeout(function () {
            resolve({
              err: 0,
              data: {
              }
            });
          }, 1000)
        } else {
          apiPub.getAjax("post", "dataStatistics/getScanCodeParticipateInPageList", params).then(resolve, reject)
        }
      })
    },
    //中台活动----活动参与人次明细【 activityType：12，小程序分享】
    getScanCodePersonTimePageList: function (params) {
      return new Promise(function (resolve, reject) {
        if (isTest) {
          setTimeout(function () {
            resolve({
              err: 0,
              data: {
              }
            });
          }, 1000)
        } else {
          apiPub.getAjax("post", "dataStatistics/getScanCodePersonTimePageList", params).then(resolve, reject)
        }
      })
    },
    //中台活动----活动成功总人数【activityType: 2集赞，3拉新，5问卷，6砍价，7拼团】
    getTotalSuccessPageList: function (params) {
      return new Promise(function (resolve, reject) {
        if (isTest) {
          setTimeout(function () {
            resolve({
              err: 0,
              data: {
              }
            });
          }, 1000)
        } else {
          apiPub.getAjax("post", "dataStatistics/getTotalSuccessPageList", params).then(resolve, reject)
        }
      })
    },
    //中台活动----活动类型下具体活动列表【activityType：1--8，1抽奖，2集赞，3拉新，4排行榜，5问卷，6砍价，7拼团，8盲盒】
    getActivityLists: function (params) {
      return new Promise(function (resolve, reject) {
        if (isTest) {
          setTimeout(function () {
            resolve({
              err: 0,
              data: {
              }
            });
          }, 1000)
        } else {
          apiPub.getAjax("post", "dataStatistics/getActivityDetails", params).then(resolve, reject)
        }
      })
    },
    //中台活动----活动类型下具体活动列表【activityType：10 游戏】
    getFunListDetails: function (params) {
      return new Promise(function (resolve, reject) {
        if (isTest) {
          setTimeout(function () {
            resolve({
              err: 0,
              data: {
              }
            });
          }, 1000)
        } else {
          apiPub.getAjax("post", "dataStatistics/getFunListDetails", params).then(resolve, reject)
        }
      })
    },
    //中台活动----活动类型下具体活动列表【activityType：11 护理预约】
    getNursListDetails: function (params) {
      return new Promise(function (resolve, reject) {
        if (isTest) {
          setTimeout(function () {
            resolve({
              err: 0,
              data: {
              }
            });
          }, 1000)
        } else {
          apiPub.getAjax("post", "dataStatistics/getNursingListDetails", params).then(resolve, reject)
        }
      })
    },
    //中台活动----核销数据
    getWriteOff: function (params) {
      return new Promise(function (resolve, reject) {
        if (isTest) {
          setTimeout(function () {
            resolve({
              err: 0,
              data: {
              }
            });
          }, 1000)
        } else {
          apiPub.getAjax("post", "dataStatistics/getWriteOff", params).then(resolve, reject)
        }
      })
    },
    //中台活动----核销总数明细
    getTotalWriteOffDetailsPageList: function (params) {
      return new Promise(function (resolve, reject) {
        if (isTest) {
          setTimeout(function () {
            resolve({
              err: 0,
              data: {
              }
            });
          }, 1000)
        } else {
          apiPub.getAjax("post", "dataStatistics/getTotalWriteOffDetailsPageList", params).then(resolve, reject)
        }
      })
    },
    //中台活动----核销总数明细【11 护理预约】
    getNursTotalWriteOffDetailsPageList: function (params) {
      return new Promise(function (resolve, reject) {
        if (isTest) {
          setTimeout(function () {
            resolve({
              err: 0,
              data: {
              }
            });
          }, 1000)
        } else {
          apiPub.getAjax("post", "dataStatistics/getNursingTotalWriteOffDetailsPageList", params).then(resolve, reject)
        }
      })
    },
    //中台活动----待核销明细
    getToBeWriteOffDetailsPageList: function (params) {
      return new Promise(function (resolve, reject) {
        if (isTest) {
          setTimeout(function () {
            resolve({
              err: 0,
              data: {
              }
            });
          }, 1000)
        } else {
          apiPub.getAjax("post", "dataStatistics/getToBeWriteOffDetailsPageList", params).then(resolve, reject)
        }
      })
    },
    //中台活动----待核销明细【11 护理预约】
    getNursToBeWriteOffDetailsPageList: function (params) {
      return new Promise(function (resolve, reject) {
        if (isTest) {
          setTimeout(function () {
            resolve({
              err: 0,
              data: {
              }
            });
          }, 1000)
        } else {
          apiPub.getAjax("post", "dataStatistics/getNursingToBeWriteOffDetailsPageList", params).then(resolve, reject)
        }
      })
    },
    //中台活动----已核销明细
    getWriteOffDetailsPageList: function (params) {
      return new Promise(function (resolve, reject) {
        if (isTest) {
          setTimeout(function () {
            resolve({
              err: 0,
              data: {
              }
            });
          }, 1000)
        } else {
          apiPub.getAjax("post", "dataStatistics/getWriteOffDetailsPageList", params).then(resolve, reject)
        }
      })
    },
    //中台活动----已核销明细
    getNursWriteOffDetailsPageList: function (params) {
      return new Promise(function (resolve, reject) {
        if (isTest) {
          setTimeout(function () {
            resolve({
              err: 0,
              data: {
              }
            });
          }, 1000)
        } else {
          apiPub.getAjax("post", "dataStatistics/getNursingWriteOffDetailsPageList", params).then(resolve, reject)
        }
      })
    },
    //日常销售---销售数据
    getDailyData: function (params) {
      return new Promise(function (resolve, reject) {
        if (isTest) {
          setTimeout(function () {
            resolve({
              err: 0,
              data: {
              }
            });
          }, 1000)
        } else {
          apiPub.getAjax("post", "dataStatistics/getDailyData", params).then(resolve, reject)
        }
      })
    },
    //日常销售---代理商---自定义
    getCityGroupList: function (params) {
      return new Promise(function (resolve, reject) {
        if (isTest) {
          setTimeout(function () {
            resolve({
              err: 0,
              data: {
              }
            });
          }, 1000)
        } else {
          apiPub.getAjax("get", "dataStatistics/getCityGroupList", params).then(resolve, reject)
        }
      })
    },
    //日常销售---门店数量明细
    getStoreNumPageList: function (params) {
      return new Promise(function (resolve, reject) {
        if (isTest) {
          setTimeout(function () {
            resolve({
              err: 0,
              data: {
              }
            });
          }, 1000)
        } else {
          apiPub.getAjax("post", "dataStatistics/getStoreNumPageList", params).then(resolve, reject)
        }
      })
    },
    //日常销售---订单总金额明细
    getTotalAmountPageList: function (params) {
      return new Promise(function (resolve, reject) {
        if (isTest) {
          setTimeout(function () {
            resolve({
              err: 0,
              data: {
              }
            });
          }, 1000)
        } else {
          apiPub.getAjax("post", "dataStatistics/getTotalAmountPageList", params).then(resolve, reject)
        }
      })
    },
    //自定义数据
    getCustomerStoreList: function (params) {
      return new Promise(function (resolve, reject) {
        if (isTest) {
          setTimeout(function () {
            resolve({
              err: 0,
              data: {
              }
            });
          }, 1000)
        } else {
          apiPub.getAjax("get", "dataStatistics/getCustomerStoreList", params).then(resolve, reject)
        }
      })
    }
  },

module.exports = subapi