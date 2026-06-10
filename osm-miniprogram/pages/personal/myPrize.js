import create from '../../utils/create'
import store from '../../store/index'
import subapi from '../../api/subapi'
const moment = require('../../utils/moment.min.js');
import Dialog from '../../miniprogram_npm/@vant/weapp/dialog/dialog.js';
import Toast from '../../miniprogram_npm/@vant/weapp/toast/toast.js';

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
    'userInfo',       //个人信息
    'inviteOpenid',   //邀请人openid
    'openid',
    'unReadNum'
  ],

  /**
   * 页面的初始数据
   */
  data: {
    pageTitle: '我的奖品',
    currpage: 1,
    pagesize: 15,
    allPages: 1,
    isLoaded: false,
    showMore: false,    //显示底部加载提示
    noMore: false,      //没有更多
    lists: [],
    giftId: '',         //中奖列表id
    showStore: false,   //确认门店浮层
    subkey: true,       //确认门店开关
    pindex: '',         //当前点击商品所属页
    index: '',          //当前点击商品下标
    tabIdx: '',
    scrollTop: 0,
    isFillInAddress: false,         //是否需要填地址
    activityType: '',               //活动类型
    awardedId: '',                  //记录id
    awardedRecordStatusText: '',    //记录状态
  },
  
  //获取中奖记录
  getPrizesList(){
    let that = this;
    let odata = {
      currpage: that.data.currpage,
      pagesize: that.data.pagesize,
      openid: that.store.data.openid
    };
    if(that.data.tabIdx || that.data.tabIdx === 0){odata.type = that.data.tabIdx}
    subapi.activitys.getPrizesList(odata).then(function(res){
      if(res.err == 0){
        that.data.allPages = res.data.pages;
        let arr = [];
        if(res.data.list.length > 0){
          for(let i=0;i<res.data.list.length;i++){
            arr.push({
              id: res.data.list[i].id,
              type: res.data.list[i].type,
              giftType: res.data.list[i].giftType,
              prizeImg: res.data.list[i].coverImage,
              prizeName: res.data.list[i].prizeName,
              status: res.data.list[i].status,
              time: moment(res.data.list[i].createAt).format('YYYY-MM-DD HH:mm'),
              storeId: res.data.list[i].fansStoreId,
              isGet: res.data.list[i].isGet,
              pindex: that.data.currpage,
              goodsExpTime: res.data.list[i].goodsExpirationTime || '',
              isExpiration: res.data.list[i].isExpiration,
              isFillInAddress: res.data.list[i].isFillInAddress == '1' ? true : false,
              awardedRecordStatusText: res.data.list[i].goodsExpirationTime !=null && res.data.list[i].goodsExpirationTime >= moment(new Date()).valueOf() ? '已过期' : res.data.list[i].awardedRecordStatusText ? res.data.list[i].awardedRecordStatusText  : '待核銷',
            })
          }
        }
        that.setData({
          ['lists[' + (that.data.currpage - 1) + ']']: arr,
          isLoaded: true,
          showMore: false
        })
      }else{
        app.myShowToast(res.msg);
      }
    })
  },

  //切换类型
  clickTab(e){
    this.data.currpage = 1;
    this.setData({
      lists: [],
      scrollTop: 0,
      isLoaded: false,
      noMore: false,
      tabIdx: e.target.dataset.idx
    })
    this.getPrizesList()
  },

  //分页加载
  getMore(){
    if (!this.data.isLoaded) { return };
    if (this.data.currpage >= this.data.allPages) {
      this.setData({
        showMore: true,
        noMore: true
      })
    } else {
      this.setData({
        isLoaded: false,
        showMore: true,
        noMore: false,
      })
      this.data.currpage++;
      this.getPrizesList();
    }
  },

  //跳转
  clickLi(e){
    let that = this;
    if(e.target.dataset.id){
      if(e.target.dataset.gifttype == 2){return}
      let _endTime = e.target.dataset.goodsexptime ? moment(e.target.dataset.goodsexptime).valueOf() : '';
      if(e.target.dataset.isexp == 1 || (_endTime && _endTime < moment(new Date()).valueOf())){
        app.myShowToast('活动商品领取时间截止到'+ e.target.dataset.goodsexptime + '，已过期！');
        return
      }
      if(e.target.dataset.address){
        that.setData({
          awardedId: e.target.dataset.id,
          activityType: e.target.dataset.type,
        })
        that.selectComponent('#addressForm').isAddAddress();
        return
      }
      if(e.target.dataset.type >= 3 && e.target.dataset.isget != 1 && (e.target.dataset.storeid || that.store.data.userInfo.csStore)){
        that.setData({
          giftId: e.target.dataset.id,
          storeId: e.target.dataset.storeid || that.store.data.userInfo.storeId,
          showStore: true
        })
        that.data.pindex = e.target.dataset.pindex;
        that.data.index = e.target.dataset.index;
        return
      }
      if((e.target.dataset.type >= 3 || e.target.dataset.gifttype == 1) && (!that.store.data.userInfo.csStore || !e.target.dataset.storeid)){
        Dialog.confirm({
          title: '',
          message: '您还未绑定门店，为了保证顺利领取奖品，请先绑定线下门店',
          confirmButtonText: '去绑定',
          cancelButtonText: '暂不绑定',
        }).then(() => {
          wx.navigateTo({
            url: '/pages/fans/stores?prizeLogId=' + e.target.dataset.id + '&fromType=3',
          })
        }).catch(() => {

        })
        return;
      }
      wx.navigateTo({
        url: '/pages/activity/prizeWiped?id=' + e.target.dataset.id,
      })
    }
  },

  //确认门店
  sureStore(){
    let that = this;
    if(!that.data.subkey){return}
    let odata = {
      id: that.data.giftId,
      fansStoreId: that.data.storeId,
      isGet: 1
    };
    that.data.subkey = false;
    subapi.activitys.updateAwarded(odata).then(function(res){
      if(res.err == 0){
        that.setData({
          ['lists[' + (that.data.pindex - 1) + ']['+that.data.index+'].isGet']: 1,
          ['lists[' + (that.data.pindex - 1) + ']['+that.data.index+'].storeId']: that.data.storeId,
          showStore: false
        })
        Toast({message:'门店确认成功！',forbidClick: true})
        setTimeout(function(){
          wx.navigateTo({
            url: '/pages/activity/prizeWiped?id=' + that.data.giftId,
          })
        },1000)
      }else{
        app.myShowToast(res.msg);
      }
      that.data.subkey = true;
    })
  },

  //关闭浮层
  closeLayer(){
    this.setData({
      showStore: false
    })
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    let that = this;
    that.setData({
      tabIdx: (options && options.tabidx) || ''
    })
    app.checkLogin(function () {
      that.getPrizesList();
    });
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow: function () {
    let that = this;
    if (that.store.data.nowChangeId) {
      for (let i = 0; i < that.data.lists.length; i++) {
        for (let j = 0; j < that.data.lists[i].length; j++) {
          if (that.data.lists[i][j].id == that.store.data.nowChangeId) {
            that.setData({
              ['lists[' + i + '][' + j + '].status']: '2'
            })
          }
        }
      }
    }
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function () {

  }
})