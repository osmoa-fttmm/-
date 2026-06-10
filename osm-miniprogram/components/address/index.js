import create from '../../utils/create'
import store from '../../store/index'
import subapi from '../../api/subapi'
import util from '../../utils/util.js'

//获取应用实例
const app = getApp()

create.Component({
  use: [
    'openid',
  ],
  /**
   * 组件的属性列表
   */
  properties: {
    show: {
      type: Boolean,
      value: false,
      observer: function (val){
        this.setData({
          showDiv: val
        })
      }
    },
    activityType: {
      type: String,
      value: '',
      observer: function (val){
        this.setData({
          _activityType: val
        })
      }
    },
    awardedId: {
      type: String,
      value: '',
      observer: function (val){
        this.setData({
          _awardedId: val
        })
      }
    },
    goodsId: {
      type: String,
      value: '',
      observer: function (val){
        this.setData({
          giftId: val
        })
      }
    },
    name: {
      type: String,
      value: ''
    },
    mobile: {
      type: String,
      value: ''
    },
    address: {
      type: String,
      value: ''
    },
    userAddressDetail:{
      type: Array,
      value: [],
      observer: function (val){
        this.setData({
          region: val
        })
      }
    }
  },

  /**
   * 组件的初始数据
   */
  data: {
    showDiv: false,
    _activityType: '',
    _awardedId: '',
    giftId: '',               //商品id
    addOrder: false,          //是否走兑换商品接口
    city: '',
    region: [],
    subKey: true,
    submitKey: true
  },

  pageLifetimes: {
    show() {
      this.setData({
        showDiv: false
      })
    }
  },

  /**
   * 组件的方法列表
   */
  methods: {

    //判断是否已填邮寄地址
    isAddAddress(type, cb){     //type  2 不验证是否填过地址
      let that = this;
      if(type && type == 2){
        that.setData({
          addOrder: true,
        })
        return
      }
      subapi.isAddAddress({
        awardedId: that.data._awardedId,
        openid: that.store.data.openid
      }).then((res)=>{
        if(res.err == 0){
          let len = res.data.list.length;
          if(len > 0){
            app.globalData.receivingMessage = res.data.list[0];
            if(cb){
              cb()
            }else{
              wx.navigateTo({
                url: '/pages/activity/prizeWiped?id=' + that.data._awardedId,
              })
            }
            return
          }
          that.setData({
            showDiv: len > 0 ? false : true,
          })
        }else{
          app.myShowToast(res.msg);
        }
      })
    },

    //选择省市区
    bindRegionChange: function (e) {
      this.setData({
        region: e.detail.value
      })
    },

    //输入姓名
    inputName(e){
      this.setData({
        name: e.detail.value
      })
    },

    //输入手机号
    inputMobile(e){
      this.setData({
        mobile: e.detail.value
      })
    },

    //输入详细地址
    inputAddress(e){
      this.setData({
        address: e.detail.value
      })
    },

    //取消
    clickCancel(){
      this.properties.show = false;
      this.setData({
        showDiv: false,
      })
    },

    //点击提交按钮
    clickSubmit(){
      if(this.data.addOrder){
        this.sureOrder();
      }else{
        this.submit();
      }
    },

    //确认提交
    submit(){
      let that = this;
      if(!that.data.subKey){return};
      if(!that.data.name){
        app.myShowToast('请填写姓名')
        return
      }
      if(!util.vform.isMobile(that.data.mobile)){
        app.myShowToast('请填写有效手机号')
        return
      }
      if(!that.data.region){
        app.myShowToast('请选择省市区')
        return
      }
      if(!that.data.address){
        app.myShowToast('请填写详细地址')
        return
      }
      wx.showLoading({
        title: '提交中',
        mask: true
      })
      that.data.subKey = false;
      let odata = {
        openid: that.store.data.openid,
        activityType: that.data._activityType,
        awardedId: that.data._awardedId,
        consigneeName: that.data.name,
        consigneePhone: that.data.mobile,
        consigneeProvince: that.data.region[0],
        consigneeCity: that.data.region[1],
        consigneeArea: that.data.region[2],
        consigneeAddress: that.data.address
      }
      subapi.addAddress(odata).then((res)=>{
        if(res.err == 0){
          app.myShowToast('提交成功', 'success');
          that.triggerEvent('changeAddressStatus', {});
          if(that.data._activityType == 0){
            app.sendProdDYMessage('',1)
          }
          that.clickCancel();
        }else{
          app.myShowToast(res.msg);
        }
        wx.hideLoading();
        that.data.subKey = true;
        that.data.submitKey = true;
      })
    },

    //兑换商品预约
    sureOrder(){
      let that = this;
      if(!that.data.submitKey){return};
      that.data.submitKey = false;
      let odata = {
        fansId: that.store.data.openid,
        giftId: that.data.giftId,
        exchangeStatus: '1',
      }
      subapi.integral.addExchangeGift(odata).then(function(res){
        if(res.err == 0){
          if(res.data){
            that.data._awardedId = res.data.id;
            that.submit();
          }
        }else{
          app.myShowToast(res.msg);
        }
      })
    },
  }
})
