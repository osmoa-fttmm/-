import create from '../../../utils/create'
import store from '../../../store/index'
import subapi from '../../../api/subapi'
import mrzzapi from '../../../apimrzz/mrzzapi'
const vm = require('../../../utils/util.js')
const moment = require('../../../utils/moment.min.js')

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
    'isGuide',
    'siteResources'
  ],

  /**
   * 页面的初始数据
   */
  data: {
    pageTitle: '个人资料',
    name:'',                //会员名称
    memberNo:'',            //会员卡号
    storeName:'',           //门店名称
    phone: '',              //手机号
    actualtotalprice: '',   //消费总额
    currentScore: '',       //当前积分
    sexs: ['男','女'],
    sexIndex: 0,
    birthday: '',
    shopes: [],
    shopIndex: 0,
    hobby: '',
    zodiaces: [],
    zodiacIndex: -1,
    stars: [],
    starIndex: -1,
    skinList: [],
    skinIndex: -1,
    email: '',
    showPhone: true,
    mystore: '',
    storeId: '',
    subKey: true,
    storeProvince: '',
    storeCity: '',
    storeArea: '',
    showPiker: true,
    showDiv: false,
    infoId: '',             //用户id
    storeSwitch: false,      //门店修改权限开关
    modified_content: [],    //修改内容
    currentNickNameLength: 0, //当前昵称长度
    currentSignatureLength: 0, //当前签名长度
  },

  // 更新用户门店
  updateStore(){
    let that = this;
    let mystore = that.data.mystore;
    let storeProvince = that.data.storeProvince;
    let storeCity = that.data.storeCity;
    let storeArea = that.data.storeArea;
    let url = "/pages/fans/stores?store="+mystore+"&province="+storeProvince+"&storeCity="+storeCity+"&area="+storeArea;
    // console.log(url)
    // 跳转
    wx.navigateTo({
      url: url
    })
    // "/pages/fans/stores?store={{mystore}}&province={{storeProvince}}&city={{storeCity}}&area={{storeArea}}"
  },

  // 更新用户头像
  updateHead(){
    let that = this;
    let infoId = that.data.infoId;
    let headimgurl = that.store.data.userInfo.headimgurl;
    // 字符串拼接
    let url = "/pages/personal/updateHead?id="+infoId+"&img="+headimgurl;
    // 跳转
    wx.navigateTo({
      url: url
    })

  },

  //获取个人资料
  getMyInfo(){
    let that = this;
    let obj = {}
    obj.phone = that.store.data.userInfo.phone;
    mrzzapi.crm.getMemberDetail(obj).then(function(res){
      if(res.code == 200){

        that.setData({
          name:     res.data.name,
          phone:    res.data.phone,
          memberNo: res.data.memberId,
          birthday: res.data.birthday,
          sexIndex: res.data.gender == '1' ? 0 : 1,
          storeName: res.data.storeInfo.name,
          actualtotalprice: res.data.actualtotalprice == 0 ? '0.00' : res.data.actualtotalprice/100,
          currentScore: res.data.currentScore,
          showDiv:  true
        })
      }else{
        app.myShowToast('获取会员资料失败');
      }
    })
  },

  //输入昵称
  nameInput(e){
    // console.log(e.detail.value)
    this.store.data.userInfo.nickName = e.detail.value
    this.setData({
      currentNickNameLength: e.detail.value.length
    })
    // 如果存在修改内容数组中，就不再添加
    if (this.data.modified_content.indexOf('昵称') == -1)
    {
      this.data.modified_content.push('昵称')
      // 将昵称的长度赋值给当前昵称长度
    }
  },

  //选择性别
  sexChange(e){
    this.setData({
      sexIndex: e.detail.value,
    })
    if (this.data.modified_content.indexOf('性别') == -1)
    {
      this.data.modified_content.push('性别')
    }
  },

  //选择皮肤
  skinChange(e){
    this.setData({
      skinIndex: e.detail.value,
    })
    if (this.data.modified_content.indexOf('皮肤类型') == -1)
    {
      this.data.modified_content.push('皮肤类型')
    }
  },

  //选择生日
  birthdayChange(e){
    this.setData({
      birthday: e.detail.value
    })
    if (this.data.modified_content.indexOf('生日') == -1)
    {
      this.data.modified_content.push('生日')
    }
  },

  //选择店铺
  shopChange(e){
    this.setData({
      shopIndex: e.detail.value
    })
    if (this.data.modified_content.indexOf('绑定店铺') == -1)
    {
      this.data.modified_content.push('绑定店铺')
    }
  },

  //输入爱好
  hobbyInput(e) {
    this.setData({
      hobby: e.detail.value
    });
    if (this.data.modified_content.indexOf('爱好') == -1)
    {
      this.data.modified_content.push('爱好')
    }
  },

  //选择生肖
  zodiacChange(e){
    this.setData({
      zodiacIndex: e.detail.value
    })
    if (this.data.modified_content.indexOf('生肖') == -1)
    {
      this.data.modified_content.push('生肖')
    }
  },

  //选择星座
  starChange(e){
    this.setData({
      starIndex: e.detail.value
    })
    if (this.data.modified_content.indexOf('星座') == -1)
    {
      this.data.modified_content.push('星座')
    }
  },
  
  //输入邮箱
  emailInput(e) {
    this.setData({
      email: e.detail.value
    });
    if (this.data.modified_content.indexOf('邮箱') == -1)
    {
      this.data.modified_content.push('邮箱')
    }
  },

  //输入个人签名
  signInput(e) {
    this.setData({

      signature: e.detail.value,
      currentSignatureLength: e.detail.value.length
    });
    if (this.data.modified_content.indexOf('个人签名') == -1)
    {
      this.data.modified_content.push('个人签名')
    }
  },

  //点击授权获取手机号
  getPhoneNumber(e) {
    var that = this;
    if(that.data.phoneCode){
      that.getMyPhone(e);
    }else{
      wx.login({
        success: res => {
          that.data.phoneCode = res.code;
          that.getMyPhone(e);
        }
      })
    }
  },

  //获取手机号
  getMyPhone(e){
    var that = this;
    var odata = {
      "encryptedData": e.detail.encryptedData,
      "iv": e.detail.iv,
      "code": that.data.phoneCode
    };
    if (e.detail.iv) {
      subapi.personal.getPhone(odata).then(function (res) {
        that.data.phoneCode = '';
        if (res.err == 0) {
          if(!res.data){
            app.myShowToast('新手机号获取失败，请刷新重试或直接提交');
          }
          if (this.data.modified_content.indexOf('手机号') == -1)
          {
            this.data.modified_content.push('手机号')
          }
          that.setData({
            phone: res.data ? res.data : that.data.phone
          })
          that.isGuide(that.data.phone);
        } else {
          app.myShowToast(res.msg);
        }
      })
    }
  },

  //判断是否导购
  isGuide(phone){
    let that = this;
    let odata = {}
    odata.phone = phone;
    subapi.personal.isGuide(odata).then(function (res) {
      if (res.err == 0) {
        if(res.data){
          that.store.data.isGuide = res.data.isGuide == '1' ? true : false;
          that.setData({
            mystore: res.data.name || that.data.mystore,
            storeId: res.data.id || that.data.storeId
          })
        }else{
          that.store.data.isGuide = false;
        }
      } else {
        app.myShowToast(res.msg);
      }
    })
  },

  //提交
  clickSubmit(){
    let that = this;
    if(!that.data.subKey){return};
    if (that.data.email && !vm.vform.isEmail(that.data.email)) {
      app.myShowToast('请输入有效邮箱');
      return
    }
    let odata = {
      id: that.data.infoId,
      headimgurl: that.store.data.userInfo.headimgurl,
      nickName: that.store.data.userInfo.nickName,
      phone: that.data.phone,
      sex: parseInt(that.data.sexIndex)+1,
      birthday: that.data.birthday,
      storeProvince: that.data.storeProvince || '',
      storeCity: that.data.storeCity || '',
      storeArea: that.data.storeArea || '',
      csStore: that.data.mystore ? that.data.mystore : (that.data.shopes[that.data.shopIndex] ? that.data.shopes[that.data.shopIndex].name : ''),
      storeId: that.data.storeId,
      skinTypeId: that.data.skinIndex >= 0 ? that.data.skinList[that.data.skinIndex].id : '',
      skinTypeName: that.data.skinIndex >= 0 ? that.data.skinList[that.data.skinIndex].name : '',
      hobby: that.data.hobby || '',
      zodiac: that.data.zodiacIndex >= 0 ? that.data.zodiaces[that.data.zodiacIndex].name : '',
      constellation: that.data.starIndex >= 0 ? that.data.stars[that.data.starIndex].name : '',
      email: that.data.email || '',
      signature: that.data.signature || ''
    }
    that.data.subKey = false;
    wx.showLoading({
      title: '提交中',
      mask: true
    })
    subapi.personal.updateFans(odata).then(function(res){
      if (res.err == 0) {
        wx.hideLoading();
        that.store.data.userInfo = res.data;
        app.setUserPower(res.data);
        app.myShowToast('提交成功' + (res.data.score ? (' +' + res.data.score + '币') : ''), 'success');
        setTimeout(function () { wx.navigateBack({})},500)
      }else{
        app.myShowToast(res.msg);
      }
      that.data.subKey = true;
    })
  },

  //获取皮肤类型列表
  getSkinTypeList(){
    let that = this;
    subapi.getSkinTypeList({}).then(function(res){
      if(res.err == 0){
        let arr = [];
        if(res.data.list.length > 0){
          for(let i=0;i<res.data.list.length;i++){
            arr.push({
              index: i,
              id: res.data.list[i].id,
              name: res.data.list[i].skinTypeName
            })
          }
        }
        that.setData({
          skinList: arr
        })
      }else{
        app.myShowToast(res.msg)
      }
    })
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    let that = this;
    wx.login({
      success: res => {
        that.data.phoneCode = res.code
      }
    })
    app.checkLogin(function () {
      that.setData({
        zodiaces: that.store.data.siteResources.zodiaces,
        stars: that.store.data.siteResources.stars,
      })
      that.getSkinTypeList();
      that.getMyInfo();
    })
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow: function () {
    this.setData({
      showPiker: true
    })
    if(wx.getStorageSync('my_store_info')){
      this.setData({
        mystore: wx.getStorageSync('my_store_info').csStore,
        storeId: wx.getStorageSync('my_store_info').storeId,
        storeProvince: wx.getStorageSync('my_store_info').storeProvince,
        storeCity: wx.getStorageSync('my_store_info').storeCity,
        storeArea: wx.getStorageSync('my_store_info').storeArea,
      })
    }
  },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide: function () {
    this.setData({
      showPiker: false
    })
  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload: function () {
    wx.removeStorageSync('my_store_info');
    this.setData({
      showPiker: false
    })
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function () {

  }
})