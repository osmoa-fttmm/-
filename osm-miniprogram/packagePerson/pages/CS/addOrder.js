import create from '../../../utils/create'
import store from '../../../store/index'
import mrzzapi from '../../../apimrzz/mrzzapi'
import subapi from '../../../api/subapi'
const mrzzApiPub = require('../../../apimrzz/apiPub')

const app = getApp()

create.Page(store, {

  use: [
    'isGuide',        //是否导购
  ],

  /**
   * 页面的初始数据
   */
  data: {
    customerName: '',
    customerPhone: '',
    sentNum: 0,
    normalNum: 0,
    selectProductList: [],
    subId: 1,
    totalPrice: 0,
    actualTotalPrice: 0,
    id: 1,
    productList: [],
    addWay: [
      {
        id: 1,
        name: '1.扫码录入',
        icon: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/5087d71d-dc5b-4756-84cc-1d1ef4b97a10.png',
        funcName: 'scanCode'
      },
      {
        id: 2,
        name: '2.手动录入',
        icon: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/f0d13b2a-f418-4214-8f9a-447e5c2637bf.png',
        funcName: 'manualAdd'
      }
    ],
    iconUrl: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/0217668b-82d1-4851-a30d-5112ee075e8e.png',
    showPage: false,     //显示页面
    isSkeleton: true,   //显示加载屏
    activeNames: ['1','2'],
    sendUserPhone: '',
    activityOrderNo: '',
    isSetactivityOrderNo: false,
    radio: '2',
    isShowActicity: false,
    isHaveCoupon: false,
    userInfoByPhone: {},
    isGetFansInfo: false,
    steps: [
      {
        text: '第一步',
        desc: '消费者',
      },
      {
        text: '第二步',
        desc: '商品',
      },
      {
        text: '第三步',
        desc: '活动',
      },
      {
        text: '第四步',
        desc: '优惠券',
      },
      {
        text: '第五步',
        desc: '结算',
      },
    ],
    stepsActive: 0,
    couponInfo: {},     // 优惠券数据包
    isPickCoupon: false,  // 是否选择优惠券
    currentCoupon: {},  // 当前选中的优惠券
    currentCut: 0,      // 当前优惠金额
    radioCoupon: '0',   // 优惠券单选框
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

  // 步骤条上一页
  BackStep() {
    let that = this;
    let stepsActive = that.data.stepsActive;
    if (stepsActive > 0) {
      that.setData({
        stepsActive: stepsActive - 1
      })
    }
  },

  // 步骤条下一页
  NextStep() {
    let that = this;
    let stepsActive = that.data.stepsActive;
    if (stepsActive < 4) {
      that.setData({
        stepsActive: stepsActive + 1
      })
    }
  },
  onChangeCollapse(event) {
    this.setData({
      activeNames: event.detail,
    });
  },
  onChangeSendUserPhone(event) {
    // event.detail 为当前输入的值
    // console.log(event.detail);
  },
  checkPhone(e) {
    let that = this;
    let customerPhone = e.detail.value;
    if (customerPhone.length > 0) {
      // 获取输入的手机号对应的用户姓名
      mrzzApiPub.getAjax('get', 'api/cs_crm.user/getDiyuserByPhone/phone/' + customerPhone, {
        phone: customerPhone
      }).then(result => {
        if (result.code == 200) {
          // 如果返回用户名不为空，则将用户名赋值给customerName
          if (result.data.list.name != '') {
            that.setData({
              customerName: result.data.list.name
            });
          }
        }
      }).catch(() => { });
      // 获取消费者可用的优惠券
      // console.log('执行获取消费者可用的优惠券')
      that.getCoupon(customerPhone);
    }
  },

  // 获取消费者可用的优惠券
  getCoupon(customerPhone) {
    let that = this;
    let _odata = {
      phone: customerPhone
    }
    // console.log('正在获取消费者可用的优惠券')
    mrzzapi.crm_coupon.getAvailableCoupon(_odata).then(res => {
      // console.log('获取消费者可用的优惠券成功')
      // console.log(res)
      if (res.code == 200) {
        that.setData({
          couponInfo: res.data,
        });
      } else {
        // console.log('获取消费者可用的优惠券失败')
        // console.log(res)
      }
    });
  },

  // 选择优惠券
  onPickCoupon(event) {
    // console.log('选择优惠券')
    let that = this;
    // console.log(event)
  },

  // 点击优惠券
  onClickCoupon(event) {
    // console.log('点击优惠券')
    let that = this;
    let _id = event.currentTarget.dataset.id;               // 优惠券id
    let _name = event.currentTarget.dataset.name;           // 优惠券id 用于单选框显示
    let _threshold = event.currentTarget.dataset.threshold; // 优惠券使用门槛
    let _cut = event.currentTarget.dataset.cut;             // 优惠券优惠金额
    let _title = event.currentTarget.dataset.title;         // 优惠券标题
    let _totalPrice = that.data.totalPrice;                 // 商品总价
    // 切换优惠券选中状态
    let _radioCoupon = that.data.radioCoupon;
    if (_radioCoupon == _id) {
      that.setData({

        radioCoupon: '0',
        isPickCoupon: false,
        currentCoupon: {},
        currentCut: 0,
        isCanUseCoupon: false
      });
    } else {
      that.setData({
        radioCoupon: _id,
        isPickCoupon: true,
        currentCoupon: {
          id: _id,
          threshold: _threshold,
          cut: _cut,
          title: _title
        },
        currentCut: _cut,
        isCanUseCoupon: _totalPrice >= _threshold ? true : false
      });
    }

    // 计算商品总价
    that.countTotalPrice();
    // console.log('当前选中的优惠券')
    // console.log(that.data.currentCoupon)
  },

  // 是否参加活动
  onChangeInActivity(e) {
    let that = this;
    // console.log(e.detail);
    that.setData({
      radio: e.detail
    })
    // console.log(that.data.radio);
  },

  // 检查销售单是否满足保存条件
  checkOrder() {
    let that = this;
    let productList = that.data.productList;
    let actualTotalPrice = parseFloat(that.data.actualTotalPrice);
    // 判断用户信息是否齐全
    if (that.store.data.userInfo.phone === '' || that.store.data.userInfo.phone == null) {
      wx.showToast({
        title: '获取操作人员手机号失败',
        icon: 'none'
      })
      return;
    }
    // 判断用户信息是否齐全
    if (that.store.data.userInfo.storeId === '' || that.store.data.userInfo.storeId == null) {
      wx.showToast({
        title: '获取操作人员门店失败',
        icon: 'none'
      })
      return;
    }
    // 判断用户信息是否齐全
    if (that.store.data.userInfo.shoppingGuide === '' || that.store.data.userInfo.shoppingGuide == null) {
      wx.showToast({
        title: '获取操作人员角色失败',
        icon: 'none'
      })
      return;
    }
    if (productList.length == 0) {
      wx.showToast({
        title: '请添加商品',
        icon: 'none'
      })
      return;
    }
    if (!(/^[0-9]+(.[0-9]{1,2})?$/.test(actualTotalPrice))) {
      wx.showToast({
        title: '请输入正确的金额',
        icon: 'none'
      })
      return;
    }
    if (that.data.actualTotalPrice === '' || that.data.actualTotalPrice == null) {
      wx.showToast({
        title: '实收金额不能为空',
        icon: 'none'
      })
      return;
    }
    if (that.data.actualTotalPrice > that.data.totalPrice) {
      wx.showToast({
        title: '实收金额不能大于应收金额',
        icon: 'none',
        duration: 2000
      })
      return;
    }
    if (that.data.actualTotalPrice == 0) {
      wx.showModal({
        title: '提示',
        content: '实收金额为0，是否继续保存？',
        success(res) {
          if (res.confirm) {
            let totalPrice = that.data.totalPrice.toFixed(2)
            actualTotalPrice = actualTotalPrice.toFixed(2),
              that.saveOrder(actualTotalPrice, totalPrice);
          } else if (res.cancel) {

          }
        },
        fail(res) {
        }
      })
    } else {
      let totalPrice = that.data.totalPrice.toFixed(2)
      actualTotalPrice = actualTotalPrice.toFixed(2),
        that.saveOrder(actualTotalPrice, totalPrice);
    }
  },


  // 保存销售单
  saveOrder(actualTotalPrice, totalPrice) {
    let that = this;
    let productList = that.data.productList;
    let customerName = that.data.customerName;
    let customerPhone = that.data.customerPhone;
    let sentNum = that.data.sentNum;
    let normalNum = that.data.normalNum;
    let openId = that.store.data.userInfo.openid;
    let storeId = that.store.data.userInfo.storeId;
    // 销售单状态
    let status = 1;
    // 按时间戳加4位随机数字生成订单号
    let orderNum = new Date().getTime() + Math.floor(Math.random() * 10000);
    let data = {
      customerName: customerName,
      customerPhone: customerPhone,
      totalPrice: totalPrice,
      actualTotalPrice: actualTotalPrice,
      sentNum: sentNum,
      normalNum: normalNum,
      productList: productList,
      orderNum: orderNum,
      openId: openId,
      storeId: storeId,
      status: status
    }
    let activityOrderNo = that.data.activityOrderNo;
    let isSetactivityOrderNo = that.data.isSetactivityOrderNo;
    if (isSetactivityOrderNo == true && activityOrderNo != '') {
      data.orderfabno = activityOrderNo;
    }

    wx.showLoading({
      title: '保存中',
    })

    // 存储销售单
    that.saveOrderInfo(data);
  },

  // 通过手机号获取用户openid,然后发放奖品
  getOpenIdByPhone(customerPhone) {
    let that = this;
    let _odata = {
      phone: customerPhone
    }
    let radio = that.data.radio;
    if (radio == '1') {
      mrzzapi.fans.getFansInfoByPhone(_odata).then(res => {
        if (res == null) {} 
        else {
          let openid = res.openid;
          let odata = {
            fansId: openid,
            giftId: '1abc860aade64e31a23400d7790d000f',
            exchangeStatus: '1',
          }
          subapi.integral.addExchangeGift(odata).then(function (res) {})
        }
      });
    }
  },

  // 传入销售单信息，存储到服务器
  saveOrderInfo(data) {
    let that = this;

    mrzzApiPub.getAjax('post', 'api/Diyorder/saveDiyOrder', data).then(res => {
      wx.hideLoading();
      if (res.code == 200) {
        // 核销优惠券
        that.writeOffCoupon(data);
        // 发放优惠券
        that.sendCoupon(data);
        wx.showToast({
          title: '保存成功',
          icon: 'none'
        })
        let customerPhone = that.data.customerPhone;
        // 将当前商品清单清空
        that.setData({
          productList: [],
          customerName: '',
          customerPhone: '',
        })
        let trackData = {
          phone: data.customerPhone,
          content: '录入订单，完成销售'
        }
        app.trackTimeLine(trackData);
        that.countTotalPrice();
        that.getOpenIdByPhone(customerPhone);
        wx.navigateTo({
          url: '/packagePerson/pages/CS/order',
        })
      }
    }).catch(err => {
      wx.hideLoading();
      wx.showToast({
        title: '保存失败',
        icon: 'none'
      })
    })
  },

  // 发放优惠券
  sendCoupon(data) {
    let that = this;
    // 判断应收金额是否满299
    if (data.totalPrice < 299) {
      // 如果应收金额小于299，不发放优惠券
      return;
    }
    if(data.customerPhone == '' || data.customerPhone == null){
      // 如果没有输入手机号，不发放优惠券
      return;
    }
    // 获取当前时间戳+2位随机数作为优惠券id
    let couponId = new Date().getTime() + Math.floor(Math.random() * 100);
    let _odata = {
      phone: data.customerPhone,
      couponid: couponId
    }
    // 发放优惠券
    mrzzapi.crm_coupon.addDiycoupon(_odata).then(res => {});
  },
    
  // 核销优惠券
  writeOffCoupon(data) {
    let that = this;
    // 判断是否选择了优惠券
    if (that.data.isPickCoupon == false) {
      // 如果没有选择优惠券，不核销优惠券
      return;
    }
    // 判断应收金额是否满足优惠券使用门槛
    if (data.totalPrice < that.data.currentCoupon.threshold) {
      // 如果应收金额小于优惠券使用门槛，不核销优惠券
      return;
    }
    // 判断是否输入了消费者手机号
    if (data.customerPhone == '' || data.customerPhone == null) {
      // 如果没有输入消费者手机号，不核销优惠券
      return;
    }
    let _odata = {
      phone: data.customerPhone,
      couponid: that.data.currentCoupon.id
    }
    // 核销优惠券
    mrzzapi.crm_coupon.writeOffCoupon(_odata).then(res => {});
  },

  // 实收金额等于应收金额
  actualTotalPriceChange() {
    let that = this;

    that.setData({
      actualTotalPrice: that.data.totalPrice
    })

  },

  // 计算商品总价及正品与赠品数量
  countTotalPrice() {

    let that = this;
    // console.log('计算商品总价及正品与赠品数量')
    let productList = that.data.productList;
    let totalPrice = 0;
    let normalNum = 0;
    let sentNum = 0;
    for (let i = 0; i < productList.length; i++) {
      if (productList[i].type == 1) {
        totalPrice += productList[i].num * productList[i].price;

        normalNum++;
      } else {
        sentNum++;
      }
    }

    let currentCut = that.data.currentCut;
    if(totalPrice == 0){
      that.setData({
        totalPrice: totalPrice,
        actualTotalPrice: totalPrice,
        normalNum: normalNum,
        sentNum: sentNum,
        isShowActicity: (totalPrice - currentCut) > 299 ? true : false
      })  
    }else{
      that.setData({
        totalPrice: totalPrice,
        actualTotalPrice: totalPrice - currentCut,
        normalNum: normalNum,
        sentNum: sentNum,
        isShowActicity: (totalPrice - currentCut) > 299 ? true : false
      })
    }

  },


  // 删除商品
  deleteProduct(e) {

    let that = this;
    let id = e.currentTarget.dataset.productid;
    let productList = that.data.productList;
    for (let i = 0; i < productList.length; i++) {
      // 找到对应的商品，删除
      if (productList[i].id == id) {
        productList.splice(i, 1);
        break;
      }
    }
    that.setData({
      productList: productList
    })
    // 计算商品总价
    that.countTotalPrice();
  },

  // 设置商品为赠品
  setProductSent(e) {

    let that = this;
    let id = e.currentTarget.dataset.productid;
    let productList = that.data.productList;
    for (let i = 0; i < productList.length; i++) {
      // 找到对应的商品，设置为赠品
      if (productList[i].id == id) {
        productList[i].type = 2;
        break;
      }
    }
    that.setData({
      productList: productList
    })
    // 计算商品总价
    that.countTotalPrice();
  },

  // 减少商品数量
  cutOneProduct(e) {

    let that = this;
    let id = e.currentTarget.dataset.productid;
    let productList = that.data.productList;
    for (let i = 0; i < productList.length; i++) {
      // 找到对应的商品，数量减一
      if (productList[i].id == id) {
        productList[i].num--;
        break;
      }
    }
    that.setData({
      productList: productList
    })
    // 计算商品总价
    that.countTotalPrice();
  },

  // 设置商品为普通商品
  setProductNormal(e) {

    let that = this;
    let id = e.currentTarget.dataset.productid;
    let productList = that.data.productList;
    for (let i = 0; i < productList.length; i++) {
      // 找到对应的商品，设置为普通商品
      if (productList[i].id == id) {
        productList[i].type = 1;
        break;
      }
    }
    that.setData({
      productList: productList
    })
    // 计算商品总价
    that.countTotalPrice();
  },

  // 增加商品数量
  addOneProduct(e) {

    let that = this;
    let id = e.currentTarget.dataset.productid;
    let productList = that.data.productList;
    for (let i = 0; i < productList.length; i++) {
      // 找到对应的商品，数量加一
      if (productList[i].id == id) {
        productList[i].num++;
        break;
      }
    }
    that.setData({
      productList: productList
    })
    // 计算商品总价及正品与赠品数量
    that.countTotalPrice();
  },

  // 发放奖励

  // 扫码添加
  // 1、调用微信小程序扫码API
  scanCode() {
    let that = this;
    wx.scanCode({
      onlyFromCamera: true,
      scanType: ['barCode'],
      success(res) {
        if (res.result) {
          // 2、通过扫码获取到的商品69码，作为参数传入getProductInfo方法，获取商品信息
          that.getProductInfo(res.result);
        }
      }
    })

    // mock
    // that.getProductInfo('6970431514077');
  },
  // 4、显示商品信息并判断是否加入商品清单
  showProductInfo(product) {
    let that = this;
    // 4.1、调用showModal方法，显示商品信息
    let productList = that.data.productList;
    wx.showModal({
      title: '商品信息',
      cancelText: '取消添加',
      confirmText: '确认添加',
      content: '商品名称：' + product.item_name + '；\n商品价格：' + product.price,
      success(res) {

        if (res.confirm) {
          product.type = 1;
          product.num = 1;
          product.id = that.data.id++;
          productList.push(product);
          that.setData({
            productList: productList
          })
          // 计算商品总价
          that.countTotalPrice();
        } else if (res.cancel) {

        }
      }
    })
  },

  // 获取扫码商品信息
  getProductInfo(code_69) {
    // 通过69码获取商品信息
    let that = this;
    let odata = {
      code_69:code_69,
      store_id: that.store.data.userInfo.storeId,
      type:'8'
    }
    mrzzapi.crm.getCodeList(odata).then(res => {
      if (res.code == 200) {
        let arr = []
        arr = res.data
        let len = arr.length
        if(len == 0){
          wx.showToast({
            title: '所选商品库中未有该产品或未能成功扫描条形码,请手动录入商品',
            icon: 'none',
            duration: 2000
          });
          return;
        }else if(len > 1){
          for (let i = 0; i < len; i++) {
            arr[i].id = that.data.subId++;
          }
          // 展示选择商品的弹窗
          that.setData({
            showSelectProduct: true,
            selectProductList: arr
          })
          return;
        }else{
          let product = arr[0];
          // 如果获取的商品信息中price为空，设置为0
          if (!product.price) {
            product.price = 0;
          }
          // 调用showProductInfo方法，显示商品信息
          that.showProductInfo(product);
        }

      }else{
        wx.showToast({
          title: '所选商品库中未有该产品或未能成功扫描条形码,请手动录入商品',
          icon: 'none',
          duration: 2000
        });
        return;
      }
    })
    // wx.request({
    //   url: 'https://mrzz.osmyxy.com/dlab/Itemprice/getItemInfo/code69/' + code_69,
    //   data: {},
    //   header: { 'content-type': 'application/json' },
    //   method: 'GET',
    //   dataType: 'json',
    //   responseType: 'text',
    //   success: (result) => {

    //     if (result.statusCode != 200) {
    //       wx.showToast({
    //         title: '公司商品库中未有该产品或未能成功扫描条形码,请手动录入商品',
    //         icon: 'none',
    //         duration: 2000
    //       });
    //       return;
    //     } else {
    //       // 如果result.data.data.info的长度为0，说明没有获取到商品信息
    //       if (result.data.data.info.length == 0) {
    //         wx.showToast({
    //           title: '没有获取到商品信息',
    //           icon: 'none',
    //           duration: 2000
    //         });
    //         return;
    //       }
    //       // 如果result.data.data.info的长度>1，说明获取到的商品信息不唯一
    //       if (result.data.data.info.length > 1) {
    //         // 循环result.data.data.info，将商品id赋值给result.data.data.info[i].id
    //         for (let i = 0; i < result.data.data.info.length; i++) {
    //           result.data.data.info[i].id = that.data.subId++;
    //         }
    //         // 展示选择商品的弹窗
    //         that.setData({
    //           showSelectProduct: true,
    //           selectProductList: result.data.data.info
    //         })
    //         return;
    //       }
    //       // 如果result.data.data.info的长度为1，说明获取到的商品信息唯一
    //       let product = result.data.data.info[0];
    //       // 如果获取的商品信息中price为空，设置为0
    //       if (!product.price) {
    //         product.price = 0;
    //       }
    //       // 调用showProductInfo方法，显示商品信息
    //       that.showProductInfo(product);
    //     }

    //   },
    //   fail: () => {
    //     wx.showToast({
    //       title: '获取商品信息失败,请手动录入商品',
    //       icon: 'none',
    //       duration: 2000
    //     });
    //     return;
    //   },
    //   complete: () => { }
    // });
  },

  // 选择商品
  selectProduct(e) {
    let that = this;
    let product = {};
    product.brand_name = e.currentTarget.dataset.brandname;
    product.code_69 = e.currentTarget.dataset.code69;
    product.item_code = e.currentTarget.dataset.itemcode;
    product.item_name = e.currentTarget.dataset.itemname;
    product.price = e.currentTarget.dataset.price ? e.currentTarget.dataset.price : 0;
    product.series_name = e.currentTarget.dataset.seriesname;
    that.hideSelectProduct();
    that.showProductInfo(product);
  },

  // 隐藏选择商品弹窗
  hideSelectProduct() {
    let that = this;
    that.setData({
      showSelectProduct: false
    })
  },

  // 隐藏选择商品弹窗
  hideSelectProduct() {
    let that = this;
    that.setData({
      showSelectProduct: false
    })
  },

  // 手动录入商品信息
  manualAdd() {
    let that = this;
    that.hideSelectProduct();
    wx.navigateTo({
      url: '/packagePerson/pages/CS/manualInput',
    })
  },

  // goActivityOrder
  // 活动订单录入
  goActivityOrder() {
    let that = this;
    wx.navigateTo({
      url: '/packagePerson/pages/CS/activityOrder',
    })
  },

  // 获取缓存中的商品及活动信息
  getCacheProduct() {
    let that = this;
    // console.log('getCacheProduct')
    let product = wx.getStorageSync('product');
    if (product) {
      // console.log('product', product)
      // 如果缓存中有商品信息，将商品信息添加到商品清单中
      product.type = 1;
      product.num = 1;
      product.id = that.data.id++;
      let productList = that.data.productList;
      // console.log('原商品清单')
      // console.log( productList)
      productList.push(product);
      that.setData({
        productList: productList,
        isSkeleton: false
      })
      // console.log('现商品清单')
      // console.log( that.data.productList)
      // 清除缓存中的商品信息
      wx.removeStorageSync('product');
    }else{
      // console.log('缓存中没有商品信息')
    }
    // activityOrderNo
    let activityOrderNo = wx.getStorageSync('activityOrderNo');
    if (activityOrderNo != '' && activityOrderNo != null) {
      // console.log('activityOrderNo', activityOrderNo)
      that.setData({
        activityOrderNo: activityOrderNo,
        isSetactivityOrderNo: true
      })
      wx.removeStorageSync('activityOrderNo');
    }
    // 计算商品总价
    that.countTotalPrice();
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad() {
    let that = this;
    // 初始化
    that.init();
    let isIos = that.store.data.isIos;
    that.setData({
      platform: {
        isIos: isIos
      }
    })
    // console.log('onLoad')
  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady() {
    let that = this;
    // console.log('onReady')
    that.setData({
      isSkeleton: false
    })
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow:function() {
    let that = this;
    // console.log('onShow')
    app.checkLogin(function () {
      if (app.showDialog('开单助手录入商品页')) { return };
    });
    // console.log('完成checkLogin,执行getCacheProduct')
    // 获取缓存中的商品及活动信息
    that.getCacheProduct();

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