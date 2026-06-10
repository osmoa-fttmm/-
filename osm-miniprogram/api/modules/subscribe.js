const { isTest } = require('../../config.js')
import apiPub from '../apiPub';

var subapi = {}

//预约
subapi.subscribe = {
  // 积分商城预约
  addMyGiftsBooking: function (params) {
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
        apiPub.getAjax("post", "myGiftsBooking/add", params).then(resolve, reject)
      }
    })
  },

  //新品预约、护理预约按钮
  newOrderButton: function (params) {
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
        apiPub.getAjax("post", "newOrderButton/geList", params).then(resolve, reject)
      }
    })
  },
  //分页获取新品列表
  newOrderGoods: function (params) {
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
        apiPub.getAjax("post", "newOrderGoods/selectPageList", params).then(resolve, reject)
      }
    })
  },
  //新增新品预约记录
  addNewOrder: function (params) {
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
        apiPub.getAjax("post", "newOrderGoods/add", params).then(resolve, reject)
      }
    })
  },
  //获取可护理预约列表
  nursingOrderDeploy: function (params) {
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
        apiPub.getAjax("post", "nursingOrderDeploy/selectPageList", params).then(resolve, reject)
      }
    })
  },
  //根据id和预约日期获取每个小时内的预约情况
  getOrderHoursList: function (params) {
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
        apiPub.getAjax("get", "nursingOrderDeploy/getHoursList", params).then(resolve, reject)
      }
    })
  },
  //新增护理预约记录
  addNursingOrder: function (params) {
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
        apiPub.getAjax("post", "nursingOrderDeploy/add", params).then(resolve, reject)
      }
    })
  },
  //根据护理配置id 获取该护理下的预约日期，并判断每个日期是否已约满
  getNursingDateList: function (params) {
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
        apiPub.getAjax("get", "nursingOrderDeploy/getNursingDateList", params).then(resolve, reject)
      }
    })
  },
  //新品预约，护理预约点击统计
  addSubscrideStatistics: function (params) {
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
        apiPub.getAjax("post", "orderStatistics/add", params).then(resolve, reject)
      }
    })
  }
}

module.exports = subapi