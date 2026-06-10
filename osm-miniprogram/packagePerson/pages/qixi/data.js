import create from '../../../utils/create'
import store from '../../../store/index'
import mrzzapi from '../../../apimrzz/mrzzapi'
const exchangeGiftsApi = require('../../../apimrzz/modules/exchangeGifts')

const app = getApp()

create.Page(store, {

  /**
   * 页面的初始数据
   */
  data: {
    // step: 1,
    bgImg: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/f1f19f5f-5989-4cdc-8f86-7458751193f8.png',
    textImg1: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/8b7da42e-3e05-43e9-95de-509dcb6d3c09.png',
    q1: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/1d0f0c13-b8a1-448d-8cf6-1f68291ccdd4.png',
    q2: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/3e15eb5c-6adc-4bee-812a-b398d6f040fc.png',
    q3: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/9def8b0e-12e6-45de-98b4-d8b4680db38e.png',
    showPrize: false,
    dataInfo: {},
    prizeImg: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/634b4832-640f-47f2-a309-514673811de0.png',

    isExistRecord: false,
    gift_id: '4c9fd296cd89426f84ec9acd359a6441',
    title: '参与情人节互动得好礼',
    imageUrl:'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/c1813215-d286-4936-a5bc-6615b557f9c6.png',
 
  },

  // 爱从来不是博弈，是坚定是坦诚相待
  // 爱不是控制和索取，是尊重和接纳
  // 所有温柔付出都有深情回应
  // 爱并不需要你与众不同
  // 永远把自己放在第一位

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady() {
    let that = this;
    app.checkLogin(function () {
      if (app.showDialog('百货七夕节活动')) { return };
      that.getProbability();
      that.isExistRecord();
    });
  },
  onShareAppMessage() {
    let that = this;
    var _path = '/pages/home/index?redirectUrl=' + encodeURIComponent("/packagePerson/pages/qixi/data") + '&inviteOpenid=' + that.store.data.openid + (that.store.data.userInfo.storeId ? '&storeId=' + that.store.data.userInfo.storeId : '');
    return {
      title: that.data.title,
      path: _path,
      imageUrl: that.data.imageUrl
    }
  },

  /**
 * api
 * 1. 判断是否存在记录 isExistRecord
 * 2. 新增记录 addRecord
 */
  getProbability() {
    let that = this;
    let params = {
      openid: that.store.data.openid
    }
    mrzzapi.qixi.getProbability(params).then(res => {
      if (res.code == 200) {
        let _dataInfo = res.data
        // 计算百分比，不保留小数
        _dataInfo.q1_1_process = Math.round(_dataInfo.q1_1 / _dataInfo.total * 100)
        _dataInfo.q1_2_process = _dataInfo.q1_2 == 0 ? 0 : Math.round(_dataInfo.q1_2 / _dataInfo.total * 100)
        _dataInfo.q2_1_process = Math.round(_dataInfo.q2_1 / _dataInfo.total * 100)
        _dataInfo.q2_2_process = Math.round(_dataInfo.q2_2 / _dataInfo.total * 100)
        _dataInfo.q3_1_process = Math.round(_dataInfo.q3_1 / _dataInfo.total * 100)
        _dataInfo.q3_2_process = Math.round(_dataInfo.q3_2 / _dataInfo.total * 100)
        that.setData({
          dataInfo: _dataInfo
        })

      }
    })
  },
  isExistRecord() {
    let that = this;
    let params = {
      openid: that.store.data.openid
    }
    mrzzapi.qixi.isExistRecord(params).then(res => {
      if (res.code == 200) {
        if (res.data) {
          that.sendGift(that.data.gift_id);
          that.setData({
            isExistRecord: true
          })
        } else {

          that.setData({
            isExistRecord: false
          })
        }
      }
    })
  },
  sendGift(giftId) {
    console.log('发放奖励')
    let that = this;
    exchangeGiftsApi.addExchangeGifts(that.store.data.openid, giftId).then(res => {
    }).catch(() => {})
  },
  /**
   * 页面逻辑函数
   * 1. 切换step changeStep
   */
  changeStep(e) {
    // 这里的step是实际上是nextStep
    let step = e.currentTarget.dataset.step
    this.setData({
      step: step
    })
  },
  goData() {
    wx.navigateTo({
      url: '/packagePerson/pages/qixi/data',
    })
  },
  showPrize() {
    if (this.data.isExistRecord) {
      this.setData({
        showPrize: true
      })
    } else {
      wx.navigateTo({
        url: '/packagePerson/pages/qixi/index',
      })
    }
  },
  onClose() {
    this.setData({
      showPrize: false
    })
  },
  onClickLeft() {
    if (this.data.step == '1') {
      wx.navigateBack({
        delta: 1
      })
    } else {
      this.setData({
        step: '1'
      })
    }
  },
  onCloseChangeButtonText() {
    this.setData({
      showChangeButtonText: false
    })
  },
  changeText() {
    this.setData({
      showChangeButtonText: true
    })
  },
  onCloseChangeButtonText() {
    this.setData({
      showChangeButtonText: false
    })
  },
  chooseText(e) {
    let that = this;
    let params = {
      openid: that.store.data.openid,
      q_one: that.data.q_one,
      q_two: that.data.q_two,
      q_three: that.data.q_three,
      q_text_choose: e.currentTarget.dataset.id
    }
    let _q_text_choose = e.currentTarget.dataset.id
    mrzzapi.qixi.addRecord(params).then(res => {
      if (res.code == 200) {
        that.setData({
          buttonText: _q_text_choose == '1' ? "爱从来不是博弈，是坚定是坦诚相待" : _q_text_choose == '2' ? "爱不是控制和索取，是尊重和接纳" : _q_text_choose == '3' ? "所有温柔付出都有深情回应" : _q_text_choose == '4' ? "爱并不需要你与众不同" : "永远把自己放在第一位",
          showChangeButtonText: false
        })

      } else {
        wx.showToast({
          title: '网络异常，请稍后再试',
          icon: 'none',
          duration: 2000
        })
      }
    })
  },
  onClickLeft() {
    wx.navigateBack({
      delta: 1,
      fail: () => {
        wx.switchTab({
          url: '/pages/home/index',
        });
      }
    });
  },
  goExchange() {
    wx.navigateTo({
      url: '/pages/coupon/index?tab=gift',
    })
  },
})