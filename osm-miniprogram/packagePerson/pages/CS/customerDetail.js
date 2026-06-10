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
    storeInfo: {},
    baseUrl: 'mrzz.osmyxy.com',  //mrzzgzh.osmyxy.com
    id: 0,
    orderInfo: {},
    discountPrice: 0,
    iconUrl: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/0217668b-82d1-4851-a30d-5112ee075e8e.png',
    showPage: false,     //显示页面
    isSkeleton: false,   //显示加载屏
    customerInfo: {},
    showIntegrelOperation: false,
    radio: '1',
    opertionNumber: 0,
    active: 0,
    page:1,
    size:5,
    lastpage:1,
    operationArray:[
      {
        buttonIndex:1,
        name:'全部'
      },
      {
        buttonIndex:2,
        name:'正常'
      },
      {
        buttonIndex:3,
        name:'草稿'
      },
      {
        buttonIndex:4,
        name:'删除'
      }
    ],
    defaultIndex:1,
    isNull:false,
    storeOrderList:[],
    timeLineList:[],
    timeLineListIsNull:false,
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

  clickNav(e){
    let that =this;
    that.setData({
      defaultIndex:e.currentTarget.dataset.id
    })
    that.getShopOrderList();
  },

  // 翻页 
  nextPage(){
    let that = this;
    if (that.data.page < that.data.lastpage){
      that.setData({
        page: that.data.page + 1
      })
      that.getShopOrderList();
    }
  },

  // 上一页
  lastPage(){
    let that = this;
    if (that.data.page > 1) {
      that.setData({
        page: that.data.page - 1
      })
      that.getShopOrderList();
    }
  },

  // 跳转到商品详情页
  toOrderDetail(e) {
    let that = this;
    let _id = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: '/packagePerson/pages/CS/orderDetail?id=' + _id,
      success: (result) => {

      },
      fail: () => { },
      complete: () => { }
    });
  },
  // 变更订单状态
  updateOrderStatus(e){
    let that = this;
    let _id = e.currentTarget.dataset.id;
    let _orderstatus = e.currentTarget.dataset.orderstatus;
    wx.request({
      url: 'https://' + that.data.baseUrl + '/api/Diyorder/updateOrderStatus',
      data: {
        id: _id,
        orderstatus:_orderstatus
      },
      header: { 'content-type': 'application/json'  },
      method: 'POST',
      success: (result) => {
        if (result.data.code == 200) {
          wx.showToast({
            title: '变更成功',
            icon: 'success',
            duration: 2000
          })
          that.getShopOrderList();
        }
      },
      fail: () => { },
      complete: () => { }
    });
  },
  // 获取会员信息
  getOrderInfo(id) {
    let that = this;
    wx.request({
      url: 'https://' + that.data.baseUrl + '/api/cs_crm.user/userDetailByMemberId/memberId/' + id,
      data: {},
      header: { 'content-type': 'application/json' },
      method: 'GET',
      dataType: 'json',
      responseType: 'text',
      success: (result) => {
        // console.log(result);
        that.setData({
          customerInfo: result.data.data.list,
          isSkeleton: false
        });
        that.getShopOrderList();
        that.getTimeLine();
      },
      fail: () => { },
      complete: () => { }
    });
  },

  // https://api.osmyxy.com/v1/log.timeline/getData
    // 获取时间线
    getTimeLine() {
      let that = this;
      let data = {
        phone: that.data.customerInfo.phone
      }
      wx.request({
        url: 'https://api.osmyxy.com/v1/log.timeline/getData',
        data: data,
        header: { 'content-type': 'application/json' },
        method: 'POST',
        dataType: 'json',
        responseType: 'text',
        success: (result) => {
          // console.log(result);
          if(result.data.data.length == 0){
            that.setData({
              timeLineListIsNull: true
            });
            
          }else{
            that.setData({
              timeLineList: result.data.data
            });
          }
   
        },
        fail: () => { },
        complete: () => { }
      });
    },
  // 分页查询该用户下的订单
  getShopOrderList(){
    // console.log('分页查询该用户下的订单');
    let that = this;
    let _customerphone = that.data.customerInfo.phone;
    let _status = that.data.defaultIndex;
    let orderstatus = '';
    if(_status == 1){
      orderstatus = '';
    }else if(_status == 2){
      orderstatus = '1';
    }else if(_status == 3){
      orderstatus = '0';
    }else if(_status == 4){
      orderstatus = '2';
    }else{
      wx.showToast({
        title: '系统错误，正在返回我的',
        icon: 'none',
        duration: 2000,
        success:()=>{
        }
      });
    }
    let data = {
      page:that.data.page,
      size:that.data.size,
      orderstatus:orderstatus,
      customerphone:_customerphone
    }

    wx.request({
      url: 'https://' + that.data.baseUrl + '/api/Diyorder/orderListByMemberId',
      data: data,
      header: { 'content-type': 'application/json' },
      method: 'POST',
      dataType: 'json',
      responseType: 'text',
      success: (result) => {
        // console.log(result);
        let isNull = false;
        if (result.data.data.data.length == 0){
          that.setData({
            storeOrderList: [],
            lastpage: result.data.data.totalPage,
            isNull : isNull
          })
        }else{
          that.setData({
            storeOrderList: result.data.data.data,
            lastpage: result.data.data.totalPage,
            isNull : true,
            isSkeleton: false
          })
        }
      },
      fail: () => { },
      complete: () => { }
    });
  },

  call(){
    let that = this;
    // console.log(e);
    let _phone = that.data.customerInfo.phone
    // console.log(_phone);
    wx.makePhoneCall({
      phoneNumber: _phone
    })
  },

  // 变更积分接口
  doIntegrelOperation(data) {
    let that = this;
    wx.request({
      url: 'https://' + that.data.baseUrl + '/cs/member.integral_details_cs/insertOne',
      data: data,
      header: { 'content-type': 'application/json' },
      method: 'POST',
      dataType: 'json',
      responseType: 'text',
      success: (result) => {
        // console.log(result);
        wx.showToast({
          title: '变更完成',
          icon: 'none',
          duration: 2000
        })
        that.hideIntegrelOperation();
        that.getOrderInfo(that.data.id);
      },
      fail: () => { 
        wx.showToast({
          title: '变更失败，联系客服处理',
          icon: 'none',
          duration: 2000
        })
        that.hideIntegrelOperation();
      },
      complete: () => { }
    });
  },

  // 隐藏选择商品弹窗
  hideIntegrelOperation() {
    let that = this;
    that.setData({
      showIntegrelOperation: false
    })
  },

  onChange(event) {
    let that = this;
    that.setData({
      radio: event.detail,
    });
  },

  onChangeActiveTag(event) {
    // wx.showToast({
    //   title: `切换到标签 ${event.detail.name}`,
    //   icon: 'none',
    // });
  },

  onClick(event) {
    let that = this;
    const { name } = event.currentTarget.dataset;
    that.setData({
      radio: name,
    });
  },

  // 展示积分操作弹窗
  showIntegrelOperation() {
    let that = this;
    that.setData({
      showIntegrelOperation: true
    })
  },

  // 变更积分
  changeIntegrel() {
    let that = this;
    // 如果为0，不变更
    if (that.data.opertionNumber == 0) {
      wx.showToast({
        title: '输入为0，无变更',
        icon: 'none',
        duration: 2000
      })
      that.hideIntegrelOperation();
    } else {
      // 字符串转数字
      let _type = parseInt(that.data.radio);
      // let _type = that.data.radio;
      // 获取当前时间搓
      let timestamp = Date.parse(new Date());
      // 获取当前时间，格式为YYYY-MM-DD hh:mm:ss
      let n = timestamp * 1000;
      let date = new Date(n);
      //年
      let Y = date.getFullYear();
      //月
      let M = (date.getMonth() + 1 < 10 ? '0' + (date.getMonth() + 1) : date.getMonth() + 1);
      //日
      let D = date.getDate() < 10 ? '0' + date.getDate() : date.getDate();
      //时
      let h = date.getHours();
      //分
      let m = date.getMinutes();
      //秒
      let s = date.getSeconds();
      let _time = Y + '-' + M + '-' + D + ' ' + h + ':' + m + ':' + s;
      let odata = {
        user_id: that.data.customerInfo.memberId,
        record_id: timestamp,
        integral_type: '2',
        integral_property: _type,
        score: that.data.opertionNumber,
        production_time: _time,
        create_by: that.store.data.userInfo.openid,
        update_by: that.store.data.userInfo.openid,
        remark:'无'
      }
      that.doIntegrelOperation(odata);
    }
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    let that = this;
    // 初始化
    that.init();
    let id = options.id;
    let isIos = that.store.data.isIos;
    that.setData({
      id: id,
      platform: {
        isIos: isIos
      }
    });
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
      if (app.showDialog('开单助手门店订单详情页')) { return };
      that.getOrderInfo(that.data.id);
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