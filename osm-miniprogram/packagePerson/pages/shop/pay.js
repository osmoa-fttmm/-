const mrzzApiPub = require('../../../apimrzz/apiPub')

Page({
  confirm2:function(){
    console.log('请求微信生成订单')

    mrzzApiPub.getAjax('get', 'api/Shop/mockpay', {}).then(res => {
      console.log('订单参数')
      console.log(res)

      wx.requestPayment({
        timeStamp: res.timeStamp,
        nonceStr: res.nonceStr,
        package: res.package,
        signType: res.signType,
        paySign: res.paySign,
        success (res) {
          // 变更订单状态
          // 显示支付成功
          // 请求服务器判断是否支付成功

          console.log('函数回调')
          console.log('支付成功')
         }
      })
    }).catch(() => { wx.showToast({ title: '支付创建失败，请重试', icon: 'none' }) })


  } ,
  confirm:function(){

    mrzzApiPub.getAjax('get', 'api/Shop/mockpay', {}).then(res => {
      console.log(res)
      wx.requestPayment({
        timeStamp: res.timeStamp,
        nonceStr: res.nonceStr,
        package: res.package,
        signType: res.signType,
        paySign: res.paySign,
        success (res) {

         }
      })
    }).catch(() => { wx.showToast({ title: '支付创建失败，请重试', icon: 'none' }) })
  }
})