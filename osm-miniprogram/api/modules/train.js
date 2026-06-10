const { isTest } = require('../../config.js')
import apiPub from '../apiPub';

var subapi = {}

//培训通
subapi.train = {


  //校验当前用户是否能登录系统,并返回用户信息
  checkFans: function (params) {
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
        apiPub.getAjax("post", "train-fans/checkFans", params).then(resolve, reject)
      }
    })
  },

  // 获取头衔发放记录
  // train-fans-title/page
  getFansTitlePageList: function (params) {
    return new Promise(function (resolve, reject) {
      apiPub.getAjax("post", "train-fans-title/page", params).then(resolve, reject)
    })
  },

  // train-fans-points-record/statisticsPoints
  // 获取用户当前的课程积分
  getUserCoursePoints: function (params) {
    return new Promise(function (resolve, reject) {
      apiPub.getAjax("post", "train-fans-points-record/statisticsPoints", params).then(resolve, reject)
    })
  },

  /**
   * 活动签到
   */
  // train-sign-in-details/selectList
  // 查询签到明细
  selectClockInRecordList: function (params) {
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
        apiPub.getAjax("post", "train-sign-in-details/selectList", params).then(resolve, reject)
      }
    })
  },

  // train-sign-in-details/signIn
  // 签到
  addClockInRecord: function (params) {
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
        apiPub.getAjax("post", "train-sign-in-details/signIn", params).then(resolve, reject)
      }
    })
  },

  // train-activity-sign-in/selectList
  // 签到活动列表
  getActivitySignInPageList: function (params) {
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
        apiPub.getAjax("post", "train-activity-sign-in/selectList", params).then(resolve, reject)
      }
    })
  },

  // train-activity-sign-in/getDetail
  // 签到活动详情
  getActivitySignInDetail: function (params) {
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
        apiPub.getAjax("get", "train-activity-sign-in/getDetail", params).then(resolve, reject)
      }
    })
  },

  /** 日常签到 */
  // 查询签到记录列表
  // train-daily-sign-in/selectList
  getDailySignInPageList: function (params) {
    return new Promise(function (resolve, reject) {
      apiPub.getAjax("post", "train-daily-sign-in/selectList", params).then(resolve, reject)
    })
  },
  // 签到
  // train-daily-sign-in/signIn
  addDailySignInRecord: function (params) {
    return new Promise(function (resolve, reject) {
      apiPub.getAjax("post", "train-daily-sign-in/signIn", params).then(resolve, reject)
    })
  },
  /**
   * 数据
   */
  // get train-course/getUserCoursePlan
  // 个人中心-课程计划(用户已完成课程/培训所有课程) 
  // @param type 1当前考试通过情况 2当前课程完成情况 
  // if type=1 courseSum（需要完成的考试总数）\courseDone（已完成的考试总数）\proportion（占比）
  // if type=2 courseSum（需要完成的课程总数）\courseDone（已完成的课程总数）\proportion（占比）
  getUserCoursePlan: function (params) {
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
        apiPub.getAjax("get", "train-course/getUserCoursePlan", params).then(resolve, reject)
      }
    })
  },
  // train-course/queryCourseTodoList
  // 用户待完成课程列表
  queryCourseTodoList: function (params) {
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
        apiPub.getAjax("get", "train-course/queryCourseTodoList", params).then(resolve, reject)
      }
    })
  },
  /**
   * 搜索
   */
  // 分页查询搜索记录
  getSearchHistoryPageList: function (params) {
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
        apiPub.getAjax("post", "train-search-history/page", params).then(resolve, reject)
      }
    })
  },
  // 新增搜索记录
  saveSearchHistory: function (params) {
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
        apiPub.getAjax("post", "train-search-history/save", params).then(resolve, reject)
      }
    })
  },
  // 删除搜索记录
  deleteSearchHistory: function (params) {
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
        apiPub.getAjax("post", "train-search-history/delete", params).then(resolve, reject)
      }
    })
  },
  // 批量删除搜索记录
  deleteBatchSearchHistory: function (params) {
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
        apiPub.getAjax("post", "train-search-history/deleteBatch", params).then(resolve, reject)
      }
    })
  },
  // 课程名称等模糊查询 分页 (千人千面过滤)
  queryMpCourseSearchPage: function (params) {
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
        apiPub.getAjax("post", "train-course/queryMpCourseSearchPage", params).then(resolve, reject)
      }
    })
  },

  /**
   * 课程
   */
  // 获取课程详情
  getCourseDetail: function (params) {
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
        apiPub.getAjax("get", "train-course/getCourseDetail", params).then(resolve, reject)
      }
    })
  },
  // 获取最受欢迎课程列表
  getPopularCourseList: function (params) {
    return new Promise(function (resolve, reject) {
      if (isTest) {
        setTimeout(function () {
          resolve({
            err: 0,

          });
        }, 1000)
      } else {
        apiPub.getAjax("post", "train-course/queryPopularCourseList", params).then(resolve, reject)
      }
    })
  },
  /**
 * 课程路线
 */
  // 获取课程路线详情
  getCoursePathDetail: function (params) {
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
        apiPub.getAjax("get", "train-course-path/getCoursePathDetail", params).then(resolve, reject)
      }
    })
  },
  // 获得章节详情
  getSectionDetail: function (params) {
    return new Promise(function (resolve, reject) {
      if (isTest) {
        setTimeout(function () {
          resolve({
            err: 0,

          });
        }, 1000)
      } else {
        apiPub.getAjax("get", "train-course-sections/getCourseSectionsDetails", params).then(resolve, reject)
      }
    })
  },
  // 获得课程评论列表
  queryCommentByAll: function (params) {
    return new Promise(function (resolve, reject) {
      if (isTest) {
        setTimeout(function () {
          resolve({
            err: 0,

          });
        }, 1000)
      } else {
        apiPub.getAjax("post", "train-comment/queryCommentByAll", params).then(resolve, reject)
      }
    })
  },
  // 添加评论信息
  // post train-comment/saveComment
  // @param content	  string    评论内容
  // @param courseId	string    课程id/章节id/小节id
  // @param type	    string    评论类型(1课程，2章节，3小节)
  // @return err 0成功 1失败
  // @return msg 成功或失败的提示信息
  // @return data(content、courseId、type、name、openid、phone、roleuserId、userType)
  saveComment: function (params) {
    return new Promise(function (resolve, reject) {
      if (isTest) {
        setTimeout(function () {
          resolve({
            err: 0,

          });
        }, 1000)
      } else {
        apiPub.getAjax("post", "train-comment/saveComment", params).then(resolve, reject)
      }
    })
  },


  /*
  * 打卡
  */

  // 获取用户当前打卡记录
  loadActivityClockUserRecordByActivityId: function (params) {
    return new Promise(function (resolve, reject) {
      if (isTest) {
        setTimeout(function () {
          resolve({
            err: 0,

          });
        }, 1000)
      } else {
        apiPub.getAjax("post", "train-activity-clock-user/loadActivityClockUserRecordByActivityId", params).then(resolve, reject)
      }
    })
  },

  // 获取打卡记录详情
  // train-activity-clock-user/loadClockUserRecordById
  loadClockUserRecordById: function (params) {
    return new Promise(function (resolve, reject) {
      if (isTest) {
        setTimeout(function () {
          resolve({
            err: 0,

          });
        }, 1000)
      } else {
        apiPub.getAjax("get", "train-activity-clock-user/loadClockUserRecordById", params).then(resolve, reject)
      }
    })
  },

  //
  // 获取打卡活动详情
  loadClockActivityById: function (params) {
    return new Promise(function (resolve, reject) {
      if (isTest) {
        setTimeout(function () {
          resolve({
            err: 0,

          });
        }, 1000)
      } else {
        apiPub.getAjax("get", "train-activity/loadClockActivityById", params).then(resolve, reject)
      }
    })
  },

  // 获取打卡活动列表
  loadUserCouldJoinClockActivityList: function (params) {
    return new Promise(function (resolve, reject) {
      if (isTest) {
        setTimeout(function () {
          resolve({
            err: 0,

          });
        }, 1000)
      } else {
        apiPub.getAjax("post", "train-activity-clock-user/loadUserCouldJoinClockActivityList", params).then(resolve, reject)
      }
    })
  },

  // 新增打卡记录
  // train-activity-clock-user/doClock
  doClock: function (params) {
    return new Promise(function (resolve, reject) {
      if (isTest) {
        setTimeout(function () {
          resolve({
            err: 0,

          });
        }, 1000)
      } else {
        apiPub.getAjax("post", "train-activity-clock-user/doClock", params).then(resolve, reject)
      }
    })
  },

  /**
   * 考试
   */
  // 获取需要进行的考试列表
  loadExamUserPageList: function (params) {
    return new Promise(function (resolve, reject) {
      if (isTest) {
        setTimeout(function () {
          resolve({
            err: 0,

          });
        }, 1000)
      } else {
        apiPub.getAjax("post", "train-exam-user/loadExamUserPageList", params).then(resolve, reject)
      }
    })
  },
  // 参加考试 
  joinExam: function (params) {
    return new Promise(function (resolve, reject) {
      if (isTest) {
        setTimeout(function () {
          resolve({
            err: 0,

          });
        }, 1000)
      } else {
        apiPub.getAjax("post", "train-exam-user/joinExam", params).then(resolve, reject)
      }
    })
  },
  // 题目点击确认 
  commitQuestion: function (params) {
    return new Promise(function (resolve, reject) {
      if (isTest) {
        setTimeout(function () {
          resolve({
            err: 0,

          });
        }, 1000)
      } else {
        apiPub.getAjax("post", "train-exam-user/commitQuestion", params).then(resolve, reject)
      }
    })
  },
  // 题目最终提交（交卷） 
  commitQuestionFinal: function (params) {
    return new Promise(function (resolve, reject) {
      if (isTest) {
        setTimeout(function () {
          resolve({
            err: 0,

          });
        }, 1000)
      } else {
        apiPub.getAjax("post", "train-exam-user/commitQuestionFinal", params).then(resolve, reject)
      }
    })
  },
  // 获取考试试题列表
  loadQuestionsByExamId: function (params) {
    return new Promise(function (resolve, reject) {
      if (isTest) {
        setTimeout(function () {
          resolve({
            err: 0,

          });
        }, 1000)
      } else {
        apiPub.getAjax("post", "train-exam-user/loadQuestionsByExamId", params).then(resolve, reject)
      }
    })
  },
  // 获取考试详情
  loadExamInfoById: function (params) {
    return new Promise(function (resolve, reject) {
      if (isTest) {
        setTimeout(function () {
          resolve({
            err: 0,

          });
        }, 1000)
      } else {
        apiPub.getAjax("get", "train-exam/detail", params).then(resolve, reject)
      }
    })
  },
  // 获取考试活动信息
  loadExamActivityById: function (params) {
    return new Promise(function (resolve, reject) {
      if (isTest) {
        setTimeout(function () {
          resolve({
            err: 0,

          });
        }, 1000)
      } else {
        apiPub.getAjax("get", "train-activity/loadExamActivityById", params).then(resolve, reject)
      }
    })
  },
  // train-exam-user/loadHisQuestionsByExamId 
  // 获取历史考试试题列表
  loadHisQuestionsByExamId: function (params) {
    return new Promise(function (resolve, reject) {
      if (isTest) {
        setTimeout(function () {
          resolve({
            err: 0,

          });
        }, 1000)
      } else {
        apiPub.getAjax("get", "train-exam-user/loadHisQuestionsByExamId", params).then(resolve, reject)
      }
    })
  },
  // train-exam-user/loadExamUserInfo
  // 根据 examUserId 获取用户考试答题信息
  loadExamUserInfo: function (params) {
    return new Promise(function (resolve, reject) {
      if (isTest) {
        setTimeout(function () {
          resolve({
            err: 0,

          });
        }, 1000)
      } else {
        apiPub.getAjax("get", "train-exam-user/loadExamUserInfo", params).then(resolve, reject)
      }
    })
  },
  // 历史考试记录
  // train-exam-user/pageMpExamUserList
  // 分页查询用户考试记录
  pageMpExamUserList: function (params) {
    return new Promise(function (resolve, reject) {
      apiPub.getAjax("post", "train-exam-user/pageMpExamUserList", params).then(resolve, reject)
    })
  },

  /**
   * 证书
   */
  // 发放证书
  // train-certificate-record/save
  saveCertificateRecord: function (params) {
    return new Promise(function (resolve, reject) {
      if (isTest) {
        setTimeout(function () {
          resolve({
            err: 0,

          });
        }, 1000)
      } else {
        apiPub.getAjax("post", "train-certificate-record/save", params).then(resolve, reject)
      }
    })
  },

  /**
   * 错题本
   */
  // train-question-mistake/queryMpExamQuestionMistakePage
  // 查询错题本列表
  queryMpExamQuestionMistakePage: function (params) {
    return new Promise(function (resolve, reject) {
      apiPub.getAjax("post", "train-question-mistake/queryMpExamQuestionMistakePage", params).then(resolve, reject)
    })
  },
  // train-question-mistake/delete
  // 删除错题本
  deleteQuestionMistake: function (params) {
    return new Promise(function (resolve, reject) {
      apiPub.getAjax("post", "train-question-mistake/delete", params).then(resolve, reject)
    })
  },

  /**
   * 讲师
   * Author: 瑚琏
   * CreateDate: 2020-12-09
   * Update: 2020-12-09
   */
  // train-lecturer/getMiniLecturerList mp-获取讲师信息列表（不分页） post
  getMiniLecturerList: function (params) {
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
        apiPub.getAjax("post", "train-lecturer/getMiniLecturerList", params).then(resolve, reject)
      }
    })
  },
  // train-lecturer/getMiniLecturerPageList mp-获取讲师信息列表（分页） post
  getMiniLecturerPageList: function (params) {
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
        apiPub.getAjax("post", "train-lecturer/getMiniLecturerPageList", params).then(resolve, reject)
      }
    })
  },
  // train-lecturer/getMiniLecturerDetail mp-获取讲师详情信息 get
  getMiniLecturerDetail: function (params) {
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
        apiPub.getAjax("get", "train-lecturer/getMiniLecturerDetail", params).then(resolve, reject)
      }
    })
  },

  /**
   * 公告
   */
  // 获取公告列表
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
        apiPub.getAjax("post", "train-notice/selectList", params).then(resolve, reject)
      }
    })
  },

  /*
    * 分类
    */
  // 获取分类列表（不分页）
  queryClassificationAll: function (params) {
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
        apiPub.getAjax("post", "train-course-classification/queryClassificationAll", params).then(resolve, reject)
      }
    })
  },
  // 查询课程大类学习考试统计
  selectCourseClassStatisticsDate: function (params) {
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
        apiPub.getAjax("post", "train-course-classification/selectCourseClassStatisticsDate", params).then(resolve, reject)
      }
    })
  },
  // train-course-classification/selectCourseClassStatisticsCourseTree
  // 获得分类下的课程列表
  getClassStatisticsCourseList: function (params) {
    return new Promise(function (resolve, reject) {
      if (isTest) {
        setTimeout(function () {
          resolve({
            err: 0,
            data: {}
          });
        }, 1000)
      } else {
        apiPub.getAjax("post", "train-course-classification/selectCourseClassStatisticsCourseTree", params).then(resolve, reject)
      }
    })
  },

  /**
   * 学习
   */
  // 新增学习记录
  saveStudyHistory: function (params) {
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
        apiPub.getAjax("post", "train-study-history/saveStudyHistory", params).then(resolve, reject)
      }
    })
  },
  // 更新学习记录
  updateStudyHistory: function (params) {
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
        apiPub.getAjax("post", "train-study-history/updateStudyHistory", params).then(resolve, reject)
      }
    })
  },

  // 获取奖励记录
  // train-reward-record/loadCurrentFansRewardRecord
  loadCurrentFansRewardRecord: function (params) {
    return new Promise(function (resolve, reject) {
      apiPub.getAjax("post", "train-reward-record/loadCurrentFansRewardRecord", params).then(resolve, reject)
    })
  },
  // 发放奖励
  // train-reward-record/updateRewardRecordStatus
  updateRewardRecordStatus: function (params) {
    return new Promise(function (resolve, reject) {
      apiPub.getAjax("post", "train-reward-record/updateRewardRecordStatus", params).then(resolve, reject)
    })
  },
},

module.exports = subapi