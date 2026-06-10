import create from '../../../../utils/create'
import store from '../../../../store/index'
import subapi from '../../../../api/subapi'
const moment = require('../../../../utils/moment.min.js');
import Dialog from '../../../../miniprogram_npm/@vant/weapp/dialog/dialog.js';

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
    pageTitle: '我的拼团',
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
    endKey: true,                  //结束拼团开关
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
      joinOpenid: that.store.data.openid,
      activityId: that.data.activityId
    };
    that.data.getKey = false;
    subapi.collages.goCollageLogs(odata).then(function(res){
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
              collageOpenId: res.data.list[i].openid,
              img: res.data.list[i].productBase.productCover || res.data.list[i].productBase.productPicture,
              title: res.data.list[i].productBase.productName,
              intros: res.data.list[i].productBase.productIntro,
              oldPrice: res.data.list[i].price,
              cutPrice: res.data.list[i].disPrice,
              endTime: res.data.list[i].activity ? moment(res.data.list[i].activity.endTime).valueOf() : '',
              status: res.data.list[i].status,
              isGet: res.data.list[i].isGet,
              isVerification: res.data.list[i].isVerification,
              groupRuleList: res.data.list[i].groupRuleList,
              collageRecordList: res.data.list[i].collageRecordList,
              goodsExpTime: res.data.list[i].goodsExpirationTime || '',
              isExpiration: res.data.list[i].isExpiration,
              isFillInAddress: res.data.list[i].isFillInAddress == '1' ? true : false,
              mailAddress: res.data.list[i].mailAddress == '1' ? true : false,
              goodsType: res.data.list[i].goodsType,
              isAdvanceEnd: res.data.list[i].isAdvanceEnd,
              endCollageList: res.data.list[i].endCollageList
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

  //点击拼团记录
  clickItem(e){
    let that = this;
    that.setData({
      recordId: e.currentTarget.dataset.recordid,
      pindex: e.currentTarget.dataset.pindex - 1,
      index: e.currentTarget.dataset.index
    })
    let _endTime = e.currentTarget.dataset.goodsexptime ? moment(e.currentTarget.dataset.goodsexptime).valueOf() : '';
    if(e.currentTarget.dataset.isexp == 1 || (_endTime && _endTime < moment(new Date()).valueOf())){
      app.myShowToast('活动商品领取时间截止到'+ e.currentTarget.dataset.goodsexptime + '，已过期！');
      return
    }
    if(that.data.tabIdx != 2 && e.currentTarget.dataset.isend == '1'){ return }
    if(e.target.dataset.clickfrom == 'btn'){                                               //点击按钮
      if(that.data.tabIdx == 2){ 
        //填写地址
        if(e.currentTarget.dataset.address){
          if(e.currentTarget.dataset.awardedid){
            that.setData({
              awardedId: e.currentTarget.dataset.awardedid,
            })
            that.selectComponent('#addressForm').isAddAddress(1,function(){
              wx.navigateTo({
                url: '/saleAct/pages/collage/orderDetail/index?openid='+ that.store.data.openid +'&activityId='+that.data.activityId +'&prodId='+ e.currentTarget.dataset.prodid,
              })
            });
          }
          return
        }
        if(!that.store.data.userInfo.csStore || !that.store.data.userInfo.storeId){
          wx.navigateTo({
            url: '/pages/fans/stores?prizeLogId=' + e.currentTarget.dataset.recordid + '&fromType=4',
          })
          return
        }
        if(e.currentTarget.dataset.status == 0){
          that.store.data.showStore = true;
          return
        }
        wx.navigateTo({
          url: '/saleAct/pages/collage/orderDetail/index?openid='+ that.store.data.openid +'&activityId='+that.data.activityId +'&prodId='+ e.currentTarget.dataset.prodid,
        })
      }else{
        that.endCollage(e.currentTarget.dataset.recordid,e.currentTarget.dataset.lessnum)
      }
    }else{                                                                                 //点击其他位置
      if(e.currentTarget.dataset.collageopenid == that.store.data.openid){      //团长
        wx.navigateTo({
          url: '/saleAct/pages/collage/collageStart/index?id=' + e.currentTarget.dataset.id,
        })
      }else{                                                                    //团员
        wx.navigateTo({
          url: '/saleAct/pages/collage/joins/index?id=' + e.currentTarget.dataset.id + (that.store.data.userInfo.storeId ? '&storeId=' + that.store.data.userInfo.storeId : ''),
        })
      }
    }
  },

  //结束拼团
  endCollage(recordId,lessnum){
    let that = this;
    Dialog.confirm({
      title: '还差'+lessnum+'人即可拼到最低价，确定提前结束？',
      message: '温馨提示：本次拼团奖品将在活动结束或拼团结束后以当前团内人数对应的拼团价格发放',
      confirmButtonText: '继续拼',
      cancelButtonText: '确认结束',
    }).then(() => {
      wx.navigateTo({
        url: '/saleAct/pages/collage/collageStart/index?id=' + recordId
      })
    }).catch(() => {
      if(!that.data.endKey){return};
      let odata = {
        id: recordId,
        joinOpenid: that.store.data.openid, 
        isGet: 0,
        status: 2
      };
      that.data.endKey = false;
      subapi.collages.endCollage(odata).then(function(res){
        if(res.err == 0){
          app.myShowToast('已成功结束拼团');
          if(that.data.list[that.data.pindex][that.data.index].goodsType == 1){
            that.data.list[that.data.pindex].splice(that.data.index,1);
            that.setData({
              ['list['+that.data.pindex+']']: that.data.list[that.data.pindex]
            })
          }else{
            that.getRecordList();
          }
        }else{
          app.myShowToast(res.msg);
        }
        that.data.endKey = true;
      })
    });
  },

  //改变当前点击记录状态
  changeListStatus(){
    this.setData({
      ['list['+this.data.pindex+']['+this.data.index+'].isGet']: 1,
      ['list['+this.data.pindex+']['+this.data.index+'].mailAddress']: true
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