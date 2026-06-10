import create from '../../utils/create'
import store from '../../store/index'
import subapi from '../../api/subapi'
import mrzzapi from '../../apimrzz/mrzzapi'
var wxParse = require('../../wxParse/wxParse.js');
const moment = require('../../utils/moment.min.js');

//获取应用实例
const app = getApp()

create.Page(store, {
  use: [
    'screenHeight',
    'topLift',
    'bottomLift',     //底部需要提升高度
    'isBan',          //是否封禁
    'isVip',          //是否会员
    'isLogin',        //成功获取个人信息
    'userInfo',       //个人信息
    'inviteOpenid',   //邀请人openid
    'openid',
    'xcxVersion',
    'deviceModel',     //设备型号
  ],

  /**
   * 页面的初始数据
   */
  data: {
    brandId: '',
    video: '',
    title: '',
    content: '',
    content2: '',
    textVideo: '',
    picture: '',
    showDiv: false,
    pageTitle: '',
    intoTime: ''                  //进入页面时间
  },

  //获取品牌故事详情
  getBrandDetail: function () {
    let that = this;
    wx.showLoading({
      title: '加载中',
      mask: true
    })
    subapi.brands.getBrandDetail({ id: that.data.brandId }).then(function(res){
      if(res.err == 0){

        if (res.data && !that.data.title) {
          let _cont1 = res.data.content.replace(/\<p/gi, '<p class="p-txt"').replace(/(.jpg|.png|.gif|.webp)/gi, '$1');
          let _cont2 = res.data.substance.replace(/\<p/gi, '<p class="p-txt"').replace(/(.jpg|.png|.gif|.webp)/gi, '$1');
          wxParse.wxParse('content1', 'html', _cont1, that, 15);
          wxParse.wxParse('content2', 'html', _cont2, that, 15);
          that.setData({
            video: res.data.video,
            title: res.data.title,
            pageTitle: res.data.title,
            textVideo: res.data.textVideo,
            picture: res.data.picture,
            showDiv: true
          })
        }
        let brandType = res.data.brandType;
        let eventName = '';
        if(brandType == '3'){
          eventName = 'industry_articles';
        }else{
          eventName = 'brand_story';
        }
        
        if(res.data.templateId){
          mrzzapi.template.getTemplateName({ templateId: res.data.templateId }).catch(function() {})
        }else{

        }

      }else{
        app.myShowToast(res.msg);
      }
      wx.hideLoading()
    })
  },
  
  //停留时长监测
  stopTime(){
    let _time = Math.ceil((moment(new Date()).valueOf() - this.data.intoTime)/1000);
    app.addDurationForward(this.data.brandId, this.store.data.openid,_time,4);
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    let that = this;
    that.data.brandId = options.id;
    app.checkLogin(function(){
      that.getBrandDetail();
    })
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow: function () {
    this.data.intoTime = moment(new Date()).valueOf();
    this.data.title && this.getBrandDetail();
  },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide: function () {
    this.stopTime();
  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload: function () {
    this.stopTime();
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function () {
    
  }
})