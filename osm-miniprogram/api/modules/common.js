const { isTest } = require('../../config.js')
import apiPub from '../apiPub';
import mrzzApiPub from '../../apimrzz/apiPub';

var subapi = {}

//获取分享图
subapi.getShareImg = function (params) {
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
      apiPub.getAjax("post", "appletShare/getList", params).then(resolve, reject)
    }
  })
}

//填写地址
subapi.addAddress = function (params) {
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
      apiPub.getAjax("post", "receivingMessage/add", params).then(resolve, reject)
    }
  })
}

//是否已填邮寄地址
subapi.isAddAddress = function (params) {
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
      apiPub.getAjax("post", "receivingMessage/getList", params).then(resolve, reject)
    }
  })
}

//分页获取任务列表
subapi.getTaskList = function (params) {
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
      apiPub.getAjax("post", "taskCenter/getPageList", params).then(resolve, reject)
    }
  })
}

//分页获取已完成任务列表
subapi.getTaskCompletedPageList = function (params) {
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
      apiPub.getAjax("post", "taskCenter/getCompletedPageList", params).then(resolve, reject)
    }
  })
}

//获取任务详情
subapi.getTaskDetail = function (params) {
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
      apiPub.getAjax("get", "taskCenter/getDetails", params).then(resolve, reject)
    }
  })
}

//获取任务自定义样式
subapi.getTaskCustomStyle = function (params) {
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
      apiPub.getAjax("post", "taskPageCustomRule/getList", params).then(resolve, reject)
    }
  })
}

//领取任务
subapi.getDrawTask = function (params) {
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
      apiPub.getAjax("post", "taskFans/add", params).then(resolve, reject)
    }
  })
}

//BA基础奖励完成情况
subapi.getBaComplete = function (params) {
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
      apiPub.getAjax("post", "baComplete/getList", params).then(resolve, reject)
    }
  })
}

//分页获取【BA基础奖励】完成记录
subapi.getPageListByBaComplete = function (params) {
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
      apiPub.getAjax("post", "awardedRecord/getPageListByBaComplete", params).then(resolve, reject)
    }
  })
}

//获取当前时间内进行中的BA基础奖励列表
subapi.getBaRewardList = function (params) {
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
      apiPub.getAjax("post", "baBasicReward/getList", params).then(resolve, reject)
    }
  })
}

//获取皮肤类型列表
subapi.getSkinTypeList = function (params) {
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
      apiPub.getAjax("post", "fansSkinType/getList", params).then(resolve, reject)
    }
  })
}

//获取企业二维码海报
subapi.getWeChatPoster = function (params) {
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
      apiPub.getAjax("post", "businessWeChatQrCode/getList", params).then(resolve, reject)
    }
  })
}

//活动申请
subapi.activityApply = function (params) {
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
      apiPub.getAjax("post", "activityApply/add", params).then(resolve, reject)
    }
  })
}

//模拟创建订单接口
subapi.addOrderPay = function (params) {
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
      apiPub.getAjax("post", "pay/addOrder", params).then(resolve, reject)
    }
  })
}

//统一下单，并组装所需支付参数
subapi.payOrder = function (params) {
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
      apiPub.getAjax("get", "pay/payOrder", params).then(resolve, reject)
    }
  })
}

//获取推广中心页面自定义
subapi.getExtensionCustom = function (params) {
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
      apiPub.getAjax("post", "extensionCustomRule/getList", params).then(resolve, reject)
    }
  })
}

//完成月度裂变计划的列表
subapi.getCompleteDistributionList = function (params) {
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
      apiPub.getAjax("post", "awardedRecord/getCompleteDistributionList", params).then(resolve, reject)
    }
  })
}

//我的一级会员列表
subapi.getDistributionPageListToOneByOpenid = function (params) {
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
      apiPub.getAjax("post", "fans/getDistributionPageListToOneByOpenid", params).then(resolve, reject)
    }
  })
}

//我的二级会员列表
subapi.getDistributionPageListToTwoByOpenid = function (params) {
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
      apiPub.getAjax("post", "fans/getDistributionPageListToTwoByOpenid", params).then(resolve, reject)
    }
  })
}

//分页获取我的推广收益列表
subapi.getProfitPageList = function (params) {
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
      apiPub.getAjax("post", "distributionGoods/getProfitPageList", params).then(resolve, reject)
    }
  })
}

//获取积分专区分享设置
subapi.prefectureShare = function (params) {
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
      apiPub.getAjax("post", "integralExchangeShare/getList", params).then(resolve, reject)
    }
  })
}

// ── POS（秉坤）接口 —— 统一走 PHP 后端代理，自动管理 token ──
// PHP 代理已剥离 POS 信封，响应格式与旧 Java 后端一致: { err: 0, data: {...} }

//根据手机号查询秉坤用户信息
subapi.offlineMember = function (params) {
  return new Promise(function (resolve, reject) {
    if (isTest) {
      setTimeout(function () { resolve({ err: 0, data: {} }); }, 1000)
    } else {
      mrzzApiPub.getAjax("post", "api/pos.proxy/memberFindOne", params)
        .then(resolve).catch(reject)
    }
  })
}

//分页获取线下数据积分明细
subapi.offlineIntegralDetail = function (params) {
  return new Promise(function (resolve, reject) {
    if (isTest) {
      setTimeout(function () { resolve({ err: 0, data: {} }); }, 1000)
    } else {
      mrzzApiPub.getAjax("post", "api/pos.proxy/pointChangeList", params)
        .then(resolve).catch(reject)
    }
  })
}

//分页获取消费记录
subapi.offlineSale = function (params) {
  return new Promise(function (resolve, reject) {
    if (isTest) {
      setTimeout(function () { resolve({ err: 0, data: {} }); }, 1000)
    } else {
      mrzzApiPub.getAjax("post", "api/pos.proxy/saleListQuery", params)
        .then(resolve).catch(reject)
    }
  })
}

//分页获取公众号积分商城兑换记录（走 Java 后端，非 POS 接口）
subapi.getMemberChangeList = function (params) {
  return new Promise(function (resolve, reject) {
    if (isTest) {
      setTimeout(function () { resolve({ err: 0, data: {} }); }, 1000)
    } else {
      apiPub.getAjax("get", "queryBingKun/getMemberChangeList", params).then(resolve, reject)
    }
  })
}

//校验用户是否满足企微客户群条件
subapi.checkCustomer = function (params) {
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
      apiPub.getAjax("get", "customerBaseGroup/checkCustomer", params).then(resolve, reject)
    }
  })
}

//活动客户群组不满足，获取落地页数据
subapi.getActWxChat = function (params) {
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
      apiPub.getAjax("get", "activity/getNoCustomer", params).then(resolve, reject)
    }
  })
}

//游戏客户群组不满足，获取落地页数据
subapi.getGameWxChat = function (params) {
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
      apiPub.getAjax("get", "twentyFourFun/getNoCustomer", params).then(resolve, reject)
    }
  })
}

//话题客户群组不满足，获取落地页数据
subapi.getTopicWxChat = function (params) {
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
      apiPub.getAjax("get", "topicContent/getNoCustomer", params).then(resolve, reject)
    }
  })
}

//根据会员等级获取权益列表
subapi.getMemberBenefitByLevel = function (params) {
  return new Promise(function (resolve, reject) {
    if (isTest) {
      setTimeout(function () { resolve({ code: 1, data: [] }); }, 1000)
    } else {
      mrzzApiPub.getAjax("get", "api/member_benefit/listByLevel", params)
        .then(resolve).catch(reject)
    }
  })
}

module.exports = subapi