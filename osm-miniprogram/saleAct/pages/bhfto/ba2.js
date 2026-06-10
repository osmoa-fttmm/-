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
    keyUrl: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhfto/infoput/key.png',

    // data
    checkResult: false,  // 是否有操作权限
    sort_id: "",  // 门店id
    phone: "",  // 当前登录用户手机号
    city_info: [],  // 当前登录用户所在门店在本次活动中的城市信息
    province_info: [], // 当前登录用户所在门店在本次活动中的省份信息
    store_info: [], // 当前登录用户所在门店信息

    // 城市库存
    gift6Nums: 0,

    // input
    storeLimit: 0,  // 库存限制
    showNumsInput: false, // 是否显示输入弹窗
    inputNums: 1, // 当前输入的数量
    isSetNums: true, // 是否已经设置好了输入数量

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
            storeLimit: res.data.city_info.gift6 -  res.data.city_info.gift6use // 库存限制(城市库存总和)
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

    mrzzapi.bhfto.queryInventoryAndStores2(odate).then(res => {
      if (res.code == 200) {
        that.setData({
          gift6Nums: res.data.queryInventoryList.gift6,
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

  // 关闭二维码显示
  closeQrCode() {
    let that = this;
    that.setData({
      showQrCode: false
    })
  },

  // operation

  // 保存二维码
  saveQrCode() {
    let that = this;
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
    mrzzapi.bhfto.createOrderRecord2(odate).then(res => {
      if (res.code == 200) {
        let orderID = res.data
        that.creatQrScene(51, 'packagePerson/pages/activity/dzcjkey', orderID);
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

})