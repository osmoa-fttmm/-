import create from '../../../utils/create'
import store from '../../../store/index'
import subapi from '../../../api/subapi'

//获取应用实例
const app = getApp()

create.Page(store, {
  use: [
    'bottomLift',
    'isBan',          //是否封禁
    'isVip',          //是否会员
    'isLogin',        //成功获取个人信息
    'userInfo',       //个人信息
    'inviteOpenid',   //邀请人openid
    'isTapShare'
  ],

  /**
   * 页面的初始数据
   */
  data: {
    pageTitle: '微信支付'
  },

  //微信支付
  addOrderPay(){
    subapi.addOrderPay({}).then(function(res){
      if(res.err == 0){
        if(res.data.orderSn){
          subapi.payOrder({ orderSn: res.data.orderSn}).then(function(res2){
            if(res2.err == 0){
              wx.requestPayment({
                timeStamp: res2.data.timeStamp,
                nonceStr: res2.data.nonceStr,
                package: res2.data.packageValue,
                signType: res2.data.signType,
                paySign: res2.data.paySign,
                success (res) { },
                fail (res) { }
              })
            }else{
              app.myShowToast(res2.msg)
            }
          })
        }
      }else{
        app.myShowToast(res.msg)
      }
    })
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    let that = this;
    app.checkLogin(function(){
      that.addOrderPay()
    })
  },

})