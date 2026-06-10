import create from '../../../utils/create'
import store from '../../../store/index'
import mrzzapi from '../../../apimrzz/mrzzapi'

const app = getApp()

create.Page(store, {

  use: [
    'isGuide',        //是否导购
  ],

  /**
   * 页面的初始数据
   */
  data: {
    id: 0,
    province: '',
    city: '',
    district: '',
    address: '',
    name: '',
    phone: '',
    type: '默认地址',
    acType: '默认地址',  // 后端当前实际类型
    columns2: ['默认地址', '非默认地址'],
    remark: '',
    showTypePicker: false,
    havePhone: false,
    showPage: false,     //显示页面
    isSkeleton: true,   //显示加载屏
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

  clickShowTypePicker() {
    let that = this;
    that.setData({
      showTypePicker: true
    });
  },
  onChangeType(event) {
    let that = this;
    console.log(event.detail.value);
    that.setData({
      type: event.detail.value,
      showTypePicker: false
    });
  },
  onClosePopup2() {
    let that = this;
    that.setData({
      showTypePicker: false
    });
    if (that.data.type == '') {
      that.setData({
        type: '默认地址'
      })
    }
  },

  // 获取地址详情
  getAddressDetail() {
    let that = this;
  },

  // 保存客户信息
  saveProductInfo() {
    let that = this;

    // 判断是否有省份
    if (!that.data.province) {
      wx.showToast({
        title: '请输入省份',
        icon: 'none',
        duration: 2000
      })
      return;
    }
    // 判断是否有城市
    if (!that.data.city) {
      wx.showToast({
        title: '请输入城市',
        icon: 'none',
        duration: 2000
      })
      return;
    }
    // 判断是否有区县
    if (!that.data.district) {
      wx.showToast({
        title: '请输入区县',
        icon: 'none',
        duration: 2000
      })
      return;
    }
    // 判断是否有详细地址
    if (!that.data.address) {
      wx.showToast({
        title: '请输入详细地址',
        icon: 'none',
        duration: 2000
      })
      return;
    }
    // 判断是否有姓名
    if (!that.data.name) {
      wx.showToast({
        title: '请输入收件人姓名',
        icon: 'none',
        duration: 2000
      })
      return;
    }
    // 判断是否有手机号
    if (!that.data.phone) {
      wx.showToast({
        title: '请输入收件人手机号',
        icon: 'none',
        duration: 2000
      })
      return;
    }

    let typeName = '2';
    if (that.data.type == '默认地址') {
      typeName = '1';
    }
    
    let odata = {
      id: that.data.id,
      province: that.data.province,
      city: that.data.city,
      district: that.data.district,
      address: that.data.address,
      remark: that.data.remark,
      name: that.data.name,
      phone: that.data.phone,
      type: typeName
    }
    mrzzapi.fans.addressEdit(odata).then(res => {
      if (res.code == 200) {
        wx.showToast({
          title: '保存成功',
          icon: 'success',
          duration: 2000
        })
        wx.navigateBack({
          delta: 1
        })
      } else {
        wx.showToast({
          title: '保存失败',
          icon: 'none',
          duration: 2000
        })
      }
    })
  },

  // 获取地址详情
  getAddressDetail() {
    let that = this;
    let odata = {
      id: that.data.id
    }
    mrzzapi.fans.userAddressDetail(odata).then(res => {
      if(res.code == 200){
        that.setData({
          province: res.data.province,
          city: res.data.city,
          district: res.data.district,
          address: res.data.address,
          name: res.data.name,
          phone: res.data.phone,
          remark: res.data.remark,
          type: res.data.type == 1 ? '默认地址' : '非默认地址',
          acType: res.data.type == 1 ? '默认地址' : '非默认地址',
          columns2: res.data.type == 1 ? ['默认地址', '非默认地址'] : ['非默认地址', '默认地址']
        })
      }else{
        wx.showToast({
          title: '获取地址详情失败',
          icon: 'none',
          duration: 2000
        })
        // 返回上一页
        wx.navigateBack({
          delta: 1
        })
      }
    })
  },

  // 取消手动录入
  cancelManualInput() {
    wx.navigateBack({
      delta: 1
    })
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    let that = this;
    // 初始化
    that.init();
    if(options && options.id){
      that.setData({
        id: options.id
      })
    }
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
      if (app.showDialog('编辑地址页')) { return };
      // 获取地址详情
      that.getAddressDetail();
      that.setData({
        isSkeleton: false
      })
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