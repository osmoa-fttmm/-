import create from '../../../utils/create'
import store from '../../../store/index'
const fansApi = require('../../../apimrzz/modules/fans')
const mrzzapi = require('../../../apimrzz/mrzzapi')
const exchangeGiftsApi = require('../../../apimrzz/modules/exchangeGifts')

const app = getApp()

create.Page(store, {

  use: [
    'isVip',          //是否会员
    'isGuide',        //是否导购
  ],
  data: {
    isfail: false,
    pageConfig: '',
    baseUrl: 'mrzz.osmyxy.com',
    needChangeStore: false,
    inviteOpenid: 'oD4jk5CbQw8oD1P1sc96OAGbfwZo',
    isOwnStore: 1,
    userId: '',
    hasBuy:0,
    showPage: false,     //显示页面
    isSkeleton: true,   //显示加载屏
    isEndPay: false, // 是否已经结束支付
    platform:{
      isIos:false,
    }
  },
  
  // 初始化
  init() {
    let that = this;
    // 显示页面
    that.setData({
      showPage: true
    });
  },
    // 如果当前时间小于2023年4月17日，则将isEndPay设置为true
    isEndPay() {
      let that = this;
      let nowTime = new Date().getTime();
  
      let endTime = new Date('2023/04/17 00:00:00').getTime();
  
      if (nowTime > endTime) {
        that.setData({
          isEndPay: true
        });
      }
    },
  // 获取页面配置信息
  getPageConfig() {
    let that = this;
    wx.request({
      url: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/json/230402/chengdufensi.json',
      data: {},
      header: { 'content-type': 'application/json' },
      method: 'GET',
      dataType: 'json',
      responseType: 'text',
      success: (result) => {
        that.setData({
          pageConfig: result.data
        });
      },
      fail: () => {
        that.setData({
          isfail: true
        });
      },
      complete: () => { }
    });
  },

  // 支付
  onSubmit() {
    let that = this;
            // 是否已无法支付
            // if (that.data.isEndPay) {
            //   wx.showToast({
            //     title: '礼盒已下线无法购买，敬请谅解',
            //     icon: 'none',
            //     duration: 2000
            //   });
            //   return;
            // }
    // if(that.data.hasBuy > 0){
      // wx.showModal({
      //   title: '提示',
      //   content: '您已经购买过，无需再次购买，点击【确定】查看订单',
      //   success(res) {
      //     if (res.confirm) {
      //       wx.navigateTo({
      //         url: '/pages/integral/exchange',
      //         success: (result) => {

      //         },
      //         fail: () => { },
      //         complete: () => { }
      //       });
      //     } else if (res.cancel) {
      //     }
      //   }
      // })
    // }
    // else
     if(that.store.data.isGuide){
      wx.showToast({
        title: '工作人员不参加',
        icon: 'error',
        duration: 1000
      });
    }else if(that.store.data.isVip) {
      let openid = that.store.data.openid;
      // 生成订单号
      let timestamp = Date.parse(new Date());
      let orderno = timestamp + Math.floor(Math.random() * 100000);
      // 数组转字符串
      let shopCarListStr = JSON.stringify(that.data.pageConfig.product);
      let city = that.data.pageConfig.pay; // 城市
      let remark = '朋友圈推广￥9.9购买'; // 备注
      let ordergiftrecordidsDefault = []; // 礼盒id
      let ordergiftrecordids = JSON.stringify(ordergiftrecordidsDefault); // 礼盒id
      let price = 1; // 价格 *100 9.9是990
      let distributionMode = '到店自提'; // 配送方式
      let name = ''; // 姓名
      let phone = ''; // 手机号
      let addressone = ''; // 地址1
      let addresstwo = ''; // 地址2

      wx.request({
        url: 'https://' + that.data.baseUrl + '/api/Shopdemo/weChatPay',
        data: {
          openid: openid,
          orderno: orderno,
          city: '德州-庆云俊成商厦',
          price: price,
          ordergiftrecordids: ordergiftrecordids
        },
        header: { 'content-type': 'application/json' },
        method: 'POST',
        dataType: 'json',
        responseType: 'text',
        success: (res) => {
          wx.requestPayment({
            timeStamp: res.data.timeStamp,
            nonceStr: res.data.nonceStr,
            package: res.data.package,
            signType: res.data.signType,
            paySign: res.data.paySign,
            success(res) {
              if (res.errMsg) {
                if (res.errMsg == 'requestPayment:ok') {
                  wx.showToast({
                    title: '支付成功,正在为您完成后续步骤',
                    icon: 'success',
                    duration: 1000
                  });
                } else {
                  wx.showToast({
                    title: '支付成功,正在为您完成后续步骤',
                    icon: 'success',
                    duration: 1000
                  });
                }
              }
              // 验签成功后提交订单
              wx.request({
                url: 'https://' + that.data.baseUrl + '/api/Shopdemo/saveOrder',
                data: {
                  openid: openid,
                  orderno: orderno,
                  shopCarListStr: shopCarListStr,
                  city: city,
                  distributionMode: distributionMode,
                  name: name,
                  phone: phone,
                  addressone: addressone,
                  addresstwo: addresstwo,
                  remark: remark,
                  price: price,
                  ordergiftrecordids: ordergiftrecordids
                },
                header: { 'content-type': 'application/json' },
                method: 'POST',
                dataType: 'json',
                responseType: 'text',
                success: (result) => {
                  if (result.data.code == 200) {
                    // 先获取that.data.pageConfig.product数组的长度，再执行for循环,将每一个item的id传入sendGift函数
                    for (let i = 0; i < that.data.pageConfig.product.length; i++) {
                      that.sendGift(that.data.pageConfig.product[i].id);
                    }
                    wx.showToast({
                      title: '下单成功，感谢您的支持',
                      icon: 'success',
                      duration: 2000
                    });
                    wx.navigateTo({
                      url: '/pages/coupon/index?tab=gift',
                      success: (result) => {

                      },
                      fail: () => { },
                      complete: () => { }
                    });
                   
                  } else {
                    wx.showToast({
                      title: '下单失败，请联系客服处理',
                      icon: 'error',
                      duration: 1000
                    });
                  }
                },
                fail: (result) => {

                },
                complete: () => {

                }
              });
            },
            fail(res) {
              if (res.errMsg) {
                if (res.errMsg == 'requestPayment:fail cancel') {
                  wx.showToast({
                    title: '用户已取消支付',
                    icon: 'error',
                    duration: 1000
                  });
                } else {
                  wx.showToast({
                    title: '支付失败，如有疑问，请联系客服处理',
                    icon: 'error',
                    duration: 1000
                  });
                }
              } else {
                wx.showToast({
                  title: '支付失败，如有疑问，请联系客服处理',
                  icon: 'error',
                  duration: 1000
                });
              }
            }
          })
        },
        fail: (result) => {
          wx.showToast({
            title: '创建支付失败，请稍等支付或者联系客服处理',
            icon: 'error',
            duration: 1000
          });
        },
        complete: () => { }
      });
    }else{
      wx.showToast({
        title: '请先注册',
        icon: 'error',
        duration: 1000
      });
      app.showDialog('百货朋友圈广告投放落地页')
    }

  },

  // 自动兑换函数
  sendGift(giftId) {
    let that = this;
    exchangeGiftsApi.addExchangeGifts(that.store.data.openid, giftId).then(res => {
    }).catch(() => {})
  },

  // 绑定门店
  setFanStore() {
    let that = this;
    fansApi.updateStore(that.store.data.openid, that.data.pageConfig.location.storeid).then(res => {
      if (res.code === 1) {
        that.setData({
          isOwnStore: '1'
        })
      }
    })
  },

  // 打标签
  setUserTag() {
    let that = this;
    mrzzapi.fans.insertFansTag({
      openid: that.store.data.openid,
      user_tag_id: that.data.pageConfig.tagId
    }).then(res => {
      that.setData({
        isSkeleton: false
      });
    })
  },

  // 查询历史是否购买过
  getHistoryOrder() {
    let that = this;
    let openid = that.store.data.openid;
    wx.request({
      url: 'https://' + that.data.baseUrl + '/api/Shopdemo/getOrderCount/openid/' + openid,
      data: {},
      header: { 'content-type': 'application/json' },
      method: 'POST',
      dataType: 'json',
      responseType: 'text',
      success: (result) => {
        that.setData({
          hasBuy: result.data.data.data
        });
      },
      fail: () => { },
      complete: () => { }
    });
  },
        

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    let that = this;
    // 初始化
    that.init();
    // 获取页面配置信息
    that.getPageConfig();
          // 判断是否还可购买
          that.isEndPay();
          let isIos = that.store.data.isIos;
    that.setData({
      platform: {
        isIos: isIos
      }
    })
  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady() {

  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {
    let that = this;
    app.checkLogin(function () {
      if (app.showDialog('百货朋友圈广告投放落地页')) { return };
      if (that.store.data.userInfo) {
              // 判断是否还可购买
              that.isEndPay();
        that.getHistoryOrder();
        that.setData({
          isOwnStore: that.store.data.userInfo.csStore ? '1' : '0',
          userId: that.store.data.userInfo.id
        })
        if (that.data.isOwnStore == '0') {
          // 绑定门店
          that.setFanStore();
        }
        // 打标签
        that.setUserTag();
      }
    });

  },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide() {

  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload() {

  },

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh() {

  },

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom() {

  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {

  }
})