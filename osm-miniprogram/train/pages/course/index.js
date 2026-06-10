import create from '../../../utils/create'
import store from '../../../store/index'
import subapi from '../../../api/subapi'
import mrzzapi from '../../../apimrzz/mrzzapi'

//获取应用实例
const app = getApp()

create.Page(store, {
  use: [

  ],

  /**
   * 页面的初始数据
   */
  data: {
    id: '',                   // 课程id
    courseNumber: '',         // 课程编号
    isShowStudyButton: true, // 是否显示开始学习按钮
    tagList: [],
    title: '课程名称',
    isHaveCertificate: false, // 是否有证书
    certificateId: '', // 证书id
    lecturerName: '', // 讲师姓名
    lecturerAcademicTitle: '', // 讲师职称
    lecturerAvatar: '', // 讲师头像
    lecturerIntroduction: [], // 讲师简介
    info: '',
    startTime: '',
    endTime: '',
    trainCourseSections: [],
    isOnlyOneSection: false,
    coverImage: '',
    lecturerId: '',
    studyStatus: '0', // 学习状态(0未学习，1学习中，2已学习)
    trainIncentiveTemplates: [],
    examId: '',
    haveExam: false,
    isDoneExam: false,
    userName: '',
    userRoleId: '',
    isAllowComment: '0',
    examCount: 0,
    examPass: 0,
  },

  /**
 * 生命周期函数--监听页面加载
 */
  onLoad(options) {
    let that = this;
    that.setData({
      id: options.id
    })
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {
    let that = this;
    app.checkLogin(function () {
      that.getCourseDetail();
      that.getFansRoleByPhone();
    })
  },

  /** 页面逻辑 */
  // onLoad 获取课程id
  // onShow 获取课程详情
  // 1.获取课程详情
  // 2.设置页面标题 课程名称

  /** 1.获取课程详情 */
  getCourseDetail() {
    let that = this;
    let id = that.data.id;
    let odata = {
      id: id
    }
    subapi.train.getCourseDetail(odata).then(function (res) {
      if (res.err == 0) {
        let rs = res.data;
        console.log('课程详情', rs);
        // 处理项1 标签tagList
        let tagList = [];
        let tag = rs.tag;
        if (tag != null && tag != '') {
          // 标签有值，从xx,xx,xx转为数组
          tagList = tag.split(',');
          for (let i = 0; i < tagList.length; i++) {
            let obj = {};
            obj.index = i;
            obj.tag = tagList[i];
            // 为标签赋予不同颜色（外观好看）
            if (i % 2 == 0) {
              obj.type = 'tag-type-one';
            } else {
              obj.type = 'tag-type-two';
            }
            tagList[i] = obj;
          }
        }

        // 处理项2 激励
        let trainIncentiveTemplates = rs.trainIncentiveTemplates;
        let number = 0;
        let isShowIncentiveNumber = false;
        if (trainIncentiveTemplates != null && trainIncentiveTemplates != '') {
          // 遍历trainIncentiveTemplates，是否存在type为1的，如果存在，number为所有integralNo的总和，isShowIncentiveNumber = true
          for (let i = 0; i < trainIncentiveTemplates.length; i++) {
            let obj = trainIncentiveTemplates[i];
            if (obj.type == '1') {
              // 如果有积分激励，显示积分激励
              isShowIncentiveNumber = true;
              number += obj.integralNo;
            }
          }
        }
        let lecturerIntroduction = rs.trainLecturer.experienceInfo;
        // xx;xx 转为数组
        let lecturerIntroductionList = lecturerIntroduction.split(';');
        that.setData({
          isAllowComment: rs.isAllowComment == '1' ? '1' : '0',
          tagList: tagList,                                   // 标签tagList
          title: rs.title,                                    // 课程名称
          isHaveCertificate: rs.certificateId == '' || rs.certificateId == null ? false : true, // 是否有证书
          certificateId: rs.certificateId,                    // 证书id
          courseNumber: rs.courseNumber,                      // 课程编号
          isShowIncentiveNumber: isShowIncentiveNumber,       // 是否显示激励
          incentiveNumber: number,                            // 激励积分数量
          trainIncentiveTemplates: trainIncentiveTemplates,   // 激励列表
          lecturerName: rs.trainLecturer.name,                // 讲师姓名
          lecturerAcademicTitle: rs.trainLecturer.academicTitle,  // 讲师职称
          lecturerId: rs.trainLecturer.id,                     // 讲师id
          lecturerAvatar: rs.trainLecturer.coverImage,            // 讲师头像
          lecturerIntroduction: lecturerIntroductionList,  // 讲师简介
          info: rs.info,                                          // 课程介绍
          startTime: rs.startTime,                                // 开始时间
          endTime: rs.endTime,                                    // 结束时间
          trainCourseSections: rs.trainCourseSections,            // 章节列表
          isOnlyOneSection: rs.trainCourseSections.length == 1 ? true : false, // 是否只有一个章节
          coverImage: rs.coverImage,                              // 课程封面
          isShowStudyButton: rs.studyHistory == null || rs.studyHistory == '' ? true : false, // 是否显示开始学习按钮
          studyStatus: rs.studyHistory == null || rs.studyHistory == '' ? '0' : rs.studyHistory.studyStatus, // 学习状态(0未学习，1学习中，2已学习)
          examId: rs.examId, // 考试id
          haveExam: rs.examId == '' || rs.examId == null ? false : true, // 是否有考试
          isDoneExam: rs.studyHistory == null || rs.studyHistory == '' ? false : rs.studyHistory.examStatus == '1' ? true : false, // 是否已考试
        })
        if (that.data.studyStatus == '2') {
          // 获取奖励的领取情况
          trainIncentiveTemplates.forEach(element => {
            let id = element.id;
            that.loadCurrentFansRewardRecord(id);
          });
        }

        if(rs.examId != '' && rs.examId != null) {
          that.getExamResult();
        }

        // 设置页面标题
        that.setPageTitle();
      }
    })
  },

  /** 2.设置页面标题 */
  setPageTitle() {
    let that = this;
    let title = that.data.title;
    wx.setNavigationBarTitle({
      title: title
    })
  },
  // 前往讲师页面
  goLecture(e) {
    let that = this;
    let id = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: '/train/pages/lecturer/index?id=' + id,
    })
    return
  },

  // 查询当前奖励是否已领取
  // loadCurrentFansRewardRecord
  loadCurrentFansRewardRecord(id) {
    let that = this;
    let obj = {
      incentiveId: id,
      openid: that.store.data.openid,
      dataId: that.data.id,
      source: '2',
    }
    subapi.train.loadCurrentFansRewardRecord(obj).then(res => {
      console.log('查询当前奖励是否已领取', res);
      if (res.err == 0) {
        if (res.data.length == 0) { }

        else {
          let rs = res.data[0];

          let incentiveList = that.data.trainIncentiveTemplates;
          incentiveList.forEach(element => {
            if (element.id == id) {
              console.log('命中', element);
              element.isReceive = rs.status;
              element.recordId = rs.id;
            } else {
              console.log('未命中', element);
              element.isReceive = '1';
              element.recordId = rs.id;

            }
          });
          console.log('有值', rs.status);
          that.setData({
            trainIncentiveTemplates: incentiveList
          })
        }

      } else {
        // isReceive直接设置为1
        let incentiveList = that.data.trainIncentiveTemplates;
        incentiveList.forEach(element => {
          if (element.id == id) {
            element.isReceive = '1';
            element.recordId = rs.id;

          } else {
            element.isReceive = '1';
            element.recordId = rs.id;

          }
        });
        that.setData({
          trainIncentiveTemplates: incentiveList
        })
      }
      console.log('trainIncentiveTemplates', that.data.trainIncentiveTemplates);
    })
  },

  // 领取当前奖励
  updateRewardRecordStatus(e) {
    let that = this;
    let isreceive = e.currentTarget.dataset.isreceive;
    if (isreceive == '1') {
      // 提示已领取
      wx.showToast({
        title: '已领取',
        icon: 'none',
        duration: 2000
      })
      return
    }
    let id = e.currentTarget.dataset.id;
    let recordId = e.currentTarget.dataset.recordid;
    console.log('id', id);
    console.log('recordId', recordId);
    let obj = {
      id: recordId,
      incentiveId: id,
      openid: that.store.data.openid,
      dataId: that.data.id,
      source: '2',
    }
    console.log('obj', obj);
    subapi.train.updateRewardRecordStatus(obj).then(res => {
      console.log('领取成功', res);
      if (res.err == 0) {
        that.loadCurrentFansRewardRecord(id);
      } else {

      }
    })
  },

  // studyStatus 学习状态(0未学习，1学习中，2已学习)

// 获取考试结果
  getExamResult() {
    let that = this;
    let odata = {
      exam_id: that.data.examId,
      phone: that.store.data.userInfo.phone,
      data_id: that.data.id,
    }
    mrzzapi.exam.getExamUserCount(odata).then(res => {
      console.log('获取考试结果', res);
      if (res.code == 200) {
        that.setData({
          examCount: res.data.count,
          examPass: res.data.pass,
        })
      }
    })
  },

  // 跳转到章节详情
  goDetail(e) {
    let that = this;
    console.log('e', e)
    let id = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: '/train/pages/course/detail?id=' + id + '&comment=' + that.data.isAllowComment,
    })
  },

  // 点击开始学习
  onSubmit() {
    // 弹窗提示是否开始学习
    let that = this;
    wx.showModal({
      title: '提示',
      content: '是否开始课程学习？',
      showCancel: true,
      cancelText: '取消',
      cancelColor: '#000000',
      confirmText: '确定',
      confirmColor: '#3CC51F',
      success: (result) => {
        if (result.confirm) {
          that.saveStudyHistory();
        }
      },
      fail: () => { },
      complete: () => { }
    });
  },

  // 新增学习记录
  saveStudyHistory() {
    let that = this;
    let obj = {
      courseId: that.data.id,
      courseNumber: that.data.courseNumber,
      studyStatus: '1',
      studyType: '1',
    }
    subapi.train.saveStudyHistory(obj).then(function (res) {
      console.log('新增学习记录', res);
      that.getCourseDetail();
    })
  },

  // 考试
  goExam() {
    let that = this;
    let examPass = that.data.examPass;
    if (examPass > 0) {
      wx.showToast({
        title: '通过的考试只能参加一次',
        icon: 'none',
        duration: 2000
      })
      return
    }
    let id = that.data.examId;
    // train/pages/exam/detail
    let otherid = that.data.id;
    let type = '2';
    wx.navigateTo({
      url: '/train/pages/exam/detail?id=' + id + '&type=' + type + '&otherid=' + otherid,
    })
  },

  // 发放证书
  saveCertificateRecord() {
    let that = this;
    let obj = {
      name: that.data.userName,
      certificateId: that.data.certificateId,
      openid: that.store.data.openid,
      phone: that.store.data.userInfo.phone,
      roleuserId: that.data.userRoleId,
      courseId: that.data.id,
    }
    subapi.train.saveCertificateRecord(obj).then(res => {
      console.log('发放证书', res);
      if (res.err == 0) {
        wx.showToast({
          title: '领取成功',
          icon: 'none',
          duration: 2000
        })
        let year = new Date().getFullYear();
        let month = new Date().getMonth() + 1;
        let day = new Date().getDate();
        wx.navigateTo({
          url: '/train/pages/course/ca?name=' + that.data.userName + '&course=' + that.data.title + '&year=' + year + '&month=' + month + '&day=' + day,
        })
      }
    })
  },

  // 获取用户全部关联角色信息（管理侧）
  getFansRoleByPhone() {
    let that = this
    let odata = {
      phone: that.store.data.userInfo.phone
    }
    mrzzapi.fans.getFansRoleByPhone(odata).then(res => {
      if (res.code == 200) {
        let dataLength = res.data.total
        if (dataLength > 0) {
          console.log('fans', res);
          that.setData({
            userName: res.data.defaultRoleSortInfo.userroleInfo.name,
            userRoleId: res.data.defaultRoleSortInfo.userrole_id,
          })
        }
      }
    })

  },

  
  goExamRecordHistoryPage(){
    wx.navigateTo({
      url: '/train/pages/exam/history',
    })
  },

})