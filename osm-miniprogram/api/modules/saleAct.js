const { isTest } = require('../../config.js')
import apiPub from '../apiPub';

var subapi = {}

  //砍价活动
subapi.bargains = {
    //分页获取砍价商品列表
    getPageList: function (params) {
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
          apiPub.getAjax("post", "activitySub/getPageList", params).then(resolve, reject)
        }
      })
    },
    //获取砍价商品详情
    getBargainProDetail: function (params) {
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
          apiPub.getAjax("get", "productHaggle/getDetails", params).then(resolve, reject)
        }
      })
    },
    //获取砍价详情
    getBargainDetail: function (params) {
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
          apiPub.getAjax("post", "productHaggleRecord/getDetail", params).then(resolve, reject)
        }
      })
    },
    //添加砍价记录
    addBargainRecord: function (params) {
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
          apiPub.getAjax("post", "productHaggleRecord/add", params).then(resolve, reject)
        }
      })
    },
    //获取推荐特价商品
    getRecommBarginPro: function (params) {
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
          apiPub.getAjax("post", "activitySub/recommendedProducts", params).then(resolve, reject)
        }
      })
    },
    //添加帮砍记录
    addHelper: function (params) {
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
          apiPub.getAjax("post", "productHaggleHelp/add", params).then(resolve, reject)
        }
      })
    },
    //分页获取砍价记录
    getBarginList: function (params) {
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
          apiPub.getAjax("post", "productHaggleRecord/getPageList", params).then(resolve, reject)
        }
      })
    },
    //待核销、核销详情
    getLogDetail: function (params) {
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
          apiPub.getAjax("post", "productHaggleRecord/getDetailsByStatus", params).then(resolve, reject)
        }
      })
    },
    //确认门店
    sureStore: function (params) {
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
          apiPub.getAjax("post", "productHaggleRecord/updateStore", params).then(resolve, reject)
        }
      })
    },
  },

  //拼团活动
subapi.collages = {
    //获取商品分类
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
          apiPub.getAjax("post", "goodsSort/getList", params).then(resolve, reject)
        }
      })
    },
    //获取商品详情
    getCollageGoodsDetail: function (params) {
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
          apiPub.getAjax("get", "collageGoods/getDetails", params).then(resolve, reject)
        }
      })
    },
    //获取拼团广场banner
    getCollageBanner: function (params) {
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
          apiPub.getAjax("post", "activityCarousel/getNews", params).then(resolve, reject)
        }
      })
    },
    //开团记录
    goCollage: function (params) {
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
          apiPub.getAjax("post", "collageRecord/add", params).then(resolve, reject)
        }
      })
    },
    //拼团详情
    collageDetail: function (params) {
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
          apiPub.getAjax("post", "collageRecord/getDetail", params).then(resolve, reject)
        }
      })
    },
    //我的拼团记录
    goCollageLogs: function (params) {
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
          apiPub.getAjax("post", "collageRecord/getPageList", params).then(resolve, reject)
        }
      })
    },
    //拼团确认门店
    sureCollageStore: function (params) {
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
          apiPub.getAjax("post", "collageRecord/updateStore", params).then(resolve, reject)
        }
      })
    },
    //核销详情
    collageLogDetail: function (params) {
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
          apiPub.getAjax("post", "collageRecord/getDetailsByStatus", params).then(resolve, reject)
        }
      })
    },
    //结束拼团
    endCollage: function (params) {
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
          apiPub.getAjax("post", "collageRecord/endCollage", params).then(resolve, reject)
        }
      })
    },
  },

  //盲盒活动
subapi.blindBoxs = {
    //抽取盲盒
    addBlindBox: function (params) {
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
          apiPub.getAjax("post", "blindBox/add", params).then(resolve, reject)
        }
      })
    },
    //获取剩余抽奖次数
    getCountUnUsed: function (params) {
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
          apiPub.getAjax("get", "assistance/countUnUsed", params).then(resolve, reject)
        }
      })
    },
    //购买次数、新增好友助力
    addAssistance: function (params) {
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
          apiPub.getAjax("post", "assistance/addAssistance", params).then(resolve, reject)
        }
      })
    },
    //盲盒商品详情
    blindBoxGoodsDetail: function (params) {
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
          apiPub.getAjax("get", "blindBoxGoods/getDetails", params).then(resolve, reject)
        }
      })
    },
  }

module.exports = subapi