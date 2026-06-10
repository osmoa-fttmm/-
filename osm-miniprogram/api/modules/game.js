const { isTest } = require('../../config.js')
import apiPub from '../apiPub';

var subapi = {}

//24好玩
subapi.games = {
  //分页获取游戏列表
  getGameList: function (params) {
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
        apiPub.getAjax("post", "twentyFourFun/getPageList", params).then(resolve, reject)
      }
    })
  },
  //获取24好玩token和timestamp
  getGameToken: function (params) {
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
        apiPub.getAjax("post", "twentyFourFun/getToken", params).then(resolve, reject)
      }
    })
  },
  //获取24好玩游戏banner
  getGameBanner: function (params) {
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
        apiPub.getAjax("post", "gameCarousel/getList", params).then(resolve, reject)
      }
    })
  },
  //获取24好玩游戏广场分享
  getGameShare: function (params) {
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
        apiPub.getAjax("post", "twentyFourShare/getList", params).then(resolve, reject)
      }
    })
  },
  //获取游戏详情
  getGameDetail: function (params) {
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
        apiPub.getAjax("get", "twentyFourFun/getDetails", params).then(resolve, reject)
      }
    })
  },
}

// 养蚌游戏
subapi.clamGame = {
  //记录登录游戏
  loginClamGame: function (params) {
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
        apiPub.getAjax("get", "clam/home/loginClamGame", params).then(resolve, reject)
      }
    })
  },
  // 获取可领养珍珠蚌列表
  getMpClamList: function (params) {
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
        apiPub.getAjax("post", "clam/getMpClamList", params).then(resolve, reject)
      }
    })
  },
  // 查询用户领养记录
  getUserAdoptingList: function (params) {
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
        apiPub.getAjax("post", "clam/home/loadClamInfo", params).then(resolve, reject)
      }
    })
  },
  // 领养珍珠蚌
  adoptClam: function (params) {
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
        apiPub.getAjax("post", "clam/home/adopt", params).then(resolve, reject)
      }
    })
  },
  // 查询领养的珍珠蚌详情
  getAdoptClamDetail: function (params) {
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
        apiPub.getAjax("post", "clamGameAdopt/getDetail", params).then(resolve, reject)
      }
    })
  },
  // 查询用户背包
  userKnapsack: function (params) {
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
        apiPub.getAjax("post", "clam/home/userKnapsack", params).then(resolve, reject)
      }
    })
  },
  // 投喂物品
  feedItem: function (params) {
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
        apiPub.getAjax("post", "clam/home/feedItem", params).then(resolve, reject)
      }
    })
  },
  // 获取动态分页列表
  getUserDynamicPageList: function (params) {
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
        apiPub.getAjax("post", "clam/home/getUserDynamicPageList", params).then(resolve, reject)
      }
    })
  },
  // 获取公告分页列表
  // clamGameNotice/getMpPageList
  getNoticePageList: function (params) {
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
        apiPub.getAjax("post", "clamGameNotice/getMpPageList", params).then(resolve, reject)
      }
    })
  },
  // 获取珍珠蚌阶段表
  // clamGameStage/loadClamGameStageByClamId
  loadClamGameStageByClamId: function (params) {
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
        apiPub.getAjax("get", "clamGameStage/loadClamGameStageByClamId", params).then(resolve, reject)
      }
    })
  },

  /**
   * 好友
   */
  // 获取好友列表（分页）
  // clam/follow/loadFansFollowPageList
  loadFansFollowPageList: function (params) {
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
        apiPub.getAjax("post", "clam/follow/loadFansFollowPageList", params).then(resolve, reject)
      }
    })
  },
  // 查看当前好友今天是否投喂过
  // clam/home/loadUserFeedFollow
  loadUserFeedFollow: function (params) {
    return new Promise(function (resolve, reject) {
      if (isTest) {
        setTimeout(function () {
          resolve({
            err: 0,
          });
        }, 1000)
      } else {
        apiPub.getAjax("post", "clam/home/loadUserFeedFollow", params).then(resolve, reject)
      }
    })
  },
}

module.exports = subapi