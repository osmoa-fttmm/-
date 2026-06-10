import create from '../../../utils/create'
import store from '../../../store/index'
import mrzzapi from '../../../apimrzz/mrzzapi'
import subapi from '../../../api/subapi'
const app = getApp()

create.Page(store, {
  use: [
    'isVip',          //是否会员
    'isLogin',        //成功获取个人信息
    'userInfo',       //个人信息
    'openid',
    'isTapShare',
  ],

  /**
   * 页面的初始数据
   */
  data: {

    // image
    bgUrl: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhfto/infoput/bg.png',
    clearUrl: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhfto/infoput/clear.png',
    card1Url: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhfto/infoput/card1.png',
    card2Url: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhfto/infoput/card2.png',
    shanziUrl: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhfto/infoput/shanzi.png',
    bxt1Url: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhfto/infoput/bxt1.png',
    bxt2Url: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhfto/infoput/bxt2.png',

    // data
    checkResult: false,  // 是否有操作权限
    sort_id: "",  // 门店id
    phone: "",  // 当前登录用户手机号
    city_info: [],  // 当前登录用户所在门店在本次活动中的城市信息
    province_info: [], // 当前登录用户所在门店在本次活动中的省份信息
    store_info: [], // 当前登录用户所在门店信息

    // 城市库存
    gift1Nums: 0,
    gift2Nums: 0,
    gift3Nums: 0,
    gift4Nums: 0,
    gift5Nums: 0,

    // input
    storeLimit: 0,  // 库存限制
    showNumsInput: false, // 是否显示输入弹窗
    inputNums: 1, // 当前输入的数量
    isSetNums: false, // 是否已经设置好了输入数量

    // 二维码
    showQrCode: false, // 是否显示二维码
    currentQrcode: '', // 当前二维码的base64

  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {
    let that = this;
    app.checkLogin(function () {
      if (app.showDialog('百货2025年3月周边抽奖活动')) { return };
      // 检查操作权限
      that.checkPhone();
    });
  },

  // init

  // 第一步：检查手机号是否有权限
  checkPhone() {
    let that = this;
    let odata = {}
    if (that.store.data.userInfo.phone) {
      // 已注册
      odata.phone = that.store.data.userInfo.phone
    } else {
      // 未注册
      wx.showToast({
        title: '请先注册',
        icon: 'none',
        duration: 2000
      })
      that.setData({
        checkResult: false,
      })
      return;
    }

    // 查询手机号是否有权限
    mrzzapi.bhfto.checkPhone(odata).then(res => {
      if (res.code == 200) {
        if (res.data) {
          // 有权限
          // 库存限制采用的是城市库存总和
          that.setData({
            checkResult: true,  // 有操作权限
            sort_id: res.data.sort_id,  // 门店id
            phone: res.data.phone,  // 手机号
            city_info: res.data.city_info,  // 城市信息
            province_info: res.data.province_info,  // 省份信息
            store_info: res.data.store_info, // 门店信息
            storeLimit: res.data.city_info.totalgift -  res.data.city_info.totaluse // 库存限制(城市库存总和)
          })

          // 获取城市库存
          that.getAueryInventory(res.data.city_info.id)
        } else {
          // 无权限
          wx.showToast({
            title: '无权限',
            icon: 'none',
            duration: 2000
          })
          that.setData({
            checkResult: false,
          })
        }
      } else {
        // 接口错误
        wx.showToast({
          title: '数据获取失败',
          icon: 'none',
          duration: 2000
        })
        that.setData({
          checkResult: false,
        })
      }
    })
  },

  // 第二步：获取城市库存
  getAueryInventory(city_id) {
    let that = this
    let odate = {}
    odate.type = '2'
    odate.type_relation_id = city_id
    // 周边筛选 全选
    odate.gift1 = '1'
    odate.gift2 = '1'
    odate.gift3 = '1'
    odate.gift4 = '1'
    odate.gift5 = '1'

    mrzzapi.bhfto.queryInventoryAndStores(odate).then(res => {
      if (res.code == 200) {
        that.setData({
          gift1Nums: res.data.queryInventoryList.gift1,
          gift2Nums: res.data.queryInventoryList.gift2,
          gift3Nums: res.data.queryInventoryList.gift3,
          gift4Nums: res.data.queryInventoryList.gift4,
          gift5Nums: res.data.queryInventoryList.gift5,
        })
      } else {
        wx.showToast({
          title: '库存数据获取失败',
          icon: 'none',
          duration: 2000
        })
      }
    })
  },

  // show 

  // 显示输入数量弹窗
  showNumsInput() {
    if(this.data.storeLimit==0){
      wx.showToast({
        title: '可赠送次数不足',
        icon: 'none',
        duration: 2000
      })
      return
    }
    this.setData({
      showNumsInput: true,
    })
  },
  // 关闭输入数量弹窗
  onCloseNumsInput() {
    this.setData({
      showNumsInput: false,
    })
  },
  // 关闭二维码显示
  closeQrCode() {
    let that = this;
    that.setData({
      showQrCode: false
    })
  },

  // value change

  // 输入数量
  onChangeNumsInput(event) {
    this.setData({
      inputNums: event.detail,
    })
  },

  // operation

  // 提交数量
  confirmNums() {
    this.onCloseNumsInput()
    this.setData({
      isSetNums: true,
    })
  },
  // 保存二维码
  saveQrCode() {
    let that = this;
    console.log(that.data.currentQrcode)
    app.saveImgInner(that.data.currentQrcode);
  },

  // 生成二维码 链路1
  createSend(e) {
    let that = this;
    if(that.data.storeLimit==0){
      wx.showToast({
        title: '可赠送次数不足',
        icon: 'none',
        duration: 2000
      })
      return
    }
    // 生成一个订单id
    let odate = {}
    odate.store_id = that.data.sort_id
    odate.phone = that.data.phone
    odate.nums = that.data.inputNums
    mrzzapi.bhfto.createOrderRecord(odate).then(res => {
      if (res.code == 200) {
        let orderID = res.data
        console.log('orderID:', orderID)
        that.creatQrScene(50, 'saleAct/pages/bhfto/acmian', orderID);
      } else {
        wx.showToast({
          title: '订单生成失败，请重试或者联系客服',
          icon: 'none',
          duration: 2000
        })
      }
    })

  },
  // 生成二维码 链路2
  creatQrScene(type, path, id) {
    let that = this;
    let odata = {
      openid: that.store.data.openid,
      recordId: id,
      storeId: that.store.data.userInfo.storeId,
      type: type
    };
    subapi.home.creatQrScene(odata).then(function (res) {
      if (res.err == 0) {
        if (res.data) {
          console.log(res.data)
          that.getQrcode(res.data.id, path);
        }
      } else {
        app.myShowToast(res.msg);
      }
    })
  },
  // 获取生成的二维码，反显
  getQrcode(scene, path) {
    let that = this;
    let odata = {
      path: path,
      scene: scene
    };
    subapi.home.createQrCode(odata).then(function (res) {
      let qr = res.data ? ('data:image/png;base64,' + res.data) : that.store.data.siteResources.qrcode;
      let _odata = {
        img: qr
      }
      mrzzapi.qr.uploadImg(_odata).then(function (result) {
        if (result.code == 200) {
          that.setData({
            showQrCode: true,
            currentQrcode: result.data
          })

          // 门店活动二维码上报
        } else {
          app.myShowToast('生成二维码失败，请联系客服');
        }
      })
    })
  },

  // go
  goRecord() {
    wx.navigateTo({
      url: '/saleAct/pages/bhfto/bacrecord',
    })
  }

})