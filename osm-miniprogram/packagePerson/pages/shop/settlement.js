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
    value: '',
    timers: null,
    showGenderPicker: false,
    showDistributionModePicker: false,
    columns: ['成都', '济南'],
    columns2: ['邮寄', '门店自提'],
    city: '',
    distributionMode: '',
    currentSellNum: 0, // 当前1888专辑已售数量
    phone: '',
    address1: '',
    address2: '',
    username: '',
    isOutpage: false,
    checkOrderGiftSelected: false,
    arrayIndex: [],
    tagIndex: [],
    productIndex: [],
    productGiftIndex: [],
    productIndexOptimization: [], // 礼盒内产品清单
    productGiftIndexOptimization: [], // 礼盒内产品赠品清单
    tagIndexOptimization: [], // 礼盒内周边赠品清单
    baseUrl: 'mrzz.osmyxy.com',  //mrzzgzh.osmyxy.com
    shopCarNum: 0,
    shopCarTotalPrice: 0,
    message: '',
    OrderGiftIndex: '',
    submitTip: '您存在信息未填写或购物车内未有商品',
    ordergiftrecordids: [],
    showPage: false,     //显示页面
    isSkeleton: true,   //显示加载屏
    shopInfo: [
      {
        _id: 1,
        name: '成都茂业天地店',
        addressone: '四川省成都市锦江区',
        addresstwo: '成都市锦江区东御街19号茂业天地一楼欧诗漫专柜',
        shopid: 1
      },
      {
        _id: 2,
        name: '银座百货济南和谐店',
        addressone: '山东省济南市槐荫区',
        addresstwo: '山东省济南市槐荫区经十路22799号和谐银座一楼欧诗漫专柜',
        shopid: 2
      },
    ],
    isEndPay: false, // 是否已经结束支付
    cartSkuList: [], // 购物车商品列表
    cartSkuNum: 0,   // 购物车商品数量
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

  // 如果当前时间小于2023年4月10日，则将isEndPay设置为true
  isEndPay() {
    let that = this;
    let nowTime = new Date().getTime();

    let endTime = new Date('2023/04/10 00:00:00').getTime();

    if (nowTime > endTime) {
      that.setData({
        isEndPay: true
      });
    }
  },


  // 获取购物车清单列表
  getShopCarList() {
    let that = this;
    let odata = {
      "user_id": that.store.data.openid
    }
    mrzzapi.paymall.getNormalListByUserId(odata).then(res => {
      if (res.code == 200) {
        console.log(res.data)
        that.setData({
          cartSkuList: res.data.list,
          cartSkuNum: res.data.total,
          isSkeleton: false
        });
      }
    })
  },

  // 获取购物车数量及总价
  getCartNumAndPrice() {
    let that = this;
    let odata = {
      "user_id": that.store.data.openid
    }
    mrzzapi.paymall.getCartsCount(odata).then(res => {
      if (res.code == 200) {
        console.log(res.data)
        that.setData({
          shopCarTotalPrice: res.data.price_total,
          shopCarNum: res.data.total,
          isSkeleton: false
        });
      }
    })
  },

  // 移除购物车内的某个商品
  removeShopCarItem(e) {
    let that = this;
    let id = e.target.dataset.id;
    wx.request({
      url: 'https://' + that.data.baseUrl + '/api/Shop/delete/id/' + id,
      data: {},
      header: { 'content-type': 'application/json' },
      method: 'POST',
      dataType: 'json',
      responseType: 'text',
      success: (result) => {
        that.setData({
          shopCarTotalPrice: 0,
          isSkeleton: true
        });
        that.getShopCarList();
        that.getCartNumAndPrice();
      },
      fail: () => { },
      complete: () => { }
    });
  },

  // 检查购物车内信息是否完整
  checkShopCarInfo() {
    let that = this;
    if (
      that.data.shopCarTotalPrice == 0 ||
      that.data.city == '' ||
      that.data.distributionMode == '' ||
      that.data.username == '' ||
      that.data.phone == '' ||
      that.data.address1 == '' ||
      that.data.address2 == ''
    ) {

    } else {
      that.setData({
        submitTip: false
      });
    }
  },


  // 支付
  onSubmit() {
    let that = this;
    // 是否已无法支付
    if (that.data.isEndPay) {
      wx.showToast({
        title: '礼盒已下线无法购买，敬请谅解',
        icon: 'none',
        duration: 2000
      });
      return;
    }
    let openid = that.store.data.openid;
    let timestamp = Date.parse(new Date());
    let orderno = timestamp + Math.floor(Math.random() * 100000);
    // 数组转字符串
    let shopCarListStr = JSON.stringify(that.data.arrayIndex);
    // let shopCarListStr =  // 购物车清单列表字符串
    let city = that.data.city; // 城市
    let distributionMode = that.data.distributionMode; // 配送方式
    let name = that.data.username; // 收货人姓名
    let phone = that.data.phone; // 收货人电话
    let price = that.data.shopCarTotalPrice; // 订单总价
    let addressone = that.data.address1; // 收货人地址1
    let addresstwo = that.data.address2; // 收货人地址2
    let remark = that.data.message; // 备注
    let ordergiftrecordids = JSON.stringify(that.data.ordergiftrecordids); // 礼盒id


    // 获取支付参数
    wx.request({
      url: 'https://' + that.data.baseUrl + '/api/Shop/weChatPay',
      data: {
        openid: openid,
        orderno: orderno,
        city: city,
        price: price,
        ordergiftrecordids: ordergiftrecordids
      },
      header: { 'content-type': 'application/json' },
      method: 'POST',
      dataType: 'json',
      responseType: 'text',
      success: (res) => {
        if (res.data.code == 300) {
          wx.showToast({
            title: '专辑库存不足，请重新选择周边赠品',
            icon: 'none',
            duration: 1000
          });
          that.setData({
            currentSellNum: 40
          });
          return;
        }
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
              url: 'https://' + that.data.baseUrl + '/api/Shop/saveOrder',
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
                  wx.showToast({
                    title: '下单成功，感谢您的支持',
                    icon: 'success',
                    duration: 1000
                  });
                  wx.navigateTo({
                    url: '/packagePerson/pages/shop/order',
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
              fail: () => { },
              complete: () => { }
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
  },


  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    let that = this;
    // 初始化
    that.init();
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
    // 初始化
    that.init();
    that.setData({
      isOutpage: false
    });
    app.checkLogin(function () {
      if (app.showDialog('礼盒购物车页')) { return };
      // 判断是否还可购买
      that.isEndPay();
      // 获取购物车清单列表
      that.getShopCarList();
      // 获取购物车数量及总价
      that.getCartNumAndPrice();
    })
  },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide() {
    let that = this;
    that.setData({
      isOutpage: true
    });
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