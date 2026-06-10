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
    isWhite: false,
    isGet: false,
    log_id: "",
    id: "",
    transferLogInfo: {},
    isFind: false,
    gift_id: "",
    isMe:false
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    let that = this;
    if (options && options.id) {
      that.setData({
        id: options.id
      })

    }
  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onShow() {
    let that = this;
    app.checkLogin(function () {
      if (app.showDialog('百货240821-礼品转赠')) { return };
      that.getRecordCheck();

      that.logDetail()

    });
  },

  getRecordCheck() {
    let that = this;
    let params = {
      phone: that.store.data.userInfo.phone,
      openid: that.store.data.openid
    }
    mrzzapi.transfer.getRecordCheck(params).then(res => {

      if (res.code == 201 && res.data == "白名单用户") {
        that.setData({
          isWhite: true
        })
      }
      if (res.code == 201 && res.data == "已领取") {
        that.setData({
          isGet: true
        })
      }
    })
  },

  logDetail() {
    let that = this;
    let params = {
      id: that.data.id
    }
    mrzzapi.transfer.logDetail(params).then(res => {
      if (res.code == 200) {
        that.setData({
          isFind: true,
          transferLogInfo: res.data,
          log_id:res.data.id,
          isMe:that.store.data.userInfo.phone == res.data.phone ? true : false,
          gift_id: res.data.activity_id
        })
        if (res.data.activity_id == '36177e78bcaf44fca1ef46f4d3dd190f') {
          that.addTag()
        }
      }
    })
  },

  getRecord(){
    let that = this;
    let params = {
      openid: that.store.data.openid,
      phone: that.store.data.userInfo.phone,
      id: that.data.transferLogInfo.id,
      from_id: that.data.transferLogInfo.from_id,
      activity_id: that.data.gift_id
    }
    mrzzapi.transfer.getRecord(params).then(res => {
      if (res.code == 200) {
        app.myShowToast("成功收下，前往券包查看")
        that.logDetail()
      }
      if (res.code == 201) {
        app.myShowToast(res.data)
      }
    })
  },
  addTag(){
    let that = this;
    let params = {
      openid: that.store.data.openid
    }
    mrzzapi.transfer.addTag(params).then(res => {

    })
  },
  goVer() {
    wx.navigateTo({
      url: '/pages/coupon/index?tab=gift',
    })
  },
  goTransferIndex() {
    wx.navigateTo({
      url: '/packagePerson/pages/transfer/index?gift_id=' + this.data.gift_id,
    })
  },
})