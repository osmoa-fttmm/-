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
    pickGoodsList: [], // 选择商品列表
    goodsSkuList:[],   // 商品sku列表
    order_type: 1, // 订单配送 1邮寄 2门店自提
    isShowSendType: false, // 是否显示配送方式
    checked: false, // 配送方式选择开关
    sendTypeText: '快递邮寄', // 配送方式文本
    receiver: '', // 收货人
    mobile: '', // 手机号
    province: '', // 省
    city: '', // 市
    area: '', // 区
    address: '', // 详细地址
    orderNoUnderPay: '', // 未支付订单号
    active: 0, // 选项卡 0潍坊 1连云港
    isShowGifts: false, // 是否显示赠品弹窗
    showGiftsList: [], // 赠品列表
    showGiftsTotal: 0, // 赠品总数
    isHavingZore: false, // 是否有0库存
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

  // 展示赠品弹窗
  showGifts(e) {
    let that = this;
    that.setData({
      isShowGifts: true
    });
    that.getGiftsListByGoodsSkuId(e.currentTarget.dataset.goodsskuid);
    // currentTarget.dataset.goodsskuid
    console.log(e);
  },


  // 关闭赠品弹窗
  onCloseGifts(){
    let that = this;
    that.setData({
      isShowGifts: false,
      showGiftsList: []
    });
  },

  // 查询某个规格下的赠品清单
  getGiftsListByGoodsSkuId(skuId) {
    let that = this;
    let odata = {
      "goods_sku_id": skuId
    }
    mrzzapi.paymall.getGiftsBySpecificationsId(odata).then(res => {
      if (res.code == 200) {
        that.setData({
          showGiftsList: res.data.list,
          showGiftsTotal: res.data.total
        });
      }
    })
  },
  // 切换标签栏
  onChangeTab(event) {
    let that = this;
    that.setData({
      active: event.detail.index,
      isSkeleton: true,
    });
    that.getShopCarList();
    that.getCartNumAndPrice();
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
    let active = that.data.active;
    let specification_name = '';
    if(active == 0) {
      specification_name = '潍坊站'
    } else {
      specification_name = '连云港站'
    }
    let odata = {
      "user_id": that.store.data.openid,
      'specification_name' : specification_name
    }
    mrzzapi.paymall.getNormalListByUserId(odata).then(res => {
      if (res.code == 200) {
        // 判断是否有0库存 goods_sku_info.surplus_stock
        let isHavingZore = false;
        for(let i = 0; i < res.data.list.length; i++){
          if(res.data.list[i].goods_sku_info.surplus_stock == 0){
            isHavingZore = true;
          }
        }
        that.setData({
          cartSkuList: res.data.list,
          cartSkuNum: res.data.total,
          isHavingZore: isHavingZore,
          isSkeleton: false
        });
      }
    })
  },

  // 获取购物车数量及总价
  getCartNumAndPrice() {
    let that = this;
    let active = that.data.active;
    let specification_name = '';
    if(active == 0) {
      specification_name = '潍坊站'
    } else {
      specification_name = '连云港站'
    }
    let odata = {
      "user_id": that.store.data.openid,
      'specification_name' : specification_name
    }
    mrzzapi.paymall.getCartsCountByCity(odata).then(res => {
      if (res.code == 200) {
        that.setData({
          shopCarTotalPrice: res.data.price_total,
          shopCarNum: res.data.total,
          isSkeleton: false
        });
      }
    })
  },

  // cartsAddOneNums
  addShopCarItemNums(e) {
    let that = this;
    let id = e.currentTarget.dataset.id;
    let odata = {
      "id": id
    }
    mrzzapi.paymall.cartsAddOneNums(odata).then(res => {
      if (res.code == 200) {
        wx.showToast({
          title: '新增成功',
          icon: 'success',
          duration: 2000
        })
        that.setData({
          isSkeleton: true
        });
        that.getShopCarList();
        that.getCartNumAndPrice();
      }
    }
    )
  },
  

  // cartsReduceOneNums
  reduceShopCarItemNums(e) {
    let that = this;
    let id = e.currentTarget.dataset.id;
    let odata = {
      "id": id
    }
    mrzzapi.paymall.cartsReduceOneNums(odata).then(res => {
      if (res.code == 200) {
        wx.showToast({
          title: '减少成功',
          icon: 'success',
          duration: 2000
        })
        that.setData({
          isSkeleton: true
        });
        that.getShopCarList();
        that.getCartNumAndPrice();
      }
    }
    )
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

  // 删除购物车内商品
  deleteOne(e) {
    let that = this;
    let id = e.currentTarget.dataset.id;
    let odata = {
      "id": id
    }
    mrzzapi.paymall.cartsDeleteOne(odata).then(res => {
      if (res.code == 200) {
        wx.showToast({
          title: '删除成功',
          icon: 'success',
          duration: 2000
        })
        that.setData({
          isSkeleton: true
        });
        that.getShopCarList();
        that.getCartNumAndPrice();
      }
    }
    )
  },

  // 展示选择配送方式弹窗
  showSendType() {
    let that = this;
    that.setData({
      isShowSendType:true
    })
  },

  // 关闭配送方式选择
  onCloseSendType() {
    let that = this;
    that.setData({
      isShowSendType: false
    })
  },
  goList(){
    // packagePerson/pages/shop/list
    wx.navigateTo({
      url: '/packagePerson/pages/shop/list',
    })
  },

  // 配送方式切换
  onChangeSwitche({ detail }) {
    // 需要手动对 checked 状态进行更新
    let that = this;
    let sendTypeText = '';
    if(detail == true){
      
      sendTypeText='到店自提'
    }else{
      sendTypeText = '快递邮寄'
    }
    this.setData({ 
      checked: detail,
      sendTypeText: sendTypeText 
    });
  },

  onSubmit(){
    let that = this;
    let checked = that.data.checked;
    let order_type = 0;
    // false 快递邮寄 true 门店自提
    if (checked == false){
      // 检查收件地址信息
      let receiver = that.data.receiver;
      if(receiver == ''){
        wx.showToast({
          title: '请填写收件人姓名',
          icon: 'none',
          duration: 2000
        })
        return false;
      }
      let mobile = that.data.mobile;
      if (mobile == '') {
        wx.showToast({
          title: '请填写收件人手机号',
          icon: 'none',
          duration: 2000
        })
        return false;
      }
      let province = that.data.province;
      if (province == '') {
        wx.showToast({
          title: '请选择收件人省份',
          icon: 'none',
          duration: 2000
        })
        return false;
      }
      let city = that.data.city;
      if (city == '') {
        wx.showToast({
          title: '请选择收件人城市',
          icon: 'none',
          duration: 2000
        })
        return false;
      }
      let area = that.data.area;
      if (area == '') {
        wx.showToast({
          title: '请选择收件人区县',
          icon: 'none',
          duration: 2000
        })
        return false;
      }
      let address = that.data.address;
      if (address == '') {
        wx.showToast({
          title: '请填写收件人详细地址',
          icon: 'none',
          duration: 2000
        })
        return false;
      }
      that.setData({
        order_type : '1'
      });
    }else{
      that.setData({
        order_type : '2'
      });
    }

    that.checkIsPay();

  },

  // 校验是否可支付
  checkIsPay() {
    let that = this;
    let goodsSkuList = [];
    let cartSkuList = that.data.cartSkuList;
    // 循环遍历cartSkuList
    for (let i = 0; i < cartSkuList.length; i++) {
      let goodsSku = {
        goods_sku_id: cartSkuList[i].goods_sku_info.id,
        nums: cartSkuList[i].nums
      }
      goodsSkuList.push(goodsSku)
    }
    let odate = {
      goods_sku_list: goodsSkuList
    }
    mrzzapi.paymall.checkStock(odate).then(res => {
      if (res.code == 200) {
        
        if(res.data == true){
          console.log('库存充足');
          that.orderAddOne();
        }else{
          console.log('库存不足');
          wx.showToast({
            title: '库存不足',
            icon: 'none',
            duration: 2000
          })
          // 重新刷新购物车
          that.getShopCarList();
          that.getCartNumAndPrice();
        }
      }
    })
  },

  // orderAddOne 生成待支付订单
  orderAddOne() {
    let that = this;
    let openid = that.store.data.openid;
    let timestamp = Date.parse(new Date());
    let orderno = timestamp + Math.floor(Math.random() * 100000);
    let order_type = that.data.order_type;
    let active = that.data.active;
    let city = '';
    let storeid = '';
    let storename = '';
    let price = that.data.shopCarTotalPrice;
    if(active == 0){
      city = '潍坊站';
      storeid = '6e334a8f608b4ea7a9f307e41401c685';
      storename = '潍坊银座财富广场';
    }else{
      city = '连云港站';
      storeid = 'ee30460cca404e3284f422ffe08e89b2';
      storename = '连云港中央百货';
    }
    let amount = that.data.shopCarTotalPrice;
    let goodsSkuList = [];
    let cartSkuList = that.data.cartSkuList;
    // 循环遍历cartSkuList
    for (let i = 0; i < cartSkuList.length; i++) {
      let goodsSku = {
        goods_id: cartSkuList[i].goods_info.id,
        goods_sku_id: cartSkuList[i].goods_sku_info.id,
        nums: cartSkuList[i].nums
      }
      goodsSkuList.push(goodsSku)
    }
    let odate = {
      order_sn: orderno,
      order_type: order_type,
      user_id: openid,
      amount: amount,
      goods_sku_list: goodsSkuList,
      specification_name:city
    }
    if(order_type == 1){
      odate.province = that.data.province;
      odate.city = that.data.city;
      odate.area = that.data.area;
      odate.address = that.data.address;
      odate.receiver = that.data.receiver;
      odate.mobile = that.data.mobile;
    }else{
      odate.storeid = storeid;
      odate.storename = storename;
    }
    mrzzapi.paymall.orderAddOne(odate).then(res => {
      if (res.code == 200) {
        that.setData({
          orderNoUnderPay: res.data
        })
        that.onCloseSendType();
        let _odata = {
          orderno: res.data,
          openid: openid,
          city: city,
          price: price
        }
        // 进入支付流程
        that.getWeChatPay(_odata);
      }
    })
  },

  // 获取支付参数
  getWeChatPay(_odata){
    let that = this;
    mrzzapi.paymall.getWeChatPay(_odata).then(res => {
      wx.requestPayment({
        timeStamp: res.timeStamp,
        nonceStr: res.nonceStr,
        package: res.package,
        signType: res.signType,
        paySign: res.paySign,
        success(result) {
          if(result.errMsg){
            if(result.errMsg == 'requestPayment:ok'){
              wx.showToast({
                title: '支付成功',
                icon: 'success',
                duration: 1000
              });
              // 更新订单状态
              that.cartsDeleteAllById();
              that.updateOrderStateToPayDone();
            }
          }
        },
        fail(result) {
          wx.showToast({
            title: '支付失败',
            icon: 'none',
            duration: 1000
          });
        }
      })
    })
  },

  // 更新订单状态
  updateOrderStateToPayDone(){
    let that = this;
    let orderNoUnderPay = that.data.orderNoUnderPay;
    let odata = {
      "order_sn": orderNoUnderPay
    }
    mrzzapi.paymall.updateOrderStateToPayDone(odata).then(res => {
      if (res.code == 200) {
        // packagePerson/pages/shop/order
        wx.navigateTo({
          url: '/packagePerson/pages/shop/order',
        })
      }
    })
  },
  // 清空购物车
  cartsDeleteAllById() {
    let that = this;
    let openid = that.store.data.openid;
    let active = that.data.active;
    let specification_name = '';
    if(active == 0){
      specification_name = '潍坊站';
    }else{
      specification_name = '连云港站';
    }
    let odata = {
      "user_id": openid,
      "specification_name": specification_name
    }
    mrzzapi.paymall.cartsDeleteAllById(odata).then(res => {
      if (res.code == 200) {
        that.setData({
          isSkeleton: true
        });
        that.getShopCarList();
        that.getCartNumAndPrice();
      }
    }
    )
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