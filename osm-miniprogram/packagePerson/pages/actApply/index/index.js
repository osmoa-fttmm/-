import create from '../../../../utils/create'
import store from '../../../../store/index'
import subapi from '../../../../api/subapi'
import util from '../../../../utils/util'

//获取应用实例
const app = getApp()

create.Page(store, {
  use: [
    'topLift',
    'bottomLift',     //底部需要提升高度
    'isBan',          //是否封禁
    'isVip',          //是否会员
    'isLogin',        //成功获取个人信息
    'userInfo',       //个人信息
    'siteResources'
  ],

  /**
   * 页面的初始数据
   */
  data: {
    actTypes: [],                   //活动类型
    actTypeIndex: -1,               //活动类型下标
    prizeTypes: [],                 //奖品类型
    prizeTypeIndex: -1,             //奖品类型下标
    showStartTime: false,           //显示开始时间选择器
    startTime: '',                  //活动开始时间
    startTimeInput: '',             
    showEndTime: false,             //显示结束时间选择器
    endTime: '',                    //活动结束时间
    endTimeInput: '',
    minDate: new Date().getTime(),
    currentStart: new Date().getTime(),    //选择的开始时间
    currentEnd: new Date().getTime(),      //选择的结束时间
    reasonRemark: '',               //申请理由
    subKey: true
  },

  //选择活动类型
  actTypeChange(e){
    this.setData({
      actTypeIndex: e.detail.value,
      prizeTypeIndex: -1,
      prizeTypes: this.data.actTypes[e.detail.value].prizeTypes
    })
  },

  //点击奖品类型时未选择申请类型
  checkActTypeInput(){
    app.myShowToast('请先选择活动申请类型')
  },

  //选择奖品类型
  prizeTypeChange(e){
    this.setData({
      prizeTypeIndex: e.detail.value
    })
  },

  //显示开始时间选择器
  popupStartTime(){
    if(this.data.prizeTypeIndex < 0){
      app.myShowToast('请先选择活动奖品类型');
      return
    }
    this.setData({
      showStartTime: true
    })
  },

  //显示结束时间选择器
  popupEndTime(){
    if(!this.data.startTime){
      app.myShowToast('请先选择活动开始时间');
      return
    }
    this.setData({
      showEndTime: true
    })
  },
  
  //确定选择开始时间
  onStartTime(event) {
    this.setData({
      currentStart: event.detail,
      startTime: util.formatTime(event.detail),
      startTimeInput: util.formatTime(event.detail).split(' ')[0],
      showStartTime: false
    });
  },

  //确定选择结束时间
  onEndTime(event) {
    if(event.detail <= this.data.currentStart){
      app.myShowToast('结束时间必须大于开始时间');
      return
    }
    this.setData({
      currentEnd: event.detail,
      endTime: util.formatTime(event.detail),
      endTimeInput: util.formatTime(event.detail).split(' ')[0],
      showEndTime: false
    });
  },

  //关闭时间选择
  cancelTime(){
    this.setData({
      showStartTime: false,
      showEndTime: false
    })
  },

  //获取理由输入
  getReasonRemark(e){
    this.setData({
      reasonRemark: e.detail.value
    })
  },

  //提交表单
  submit(){
    let that = this;
    if(!that.data.subKey){return};
    if(that.data.actTypeIndex < 0){
      app.myShowToast('请选择活动申请类型');
      return
    }
    if(that.data.prizeTypeIndex < 0){
      app.myShowToast('请选择活动奖品类型');
      return
    }
    if(!that.data.startTime){
      app.myShowToast('请选择活动开始时间');
      return
    }
    if(!that.data.endTime){
      app.myShowToast('请选择活动结束时间');
      return
    }
    let odata = {
      activityType: that.data.actTypes[that.data.actTypeIndex].actTypeId,
      giftType: that.data.actTypes[that.data.actTypeIndex].prizeTypes[that.data.prizeTypeIndex].prizeTypeId,
      startTime: that.data.startTime,
      endTime: that.data.endTime,
      openid: that.store.data.userInfo.openid
    };
    if(that.data.reasonRemark){ odata.reasonRemarks = that.data.reasonRemark }
    that.data.subKey = false;
    wx.showLoading({
      title: '提交中…',
    })
    subapi.activityApply(odata).then(function(res){
      if(res.err == 0){
        wx.hideLoading({
          success: (res) => {
            app.myShowToast('申请提交成功', 'success');
            that.setData({
              actTypeIndex: -1,
              prizeTypeIndex: -1,
              startTime: '',
              startTimeInput: '',
              endTime: '',
              endTimeInput: '',
              reasonRemark: '',
            })
          },
        })
      }else{
        app.myShowToast(res.msg)
      }
      that.data.subKey = true;
    })
  },
  
  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    let that = this;
    app.checkLogin(function(){
      that.setData({
        actTypes: that.store.data.siteResources.actPrizeList
      })
    })
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function () {

  }
})