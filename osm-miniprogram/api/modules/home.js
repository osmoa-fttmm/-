const { isTest } = require('../../config.js')
import apiPub from '../apiPub';
// ISSUE-104 v1.7：评论接口切到 PHP Reply.php 以启用话题级 comment_integral_override
import apiPubMrzz from '../../apimrzz/apiPub';

var subapi = {}

//首页
subapi.home = {
  //获取开屏广告
  getScreenAdvert: function (params) {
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
        apiPub.getAjax("post", "screenAdvert/getList", params).then(resolve, reject)
      }
    })
  },
  //获取头部图片
  getHeadImg: function (params) {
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
        apiPub.getAjax("post", "logoIcon/getList", params).then(resolve, reject)
      }
    })
  },
  //隐私条款
  getPrivacy: function (params) {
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
        apiPub.getAjax("post", "privacyUse/getList", params).then(resolve, reject)
      }
    })
  },
  //banner
  bannerList: function (params) {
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
        apiPub.getAjax("post", "mainCarousel/getNews", params).then(resolve, reject)
      }
    })
  },
  //副banner
  getprops: function (params) {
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
        apiPub.getAjax("post", "mainCarousel/getAssistantList", params).then(resolve, reject)
      }
    })
  },
  //分页获取投稿列表(type=[ 2（推荐）,3（最新）,4（官方）, 5（标签）])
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
        apiPub.getAjax("post", "contributionRecord/getPageList", params).then(resolve, reject)
      }
    })
  },
  //分页获取投稿列表(type=[ 1（关注）])
  getPageList2: function (params) {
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
        apiPub.getAjax("post", "contributionRecord/selectMyFollowPageListByFansId", params).then(resolve, reject)
      }
    })
  },
  //分页获取投稿列表【兴趣推送】
  getPageListByRecommend: function (params) {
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
        apiPub.getAjax("post", "contributionRecord/getPageListByRecommend", params).then(resolve, reject)
      }
    })
  },
  //获取该标签下稿件的总评论数，总点赞数
  getRecordByThemeId: function (params) {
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
        apiPub.getAjax("get", "contributionRecord/getRecordByThemeId", params).then(resolve, reject)
      }
    })
  },
  //获取稿件详情
  getDetail: function (params) {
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
        apiPub.getAjax("get", "contributionRecord/getDetails", params).then(resolve, reject)
      }
    })
  },
  //关注（status=1）/取消关注（status=2）
  setFollow: function (params) {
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
        apiPub.getAjax("post", "follow/add", params).then(resolve, reject)
      }
    })
  },
  //评论列表
  // TODO ISSUE-104 Phase P2：PHP Reply.php 部署完成并灰度 7 天无回归后，切到 mrzzapi
  //   - URL: 'api/reply/getReplyPageList'（走 serverMrzzUrl / mrzz.osmyxy.com）
  //   - 响应结构对齐 PRD §9.2.4.2：{ records, total, pageNum, pageSize }
  //   - 依赖 #09 PHP 交付进度（PRD §9.2.6 四阶段部署）
  //   当前 Phase P1 按 PRD 要求保留 Java URL，小程序不切换
  getComms: function (params) {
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
        apiPub.getAjax("post", "reply/getReplyPageList", params).then(resolve, reject)
      }
    })
  },
  //添加评论
  // ISSUE-104 v1.7 Phase P2：切到 PHP Reply.php::addReply（启用话题级 comment_integral_override 覆盖）
  //   - URL: 'api/reply/addReply'（走 mrzzapi / mrzz.osmyxy.com）
  //   - PHP 返 FastAdmin 格式 { code:1 成功 / code:0 失败, msg, data }
  //   - 本地归一化为 { err:0/非0, msg, data } 以兼容原调用方 detail.js:601 的 res.err==0 判定
  //   - 入参字段映射：contributionid（PHP） ← recordId（Java）；其他字段保持兼容（openid 从 PHP 登录 token 拿）
  addComms: function (params) {
    return new Promise(function (resolve, reject) {
      if (isTest) {
        setTimeout(function () {
          resolve({ err: 0, data: {} });
        }, 1000)
        return;
      }
      // 入参兼容：Java 字段名 → PHP 字段名
      // recordId → contributionid / content → replyContent / userId → openid
      var phpParams = Object.assign({}, params);
      if (phpParams.recordId && !phpParams.contributionid) {
        phpParams.contributionid = phpParams.recordId;
      }
      if (phpParams.content && !phpParams.replyContent) {
        phpParams.replyContent = phpParams.content;
      }
      if (phpParams.userId && !phpParams.openid) {
        phpParams.openid = phpParams.userId;
      }
      apiPubMrzz.getAjax("post", "api/reply/addReply", phpParams).then(function (res) {
        // FastAdmin success 返 code:1；做归一化：err=0 为成功
        var err = (res && (res.code === 1 || res.code === 200 || res.err === 0)) ? 0 : (res && (res.code || res.err) || -1);
        resolve({ err: err, msg: res && res.msg, data: res && res.data });
      }, function (errRes) {
        // ISSUE-104 v1.6：PHP Step A.1/A.2 返 422 / 其他非 2xx 时 apiPub 会走 reject；
        // 归一化为 resolve({err:非0, msg, data}) 让 detail.js 的 .then 能进入 else 分支 toast
        // 否则 Promise 处于 rejected 状态，detail.js 没 .catch 会死锁（commKey 留 false）
        resolve({
          err: (errRes && (errRes.code || errRes.err)) || -1,
          msg: (errRes && errRes.msg) || '评论失败，请稍后再试',
          data: errRes && errRes.data
        });
      });
    })
  },
  //举报评论
  reportComm: function (params) {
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
        apiPub.getAjax("post", "replyReport/add", params).then(resolve, reject)
      }
    })
  },
  //点赞
  setLike: function (params) {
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
        apiPub.getAjax("post", "thumbsUp/add", params).then(resolve, reject)
      }
    })
  },
  //收藏
  setCollect: function (params) {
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
        apiPub.getAjax("post", "myFavorite/addMyFavorite", params).then(resolve, reject)
      }
    })
  },
  //取消收藏
  removeCollect: function (params) {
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
        apiPub.getAjax("post", "myFavorite/delMyFavorite", params).then(resolve, reject)
      }
    })
  },
  //新增转发记录
  addForward: function (params) {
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
        apiPub.getAjax("post", "forward/addForward", params).then(resolve, reject)
      }
    })
  },
  //二维码生成短参数
  creatQrScene: function (params) {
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
        apiPub.getAjax("post", "generateQrCode/addGenerateQrCode", params).then(resolve, reject)
      }
    })
  },
  //二维码获取稿件完整id
  getappletsNo: function (params) {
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
        apiPub.getAjax("get", "generateQrCode/getDetails", params).then(resolve, reject)
      }
    })
  },
  //生成二维码
  createQrCode: function (params) {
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
        // apiPub.getAjax("get", "wx/fans/createQrCode", params).then(resolve, reject)   //个数受限
        apiPub.getAjax("get", "wx/fans/code", params).then(resolve, reject)          //个数不受限
      }
    })
  },
  //生成海报记录
  creatPosterLog: function (params) {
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
        apiPub.getAjax("get", "forward/recordActivityQr", params).then(resolve, reject)
      }
    })
  },
  //首页搜索用户
  getSearchUser: function (params) {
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
        apiPub.getAjax("post", "fans/selectPageList", params).then(resolve, reject)
      }
    })
  },
  //新增关键字搜索的记录
  addSearchKeywords: function (params) {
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
        apiPub.getAjax("post", "userSearchKeywords/add", params).then(resolve, reject)
      }
    })
  },
  //获取话题
  getTopicList: function (params) {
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
        apiPub.getAjax("post", "topicContent/getPageList", params).then(resolve, reject)
      }
    })
  },
  //获取话题详情
  getTopicDetail: function (params) {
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
        apiPub.getAjax("get", "topicContent/getDetails", params).then(resolve, reject)
      }
    })
  },
  //获取话题下文章
  getTopicArticle: function (params) {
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
        apiPub.getAjax("post", "topicContent/getListByTopicId", params).then(resolve, reject)
      }
    })
  },
  //获取话题规则（ISSUE-104：一话题一规则）
  //走 Java `/topicContent/getRuleByTopic`，返回 8 字段规则 + userRemainingPosts + topicStatus + likeIntegral/commentIntegral（已 resolve）
  //响应体见 PRD v1.4.1 §9.2.1
  //ISSUE-104 v1.6：入参 params 支持 { topicId } 或 { topicId, contributionId }
  //  传 contributionId 时后端会在 data 里追加 userNoteCommentsCount（该用户对该稿件的评论条数）
  //  userNoteCommentsCount === null 时视为"后端尚未升级 / 未知"，前端按宽松策略（不拦截）处理
  getTopicRule: function (params) {
    return new Promise(function (resolve, reject) {
      if (isTest) {
        setTimeout(function () {
          resolve({
            err: 0,
            data: {}
          });
        }, 1000)
      } else {
        apiPub.getAjax("get", "topicContent/getRuleByTopic", params).then(resolve, reject)
      }
    })
  },
  //获取热门内容
  getHotBanner: function (params) {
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
        apiPub.getAjax("post", "topContent/getList", params).then(resolve, reject)
      }
    })
  },
  //获取首页弹窗
  getHomePopUp: function (params) {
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
        apiPub.getAjax("post", "homePopUp/getList", params).then(resolve, reject)
      }
    })
  }
},

module.exports = subapi