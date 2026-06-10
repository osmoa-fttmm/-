import create from '../../../../utils/create'
import store from '../../../../store/index'
import subapi from '../../../../api/subapi'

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
    pageTitle: '我的拼团记录',
    showDiv: false,
    status: 1,
    activityId: '',        //活动id
    prodId: '',            //商品id
    prodInfos: {},         //商品信息
    storeInfos: {},         //门店信息
    isFillInAddress: false,  //是否需要填写地址
    receivingMessage: '',    //填写的地址信息
    expressCompany: '',     //快递公司
    expressOrder: '',       //快递单号
    timers: null
  },

  //获取详情
  getDetails(){
    let that = this;
    let odata ={
      openid: that.store.data.openid,
      activityId: that.data.activityId,
      prizeId: that.data.prodId
    };
    subapi.collages.collageLogDetail(odata).then(function(res){
      if(res.err == 0){
        that.setData({
          status: res.data.status,
          isFillInAddress: res.data.isFillInAddress == 1 ? true : false,
          receivingMessage: app.globalData.receivingMessage,
          expressCompany: res.data.expressCompany || '',
          expressOrder: res.data.expressOrder || ' ',
          prodInfos: {
            id: res.data.id,
            img: res.data.collageRecord.coverImage || res.data.collageRecord.picture,
            title: res.data.collageRecord.prizeName,
            intros: res.data.collageRecord.productIntro,
            oldPrice: res.data.collageRecord.price,
            price: res.data.collageRecord.disPrice,
          },
          storeInfos: {
            orderStore: res.data.store ? res.data.store.name : '',
            storeAddress: res.data.store ? res.data.store.address : '',
            qrCode: res.data.qrCode ? 'data:image/png;base64,' + res.data.qrCode.replace(/[\r\n]/g, "") : '',
          },
          showDiv: true
        })
        that.data.verificationId = res.data.prizeId;
        clearTimeout(that.data.timers);
        if (!that.data.isFillInAddress && !that.store.data.isGuide && that.data.status == '1') {
          that.getExchangeStatus(res.data.id);
        }
      }else{
        app.myShowToast(res.msg);
      }
    })
  },

  //获取核销状态
  getExchangeStatus(id){
    let that = this;
    subapi.activitys.getPrizeStatus({id:id}).then(function(res){
      if(res.err == 0){
        if(res.data == '1'){
          that.data.timers = setTimeout(function(){
            that.getExchangeStatus(id)
          },1000)
        } else if (res.data == '2'){
          clearTimeout(that.data.timers);
          that.setData({
            status: res.data
          })
          that.store.data.verificationId = that.data.verificationId;
        }
      }
    })
  },

  //点击复制文本
  copyText(e){
    app.copyText(e.currentTarget.dataset.id)
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow: function () {
    let that = this;
    let pages = getCurrentPages();
    let currPage = pages[pages.length - 1];
    that.data.activityId = currPage.options.activityId;
    that.data.prodId = currPage.options.prodId;
    app.checkLogin(function(){
      that.getDetails();
    })
  },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide: function () {
    this.data.timers && clearTimeout(this.data.timers);
  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload: function () {
    this.data.timers && clearTimeout(this.data.timers);
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function () {

  }
})