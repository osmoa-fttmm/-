import create from '../../../utils/create'
import store from '../../../store/index'
import mrzzapi from '../../../apimrzz/mrzzapi'

const app = getApp()

create.Page(store, {

  use: [

  ],

  /**
   * 页面的初始数据
   */
  data: {
    shopCarNum: 0, // 购物车数量
    shopCarTotalPrice: 0, // 购物车总价
    showPage: false,     //显示页面
    isSkeleton: true,   //显示加载屏
    currentPages: 1,    //当前页数
    goodsList: [],      //商品列表
    isEmptyList: false,     //是否为空
    isFail: false,      //是否加载失败
    radio: '',         //单选框
    isShowSpecifications : false, //是否显示规格弹窗
    specificationsList: [], //规格列表
    currentSpecificationId: '', //当前规格id
    currentGoodsId: '', //当前商品id
    pickGoodsNum: 1, //选择商品数量
    currentPrice: 0, //当前价格
    currentGoodsName: '', //当前商品名称
    currentSurplusStock: 0, //当前剩余库存
    currentGoodsGiftsList: [], //当前商品赠品列表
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

  // 规格单选框改变事件
  onChange(event) {
    this.setData({
      radio: event.detail,
    });

  },

  // 规格单选框点击事件
  onClick(event) {
    let that = this;
    const { name } = event.currentTarget.dataset;
    that.setData({
      radio: name,
      currentSpecificationId: event.currentTarget.dataset.id,
      currentPrice: event.currentTarget.dataset.price,
      currentSurplusStock: event.currentTarget.dataset.surplusstock,
      currentGoodsGiftsList: event.currentTarget.dataset.goodsgifts
    });
    console.log(that.data.currentGoodsGiftsList);

  },

  // 步进器改变事件
  onStepperChange(event) {
    let that = this;

    that.setData({
      pickGoodsNum: event.detail
    });
  },

  // 打开企业微信客服
  showCustomerServiceChat() {
    let that = this;
    wx.openCustomerServiceChat({
      extInfo: { url: 'https://work.weixin.qq.com/kfid/kfcef9c120ca04ca8b6' },
      corpId: 'wwc0567604d533d582',
      showMessageCard: true,
      sendMessageTitle: '账户信息',
      sendMessagePath: 'packagePerson/pages/Custom/userInfo?nickName=' + that.store.data.userInfo.nickName + '&phone=' + that.store.data.userInfo.phone + '&id=' + that.store.data.userInfo.id + '&memberCode=' + that.store.data.userInfo.memberCode,
      sendMessageImg: 'https://mmbiz.qpic.cn/mmbiz_jpg/QMbMDviasJAcLpxLQ55srVoiawtF7fZZb9AeMn9gZuFJFAH54Vpwle3lJbIZx3ViarbcFNs9hIVG4icD4CNHD6evvg/0',
      success(res) { },
      fail(res) { },
      complete(res) { },
    })
  },

  // 跳转到商品详情页
  toProductDetail(e) {
    let that = this;
    let id = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: '/packagePerson/pages/shop/product?id=' + id
    });
  },

  onClickButton() {
    wx.navigateTo({
      url: '/packagePerson/pages/shop/shopcar',
      success: (result) => {

      },
      fail: () => { },
      complete: () => { }
    });
  },

  // v2 获取商品清单
  getGoodsPageList(){
    let that = this;
    let odata = {
      "currentPage": that.data.currentPages,
    }
    mrzzapi.paymall.getGoodsPageList(odata).then(res => {
      console.log(res)
      if(res.code == 200){
        if(res.data.count == 0){
          that.setData({
            isEmptyList: true,
            isSkeleton: false
          })
        }else{
          that.setData({
            goodsList: res.data.list,
            isEmptyList: false,
            isSkeleton: false
          })
        }
        return true
      }else{
        wx.showToast({
          title: '请重试！',
          icon: 'none',
          duration: 2000
        })
        that.setData({
          isFail: true,
          isSkeleton: false
        })
        return false
      }
     
    })
  },

  // 展示规格弹窗
  showSpecifications(e){
    let that = this;
    that.setData({
      isShowSpecifications: true,
      specificationsList: e.currentTarget.dataset.specifications.list,
      currentGoodsName: e.currentTarget.dataset.name,
      currentGoodsId: e.currentTarget.dataset.goodsid,
      radio: e.currentTarget.dataset.specifications.list[0].specification_name,
      currentSpecificationId: e.currentTarget.dataset.specifications.list[0].id,
      currentPrice: e.currentTarget.dataset.specifications.list[0].price,
      currentGoodsGiftsList: e.currentTarget.dataset.specifications.list[0].goods_gifts,
      currentSurplusStock: e.currentTarget.dataset.specifications.list[0].surplus_stock
    })
    
    
  },

  // 关闭规格弹窗
  onCloseSpecifications(){
    let that = this;
    that.setData({
      isShowSpecifications: false,
    })
    that.clearCurrentSpecification();
  },

  clearCurrentSpecification(){
    let that = this;
    that.setData({
      currentSpecificationId: '',
      pickGoodsNum: 1,
      specificationsList:[],
      currentGoodsId: '',
      currentGoodsGiftsList: []
    })
  },

  // 将礼盒添加到购物车
  addGiftBoxToCart(e) {
    let that = this;
    let surplusstock = e.currentTarget.dataset.surplusstock;
    if(surplusstock <= 0){
      wx.showToast({
        title: '库存不足',
        icon: 'none',
        duration: 2000
      })
      return false
    }
    let goods_sku_id = that.data.currentSpecificationId;
    if(goods_sku_id == ""){
      wx.showToast({
        title: '请选择规格',
        icon: 'none',
        duration: 2000
      })
      return false
    }
    let odata = {
      "user_id": that.store.data.userInfo.openid,
      "goods_id": that.data.currentGoodsId,
      "goods_sku_id": that.data.currentSpecificationId,
      "nums": that.data.pickGoodsNum
    }
    console.log(odata)
    mrzzapi.paymall.addOneCarts(odata).then(res => {
      if(res.code == 200){
          wx.showToast({
            title: '添加成功',
            icon: 'success',
            duration: 500
          });
          that.getCartNumAndPrice();
          that.onCloseSpecifications();
      }else{
        wx.showToast({
          title: '请重试！',
          icon: 'none',
          duration: 2000
        })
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
      if(res.code == 200){
        that.setData({
          shopCarNum: res.data.price_total,
          shopCarTotalPrice: res.data.total,
          isSkeleton: false
        });
      }
    })
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {

    let that = this;
    that.getGoodsPageList()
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
    console.log('onShow')
    // 初始化
    that.init();
    app.checkLogin(function () {
      // let wherefrom = '分包-礼盒清单页'
      // if (app.showDialog(wherefrom)) { return };
      if (app.showDialog('礼盒清单页')) { 
        return 
      };
      // 获取购物车数量及总价
      that.getCartNumAndPrice();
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