import create from '../../utils/create'
import store from '../../store/index'
import subapi from '../../api/subapi'
var wxParse = require('../../wxParse/wxParse.js');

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
    'openid'
  ],

  /**
   * 页面的初始数据
   */
  data: {
    pageTitle: '隐私条款',
    type: 0
  },

  //获取条款
  getTexts() {
    let that = this;
    subapi.home.getPrivacy({}).then(function (res) {
      if (res.err == 0) {
        let _texts = '';
        if (res.data.list.length > 0) {
          if(that.data.type == 1){
            _texts = res.data.list[0].integralRule.replace(/\<p>/gi, '<p class="p-txt">');
          }else{
            _texts = res.data.list[0].privacy.replace(/\<p>/gi, '<p class="p-txt">');
          }
          wxParse.wxParse('content', 'html', _texts, that, 0);
        }
      }
    })
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    if(options && options.type == 'rules'){
      this.setData({
        pageTitle: '珍珠币规则',
        type: 1
      })
    }else{
      this.setData({
        pageTitle: '隐私条款',
        type: 0
      })
    }
    this.getTexts();
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function () {

  }
})