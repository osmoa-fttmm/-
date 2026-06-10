import create from '../../../utils/create'
import store from '../../../store/index'
import mrzzapi from '../../../apimrzz/mrzzapi'

const app = getApp()

create.Page(store, {
  use: [
    'userInfo',       //个人信息
  ],

  data: {
    // loading
    isSkeleton: true,           // 骨架屏状态
    pageReady: false,           // 入场动效触发
    btnLoading: false,          // 按钮 loading 态
    subkey: false,             // 按钮防抖

    // data
    title: '',                  // 活动考试标题
    activityRule: '',           // 活动考试规则
    totalTime: '',              // 考试总时间分钟
    timeLimit: true,            // 是否限时考试
    totalQuestionCount: 0,      // 试题总数
    totalScore: 0,              // 试卷总分
    startTime: '',              // 考试开始时间
    endTime: '',                // 考试结束时间
    submitNumberLimit: '1',     // 提交次数限制 1不限制 0限制
    maxSubmitNumber: 0,         // 最大提交次数
    ac_status: '',             // 活动考试

    // status
    isHaveOnGoingRecord: false, // 是否有进行中的考试
    isHaveOnFinishRecord: false, // 是否有已完成的考试

    // ajax data
    examRecordId: '',           // 考试记录ID
    finishExamRecordId: '',      // 已完成的考试记录ID
    examInfo: {},            // 考试记录详情
  },

  onShow() {
    let that = this;
    app.checkLogin(function () {
      // 检测用户角色
      if(that.store.data.userInfo.shoppingGuide == '2'){
        wx.showModal({
          title: '提示',
          content: '不满足参与条件',
          showCancel: false,
          success(res) {
            if (res.confirm) {
              wx.switchTab({
                url: '/pages/home/index'
              });
            }
          }
        })
      }else{
        that.loadExamInfoById();
        that.isExistFinishRecord();
        that.isExistOnGoingRecord();
      }
    })
  },

  // 1.获取当前正在进行的考试信息
  loadExamInfoById() {
    let that = this;
    mrzzapi.bhfexam.loadExamInfo({}).then(res => {
      if (res.code == 200) {
        that.setData({
          isSkeleton: false,
          totalTime: res.data.totalTime / (1000 * 60),
          timeLimit: res.data.timeLimit,
          totalQuestionCount: res.data.totalQuestionCount,
          totalScore: res.data.totalScore,
          submitNumberLimit: res.data.submitNumberLimit,
          maxSubmitNumber: res.data.maxSubmitNumber,
          title: res.data.title,
          startTime: res.data.startTime,
          endTime: res.data.endTime,
          ac_status: res.data.ac_status,
        })
        setTimeout(function() { that.setData({ pageReady: true }) }, 80)
      } else {
        wx.showModal({
          title: '提示',
          content: '服务器开小差了，请稍后再试~',
          showCancel: false,
          success(res) {
            if (res.confirm) {
              wx.switchTab({
                url: '/pages/home/index'
              });
            }
          }
        })
      }
    })

  },
  // 2.判断是否存在已完成的考试记录
  isExistFinishRecord() {
    let that = this;
    let odata = {
      phone: that.store.data.userInfo.phone,
    }
    mrzzapi.bhfexam.isExistFinishRecord(odata).then(res => {
      if (res.code == 200) {
        if (res.data) {
          that.setData({
            isHaveOnFinishRecord: true,
            finishExamRecordId: res.data,
          })
        }
      }
    })
  },
  // 3.是否存在进行中的考试
  isExistOnGoingRecord() {
    let that = this;
    let odata = {
      phone: that.store.data.userInfo.phone,
    }
    mrzzapi.bhfexam.isExistOnGoingRecord(odata).then(res => {
      if (res.code == 200) {
        if (res.data) {
          that.setData({
            isHaveOnGoingRecord: true,
            examRecordId: res.data,
          },()=>{
            that.loadexamDetail();
          })
        }
      }
    })
  },
  // 4.获取正在进行得考试记录详情
  loadexamDetail() {
    let that = this;
    mrzzapi.bhfexam.getExamRecordDetail({
      exam_id: that.data.examRecordId
    }).then(res => {
      if (res.code == 200) {
        that.setData({
          examInfo: res.data
        })
      }
    })
  },

  goTestPage() {
    let that = this;
    if(that.store.data.userInfo.shoppingGuide == '2'){
      wx.showModal({
        title: '提示',
        content: '仅限美容顾问参与',
        showCancel: false,
        success(res) {
          if (res.confirm) {
            wx.switchTab({
              url: '/pages/home/index'
            });
          }
        }
      })
      return
    }
    if(that.data.subkey) return;
    that.setData({ btnLoading: true })
    if(!that.data.isHaveOnGoingRecord) {
      let odata = {
        openid: that.store.data.openid,
        phone: that.store.data.userInfo.phone,
      }
      mrzzapi.bhfexam.createJoinRecord(odata).then(res => {
        if (res.code == 200) {
          if(res.data){
            that.setData({
              examRecordId: res.data,
              subkey: false,
              btnLoading: false,
            })
            wx.redirectTo({
              url: '/saleAct/pages/bhfbatest/index?examid=' + res.data,
            })
          }else{
            that.setData({
              subkey: false,
              btnLoading: false,
            })
            wx.showModal({
              title: '提示',
              content: '初始化失败，请稍后再试~',
              showCancel: false,
              success(res) {
                if (res.confirm) {
      
                }
              }
            })
          }
        }else{
          that.setData({
            subkey: false,
            btnLoading: false,
          })
          wx.showModal({
            title: '提示',
            content: '服务器开小差了，请稍后再试~',
            showCancel: false,
            success(res) {
              if (res.confirm) {

              }
            }
          })
        }
      })
    }else{
      that.setData({
        subkey: false,
        btnLoading: false,
      })
      wx.redirectTo({
        url: '/saleAct/pages/bhfbatest/index?examid=' + that.data.examRecordId,
      })
    }
  },
  goResultPage() {
    let that = this;
    wx.navigateTo({
      url: '/saleAct/pages/bhfbatest/result?id=' + that.data.finishExamRecordId,
    })
  }
})