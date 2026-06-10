import create from '../../../utils/create'
import store from '../../../store/index'
import mrzzapi from '../../../apimrzz/mrzzapi'
// var wxParse = require('../../../wxParse/wxParse.js');

const app = getApp()

create.Page(store, {

  use: [],

  /**
   * 页面的初始数据
   */
  data: {
    id: '',
    goodsInfo: {},
    specificationsList: [],
    specificationsNum: 0,
    details:'', // 图文详情
    giftsList: [],
    giftsNum: 0,
    shopCarNum: 0,
    shopCarTotalPrice: 0,
    shopCarText: '查看购物车（0）￥0',
    showPage: false,     //显示页面
    isSkeleton: true,   //显示加载屏
    bannerList: [],     //轮播图列表
    currentSpecificationsInfo: {}, //当前规格信息
    distributionType: 1, //配送方式 1-快递 2-自提
    distributionTypeText: '在线配送',
    specificationsColumns: [], //规格弹窗列
    isShowSpecifications: false, //是否显示规格弹窗
    distributionColumns: ['在线配送', '门店自提'], //配送方式弹窗列 0-在线配送 1-门店自提
    isShowDistribution: false, //是否显示配送方式弹窗
    currentSpecificationName: '', //当前规格名称
    currentSpecificationId: '', //当前规格id
    currentPrice: '', //当前价格
    pickGoodsNum: 1, //选择商品数量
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
  // 显示规格弹窗
  showSpecificationsPicker(event) {
    let that = this;
    // console.log(event);
    that.setData({
      isShowSpecifications: true,
      currentGoodsGiftsList: event.currentTarget.dataset.specifications.goods_gifts
    });
    console.log(that.data.currentGoodsGiftsList);
  },

  // 关闭规格弹窗
  onCloseSpecifications() {
    let that = this;
    that.setData({
      isShowSpecifications: false,
      currentGoodsGiftsList: []
    });
  },

  // 规格变更
  onClick(event) {
    const { name } = event.currentTarget.dataset;
    console.log(name);
    this.setData({
      currentSpecificationName: name,
      currentSpecificationId: event.currentTarget.dataset.id,
      currentPrice: event.currentTarget.dataset.price,
      currentGoodsGiftsList: event.currentTarget.dataset.goodsgifts,
      currentSurplusStock: event.currentTarget.dataset.surplusstock
    });

  },

    // 规格单选框改变事件
    onChange(event) {
      this.setData({
        currentSpecificationName: event.detail,
      });
  
    },

  // 显示配送方式弹窗
  showDistributionPicker() {
    let that = this;
    that.setData({
      isShowDistribution: true
    });
  },

    // 步进器改变事件
    onStepperChange(event) {
      let that = this;
  
      that.setData({
        pickGoodsNum: event.detail
      });
    },

  // 关闭配送方式弹窗
  onCloseDistribution() {
    let that = this;
    that.setData({
      isShowDistribution: false
    });
  },

  // 配送方式变更
  onChangePickerDistribution(event) {
    let that = this;
    const { picker, value, index } = event.detail;
    console.log(`当前值：${value}, 当前索引：${index}`);
    if(index == 0) {
      // 在线配送
      that.setData({
        distributionType: 1,
        distributionTypeText: '在线配送'
      });
    } else {
      // 门店自提
      that.setData({
        distributionType: 2,
        distributionTypeText: '门店自提'
      });
    }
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

  // 跳转到礼盒列表页
  toListPage() {
    wx.navigateTo({
      url: '/packagePerson/pages/shop/list'
    });
  },

  // 跳转到购物车页
  onClickButton() {
    wx.navigateTo({
      url: '/packagePerson/pages/shop/shopcar',
      success: (result) => {

      },
      fail: () => { },
      complete: () => { }
    });
  },

  // 将礼盒添加到购物车
  addGiftBoxToCart(e) {
    let that = this;
    let goods_sku_id = that.data.currentSpecificationId;
    if(goods_sku_id == ""){
      wx.showToast({
        title: '请选择规格',
        icon: 'none',
        duration: 2000
      })
      return false
    }
    if(that.data.currentSurplusStock < 1){
      wx.showToast({
        title: '库存不足',
        icon: 'none',
        duration: 2000
      })
    }else{
      let odata = {
        "user_id": that.store.data.userInfo.openid,
        "goods_id": that.data.goodsInfo.id,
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
            that.onCloseSpecifications();
        }else{
          wx.showToast({
            title: '请重试！',
            icon: 'none',
            duration: 2000
          })
        }
      })
      that.getCartNumAndPrice();
    }

  },

  // 获取购物车数量及总价
  getCartNumAndPrice() {
    let that = this;
    let odata = {
      "user_id": that.store.data.openid
    }
    mrzzapi.paymall.getCartsCount(odata).then(res => {
      if(res.code == 200){
        console.log(res)
        that.setData({
          shopCarTotalPrice: res.data.price_total, 
          shopCarNum: res.data.total,
          shopCarText: '查看购物车（' + res.data.total + '）  ￥' + res.data.price_total
        });
      }
    })
  },

  // 获取礼盒信息 
  getGiftInfo(id) {
    let that = this;
    let odata = {
      "id": id
    }
    mrzzapi.paymall.getGoodsById(odata).then(res => {
      console.log(res)
      if(res.code == 200){
        let arr = [];
        let _imgs = res.data.show_image.split(',');
        if (_imgs.length > 0) {
          for (let i = 0; i < _imgs.length; i++) {
            arr.push({
              img: _imgs[i]
            })
          }
        }

        // wxParse.wxParse('details', 'html', res.data.graphic_description.replace(/(.jpg|.png|.gif|.webp)/gi, '$1'), that, 15);
        that.setData({
          goodsInfo: res.data,
          specificationsList: res.data.goods_specifications.list,
          specificationsNum: res.data.goods_specifications.total,
          currentSpecificationsInfo: res.data.goods_specifications.list[0],
          currentSpecificationId: res.data.goods_specifications.list[0].id,
          currentSpecificationName: res.data.goods_specifications.list[0].specification_name,
          currentPrice: res.data.goods_specifications.list[0].price,
          currentSurplusStock: res.data.goods_specifications.list[0].surplus_stock,
          bannerList: arr,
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
    // 初始化
    that.init();
    let id = options.id;
    let isIos = that.store.data.isIos;
    that.setData({
      id: id,
      platform: {
        isIos: isIos
      }
    });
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
    app.checkLogin(function () {
      if (app.showDialog('礼盒商品详情页')) { return };
      // 获取礼盒信息
      that.getGiftInfo(that.data.id);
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