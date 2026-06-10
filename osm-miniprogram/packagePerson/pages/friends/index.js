import create from '../../../utils/create'
import store from '../../../store/index'
import subapi from '../../../api/subapi'
import mrzzapi from '../../../apimrzz/mrzzapi'

const app = getApp()

create.Page(store, {

  use: [
    'isVip',          //是否会员
    'isGuide',        //是否导购
  ],
  /**
   * 页面的初始数据
   */
  data: {
    storeInfo: {},
    showStorePopup: false,   // 展示选择门店弹窗
    fieldValue: '',
    cascaderValue: '',
    baseUrl: 'https://mrzz.osmyxy.com',
    route: {
      getPageConfig: '/api/tmp/huanyangGetPageConfig/isFrom/',
      getCityAndDistrictList: '/api/huanyang.Zfsstorehy/getCityAndDistrictList',
      changeUserStore: '/zfs/fans/updateUserStore',
      getRecordByZfsStoreId: '/api/huanyang.Zfsstorehy/getRecordByZfsStoreId',
      getRecordCountByName: '/api/huanyang.Zfsstorehy/getRecordCountByName'
    },
    options: [],
    isBindStore: false,      // 是否已绑定门店
    showStorePopup: false,   // 展示选择门店弹窗
    show: false,
    imageUrl:'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/61734db0-fba1-447c-a1ea-f24cf8639de0.jpg'
  },

  // 返回首页
  goback() {
    wx.switchTab({
      url: '/pages/home/index',
    })
  },

  // 判断用户是否需要绑定门店
  checkStore() {
    let that = this;
    if (that.data.isBindStore) {
      that.getStoreInfo();
    } else {
      let _storeId = that.store.data.userInfo.storeId;
      if (_storeId == null || _storeId == '' || _storeId == undefined) {
        // 未绑定门店 展示绑定门店弹窗
        that.setData({
          isBindStore: false,
          showStorePopup: true
        })
      } else {
        that.setData({
          isBindStore: true
        })
        that.getStoreInfo();
      }
    }
    // console.log(_storeId);
    // console.log('storeId', _storeId);
  },

  // 关闭选择门店弹窗
  onCloseStorePopup() {
    let that = this;
    that.setData({
      showStorePopup: false
    });
  },
  onClick() {
    // console.log("onClick")
    this.setData({
      show: true,
    });
  },

  onClose() {
    let that = this;
    that.setData({
      show: false,
    });
  },
  // 获取可选门店列表
  getCityAndDistrictList() {
    let that = this;
    let _url = that.data.baseUrl + that.data.route.getCityAndDistrictList;
    wx.request({
      url: _url,
      data: {},
      header: { 'content-type': 'application/json' },
      method: 'GET',
      dataType: 'json',
      responseType: 'text',
      success: (result) => {

        let _options = result.data.data;
        that.setData({
          options: _options
        })
      }
    });
  },

  // 绑定门店
  onSubmitStore() {
    // 判断fieldValue是否为空
    let that = this;
    if (!that.data.fieldValue) {
      wx.showToast({
        title: '请选择门店',
        icon: 'none',
        duration: 2000
      })
      return
    }
    // 获取门店信息后变更用户门店
    that.changeUserStore();
  },

  // 获取门店信息后变更用户门店
  changeUserStore() {
    let that = this;
    let _url = that.data.baseUrl + that.data.route.changeUserStore;
    let openid = wx.getStorageSync('openid');
    wx.request({
      url: that.data.baseUrl + that.data.route.getRecordByZfsStoreId,
      data: {
        zfsStoreId: that.data.cascaderValue
      },
      header: { 'content-type': 'application/json' },
      method: 'POST',
      dataType: 'json',
      responseType: 'text',
      success: (result) => {
        let _data = {
          openid: openid,
          store_id: result.data.data.zfsStoreId,
          cs_store: result.data.data.name,
          store_province: result.data.data.province,
          store_city: result.data.data.city,
          store_area: result.data.data.area
        };
        wx.request({
          url: _url,
          data: _data,
          header: { 'content-type': 'application/json' },
          method: 'POST',
          dataType: 'json',
          responseType: 'text',
          success: (result) => {
            // 提示选择门店成功
            wx.showToast({
              title: '选择门店成功',
              icon: 'success',
              duration: 2000
            })
            // 关闭选择门店弹窗
            that.setData({
              showStorePopup: false,
              isBindStore: true,
              isBindStore: true
            })
            that.getPrice();
          }
        });
      },
      fail: () => { },
      complete: () => { }
    });
  },


  // 绑定门店
  onSubmitStore() {
    // 判断fieldValue是否为空
    let that = this;
    if (!that.data.fieldValue) {
      wx.showToast({
        title: '请选择门店',
        icon: 'none',
        duration: 2000
      })
      return
    }
    // 获取门店信息后变更用户门店
    that.changeUserStore();
  },

  // 查询门店信息
  getStoreInfo() {
    let that = this;
    let odata = {
      id: that.store.data.userInfo.storeId
    }
    mrzzapi.fans.getStoreInfoOnlyContentByid(odata).then(res => {
      if (res.code == 200) {
        that.setData({
          storeInfo: res.data
        })
      }
    })
  },

  // 最终取值
  onFinish(e) {
    let that = this;

    let _cascaderValue = e.detail.value;
    let _selectedOptions = e.detail.selectedOptions
    let _fieldValue = _selectedOptions
      .map((option) => option.text)
      .join('/');
    that.setData({
      fieldValue: _fieldValue,
      cascaderValue: _cascaderValue,
    })
  },

  // 直播预约
  livebooking() {
    let that = this;
    // console.log('livebooking');
    let liveId = 'a173da4d9b0843119df942414185ac8c';
    // 检查用户所属门店
    that.checkStore();
    that.orderLive(liveId);
  },


  //订阅消息弹出
  orderLive(liveId) {
    let that = this;
    let _tmplIds = ['3P_hXd5yILQy9JejdXOe142HJ0sFCPZCIXPYOHnYXiM'];
    wx.requestSubscribeMessage({
      tmplIds: _tmplIds,
      success(res) {

        // 如果res中有reject则表示用户拒绝了订阅
        if (res[_tmplIds] == 'reject') {
          app.myShowToast('用户取消预约', 'error');
        } else if (res[_tmplIds] == 'accept') {
          subapi.lives.addOrderMessage({
            openid: that.store.data.openid,
            liveId: liveId
          }).then(function () {
            app.myShowToast('预约成功', 'success');
          })
        }

      },
      fail() {
        // app.myShowToast('用户取消预约', 'success');
      },
      complete() { }
    })
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    let that = this;
    if(options && options.imagetype){
      if(options.imagetype == 2){
        // 2 科研
        that.setData({
          imageUrl: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/dc5ea933-47bd-4873-9aa1-6639302bb420.jpg'
        })
      }
    }
  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady() {
    let that = this;
    app.checkLogin(function () {
      if (app.showDialog('811朋友圈广告')) { return };
      that.getCityAndDistrictList();
    });
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {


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