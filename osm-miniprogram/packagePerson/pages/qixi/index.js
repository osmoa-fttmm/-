import create from '../../../utils/create'
import store from '../../../store/index'
import mrzzapi from '../../../apimrzz/mrzzapi'

const app = getApp()

create.Page(store, {

  use: [
    'isVip',          //是否会员
    'isGuide',        //是否导购
  ],

  /**
   * 页面的初始数据
   */
  data: {
    // step: 1,
    bgImg: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/1b51abfd-e2bd-43a7-9d75-1175298b47ae.png',
    logoImg: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/9a2c20cf-c302-44a0-8eba-b2ee3aa0ffd6.png',
    textImg1: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/94b45118-dae8-47db-9e80-a0510e0e2740.png',
    textImg2: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/7d20744c-9ae0-4b10-9d1d-c1315b7bf321.png',

    // step: 2,  
    bgImg2: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/9a8bc6d2-243c-4ad2-870f-34f8f5105fbe.png',
    textImg3: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/ab5f09da-2ee9-42e3-b695-479ba3f54647.png',
    button1: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/47735f42-9e50-4601-b255-34b0cab2193d.png',
    button2: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/f5820ecc-3926-41f6-8590-b8956a521581.png',

    // step: 3
    bgImg3: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/2ae6ca95-4dc4-4720-8b8f-7ec9b16d89ac.png',
    textImg4: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/8e3798fa-3a5a-4cad-bb68-8bacc2ce1eef.png',

    // step: 4
    bgImg4: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/2d55558e-4cc1-4060-a11d-db46b8e1ae9b.png',
    textImg5: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/cea3f0bd-1814-456e-a7ca-1de8cadd00cb.png',

    step: '1',

    q_one: '1',
    q_two: '1',
    q_three: '1',
    q_text_choose: '1',


    isFinish: false,

    title: '参与情人节互动得好礼',
    imageUrl: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/c1813215-d286-4936-a5bc-6615b557f9c6.png',
  },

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
   * 用户点击右上角分享
   */
  onShareAppMessage() {
    let that = this;
    var _path = '/pages/home/index?redirectUrl=' + encodeURIComponent("/packagePerson/pages/qixi/index") + '&inviteOpenid=' + that.store.data.openid + (that.store.data.userInfo.storeId ? '&storeId=' + that.store.data.userInfo.storeId : '');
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
  isExistRecord() {
    let that = this;
    let params = {
      openid: that.store.data.openid
    }
    mrzzapi.qixi.isExistRecord(params).then(res => {
      if (res.code == 200) {
        if (res.data) {
          // 跳转到结果页
          wx.navigateTo({
            url: '/packagePerson/pages/qixi/result',
          })
        } else {
          that.setData({
            isFinish: false,
            step: '1'
          })
        }
      } else {
        that.setData({
          isFinish: false,
          step: '1'
        })
      }
    })
  },
  addRecord() {
    let that = this;
    let params = {
      openid: that.store.data.openid,
      q_one: that.data.q_one,
      q_two: that.data.q_two,
      q_three: that.data.q_three,
      q_text_choose: that.data.q_text_choose
    }
    mrzzapi.qixi.addRecord(params).then(res => {
      if (res.code == 200) {
        // 跳转到结果页
        wx.navigateTo({
          url: '/packagePerson/pages/qixi/result',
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
  isFansInStoreBH() {
    let that = this;
    let params = {
      openid: that.store.data.openid
    }
    mrzzapi.tmp.isFansInStoreBH(params).then(res => {
      if (res.code == 200) {
        if (res.data) {
          // 百货用户
        } else {
          wx.showModal({
            title: '提示',
            content: '活动仅限百货用户参与',
            showCancel: false,
            success(res) {
              if (res.confirm) {
                wx.switchTab({
                  url: '/pages/home/index'
                });
                return
              }
            }
          })
        }
      }
    })
  },


  /**
   * 页面逻辑函数
   * 1. 切换step changeStep
   */
  changeStep(e) {
    // 这里的step是实际上是nextStep
    if (app.showDialog('百货七夕节活动')) { return };
    if (!this.store.data.isVip) {
      wx.showModal({
        title: '提示',
        content: '尚未成为小程序粉丝，无法参与活动，请先注册',
        showCancel: false,
        success(res) {
          if (res.confirm) {
            wx.switchTab({
              url: '/pages/home/index'
            });
            return
          }
        }
      })
    }
    if (this.store.data.isGuide) {
      wx.showModal({
        title: '提示',
        content: '门店导购无法参与活动',
        showCancel: false,
        success(res) {
          if (res.confirm) {
            wx.switchTab({
              url: '/pages/home/index'
            });
          }
          return
        }
      })
    }
    // 在有门店的情况下，判断门店是否属于百货
    if (this.store.data.userInfo.storeId != null || this.store.data.userInfo.storeId != '') {
      this.isFansInStoreBH();
    }
    // 获取用户信息
    // 如果没有门店，则先绑定到公众号去
    let step = e.currentTarget.dataset.step
    if (step == '2') {
      this.setData({
        step: step
      })
    }
    if (step == '3') {
      // 记录
      this.setData({
        q_one: e.currentTarget.dataset.choose
      })
      this.setData({
        step: step
      })
    }
    if (step == '4') {
      // 记录
      this.setData({
        q_two: e.currentTarget.dataset.choose
      })
      this.setData({
        step: step
      })
    }
    if (step == '5') {
      // 记录
      this.setData({
        q_three: e.currentTarget.dataset.choose
      })
      // 直接跳转到结果页
      // 1.爱从来不是博弈，是坚定是坦诚相待，
      // 2.爱不是控制和索取，是尊重和接纳，
      // 3.所有温柔付出都有深情回应，
      // 4.爱并不需要你与众不同，
      // 5.永远把自己放在第一位
      // 从1-5随机一个数字
      let q_text_choose = Math.floor(Math.random() * 5) + 1;
      this.setData({
        q_text_choose: q_text_choose
      })
      // 新增记录
      this.addRecord();
    }
  },

  onClickLeft() {
    if (this.data.step == '1') {
      wx.navigateBack({
        delta: 1,
        fail: () => {
          console.log('fail')
          wx.switchTab({
            url: '/pages/home/index',
          });
        }
      });
    } else {
      // 转int
      let step = parseInt(this.data.step) - 1;
      this.setData({
        step: step.toString()
      })
    }
  }

})