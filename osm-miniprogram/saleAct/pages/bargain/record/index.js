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
    pageTitle: '我的砍价记录',
    showDiv: false,                //显示页面
    currpage: 1,
    pagesize: 10,
    allpages: 1,
    tabIdx: 0,                     //tab切换
    list: [],
    isLoaded: false,               //数据请求完成
    showMore: false,               //显示底部加载提示
    noMore: false,                 //没有更多
    timeData: {},                  //倒计时数据
    recordId: '',                  //记录id
    getKey: true,                  //获取数据开关
    pindex: 0,                     //点击的记录是第几页
    index: 0,                      //点击的记录下标
    activityId: '',
    showActFinish: false,
    isFillInAddress: false,         //是否需要填地址
    awardedId: '',                  //记录id
  },

  //获取记录列表
  getRecordList(){
    let that = this;
    if(!that.data.getKey){return}
    let odata = {
      currpage: that.data.currpage,
      pagesize: that.data.pagesize,
      status: parseInt(that.data.tabIdx),
      openid: that.store.data.openid,
      activityId: that.data.activityId
    };
    that.data.getKey = false;
    subapi.bargains.getBarginList(odata).then(function(res){
      if(res.err == 0){
        let arr = [];
        that.data.allpages = res.data.pages;
        if(res.data.list.length > 0){
          for(let i=0;i<res.data.list.length;i++){
            arr.push({
              id: res.data.list[i].id,
              awardedId: res.data.list[i].awardedRecord ? res.data.list[i].awardedRecord.id : '',
              activityId: res.data.list[i].activityId,
              currpage: that.data.currpage,
              haggleId: res.data.list[i].haggleId,
              img: res.data.list[i].productBase.productPicture || res.data.list[i].productBase.productCover,
              title: res.data.list[i].productBase.productName,
              intros: res.data.list[i].productBase.productIntro,
              oldPrice: res.data.list[i].productHaggle.price,
              cutPrice: res.data.list[i].productHaggle.disPrice,
              endTime: moment(res.data.list[i].activity.endTime).valueOf(),
              status: res.data.list[i].status,
              isGet: res.data.list[i].isGet,
              isVerification: res.data.list[i].isVerification,
              isFillInAddress: res.data.list[i].isFillInAddress == '1' ? true : false,
              mailAddress: res.data.list[i].mailAddress == '1' ? true : false
            })
          }
        }
        that.setData({
          isLoaded: true,
          ['list['+(that.data.currpage-1)+']']: arr,
          showDiv: true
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

  //点击按钮
  clickBtn(e){
    let that = this;
    if(!that.store.data.userInfo.csStore || !that.store.data.userInfo.storeId){
      wx.navigateTo({
        url: '/pages/fans/stores?prizeLogId=' + e.currentTarget.dataset.recordid + '&fromType=4',
      })
      return
    }
    if(e.currentTarget.dataset.status == 0){
      //填写地址
      if(e.currentTarget.dataset.address){
        that.setData({
          awardedId: e.currentTarget.dataset.awardedid,
        })
        that.selectComponent('#addressForm').isAddAddress(1,function(){
          that.goLink(e.currentTarget.dataset)
        });
        return
      }
      that.setData({
        recordId: e.currentTarget.dataset.recordid,
        pindex: e.currentTarget.dataset.pindex - 1,
        index: e.currentTarget.dataset.index
      })
      that.store.data.showStore = true;
      return
    }
    that.goLink(e.currentTarget.dataset)
  },
  goLink(datas){
    if(this.data.tabIdx == 2){
      wx.navigateTo({
        url: '/saleAct/pages/bargain/recordDetail/index?openid='+ this.store.data.openid +'&activityId='+this.data.activityId +'&prodId='+ datas.prodid,
      })
    }else{
      wx.navigateTo({
        url: '/saleAct/pages/bargain/detail/index?id='+ datas.recordid
      })
    }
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

  //活动结束
  actFinish(){
    if(this.data.showActFinish){return}
    app.showActStopMsg('活动结束了呢，请查看其他活动吧！');
    this.data.showActFinish = true
    return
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
        if(this.data.list[i][j].haggleId == this.store.data.verificationId){
          this.setData({
            ['list['+(this.data.list[i][j].currpage-1)+']['+j+'].isVerification']: 1,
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