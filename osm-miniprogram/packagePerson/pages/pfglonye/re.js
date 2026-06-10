import create from '../../../utils/create'
import store from '../../../store/index'
import mrzzapi from '../../../apimrzz/mrzzapi'
const exchangeGiftsApi = require('../../../apimrzz/modules/exchangeGifts')
const app = getApp()

create.Page(store, {

  use: [
    'screenHeight',
    'topLift',
    'bottomLift',     //底部需要提升高度
    'isBan',          //是否封禁
    'isVip',          //是否会员
    'isLogin',        //成功获取个人信息
    'userInfo',       //个人信息
    'userIdentity',   //用户身份
    'isGuide',        //是否导购
    'inviteOpenid',   //邀请人openid
    'openid',
    'deviceModel',     //设备型号
    'isTapShare',
  ],

  /**
   * 页面的初始数据
   */
  data: {
    // 页面数据
    isLoading: true,  //加载中
    isDownloadAc: false,  //下载活动数据成功
    userAcInfo: {},  //抽奖记录详情
    isLoading: true,

    // 活动是否开始
    isStart: true,
    // 活动是否结束
    isEnd: true,

    // 是否有库存
    isHaveInventory: false,

    isHaveRecord: false,  //是否有抽奖记录

    // 是否已经领取
    mode: '1',  //1 未开红包 2 已开红包

    // 轮次
    round: '1',
    // 开奖时间
    openTime: '2025-01-25 18:00:00',
    // 结束时间
    endTime: '2025-02-28 23:59:59',

    image1: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/pfglonye/re/1.png",
    image2: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/pfglonye/re/2.png",
    image3: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/pfglonye/re/3.png",
    image4: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/pfglonye/re/4.png",
    shareicon: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/pfglonye/re/shareicon.png",

    subKey: false,


  },

  getAcRecordDetail() {
    let that = this;
    let sheaves_id = '1';
    // 如果当前时间小于2025-01-29 12:00:00，则轮次为1
    let now = new Date();
    let juddgeTime = new Date('2025-01-29 12:00:00');
    if (now.getTime() < juddgeTime.getTime()) {
      sheaves_id = '1';
    }
    // 如果当前时间大于2025-01-29 12:00:00，则轮次为2
    else {
      sheaves_id = '2';
    }
    let data = {
      openid: that.store.data.openid,
      sheaves_id: sheaves_id
    }
    mrzzapi.pfglonyeActivity.getReDetail(data).then(res => {
      if (res.code == 200) {
        if (res.data == false) {
          that.setData({
            isLoading: false,
            isDownloadAc: false,
            round: res.data.round,
            openTime: res.data.openTime,
          })
        } else {
          that.setData({
            isLoading: false,
            isDownloadAc: true,
            userAcInfo: res.data,
            round: res.data.round,
            openTime: res.data.openTime,
          }, () => {
            that.checkMode();
          })
        }
      } else {
        that.setData({
          isLoading: false,
          isDownloadAc: false,
          round: '1',
          openTime: '2025-01-28 18:00:00',
        })
      }
    })

  },

  checkMode() {
    let that = this;
    if (that.data.userAcInfo.status == 'Init') {
      that.setData({
        isHaveRecord: false,
        mode: "1",
      })
    } else {
      that.setData({
        isHaveRecord: true,
        mode: "2",
      })
    }
  },


  openRedPacket() {
    let that = this;
    if (that.data.subKey) {
      console.log('重复提交');
      return;
    }

    // 防抖
    that.setData({
      subKey: true
    })

    // 判断是否有抽奖记录了
    if (that.data.isHaveRecord) {
      console.log('已经抽过了');
      // 获取当前用户的记录详情
      that.getRecordDetail();
      return;
    }

    // 判断活动是否开始
    let now = new Date();
    let openTime = new Date(that.data.openTime);
    if (now.getTime() < openTime.getTime()) {
      app.myShowToast('未开始');
      console.log('未开始');
      return;
    }

    // 判断活动是否结束
    let endTime = new Date(that.data.endTime);
    if (now.getTime() >= endTime.getTime()) {
      app.myShowToast('已结束');
      console.log('已结束');
      return;
    }


    // 判断是否还有库存
    let odata = {}
    odata.sheaves_id = that.data.round
    mrzzapi.pfglonyeActivity.isHaveInventory(odata).then(res => {
      if (res.code == 200) {
        if (res.data) {
          console.log('有库存');
          that.setData({
            subKey: false,
            isHaveInventory: true
          })
          // 获得一个抽奖结果
          that.doLottery();
        } else {
          console.log('无库存');
          that.setData({
            subKey: false,
            isHaveInventory: false
          })
        }
      } else {
        app.myShowToast("请稍后再试");
        that.setData({
          subKey: false
        })
      }
    })

  },

  doLottery() {
    let that = this;
    let data = {
      id: that.data.userAcInfo.id,
      sheaves_id: that.data.round
    }
    mrzzapi.pfglonyeActivity.updateRe(data).then(res => {
      if (res.code == 200) {
        // 发放奖品
        that.sendGift(res.data.gift_id);
      }
    })
  },

  sendGift(giftId) {
    let that = this;
    exchangeGiftsApi.addExchangeGifts(that.store.data.openid, giftId).then(res => {
      if (res.code === 1) {
        that.setData({
          mode: '2',
        })
        // 更新奖品记录
        let data = {
          id: that.data.userAcInfo.id,
          exchange_id: res.data.id
        }
        mrzzapi.pfglonyeActivity.updateSendRe(data).then(res => {
          if (res.code == 200) {
            that.setData({
              userAcInfo: res.data
            })
          }
        })
      } else {
        app.myShowToast(res.msg || '领取失败，请重试')
      }
    }).catch(() => {
      app.myShowToast('网络异常，请稍后再试')
    })
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {
    let that = this;
    app.checkLogin(function () {
      if (app.showDialog('百货除夕活动-红包')) { return };
 
      that.getAcRecordDetail();
    });
  },

  // 跳转核销页面
  toVerification() {
    let that = this;
    wx.navigateTo({
      url: '/pages/integral/changeDetail?id=' + that.data.userAcInfo.exchange_id,
    })
  },
  backPage() {
    wx.navigateBack({
      delta: 1,
      fail: () => {
        wx.switchTab({
          url: '/pages/home/index',
        });
      }
    });
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {
    let that = this;
    let _path = '/pages/home/index?redirectUrl=' + encodeURIComponent("/pages/home/detail") + '&id=8fb2a6af9bf44147a813eacdc547b06f&inviteOpenid=' + that.store.data.openid + (that.store.data.userInfo.storeId ? '&storeId=' + that.store.data.userInfo.storeId : '');
    let _title = '绮梦绽年抽红包';
    let _imageUrl = 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/pfglonye/re/share.jpg';
    return {
      title: _title,
      path: _path,
      imageUrl: _imageUrl
    }
  }
})