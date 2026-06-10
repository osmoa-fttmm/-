import create from '../../../utils/create'
import store from '../../../store/index'
const mrzzApiPub = require('../../../apimrzz/apiPub')
const mrzzapi = require('../../../apimrzz/mrzzapi')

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
    activeNames: ['1'],
    sendUserPhone: '',
    showManualProduct: false,
    man_item_name: '',  // 手动录入 商品名称
    man_series_name: '',  // 手动录入 系列名称
    man_price: 0.00,  // 手动录入 价格
    man_brand_name: '欧诗漫', // 手动录入 品牌名称
    man_item_specification: '', // 手动录入 规格
    man_code_69: '',  // 手动录入 69码
    man_item_code: '', // 手动录入 商品编码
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
    }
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

    let totalPrice = that.data.totalPrice.toFixed(2)
    actualTotalPrice = actualTotalPrice.toFixed(2),
    that.saveOrder(actualTotalPrice, totalPrice);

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
  
    wx.showLoading({
      title: '保存中',
    })
    // 存储销售单
    that.saveOrderInfo(data);



  },

  // 传入销售单信息，存储到服务器
  saveOrderInfo(data) {
    let that = this;
    mrzzApiPub.getAjax('post', 'api/Diyorder/saveDiyOrderActivity', data).then(res => {
      wx.hideLoading();
      if (res.code == 200) {
        wx.showToast({
          title: '保存成功',
          icon: 'none'
        })
        // 将当前商品清单清空
        that.setData({
          productList: [],
          customerName: '',
          customerPhone: '',
        })
        let trackData = {
          phone:data.customerPhone,
          content:'录入订单，完成销售'
        }
        app.trackTimeLine(trackData);
        that.countTotalPrice();

        wx.setStorageSync('activityOrderNo', data.orderNum);
        wx.navigateBack({
          delta: 1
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
    that.setData({
      totalPrice: totalPrice,
      actualTotalPrice: totalPrice,
      normalNum: normalNum,
      sentNum: sentNum
    })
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
    mrzzapi.dlab.getItemInfo(code_69).then(res => {
      // res 即后端返回的数据（http.js 已解包 result.data）
      // 如果res.data.info的长度为0，说明没有获取到商品信息
      if (!res.data || !res.data.info || res.data.info.length == 0) {
        wx.showToast({
          title: '没有获取到商品信息',
          icon: 'none',
          duration: 2000
        });
        return;
      }
      // 如果res.data.info的长度>1，说明获取到的商品信息不唯一
      if (res.data.info.length > 1) {
        // 循环res.data.info，将商品id赋值给res.data.info[i].id
        for (let i = 0; i < res.data.info.length; i++) {
          res.data.info[i].id = that.data.subId++;
        }
        // 展示选择商品的弹窗
        that.setData({
          showSelectProduct: true,
          selectProductList: res.data.info
        })
        return;
      }
      // 如果res.data.info的长度为1，说明获取到的商品信息唯一
      let product = res.data.info[0];
      // 如果获取的商品信息中price为空，设置为0
      if (!product.price) {
        product.price = 0;
      }
      // 调用showProductInfo方法，显示商品信息
      that.showProductInfo(product);
    }).catch(err => {
      wx.showToast({
        title: '公司商品库中未有该产品或未能成功扫描条形码,请手动录入商品',
        icon: 'none',
        duration: 2000
      });
    });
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

  // 保存手动录入的商品
  saveManualProduct() {
    let that = this;
    let product = {};
    product.brand_name = that.data.man_brand_name;
    product.code_69 = that.data.man_code_69;
    product.item_code = that.data.man_item_code;
    product.item_name = that.data.man_item_name;
    product.price = that.data.man_price ? that.data.man_price : 0;
    product.series_name = that.data.man_series_name;
    that.onCloseManualProduct();
    let productList = that.data.productList;
    product.type = 1;
    product.num = 1;
    product.id = that.data.id++;
    productList.push(product);
    that.setData({
      productList: productList
    })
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

  // 弹出手动录入商品弹窗
  manualAdd() {
    let that = this;
    that.hideSelectProduct();
    that.setData({
      showManualProduct: true
    })
  },

  // 隐藏手动录入商品弹窗
  onCloseManualProduct() {
    let that = this;
    that.setData({
      showManualProduct: false
    })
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
    },
  
    /**
     * 生命周期函数--监听页面初次渲染完成
     */
    onReady() {
      let that = this;
      that.setData({
        isSkeleton: false
      })
    },
  
    /**
     * 生命周期函数--监听页面显示
     */
    onShow:function() {
      let that = this;
      app.checkLogin(function () {
        if (app.showDialog('开单助手录入商品页')) { return };
      });
      that.setData({
        isSkeleton: false
      })
  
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