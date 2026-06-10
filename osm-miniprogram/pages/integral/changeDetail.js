import create from '../../utils/create'
import store from '../../store/index'
import subapi from '../../api/subapi'
import mrzzapi from '../../apimrzz/mrzzapi'
// const moment = require('/utils/moment.min.js');

//获取应用实例
const app = getApp()

create.Page(store, {
  use: [
    'screenHeight',
    'topLift',
    'bottomLift',     //底部需要提升高度
    'isBan',          //是否封禁
    'isVip',          //是否会员
    'isLogin',        //成功获取个人信息
    'isGuide',        //是否导购
    'userInfo',       //个人信息
    'inviteOpenid',   //邀请人openid
    'openid',
    'nowChangeId'
  ],

  /**
   * 页面的初始数据
   */
  data: {
    pageTitle: '',
    giftImg: '',
    giftTitle: '',
    integral: 0,
    storeName: '',
    address: '',
    qrCode: '',
    exchangeStatus: '1',
    showDiv: false,
    isFillInAddress: false, //是否需要填写地址
    receivingMessage: '',   //填写的地址信息
    expressCompany: '',     //快递公司
    expressOrder: '',       //快递单号
    type: '',               //类型  1  兑换  2 新品预约  3 护理预约
    isShowStore: true,
    giftId: '',
    customGiftId: '',
    customStoreName: '',
    customStoreAddress: '',
    extraText: '',
    goodsExpirationTime: '',
    isExpira: false,
    createAt: "",
    showChooseStore: false,
    chooseStoreList: [],
    id: "",
    chooseStoreId: "",
    beAc: false,
    isHide: false,
    is_change: true,
    fieldValue: "",
    isReceive: false,
    checked: false,

    isShow618: false,
    is618Price: false,
    submitState: '', // '' | 'loading' | 'success' | 'error'
  },

  onChangeChecked({ detail }) {
    // 需要手动对 checked 状态进行更新
    this.setData({ checked: detail });
  },
  // getChooseStoreList changeExchangeStore transfer
  onClickHide() {
    this.setData({
      showChooseStore: false
    })
  },

  showHide() {
    // this.setData({
    //   showChooseStore: true
    // })
    this.getChooseStoreList()

  },
  onFinishChooseStore(e) {
    const { selectedOptions, value } = e.detail;
    const fieldValue = selectedOptions
      .map((option) => option.text || option.name)
      .join('/');
    this.setData({
      fieldValue,
      chooseStoreId: value,
    })
  },
  onClickStore(e) {
    let that = this
    that.setData({
      chooseStoreId: e.currentTarget.dataset.name
    })
  },

  //获取详情
  // [perf] 合并多次 setData 为单次调用，减少 JS-Native bridge 通信
  getExchangeDetail(id) {
    let that = this;
    subapi.integral.getExchangeDetail({ id: id }).then(function (res) {
      if (res.err == 0) {
        if (res.data) {
          let beAc = false;
          let isHide = false;
          let sG = [
            "1025eba75eaf4cef894b27703ba43563",
            "2025eba75eaf4cef894b27703ba43563",
          ];
          console.log(res.data.giftId)

          if (sG.indexOf(res.data.giftId) != -1) {
            console.log('beAc')
            beAc = true;
            // 如果在2025年10月26日-2025年11月30日期间 isHide = false;
            let now = new Date().getTime();
            let start = new Date('2025-10-26').getTime();
            let end = new Date('2025-11-30').getTime();
            if (now > start && now < end) {
              isHide = true;
            }

          } else {
            console.log('not beAc')
          }

          // [perf] changeOnce 未在 WXML 中使用，改为实例属性
          that.changeOnce = res.data.remark == 'changeOnce' ? true : false

          // [perf] 构建统一的 data 对象，合并所有条件分支后一次 setData
          let updateData = {
            type: res.data.type,
            pageTitle: res.data.type == 1 ? '兑换详情' : '预约详情',
            exchangeStatus: res.data.exchangeStatus,
            giftId: (res.data.giftId && res.data.myGift) ? res.data.myGift.id : '',
            giftImg: res.data.myGift ? res.data.myGift.coverImage : (res.data.coverImage ? res.data.coverImage : ''),
            giftTitle: res.data.myGift ? res.data.myGift.title : (res.data.giftName ? res.data.giftName : ''),
            integral: res.data.myGift ? res.data.myGift.integral : '',
            storeName: res.data.store ? res.data.store.name : '',
            address: res.data.store ? res.data.store.address : '',
            qrCode: res.data.qrCode ? 'data:image/png;base64,' + res.data.qrCode.replace(/[\r\n]/g, "") : '',
            isFillInAddress: res.data.isFillInAddress == 1 ? true : false,
            expressCompany: res.data.expressCompany || '',
            expressOrder: res.data.expressOrder || '',
            showDiv: true,
            remark: res.data.remark || '',
            createAt: res.data.createAt,
            beAc: beAc,
            isHide: isHide,
            goodsExpirationTime: res.data.goodsExpirationTime ? res.data.goodsExpirationTime : '',
            isExpira: res.data.goodsExpirationTime != null ? new Date().getTime() > new Date(res.data.goodsExpirationTime).getTime() : false,
            isReceive: res.data.receiveTime ? true : false,
          }

          // 合并条件性字段到同一个 setData 对象
          if (res.data.receivingMessage) {
            updateData.receivingMessage = res.data.receivingMessage
          }

          // 73c8faa646f34b11aa42ff998898ca78 测试 f6c49620da76477cbe6f088526d36749 正式
          let computedGiftId = updateData.giftId
          if (computedGiftId == 'f6c49620da76477cbe6f088526d36749') {
            updateData.extraText = '凭此码到店支付￥39.9即可领取'
          }

          if(
            computedGiftId == '1bfdf2c8248841afb93a62875407191c' ||
            computedGiftId == '48ab2afec8e945b6977f5c201858cfc1' ||
            computedGiftId == '86f1c8cebd6145f0a04e5f1e5e529cc1' ||
            computedGiftId == '313561789c5d4d708724404a22c7145c' ||
            computedGiftId == 'e1fd35b8e5374380aa442af6125478ff' ||
            computedGiftId == '1025eba75eaf4cef894b27703ba43563' ||
            computedGiftId == '2025eba75eaf4cef894b27703ba43563'
          ){
            // 判断当前时间是否在2025-10-26到2025-11-30之间
            let now = new Date().getTime();
            let start = new Date('2025-10-26').getTime();
            let end = new Date('2025-11-30').getTime();
            if (now > start && now < end) {
              updateData.isShow618 = true
              updateData.is618Price = true
            }else{
              updateData.isShow618 = false
              updateData.is618Price = true
            }
          }

          // 单次 setData 提交所有数据
          that.setData(updateData)

          clearTimeout(that._timers);
          if (!that.data.isFillInAddress && !that.store.data.isGuide && that.data.exchangeStatus == '1') {
            that.getExchangeStatus(res.data.id);
          }
          // 读取远程json配置
          // that.getPagseJson()
        }
      } else {
        that.setData({ showDiv: true });
        app.myShowToast(res.msg);
      }
    }).catch(function (error) {
      that.setData({ showDiv: true });
    })
  },
  changeExchangeStore() {
    let that = this;

    if (this.data.submitState === 'loading') return;
    if (!this.data.chooseStoreId) {
      wx.showToast({ title: '请先选择门店', icon: 'none' });
      return;
    }
    this.setData({ submitState: 'loading' });

    console.log(
      {
        id: that.data.id,
        fans_store_id: that.data.chooseStoreId,
        checked: that.data.checked ? "1" : "2"
      }
    )
    mrzzapi.transfer.changeExchangeStore({
      id: that.data.id,
      fans_store_id: that.data.chooseStoreId,
      checked: that.data.checked ? "1" : "2"
    }).then(function (res) {
      if (res.code == 200) {
        that.setData({ submitState: 'success' });
        setTimeout(() => {
          wx.showToast({
            title: '换店成功',
            icon: 'none',
            duration: 2000,
          });
          that.setData({ submitState: '' });
          that.getExchangeDetail(that.data.id);
          that.getIsChangeStore();
        }, 1200); // give enough time for outcome feedback animation
      } else {
        that.setData({ submitState: 'error' });
        setTimeout(() => {
          that.setData({ submitState: '' });
        }, 2000);
      }
    }).catch(function (error) {
      that.setData({ submitState: 'error' });
      setTimeout(() => {
        that.setData({ submitState: '' });
      }, 2000);
    });
  },
  getChooseStoreList() {
    let that = this;
    wx.showLoading({
      title: '加载中',
      mask: true
    })
    mrzzapi.transfer.getChooseStoreList({
      exchange_id: that.data.id
    }).then(function (res) {
      if (res.code == 200) {
        that.setData({
          chooseStoreColumns: res.data,
          showChooseStore: true,
        })
      }
      wx.hideLoading()
    }).catch(function () {
      wx.hideLoading();
      wx.showToast({ title: '门店列表加载失败', icon: 'none' });
    })
  },

  //获取核销状态
  getExchangeStatus(id) {
    let that = this;
    subapi.integral.getExchangeStatus({ id: id }).then(function (res) {
      if (res.err == 0) {
        if (res.data == '1') {
          that._timers = setTimeout(function () {
            that.getExchangeStatus(id)
          }, 3000)
        } else if (res.data == '2') {
          clearTimeout(that._timers);
          that.setData({
            exchangeStatus: res.data
          })
          that.store.data.nowChangeId = id;
        }
      }
    }).catch(function () {
      clearTimeout(that._timers);
    })
  },

  getIsChangeStore(){
    let that = this;
    mrzzapi.transfer.getIsChangeStore({
      exchange_id: that.data.id
    }).then(function (res) {
      if (res.code == 200) {
        that.setData({
          is_change: res.data
        })
      }
    }).catch(function () {})
  },

  //点击复制文本
  copyText(e) {
    app.copyText(e.currentTarget.dataset.id)
  },

  //去往【快递追踪】插件
  goExpress(e) {
    let that = this;
    let num = e.currentTarget.dataset.id;
    let phone = that.data.receivingMessage.consigneePhone;
    // wx.navigateTo({
    //   url: "plugin://kdPlugin/index?return=0&num="+num+"&appName=欧诗漫珍粉造福社",
    // })
    wx.navigateTo({
      url: '/packagePerson/pages/poll/index?nu=' + num + '&phone=' + phone,
    })
  },

  // 读取远程页面配置
  getPagseJson() {
    let that = this;
    wx.request({
      url: 'https://mrzzgzh.osmyxy.com/assets/json/wechat-miniprogram/exchangeDetail.json',
      header: {
        'content-type': 'application/json'
      },
      success(res) {
        if (that.data.giftId == res.data.data.default.gift_id) {
          that.setData({
            isShowStore: false,
            customStoreName: res.data.data.default.customStoreName,
            customStoreAddress: res.data.data.default.customStoreAddress
          })
        }
      }
    })
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    let that = this;
    if (options && options.id) {
      app.checkLogin(function () {
        that.setData({
          id: options.id
        })
        that.getExchangeDetail(options.id)
      })
    }
  },

  onShow: function () {
    let that = this;
    app.checkLogin(function () {
      that.getIsChangeStore()
    })
  },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide: function () {
    clearTimeout(this._timers);
  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload: function () {
    clearTimeout(this._timers);
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function () {

  }
})