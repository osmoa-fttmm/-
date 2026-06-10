const { isTest } = require('../../config.js')
import apiPub from '../apiPub';

var subapi = {}

  //品牌
subapi.brands = {
    //品牌banner
    getBrandBanner: function (params) {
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
          apiPub.getAjax("post", "brandStory/getList", params).then(resolve, reject)
        }
      })
    },
    //品牌主页数据
    getBrandList: function (params) {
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
          apiPub.getAjax("post", "brand/getList", params).then(resolve, reject)
        }
      })
    },
    //品牌主页数据详情
    getBrandListDetail: function (params) {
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
          apiPub.getAjax("get", "brand/getDetails", params).then(resolve, reject)
        }
      })
    },
    //品牌故事\行业资讯列表
    getnewsList: function (params) {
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
          apiPub.getAjax("post", "brandStory/getPageList", params).then(resolve, reject)
        }
      })
    },
    //品牌故事详情
    getBrandDetail: function (params) {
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
          apiPub.getAjax("get", "brandStory/getDetails", params).then(resolve, reject)
        }
      })
    },
    //所有品牌产品
    getBrandProAll: function (params) {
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
          apiPub.getAjax("post", "brandProducts/getList", params).then(resolve, reject)
        }
      })
    },
    //获取品牌产品分类
    getProdClass: function (params) {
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
          apiPub.getAjax("post", "productsSort/getList", params).then(resolve, reject)
        }
      })
    },
    //品牌产品分页
    getBrandPro: function (params) {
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
          apiPub.getAjax("post", "brandProducts/getPageList", params).then(resolve, reject)
        }
      })
    },
    //品牌产品详情
    getBrandProDetail: function (params) {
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
          apiPub.getAjax("get", "brandProducts/getDetails", params).then(resolve, reject)
        }
      })
    }
  },

  //直播
subapi.lives = {
    getLiveDefaultList: function (params) { //获取保底直播列表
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
          apiPub.getAjax("post", "liveBroadcast/getFloorsPageList", params).then(resolve, reject)
        }
      })
    },
    getLiveList: function (params) { //获取指定门店/标签直播列表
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
          apiPub.getAjax("post", "liveBroadcast/getPageList", params).then(resolve, reject)
        }
      })
    },
    getLiveDetail: function (params) { //获取直播详情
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
          apiPub.getAjax("get", "liveBroadcast/getDetails", params).then(resolve, reject)
        }
      })
    },
    addOrderMessage: function (params) { //订阅预约消息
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
          apiPub.getAjax("post", "booking/add", params).then(resolve, reject)
        }
      })
    }
  },

module.exports = subapi