const { isTest } = require('../../config.js')
import apiPub from '../apiPub';

var subapi = {}

  //积分
subapi.integral = {
    //积分明细
    getIntegralDetail: function (params) {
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
          apiPub.getAjax("post", "integralDetails/getList", params).then(resolve, reject)
        }
      })
    },
    //签到规则配置相关接口
    getsignRule: function (params) {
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
          apiPub.getAjax("post", "signRule/getList", params).then(resolve, reject)
        }
      })
    },
    //是否已签到
    getBeSignIn: function (params) {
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
          apiPub.getAjax("get", "signIn/beSignIn", params).then(resolve, reject)
        }
      })
    },
    //是否已订阅
    getSignSubscribe: function (params) {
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
          apiPub.getAjax("post", "signSubscribe/getCount", params).then(resolve, reject)
        }
      })
    },
    //新增订阅
    addSignSubscribe: function (params) {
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
          apiPub.getAjax("post", "signSubscribe/add", params).then(resolve, reject)
        }
      })
    },
    //获取签到列表
    getSignList: function (params) {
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
          apiPub.getAjax("post", "signIn/getList", params).then(resolve, reject)
        }
      })
    },
    //签到、补签
    addSignIn: function (params) {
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
          apiPub.getAjax("post", "signIn/add", params).then(resolve, reject)
        }
      })
    },
    //补签分值
    getReissueScore: function (params) {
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
          apiPub.getAjax("get", "signIn/getReissueScore", params).then(resolve, reject)
        }
      })
    },
    //分页获取礼品列表
    getGifts: function (params) {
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
          apiPub.getAjax("post", "myGift/getPageList", params).then(resolve, reject)
        }
      })
    },
    //获取礼品详情
    getGiftDetail: function (params) {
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
          apiPub.getAjax("get", "myGift/getDetails", params).then(resolve, reject)
        }
      })
    },
    //新增兑换礼品记录（已切换至 PHP 后端）
    addExchangeGift: function (params) {
      return new Promise(function (resolve, reject) {
        if (isTest) {
          setTimeout(function () {
            resolve({
              code: 1,
              data: {}
            });
          }, 1000)
        } else {
          var mrzzApiPub = require('../../apimrzz/apiPub')
          mrzzApiPub.getAjax("post", "api/zfs/exchange_gifts_api/add", params).then(resolve, reject)
        }
      })
    },
    //分页获取兑换列表
    getExchangeGifts: function (params) {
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
          apiPub.getAjax("post", "exchangeGifts/getPageList", params).then(resolve, reject)
        }
      })
    },
    //获取兑换礼品详情
    getExchangeDetail: function (params) {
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
          apiPub.getAjax("get", "exchangeGifts/getDetails", params).then(resolve, reject)
        }
      })
    },
    //领取礼品
    setExchangeGifts: function (params) {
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
          apiPub.getAjax("post", "exchangeGifts/setExchangeGiftsStatus", params).then(resolve, reject)
        }
      })
    },
    //获取核销状态
    getExchangeStatus: function (params) {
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
          apiPub.getAjax("get", "exchangeGifts/getStatus", params).then(resolve, reject)
        }
      })
    },
  },

module.exports = subapi