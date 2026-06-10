import create from '../../../utils/create'
import store from '../../../store/index'

const app = getApp()

create.Page(store, {

  use: [
    'isGuide',        //是否导购
  ],

  /**
   * 页面的初始数据
   */
  data: {
    nameValue: '',
    phoneValue: '',
    miniUrl:'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/96ac7895-73c5-42fe-b1ce-b54f328b49cb.png',
    baseUrl: 'mrzz.osmyxy.com',  // url请求base url mrzzgzh.osmyxy.com 
    showPage: false,     //显示页面
    isSkeleton: true,   //显示加载屏
    customerCount: 100,
    page:1,
    limit:5,
    lastpage:1,
    isNull:true,
    funcList: [
      { text: '新增客户', func: 'addCustomer',type:'primary',plain:false,icon:'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/cf06ba6a-20ed-4729-b79c-aee3ccc1b75f.png'},
      { text: '立即查询', func: 'doGetCustomerList' ,type:'info',plain:false,icon:'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/069e40cb-6847-4f1e-a6eb-136089ac328f.png'},
      { text: '点此重置', func: 'resetParam',type:'danger',plain:true,icon:'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/f4491b8e-7a77-466c-b98d-b2d745b98a20.png'},
    ],
    option1: [
      { text: '全部客户', value: 0 },
      { text: '消费客户', value: 1 },
      { text: '未消费客户', value: 2 },
    ],
    option2: [
      { text: '消费从高到低', value: 0 },
      { text: '消费从低到高', value: 1 },
      { text: '最近注册', value: 2 },
      { text: '最远注册', value: 3 },
    ],
    option3: [
      { text: '重点客户', value: 0 },
      { text: '普通客户', value: 1 },
      { text: '小客户', value: 2 },
      { text: '默认客户', value: 3 },
      { text: '全部客户', value: 4 },
    ],
    value1: 0,
    value2: 2,
    value3: 4,
    customerList: [],
    iconUrl: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/0217668b-82d1-4851-a30d-5112ee075e8e.png',
    currentScore:0,
    platform:{
      isIos:false,
    }
  },
  // 初始化
  init() {
    let that = this;
    // 显示页面
    that.setData({
      showPage: true
    });
  },

    // 翻页 
    nextPage(){
      let that = this;
      if (that.data.page < that.data.lastpage){
        that.setData({
          page: that.data.page + 1
        })
        that.getCustomerList();
      }
    },
  
    // 上一页
    lastPage(){
      let that = this;
      if (that.data.page > 1) {
        that.setData({
          page: that.data.page - 1
        })
        that.getCustomerList();
      }
    },

  // packagePerson/pages/CS/addCustomer
  // 新增客户
  addCustomer(){
    wx.navigateTo({
      url: '/packagePerson/pages/CS/addCustomer',
    })
  },

  // 立即查询
  doGetCustomerList(){
    let that = this;
    that.setData({
      isSkeleton: true,
    })
    that.getCustomerList();
  },
  // 搜索客户
  nameOnChange(event) {
    // event.detail 为当前输入的值

    let that = this;
    that.setData({
      nameValue: event.detail
    })
  },
  // 搜索手机号
  phoneOnChange(event) {
    // event.detail 为当前输入的值

    let that = this;
    that.setData({
      phoneValue: event.detail
    })
  },


// 重置搜索
  resetParam(){
    let that = this;
    that.setData({
      value1: 0,
      value2: 2,
      value3: 4,
      nameValue: '',
      phoneValue: '',
      isSkeleton: true
    })
    that.getCustomerList();
  },


  // 前往用户详情页
  goCustomerDetail(e){
    let that = this;
    let _memberId = e.currentTarget.dataset.memberid;
    wx.navigateTo({
      url: '/packagePerson/pages/CS/customerDetail?id='+_memberId,
    })
  },

  // 选择客户类型
  onChange1(event) {

    let that = this;
    that.setData({
      value1: event.detail,
    });
  },
  // 选择排序方式
  onChange2(event) {
   
    let that = this;
    that.setData({
      value2: event.detail,
    });
  },
  // 选择客户等级
  onChange3(event) {
  
    let that = this;
    that.setData({
      value3: event.detail,
    });
  },
  // 查询客户清单
  getCustomerList(){
    let that = this;
    let _storeId = that.store.data.userInfo.storeId;
    let _type = that.data.value3;
    let _sort = that.data.value2;
    if(_sort == 0){
      _sort = 'actualtotalprice desc';
    }
    if(_sort == 1){
      _sort = 'actualtotalprice asc';
    }
    if(_sort == 2){
      _sort = 'createtime desc';
    }
    if(_sort == 3){
      _sort = 'createtime asc';
    }
    let _buy = that.data.value1;
    let _name = that.data.nameValue;
    let _phone = that.data.phoneValue;
    let data = {
      page:that.data.page,
      limit:that.data.limit,
      storeid:_storeId,
      type:_type,
      sort:_sort,
      buy:_buy,
      name:_name,
      phone:_phone,
    }
    wx.request({
      url: 'https://' + that.data.baseUrl + '/api/cs_crm.user/userList',
      data: data,
      header: { 'content-type': 'application/json' },
      method: 'POST',
      dataType: 'json',
      responseType: 'text',
      success: (result) => {
     
        if (result.data.code != 200) {
          wx.showToast({
            title: result.data.msg,
            icon: 'none',
            duration: 2000
          })
          return;
        }else{
          that.setData({
            customerList: result.data.data.list,
            lastpage: result.data.data.totalPage,
            customerCount: result.data.data.count,
            isSkeleton: false,
            currentScore: result.data.data.currentScore ? result.data.data.currentScore : 0,
          })
        }
      },
      fail: () => { },
      complete: () => { }
    });
  },
  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    let that = this;
    // 初始化
    that.init();
    let isIos = that.store.data.isIos;
    that.setData({
      platform: {
        isIos: isIos
      }
    })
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
    // 初始化
    that.init();
    app.checkLogin(function () {
      if (app.showDialog('开单助手门店订单查询页')) { return };
      // 查询客户清单
      that.getCustomerList();
    });
  },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide() {

  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload() {

  },

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh() {

  },

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom() {

  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {

  }
})