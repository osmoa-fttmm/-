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
    bgImg: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/6b2d7a16-08cb-42ff-8d68-c6fa38fd1ea3.png',
    textImg1: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/2890dac6-5dcc-4de9-a4fc-233f22a8e7aa.png',

    // step: 2,  
    bgImg2: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/4e067ad7-b952-41af-ac1e-59a33059945a.png',
    textImg2: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/164ddbcb-588b-447a-b1ce-b4dde6448024.png',
    q1:'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/a41069a9-4923-4b4c-a768-e92a2edf0d8a.png',
    q2:'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/f8870334-f45e-413f-abbe-d96eef3c31bb.png',
    q3:'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/78e79846-a752-4e7d-b953-8ae46a2911bb.png',
    yes:'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/6b75c609-1e69-42e9-b075-a63f897f1c57.png',
    no:'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/bf161e22-ca13-436a-8404-8292eed5e470.png',
    
    step: '1',

    buttonText:"",
    showPrize: false,
    prizeImg: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/634b4832-640f-47f2-a309-514673811de0.png',

    showChangeButtonText: false,
    gift_id: '4c9fd296cd89426f84ec9acd359a6441',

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
      that.isExistRecord();
    });
  },

    /**
   * api
   * 1. 判断是否存在记录 isExistRecord
   * 2. 新增记录 addRecord
   */
    isExistRecord() {
      let that = this;
      let params = {
        openid: that.store.data.openid
      }
      mrzzapi.qixi.isExistRecord(params).then(res => {
        if (res.code == 200) {
          if (res.data) {
            // 查看记录详情
          that.sendGift(that.data.gift_id);

            that.recordDetail()
          } else {
            wx.navigateTo({
              url: '/packagePerson/pages/qixi/index',
            })
          }
        } else {
          wx.navigateTo({
            url: '/packagePerson/pages/qixi/index',
          })
        }
      })
    },
    recordDetail() {
      let that = this;
      let params = {
        openid: that.store.data.openid
      }
      mrzzapi.qixi.getRecord(params).then(res => {
        if (res.code == 200) {
          let _q_text_choose = res.data.q_text_choose
          let _buttonText = ''
          if(_q_text_choose == '1'){
            _buttonText = "爱从来不是博弈，是坚定是坦诚相待"
          }
          if(_q_text_choose == '2'){
            _buttonText = "爱不是控制和索取，是尊重和接纳"
          }
          if(_q_text_choose == '3'){
            _buttonText = "所有温柔付出都有深情回应"
          }
          if(_q_text_choose == '4'){
            _buttonText = "爱并不需要你与众不同"
          }
          if(_q_text_choose == '5'){
            _buttonText = "永远把自己放在第一位"
          }
          that.setData({
            q_one: res.data.q_one,
            q_two: res.data.q_two,
            q_three: res.data.q_three,
            buttonText: _buttonText,
            showPrize: true
          })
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
    this.setData({
      showPrize: true
    })
  },
  onClose() {
    this.setData({
      showPrize: false
    })
  },
  onClickLeft() {
    if (this.data.step == '1') {
      wx.switchTab({
        url: '/pages/home/index',
      });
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
  chooseText(e){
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
  goExchange() {
    wx.navigateTo({
      url: '/pages/coupon/index?tab=gift',
    })
  },
})