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
    province: '',
    city: '',
    district: '',
    address: '',
    name: '',
    phone: '',
    type: '默认地址',
    columns2: ['默认地址', '非默认地址'],
    remark: '',
    showTypePicker: false,
    havePhone: false,
    showPage: false,     //显示页面
    isSkeleton: true,   //显示加载屏
    shareStoreId: '',   // 来源门店id
    shareBAPhone: '',   // 来源BA电话
    storeInfo: {},    // 门店信息
    platform:{
      isIos:false,
    }
  },

  // 拉起手机通讯录，选择联系人。
  chooseAddress() {
    let that = this;
    // console.log('chooseAddress')
    wx.chooseAddress({
      success(res) {
        that.setData({
          province: res.provinceName,
          city: res.cityName,
          district: res.countyName,
          address: res.detailInfo,
          name: res.userName,
          phone: res.telNumber,
        })
      }
    })
  },
  // 初始化
  init() {
    let that = this;
    // 显示页面
    that.setData({
      showPage: true
    });
  },
  getuserinfo(e) {
    // console.log(e)
  },
  clickShowTypePicker() {
    let that = this;
    that.setData({
      showTypePicker: true
    });
  },
  onChangeType(event) {
    let that = this;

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

  // 查询门店信息
  getStoreInfo(){
    let that = this;
    let odata = {
      id: that.data.shareStoreId
    }
    mrzzapi.fans.getStoreInfoOnlyContentByid(odata).then(res => {
      if (res.code == 200) {
        that.setData({
          storeInfo: res.data
        })
      }
    })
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

    let openid = wx.getStorageSync('openid');
    let odata = {
      openid: openid,
      province: that.data.province,
      city: that.data.city,
      district: that.data.district,
      address: that.data.address,
      remark: that.data.remark,
      name: that.data.name,
      phone: that.data.phone,
      sharestoreid: that.data.shareStoreId,
      sharebaphone: that.data.shareBAPhone,
    }
    mrzzapi.fans.retentionAddressAdd(odata).then(res => {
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
    // options.storeid = '8e5972cc2ea6450ea75ce7c7117a2bb9';
    // options.baphone = '13821610652';
    // 将options赋值给data中的options
    let isIos = that.store.data.isIos;
    that.setData({
      options: options,
      platform: {
        isIos: isIos
      }
    });
    // 初始化
    that.init();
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
    let _options = that.data.options;
    if (_options && _options.storeid && _options.baphone) {
      // 根据门店id进行下一步
      app.checkLogin(function () {
        if (app.showDialog('小程序自定义问卷')) { return };
        // 确认为BA分享进入
        that.setData({
          shareStoreId: _options.storeid,
          shareBAPhone: _options.baphone,
          isSkeleton: false
        });
        // 获取门店信息
        that.getStoreInfo();
        // 初始化
        that.init();
      });
    } else {
      // 不存在，说明该页面未携带参数进入，跳出
      app.backToPage('请重试，正在返回上一页');
    }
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