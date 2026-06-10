import create from '../../../utils/create'
import store from '../../../store/index'
import subapi from '../../../api/subapi'
const mrzzapi = require('../../../apimrzz/mrzzapi')
import moment from '../../../utils/moment.min'
import util from '../../../utils/util'
var wxParse = require('../../../wxParse/wxParse.js');
import Dialog from '../../../miniprogram_npm/@vant/weapp/dialog/dialog.js';

//获取应用实例
const app = getApp()

create.Page(store, {
  use: [
    'bottomLift',
    'isBan',          //是否封禁
    'isVip',          //是否会员
    'isLogin',        //成功获取个人信息
    'userInfo',       //个人信息
    'isTapShare',
    'siteResources'
  ],

  /**
   * 页面的初始数据
   */
  data: {
    pageTitle: '填写申请信息',
    type: '',         //预约类型 1 新品  2 护理  
    isFillInAddress: false,  //是否需要填地址
    newProduct: '',   //新品名
    newProductId: '',  //新品id
    userName: '',     //联系人
    userMobile: '',   //手机号
    region: '',       //省市区
    address: '',      //详细地址
    remarks: '',      //备注
    subKey: true,     //提交开关
    inputDisabled: false,  //禁用输入框
    rules: '',        //新品规则
    orderIntegral: '',  //需消耗的珍珠币数
    isShowRemark: false,
    isShowUserMobile:true,
    isShowUserName:true,
    isShowRegion:true,
    isShowAddress:true,
    product_id: '',         //埋点事件属性_商品id
    product_name: '',       //埋点事件属性_商品名
    appointment_time: '',   //埋点事件属性_预约时间
    new_product_id: '',     //埋点事件属性_新品id
    new_product_name: '',   //埋点事件属性_新品名称
    contact_person: '',     //埋点事件属性_联系人
    phone_number: '',       //埋点事件属性_手机号
    province: '',           //埋点事件属性_省
    city: '',               //埋点事件属性_市
    area: '',               //埋点事件属性_区
    address: '',            //埋点事件属性_详细地址
    isShowTmpActive: false, //是否显示临时弹窗 2024-02-26 弹出企业微信弹窗
  },

  openTmp(){
    this.setData({
      isShowTmpActive: true
    })
  },
  closeTmp(){
    this.setData({
      isShowTmpActive: false
    })
    wx.redirectTo({
      url: '/pages/subscribe/newProduct/index?tabIdx=2'
    })
  },

  //获取输入的联系人
  getUserName(e){
    this.setData({
      userName: e.detail.value
    })
  },

  //获取输入的手机号
  getUserMobile(e){
    this.setData({
      userMobile: e.detail.value
    })
  },

  //选择省市区
  bindRegionChange(e){
    this.setData({
      region: e.detail.value[0] + '-' + e.detail.value[1] + '-' + e.detail.value[2]
    })
  },

  //获取输入的详细地址
  getAddress(e){
    this.setData({
      address: e.detail.value
    })
  },

  //获取输入的备注
  getRemarks(e){
    this.setData({
      remarks: e.detail.value
    })
  },

  //点击提交新品预约
  submit(){
    let that = this;
    if(!that.data.subKey){return}
    if(!that.data.userName){
      app.myShowToast('请输入联系人')
      return
    }
    if(!util.vform.isMobile(that.data.userMobile)){
      app.myShowToast('请输入有效手机号')
      return
    }
    if(that.data.isFillInAddress && !that.data.region){
      app.myShowToast('请选择省市区')
      return
    }
    if(that.data.isFillInAddress && !that.data.address){
      app.myShowToast('请填写详细地址')
      return
    }
    that.sureIntegral();
  },

  //确认消费珍珠币
  sureIntegral(){
    let that = this;
    if(that.data.orderIntegral >= 0){
      Dialog.confirm({
        title: '最后一步',
        message: '完成'+(that.data.type == 1 ? '申请' : '预约')+'需要消耗' + that.data.orderIntegral + '珍珠币',
        confirmButtonText: that.data.type == 1 ? '申请' : '预约',
        cancelButtonText: '取消',
      }).then(() => {
        that.submitCheck();
      }).catch(() => {
  
      })
    }else{
      that.submitCheck();
    }
  },

  //提交时判断是否需要填地址
  submitCheck(){
    let that = this;
    if(!that.store.data.userInfo.csStore || !that.store.data.userInfo.storeId){
      Dialog.confirm({
        title: '',
        message: '您还未绑定门店，为了保证顺利领取奖品，请先绑定线下门店',
        confirmButtonText: '去绑定',
        cancelButtonText: '暂不绑定',
      }).then(() => {
        wx.navigateTo({
          url: '/pages/fans/stores?fromType=2',
        })
      }).catch(() => {})
    }else{
      if(that.data.isFillInAddress){
        that.setData({
          showStore: false
        })
        that.sendMessage(function(){ 
          that.data.type == 1 ? that.submitApi() : that.sureSubmitNurse()
        });
      }else{
        that.setData({
          inputDisabled: true,
          showStore: true
        })
      }
    }
  },
  
  //确认门店
  sureStore(){
    let that = this;
    that.setData({
      showStore: false
    })
    that.sendMessage(function(){ 
      that.data.type == 1 ? that.submitApi() : that.sureSubmitNurse()
    });
  },

  //确定提交新品预约
  submitApi(){
    let that = this;
    let odata = {
      fansId: that.store.data.userInfo.openid,
      fansStoreId: that.store.data.userInfo.storeId,
      giftId: that.data.newProductId,
      contactName: that.data.userName,
      contactPhone: that.data.userMobile,
      remark: that.data.remarks,
      type: 2
    };
    if(that.data.isFillInAddress){
      odata.receivingMessage = {
        consigneeName: that.data.userName,
        consigneePhone: that.data.userMobile,
        consigneeProvince: that.data.region.split('-')[0],
        consigneeCity: that.data.region.split('-')[1],
        consigneeArea: that.data.region.split('-')[2],
        consigneeAddress: that.data.address
      }
      // 设置埋点事件属性
      that.setData({
        new_product_id: that.data.newProductId,
        new_product_name: that.data.newProduct,
        contact_person: that.data.userName,
        phone_number: that.data.userMobile,
        province: that.data.region.split('-')[0],
        city: that.data.region.split('-')[1],
        area: that.data.region.split('-')[2],
        address: that.data.address
      })
    }else{
      // 设置埋点事件属性
      that.setData({
        new_product_id: that.data.newProductId,
        new_product_name: that.data.newProduct,
      })
    }
    that.data.subKey = false;

    wx.showLoading({
      title: '提交中',
    })
    subapi.subscribe.addNewOrder(odata).then(function(res){
      if(res.err == 0){
        mrzzapi.exchangeGifts.checkExchangeCount({
          openid: that.store.data.userInfo.openid,
        }).then(res => {
          // 原逻辑无需处理返回值
        }).catch(err => {
          console.error('checkExchangeCount failed', err);
        });

        app.myShowToast('提交申请成功', 'success', function () {
          // 判断新品预约是否为活动新品预约
          // id=c25ed083d675433e9bec55b5a2f40bde
          if(that.data.newProductId == 'c25ed083d675433e9bec55b5a2f40bde'){
            that.openTmp()
          }else{
            wx.redirectTo({
              url: '/pages/subscribe/newProduct/index?tabIdx=2'
            })
          }
        });
        app.addSubscrideStatistics(that.data.newProductId,2);
      }else{
        app.myShowToast(res.msg)
      }
      wx.hideLoading();
      that.data.subKey = true
    })
  },

  //关闭确认门店浮层
  closeLayer(){
    this.setData({
      inputDisabled: false,
      showStore: false
    })
  },

  //订阅消息
  sendMessage(cb){
    let _id = this.data.type == 1 ? 'DfwrwjxllBofGF_sab22hr_bmP5sWh9M3Dr4aPSk7DI' : 'lToNvDjw-ljXe7xNHYo36Mp6WuDXloSbdYoEYopK6Zs';
    let _tmplIds = [_id];
    wx.requestSubscribeMessage({
      tmplIds: _tmplIds,
      complete(res) {
        if(cb){cb()}
      },
      fail(){
        
      }
    })
  },

  //获取预约日期
  getNursingDateList(){
    let that = this;
    subapi.subscribe.getNursingDateList({id:that.data.newProductId}).then(function(res){
      if(res.err == 0){
        let arr = [];
        if(res.data.list.length > 0){
          for(let i=0;i<res.data.list.length;i++){
            arr.push({
              id: res.data.list[i].dateTime,
              text: res.data.list[i].dateTime.split('-')[0] + '年 ' + res.data.list[i].dateTime.split('-')[1] + '月 ' + res.data.list[i].dateTime.split('-')[2] + '日' + (res.data.list[i].surplusNumber <= 0 ? '(已约满)' : ''),
              surplusNumber: res.data.list[i].surplusNumber,
              disabled: res.data.list[i].surplusNumber <= 0 ? true : false
            })
          }
        }
        let flag = true;
        for(let j=0;j<arr.length;j++){
          if(!arr[j].disabled){
            flag = false;
            break;
          }
        }
        that.setData({
          noOrderDate: flag,
          dateList: arr
        })
      }else{
        app.myShowToast(res.msg)
      }
    })
  },

  //获取预约时段
  getOrderHoursList(){
    let that = this;
    subapi.subscribe.getOrderHoursList({
      id: that.data.newProductId,
      dateTime: that.data.orderDate
    }).then(function(res){
      if(res.err == 0){
        let arr = [];
        if(res.data.list.length > 0){
          for(let i=0;i<res.data.list.length;i++){
            arr.push({
              text: (res.data.list[i].hourStartTime.length < 0 ? '0'+res.data.list[i].hourStartTime+':00' : res.data.list[i].hourStartTime+':00') + '-' +　(res.data.list[i].hourEndTime.length < 0 ? '0'+res.data.list[i].hourEndTime+':00' : res.data.list[i].hourEndTime+':00') + (res.data.list[i].reservedNumber >= that.data.hourNumber ? '(已约满)' : ''),
              reservedNumber: res.data.list[i].reservedNumber,
              disabled: ((res.data.list[i].reservedNumber >= that.data.hourNumber) || (that.data.orderDate == moment(new Date()).format('YYYY-MM-DD') && moment(new Date()).format('HH') >= res.data.list[i].hourEndTime)) ? true : false
            })
          }
        }
        let flag = true;
        for(let j=0;j<arr.length;j++){
          if(!arr[j].disabled){
            flag = false;
            break;
          }
        }
        that.setData({
          noOrderTime: flag,
          timeList: arr
        })
      }else{
        app.myShowToast(res.msg)
      }
    })
  },

  //显示选择浮层
  showPopup(e){
    this.setData({
      popupType: e.currentTarget.dataset.type,
      showPopup: true
    })
  },

  //隐藏选择浮层
  closePopup(){
    this.setData({
      showPopup: false
    })
  },

  //确定选项
  pickerConfirm(e){
    switch (this.data.popupType){
      case 'date':
        this.setData({
          orderDate: e.detail.value.id,
          orderDateText: e.detail.value.text
        })
        this.getOrderHoursList();
        break;
      case 'time':
        this.setData({
          orderTime: e.detail.value.text
        })
        break;
    }
    this.setData({
      showPopup: false
    })
  },

  //点击时间框蒙层
  clickMask(){
    app.myShowToast('请先选择预约日期')
  },

  //点击提交护理预约
  submitNurse(){
    let that = this;
    if(!that.data.subKey){return}
    if(!that.data.orderDate){
      app.myShowToast('请选择预约日期')
      return
    }
    if(!that.data.orderTime){
      app.myShowToast('请选择预约时间')
      return
    }
    if(!that.data.userName){
      app.myShowToast('请填写联系人')
      return
    }
    if(!util.vform.isMobile(that.data.userMobile)){
      app.myShowToast('请填写有效手机号')
      return
    }
    that.sureIntegral();
  },

  //确认提交护理预约
  sureSubmitNurse(){
    let that = this;
    let odata = {
      fansId: that.store.data.userInfo.openid,
      fansStoreId: that.store.data.userInfo.storeId,
      giftId: that.data.newProductId,
      contactName: that.data.userName,
      contactPhone: that.data.userMobile,
      bookingDate: that.data.orderDate,
      bookingTimeSlot: that.data.orderTime,
      remark: that.data.remarks,
      type: 3
    }
    // 设置埋点属性
    // 获取当前时间，格式YYYY-MM-DD HH:mm:ss
    let timestamp = Date.parse(new Date());
    timestamp = timestamp / 1000;
    let n = timestamp * 1000;
    let date = new Date(n);
    let Y = date.getFullYear() + '-';
    let M = (date.getMonth() + 1 < 10 ? (date.getMonth() + 1) : date.getMonth() + 1) + '-';
    let D = date.getDate();
    let h = date.getHours();
    if(h == '0'){
      h = '00:';
    }
    let m = date.getMinutes();
    let s = date.getSeconds();
    let _nowTime = Y + M + D + ' ' + h + ':' + m + ':' + s;

    that.setData({
      product_id: that.data.newProductId,
      product_name: that.data.newProduct,
      appointment_time: _nowTime,
    })

    that.data.subKey = false;
    wx.showLoading({
      title: '提交中',
    })
    subapi.subscribe.addNursingOrder(odata).then(function(res){
      if(res.err == 0){


        app.myShowToast('提交预约成功', 'success', function () {
          wx.redirectTo({
            url: '/pages/subscribe/nurse/index?tabIdx=2'
          })
        });
        app.addSubscrideStatistics(that.data.newProductId,4);
      }else{
        app.myShowToast(res.msg)
      }
      wx.hideLoading();
      that.data.subKey = true;
    })
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    let that = this;
    if(options){
      this.setData({
        type: options.type,
        newProduct: options.name,
        newProductId: options.id,
        isFillInAddress: options.isFillInAddress == 1 ? true : false,
        orderIntegral: options.orderIntegral
      })
      this.data.hourNumber = options.hourNumber;
      options.type == 2 && this.getNursingDateList();
      if(app.globalData.subscribeRules){
        this.setData({ rules: app.globalData.subscribeRules });
        wxParse.wxParse('content', 'html', app.globalData.subscribeRules, this, 0);
      }
      let flag = false;
      let arr = that.store.data.siteResources.noShowReamrkId;
      let str = that.data.newProductId;
      for (var i = 0; i < arr.length; i++) {
        if (arr[i] === str) {
            flag = true;
            break;
        }
      }

      if (flag) {
        that.setData({
          isShowRemark : false
        })
      }

      // 百货3月3日新品预约定制
      // 判断活动id
      // if(options.id == 'c9622040f698479ab5a176dd13b377d4'){
      //   that.setData({
      //     isShowAddress : false,
      //     isShowRegion : false,
      //     isShowUserName : false,
      //     isShowUserMobile : false,
      //     userName : '默认地址，中奖后联系客服修改',
      //     userMobile : '13800000000',
      //     region : '北京市-北京市-东城区',
      //     address : '默认地址，中奖后联系客服修改'
      //   })
      // }
    }
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function () {
    
  }
})