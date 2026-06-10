import create from '../../../../utils/create'
import store from '../../../../store/index'
import subapi from '../../../../api/subapi'
const moment = require('../../../../utils/moment.min.js');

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
    'siteResources',
    'deviceModel',     //设备型号
  ],
  /**
   * 页面的初始数据
   */
  data: {
    pageTitle: '盲盒抽取记录',
    showDiv: false,                //显示页面
    currpage: 1,                   //当前页
    pagesize: 10,                  //每页条数
    allpages: 1,
    tabIdx: 0,                     //tab切换
    list: [],                      //记录列表
    timeData: {},                  //倒计时数据
    recordId: '',                  //记录id
    getKey: true,                  //获取数据开关
    pindex: 0,                     //点击的记录是第几页
    index: 0,                      //点击的记录下标
    activityId: '',                //活动id
    isLoaded: false,               //商品列表请求完
    showMore: true,                //显示加载提示
    noMore: false,                 //没有更多
    isFillInAddress: false,         //是否需要填地址
  },

  //获取记录列表
  getRecordList(){
    let that = this;
    if(!that.data.getKey){return}
    let odata = {
      currpage: that.data.currpage,
      pagesize: that.data.pagesize,
      activityId: that.data.activityId,
      openid: that.store.data.openid,
      type: 5
    };
    if(that.data.tabIdx > 0){odata.status = that.data.tabIdx};
    that.data.getKey = false;
    subapi.activitys.getPrizesList(odata).then(function(res){
      if(res.err == 0){
        let arr = [];
        that.data.allpages = res.data.pages;
        if(res.data.list.length > 0){
          for(let i=0;i<res.data.list.length;i++){
            arr.push({
              id: res.data.list[i].id,
              type: res.data.list[i].giftType,
              activityId: res.data.list[i].activityId,
              currpage: that.data.currpage,
              img: res.data.list[i].coverImage || res.data.list[i].picture,
              title: res.data.list[i].prizeName,
              intros: res.data.list[i].productIntro,
              oldPrice: res.data.list[i].price,
              cutPrice: res.data.list[i].disPrice,
              status: res.data.list[i].status,
              isGet: res.data.list[i].isGet,
              goodsExpTime: res.data.list[i].goodsExpirationTime || '',
              isExpiration: res.data.list[i].isExpiration,
              isFillInAddress: res.data.list[i].isFillInAddress == '1' ? true : false,
              mailAddress: res.data.list[i].mailAddress == '1' ? true : false
            })
          }
        }
        that.setData({
          ['list['+(that.data.currpage-1)+']']: arr,
          isLoaded: true,
          showDiv: true,
          showMore: false
        })
      }else{
        app.myShowToast(res.msg);
      }
      that.data.getKey = true;
    })
  },

  //切换tab
  tabChange(e){
    if(e.target.dataset.status){
      this.data.currpage = 1;
      this.setData({
        isLoaded: false,
        showMore: true,
        noMore: false,
        list: [],
        tabIdx: e.target.dataset.status
      })
      this.getRecordList();
    }
  },

  //点击记录
  clickItem(e){
    if(e.currentTarget.dataset.type == 2){return}
    let _endTime = e.currentTarget.dataset.goodsexptime ? moment(e.currentTarget.dataset.goodsexptime).valueOf() : '';
    if(e.currentTarget.dataset.isexp == 1 || (_endTime && _endTime < moment(new Date()).valueOf())){
      app.myShowToast('活动商品领取时间截止到'+ e.currentTarget.dataset.goodsexptime + '，已过期！');
      return
    }
    this.setData({
      recordId: e.currentTarget.dataset.recordid,
      pindex: e.currentTarget.dataset.pindex - 1,
      index: e.currentTarget.dataset.index
    })
    if(this.data.tabIdx != 2){
      if(e.currentTarget.dataset.address){
        this.selectComponent('#addressForm').isAddAddress(1,function(){
          wx.navigateTo({
            url: '/saleAct/pages/blindBox/orderDetail/index?id='+ e.currentTarget.dataset.recordid,
          })
        });
        return
      }
      if(!this.store.data.userInfo.csStore || !this.store.data.userInfo.storeId){
        wx.navigateTo({
          url: '/pages/fans/stores?prizeLogId=' + e.currentTarget.dataset.recordid + '&fromType=4',
        })
        return
      }
      if(e.currentTarget.dataset.isget == 0 ){
        this.store.data.showStore = true;
        return
      }
    }
    wx.navigateTo({
      url: '/saleAct/pages/blindBox/orderDetail/index?id='+ e.currentTarget.dataset.recordid,
    })
  },

  //改变当前点击记录状态
  changeListStatus(){
    this.setData({
      ['list['+this.data.pindex+']['+this.data.index+'].isGet']: 1,
    })
  },
  
  //填完地址后实时改变页面状态
  changeAddressStatus(){
    this.setData({
      ['list['+this.data.pindex+']['+this.data.index+'].mailAddress']: true,
    })
  },

  //加载更多
  getMore() {
    if (!this.data.isLoaded) { return };
    if (this.data.currpage >= this.data.allpages) {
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
      this.getRecordList();
    }
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    let that = this;
    that.data.activityId = options.activityId;
    that.setData({
      tabIdx: options.index ? options.index : that.data.tabIdx
    })
    app.checkLogin(function(){
      that.getRecordList();
    })
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow: function () {
    for(let i=0;i<this.data.list.length;i++){
      for(let j=0;j<this.data.list[i].length;j++){
        if(this.data.list[i][j].prizeId == this.store.data.verificationId){
          this.setData({
            ['list['+(this.data.list[i][j].currpage-1)+']['+j+'].status']: 2,
          })
        }
      }
    }
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function (res) {
    
  }
})