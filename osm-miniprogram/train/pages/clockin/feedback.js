import create from '../../../utils/create'
import store from '../../../store/index'
import mrzzapi from '../../../apimrzz/mrzzapi'
const app = getApp()

create.Page(store, {
  use: [],

  /**
   * 页面的初始数据
   */
  data: {
    sign_in_id: '',
    trainFeedbackInfo: {},
    trainFeedbackQuestionList: [],
    trainActivitySignInInfo: {}
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.setData({
      sign_in_id: options.id
    })
  },

  onReady() {
    let that = this;
    app.checkLogin(function () {
      that.getFeedbackInfo();
      that.getTrainActivitySignInInfo();
    });
  },

  getFeedbackInfo(){
    let that = this;
    let odata = {
      sign_in_id: that.data.sign_in_id
    }
    mrzzapi.feedback.getFeedbackInfo(odata).then(res => {
      let rs = res.data
      let trainFeedbackQuestionList = rs.trainFeedbackQuestion;
      trainFeedbackQuestionList.forEach(v => {
        if(v.type == 1){
          v.answer = ''
        }
        if(v.type == 2){
          v.answer = ''
        }
        if(v.type == 3){
          v.answer = 0
        }
      })
      that.setData({
        trainFeedbackInfo: rs.trainFeedbackInfo,
        trainFeedbackQuestionList: trainFeedbackQuestionList
      })
    })
  },

  getTrainActivitySignInInfo(){
    let that = this;
    let odata = {
      id: that.data.sign_in_id
    }
    mrzzapi.feedback.getTrainActivitySignInInfo(odata).then(res => {
      console.log(res)
      let rs = res.data
      that.setData({
        trainActivitySignInInfo: rs
      })
    })
  },

  onChangeField(event){
    let that = this;
    let id = event.currentTarget.dataset.id;
    let value = event.detail;
    let trainFeedbackQuestionList = that.data.trainFeedbackQuestionList;
    trainFeedbackQuestionList.forEach(v => {
      if(v.id == id){
        v.answer = value
      }
    })
    that.setData({
      trainFeedbackQuestionList: trainFeedbackQuestionList
    })
  },

  onChangeRadio(event){
    let that = this;
    let id = event.currentTarget.dataset.id;
    let radio = event.detail;
    let trainFeedbackQuestionList = that.data.trainFeedbackQuestionList;
    trainFeedbackQuestionList.forEach(v => {
      if(v.id == id){
        v.answer = radio
      }
    })
    that.setData({
      trainFeedbackQuestionList: trainFeedbackQuestionList
    })
  },

  onChangeRate(event){
    let that = this;
    let id = event.currentTarget.dataset.id;
    let rate = event.detail;
    console.log('rate', rate)
    let trainFeedbackQuestionList = that.data.trainFeedbackQuestionList;
    trainFeedbackQuestionList.forEach(v => {
      if(v.id == id){
        v.answer = rate
      }
    })
    that.setData({
      trainFeedbackQuestionList: trainFeedbackQuestionList
    })
  },

  addOne(){
    let that = this;
    let trainFeedbackQuestionList = that.data.trainFeedbackQuestionList;
    // 检查type=1时，answer不能为空
    // 检查type=2时，answer不能为空
    // 检查type=3时，answer不能为0
   
    let isPass = true;
    let msg = '';
    trainFeedbackQuestionList.forEach(v => {
      if(v.type == 1){
        if(v.answer == ''){
          isPass = false;
          msg = '请填写【' +v.sort +'.'+ v.title + '】'
        }
      }
      if(v.type == 2){
        if(v.answer == ''){
          isPass = false;
          msg = '请选择【' +v.sort +'.'+ v.title + '】'
        }
      }
      if(v.type == 3){
        if(v.answer == 0){
          isPass = false;
          msg = '请选择【' +v.sort +'.'+ v.title + '】'
        }
      }
    })
    if(!isPass){
      wx.showToast({
        title: msg,
        icon: 'none'
      })
      return;
    }else{
      let odata = {}
      let answerInfo = []
      odata.sign_in_id = that.data.sign_in_id
      odata.phone = that.store.data.userInfo.phone
      odata.openid = that.store.data.openid
      trainFeedbackQuestionList.forEach(v => {
        answerInfo.push({
          qu_id: v.id,
          answer: v.answer
        })
      })
      odata.answerInfo = answerInfo
      // addOne
      mrzzapi.feedback.addOne(odata).then(res => {
        console.log(res)
        if(res.code == 200){
          wx.showToast({
            title: '提交成功',
            icon: 'none'
          })
          setTimeout(() => {
            wx.navigateBack()
          }, 1000)
        }
      })
    }
  }

})