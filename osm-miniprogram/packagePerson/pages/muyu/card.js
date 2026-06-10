import create from '../../../utils/create'
import store from '../../../store/index'
import mrzzapi from '../../../apimrzz/mrzzapi'
var pageVisitMixin = require('./behaviors/pageVisitMixin')

const app = getApp()
create.Page(store, pageVisitMixin({

  /**
   * 页面的初始数据
   */
  data: {
    _pageName: 'card',
    cardCur: 1,
    swiperList: [],
    preImageList: [],
    showGiveCard: false,
    id: '',
    inviteOpenid: '',
    cardInfo:{},
    fansInfo:{},
    number:0,
    showBigCard:false,
    bigCardUrl:'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/42c21f9c-4d2d-4373-b116-9ecc6c511864.jpg',
    merge_rewards_number:0,
  },

  closeBigCard(){
    this.setData({
      showBigCard:false
    })
  },

  cardSwiper(e) {
    this.setData({
      cardCur: e.detail.current,
      number:this.data.preImageList[e.detail.current].number
    })
  },

  // 查询游戏配置
  getGameConfig() {
    let that = this;
    mrzzapi.muyu.getGameConfig().then(res => {
      if (res.code == 200) {
        that.setData({
          merge_rewards_number: res.data.merge_rewards_number,
        })
        // 缓存 activity_id 用于埋点
        that._currentActivityId = res.data.id || '';
      }
    })
  },

  // 查询卡片配置
  getCardConfig() {
    let that = this;
    let odata = {
      openid: that.store.data.userInfo.openid
    }
    mrzzapi.muyu.getCardStock(odata).then(res => {
      if (res.code == 200) {
        let swiperList = [];
        res.data.forEach(item => {
          swiperList.push({
            id: item.card_number,
            type: 'image',
            url: item.picture,
            number: item.card_stock,
            card_number: item.card_number,
            name: item.name,
            share_picture: item.share_picture,
          })
        })
        let preImageList = [];
        res.data.forEach(item => {
          preImageList.push({
            src: item.reduced_picture,
            name: item.card_name,
            number: item.card_stock,
            card_number: item.card_number,
          })
        })
        that.setData({
          swiperList: swiperList,
          preImageList: preImageList,
          number:preImageList[0].card_stock
        })
      }
    })
  },

  changeSwiper(e) {
    let that = this;
    let card_number = e.currentTarget.dataset.cardnumber;
    // 改变cardCur
    let swiperList = that.data.swiperList;
    swiperList.forEach((item, index) => {
      if (item.card_number == card_number) {
        that.setData({
          cardCur: index
        })
      }
    }
    )
  },



  // 获取一张卡片
  saveCard() {
    let that = this;
    let odata = {
      openid: that.store.data.userInfo.openid,
      giveOpenid: that.data.inviteOpenid,
      awardedRecordId:that.data.id
    }
    mrzzapi.muyu.giveCardToFriend(odata).then(res => {
      if (res.code == 200) {
        if(res.data == '赠送成功'){
          wx.showToast({
            title: '领取成功',
            icon: 'none',
            duration: 2000
          })
          that.setData({
            showGiveCard: false,
            id: '',
            inviteOpenid: '',
            cardInfo:{},
            fansInfo:{},
          })
          that.getCardConfig();
        }else{
          wx.showToast({
            title: res.data,
            icon: 'none',
            duration: 2000
          })
          that.setData({
            showGiveCard: false,
            id: '',
            inviteOpenid: '',
            cardInfo:{},
            fansInfo:{},
          })
          that.getCardConfig();
        }
 
      }
    })

  },

  // 合成大福卡
  synthesis(){
    let that = this;
    let odata = {
      openid: that.store.data.userInfo.openid,
    }
    mrzzapi.muyu.mergeCard(odata).then(res => {
      if (res.code == 200) {
        if(res.data == '合成成功'){
          
        wx.showToast({
          title: '合成成功',
          icon: 'none',
          duration: 2000
        })
        that.setData({
          showBigCard:true,
        })
        that.getCardConfig();

      }else{
        wx.showToast({
          title: res.data,
          icon: 'none',
          duration: 2000
        })
      
      }
      }
    })
  },

  getGiveCardDetail(){
    let that = this;
    let odata = {
      id:that.data.id
    }
    mrzzapi.muyu.getGiveCardDetail(odata).then(res => {
      if (res.code == 200) {
        that.setData({
          showGiveCard:true,
          cardInfo:res.data.cardInfo,
          fansInfo:res.data.fansInfo,
        })
        // that.saveCard();
      }
    })
  },

  goMuyu(){
    wx.navigateTo({
      url: '/packagePerson/pages/muyu/index',
    })
    return
  },

  goSendLog(){
    var activityId = this._currentActivityId || ''
    wx.navigateTo({
      url: '/packagePerson/pages/muyu/sendLog?activityId=' + activityId,
    })
    return
  },



  onLoad(options) {
    let that = this;
    if(options && options.id && options.inviteOpenid){
      that.setData({
        id:options.id,
        inviteOpenid:options.inviteOpenid
      })
      // 获取卡片详情
      that.getGiveCardDetail()
    }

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
    // 埋点：记录页面访问开始时间
    that._startPageVisit();
    app.checkLogin(function () {
      // 获取卡片配置
      that.getCardConfig();
      that.getGameConfig();
    });
  },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide() {
    this._reportPageVisit();
  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload() {
    this._reportPageVisit();
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function (res) {
    let that = this;
    that.store.data.isTapShare = true;
    var imageUrl = res.target.dataset.img;

    var _path = '/pages/home/index?redirectUrl=' + encodeURIComponent("/packagePerson/pages/muyu/card") + '&id=123&inviteOpenid=' + that.store.data.userInfo.openid + (that.store.data.userInfo.storeId ? '&storeId=' + that.store.data.userInfo.storeId : '');
    var title = '送你一张'+res.target.dataset.name+'~';
    return {
      title: title,
      path: _path,
      imageUrl: imageUrl,
      promise: new Promise((resolve, reject) => {
        let number = res.target.dataset.number;
        if (number == 0 || number == '0' || number < 0 || parseInt(number) < 0) {
          reject()
          wx.showToast({
            title: '该福卡不足~',
            icon: 'none',
            duration: 2000
          })
          return
        }else{
          let odata = {
            giveOpenid : that.store.data.userInfo.openid,
            cardNumber : res.target.dataset.cardnumber,
          }
          mrzzapi.muyu.sendCardToFriend(odata).then(res => {
            if (res.code == 200) {
              _path = '/pages/home/index?redirectUrl=' + encodeURIComponent("/packagePerson/pages/muyu/card") + '&id='+ res.data +'&inviteOpenid=' + that.store.data.userInfo.openid + (that.store.data.userInfo.storeId ? '&storeId=' + that.store.data.userInfo.storeId : '');
              resolve({
                title: title,
                path: _path,
                imageUrl: imageUrl,
              })
            }
          })

        }
      })
    }
  },
}))