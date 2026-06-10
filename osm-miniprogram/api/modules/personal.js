const { isTest } = require('../../config.js')
import apiPub from '../apiPub';

var subapi = {}

  //肌肤测试
subapi.skintest = {
    getQuestionList: function (params) { //获取问题和选项列表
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
          apiPub.getAjax("post", "skinTestQuestion/getList", params).then(resolve, reject)
        }
      })
    },
    getRecordList: function (params) { //获取结果列表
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
          apiPub.getAjax("post", "skinTestResultRel/getPageList", params).then(resolve, reject)
        }
      })
    },
    addResult: function (params) { //生成结果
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
          apiPub.getAjax("post", "skinTestResultRel/addResult", params).then(resolve, reject)
        }
      })
    },
    getDetail: function (params) { //获得结果明细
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
          apiPub.getAjax("get", "skinTestResultRel/getDetail", params).then(resolve, reject)
        }
      })
    },
  },

  //我的
subapi.personal = {
    //获取门店二维码详情
    getStoreQrCodeDetail: function (params) {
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
          apiPub.getAjax("get", "storeQrCode/getDetails", params).then(resolve, reject)
        }
      })
    },
    //新增门店扫码记录
    addStoreScanCode: function (params) {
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
          apiPub.getAjax("post", "storeScanCode/addOrUp", params).then(resolve, reject)
        }
      })
    },
    //根据门店id获取兑换记录
    getExchangeLog: function (params) {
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
          apiPub.getAjax("post", "exchangeGifts/selectPageListByStoreId", params).then(resolve, reject)
        }
      })
    },
    //获取注册详情
    getLoginDetail: function (params) {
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
          apiPub.getAjax("get", "fans/getInfo", params).then(resolve, reject)
        }
      })
    },
    //获取省市区
    getCitys: function (params) {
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
          apiPub.getAjax("post", "store/getCityList", params).then(resolve, reject)
        }
      })
    },
    //根据省市获取门店列表
    getStoresByCity: function (params) {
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
          apiPub.getAjax("post", "store/getStoreList", params).then(resolve, reject)
        }
      })
    },
    //根据经纬度获取门店列表
    getStores: function (params) {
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
          apiPub.getAjax("post", "store/getList", params).then(resolve, reject)
        }
      })
    },
    //根据手机号判断是否是导购
    isGuide: function (params) {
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
          apiPub.getAjax("post", "fans/selectStoreByPhone", params).then(resolve, reject)
        }
      })
    },
    //保存授权用户信息
    saveInfos: function (params) {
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
          apiPub.getAjax("post", "wx/fans/addFans", params).then(resolve, reject)
        }
      })
    },
    //获取手机号
    getPhone: function (params) {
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
          apiPub.getAjax("post", "wx/fans/phone", params).then(resolve, reject)
        }
      })
    },
    //获取粉丝详情
    getFansDetail: function (params) {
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
          apiPub.getAjax("get", "fans/getDetails", params).then(resolve, reject)
        }
      })
    },
    //统计粉丝数
    getFansNums: function (params) {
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
          apiPub.getAjax("get", "fans/selectMyFansCount", params).then(resolve, reject)
        }
      })
    },
    //统计关注数
    getFollowNums: function (params) {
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
          apiPub.getAjax("get", "fans/selectMyFollowCount", params).then(resolve, reject)
        }
      })
    },
    //统计用户所有投稿记录的点赞总数
    getLikeNums: function (params) {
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
          apiPub.getAjax("get", "fans/selectRecordCount", params).then(resolve, reject)
        }
      })
    },
    //统计用户所有投稿记录的评论总数
    getReplyCount: function (params) {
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
          apiPub.getAjax("get", "fans/selectRecordReplyCount", params).then(resolve, reject)
        }
      })
    },
    //分页获取我的点赞列表
    getPriseList: function (params) {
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
          apiPub.getAjax("post", "thumbsUp/getPageList", params).then(resolve, reject)
        }
      })
    },
    //头衔标签
    getUserTag: function (params) {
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
          apiPub.getAjax("post", "titleTag/getList", params).then(resolve, reject)
        }
      })
    },
    //获取关注状态
    getFollowStatus: function (params) {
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
          apiPub.getAjax("post", "follow/getVoteStatus", params).then(resolve, reject)
        }
      })
    },
    //注册会员
    register: function (params) {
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
          apiPub.getAjax("post", "fans/register", params).then(resolve, reject)
        }
      })
    },
    //更新fans对象
    updateFans: function (params) {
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
          apiPub.getAjax("post", "fans/updateFans", params).then(resolve, reject)
        }
      })
    },
    //更新头像
    updatePhoto: function (params) {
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
          apiPub.getAjax("post", "fans/updatePhoto", params).then(resolve, reject)
        }
      })
    },
    //获取稿件标签
    getTags: function (params) {
      return new Promise(function (resolve, reject) {
        if (isTest) {
          setTimeout(function () {
            resolve({
              err: 0,
              data: {
                list: [
                  {
                    id: 1,
                    name: '产品分享',
                    status: 0
                  },
                  {
                    id: 2,
                    name: '好物种草',
                    status: 0
                  },
                  {
                    id: 3,
                    name: '护肤',
                    status: 0
                  },
                  {
                    id: 4,
                    name: '美妆',
                    status: 0
                  },
                  {
                    id: 5,
                    name: '产品信息',
                    status: 0
                  },
                  {
                    id: 6,
                    name: '其他',
                    status: 0
                  }
                ]
              }
            });
          }, 1000)
        } else {
          apiPub.getAjax("post", "theme/getList", params).then(resolve, reject)
        }
      })
    },
    //分页获取我的稿件列表
    getMyContributeList: function (params) {
      return new Promise(function (resolve, reject) {
        if (isTest) {
          setTimeout(function () {
            resolve({
              err: 0,
              data: {}
            });
          }, 1000)
        } else {
          apiPub.getAjax("post", "contributionRecord/selectMyPageListRecord", params).then(resolve, reject)
        }
      })
    },
    //新建稿件
    setNewContribute: function (params) {
      return new Promise(function (resolve, reject) {
        if (isTest) {
          setTimeout(function () {
            resolve({
              err: 0,
              data: {}
            });
          }, 1000)
        } else {
          apiPub.getAjax("post", "contributionRecord/addOrUp", params).then(resolve, reject)
        }
      })
    },
    //上传附件
    uploadFiles: function (params) {
      return new Promise(function (resolve, reject) {
        if (isTest) {
          setTimeout(function () {
            resolve({
              err: 0,
              data: {}
            });
          }, 1000)
        } else {
          apiPub.getAjax("post", "core/sys/upload", params).then(resolve, reject)
        }
      })
    },
    //我的关注
    myFollow: function (params) {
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
          apiPub.getAjax("post", "follow/selectMyFollowPageList", params).then(resolve, reject)
        }
      })
    },
    //我的粉丝
    myFans: function (params) {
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
          apiPub.getAjax("post", "follow/selectMyFansPageList", params).then(resolve, reject)
        }
      })
    },
    //我的收藏
    myCollect: function (params) {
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
          apiPub.getAjax("post", "myFavorite/getPageList", params).then(resolve, reject)
        }
      })
    },
    //我的通知
    myNotice: function (params) {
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
          apiPub.getAjax("post", "info/getPageList", params).then(resolve, reject)
        }
      })
    },
    //获取个人未读消息数量
    getUnRead: function (params) {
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
          apiPub.getAjax("get", "info/getUnRead", params).then(resolve, reject)
        }
      })
    },
    //标记个人已读
    setReadYet: function (params) {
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
          apiPub.getAjax("post", "info/readYet", params).then(resolve, reject)
        }
      })
    },
    //全部标记已读
    allReadYet: function (params) {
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
          apiPub.getAjax("post", "info/allReadYet", params).then(resolve, reject)
        }
      })
    },
    //通知详情
    noticeDetail: function (params) {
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
          apiPub.getAjax("get", "info/getInfoDetail", params).then(resolve, reject)
        }
      })
    },
    //申诉
    addAppeal: function (params) {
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
          apiPub.getAjax("post", "appeal/add", params).then(resolve, reject)
        }
      })
    },
    //判断有没有提交申诉
    getAppealStatus: function (params) {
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
          apiPub.getAjax("get", "appeal/selectCountByStatus", params).then(resolve, reject)
        }
      })
    },
    //微信小程序推送订阅消息
    sendDYMessage: function (params) {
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
          apiPub.getAjax("post", "wx/fans/sendDYTemplateMessage", params).then(resolve, reject)
        }
      })
    },
    //提交反馈
    subFeedBack: function (params) {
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
          apiPub.getAjax("post", "feedback/addOrUp", params).then(resolve, reject)
        }
      })
    },
  },

module.exports = subapi