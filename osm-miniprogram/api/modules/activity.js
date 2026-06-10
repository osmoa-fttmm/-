const { isTest } = require('../../config.js')
import apiPub from '../apiPub';

var subapi = {}

  //活动
subapi.activitys = {
    addActVisit: function (params) { //记录活动访问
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
          apiPub.getAjax("post", "activityVisit/add", params).then(resolve, reject)
        }
      })
    },
    getLotterys: function (params) { //获取抽奖活动列表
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
          apiPub.getAjax("post", "activity/getPageListByPrize", params).then(resolve, reject)
        }
      })
    },
    awardedSendMessage: function (params) { //获取抽奖活动列表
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
          apiPub.getAjax("post", "wx/fans/awardedSendMessage", params).then(resolve, reject)
        }
      })
    },
    getDefaultPullNewActs: function (params) { //获取日常拉新活动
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
          apiPub.getAjax("post", "activity/getPullNewByTWo", params).then(resolve, reject)
        }
      })
    },
    getActList: function (params) { //获取其他活动列表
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
          apiPub.getAjax("post", "activity/getPageListNotPrize", params).then(resolve, reject)
        }
      })
    },
    getAllActs: function (params) { //获取所有活动列表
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
          apiPub.getAjax("post", "activity/getActivityPageList", params).then(resolve, reject)
        }
      })
    },
    getActDetail: function (params) { //获取活动详情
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
          apiPub.getAjax("get", "activity/getDetails", params).then(resolve, reject)
        }
      })
    },
    addActJoinNum: function (params) { //新增活动参与记录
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
          apiPub.getAjax("post", "activityParticipate/add", params).then(resolve, reject)
        }
      })
    },
    getActStyle: function (params) { //获取活动样式配置项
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
          apiPub.getAjax("post", "surpriseActivities/getList", params).then(resolve, reject)
        }
      })
    },
    getNowPraise: function (params) { //当前集赞数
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
          apiPub.getAjax("post", "activityPraise/currentPraise", params).then(resolve, reject)
        }
      })
    },
    addPraise: function (params) { //点击集赞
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
          apiPub.getAjax("post", "activityPraise/add", params).then(resolve, reject)
        }
      })
    },
    getPraiseStatus: function (params) { //获取集赞状态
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
          apiPub.getAjax("post", "activityPraise/getStatus", params).then(resolve, reject)
        }
      })
    },
    getPraiseLogs: function (params) { //获取集赞历史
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
          apiPub.getAjax("post", "activityPraise/getPageList", params).then(resolve, reject)
        }
      })
    },
    getPrizes: function (params) { //获取奖品列表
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
          apiPub.getAjax("post", "prizeInformation/getList", params).then(resolve, reject)
        }
      })
    },
    startDraw: function (params) { //抽奖
      return new Promise(function (resolve, reject) {
        if (isTest) {
          setTimeout(function () {
            resolve({
              err: 0,
              data: {

              }
            });
          }, 5000)
        } else {
          apiPub.getAjax("post", "awardedRecord/add", params).then(resolve, reject)
        }
      })
    },
    getPrizesLog: function (params) { //获取我的中奖记录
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
          apiPub.getAjax("post", "awardedRecord/getList", params).then(resolve, reject)
        }
      })
    },
    getPrizesList: function (params) { //分页获取我的中奖记录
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
          apiPub.getAjax("post", "awardedRecord/getPageList", params).then(resolve, reject)
        }
      })
    },
    getPrizeDetail: function (params) { //中奖记录详情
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
          apiPub.getAjax("get", "awardedRecord/getDetails", params).then(resolve, reject)
        }
      })
    },
    getWinners: function (params) { //中奖名单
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
          apiPub.getAjax("post", "awardedRecord/selectAwardList", params).then(resolve, reject)
        }
      })
    },
    updateAwarded: function (params) { //更新中奖信息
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
          apiPub.getAjax("post", "awardedRecord/updateAwarded", params).then(resolve, reject)
        }
      })
    },
    getPrizeStatus: function (params) { //获取奖品核销状态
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
          apiPub.getAjax("get", "awardedRecord/getStatus", params).then(resolve, reject)
        }
      })
    },
    setAwardedRecordStatus: function (params) { //奖品核销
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
          apiPub.getAjax("post", "awardedRecord/setAwardedRecordStatus", params).then(resolve, reject)
        }
      })
    },
    getPullNewNum: function (params) { //当前拉新数量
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
          apiPub.getAjax("post", "fans/selectPullNew", params).then(resolve, reject)
        }
      })
    },
    getRankingList: function (params) { //活动排行榜列表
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
          apiPub.getAjax("post", "contributionRecord/getRankingList", params).then(resolve, reject)
        }
      })
    },
    addQuestion: function (params) { //新增问卷记录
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
          apiPub.getAjax("post", "questionnaireSurvey/add", params).then(resolve, reject)
        }
      })
    },
    getQuestStatus: function (params) { //问卷是否已填写(0：未填写)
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
          apiPub.getAjax("post", "questionnaireSurvey/getSurveyCount", params).then(resolve, reject)
        }
      })
    },
    addActComplete: function (params) { //新增活动完成记录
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
          apiPub.getAjax("post", "completeActivity/add", params).then(resolve, reject)
        }
      })
    },
    getActIsComplete: function (params) { //活动是否已完成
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
          apiPub.getAjax("post", "completeActivity/isComplete", params).then(resolve, reject)
        }
      })
    },
  },

module.exports = subapi