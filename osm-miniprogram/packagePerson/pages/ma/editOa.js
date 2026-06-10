import create from '../../../utils/create'
import store from '../../../store/index'
import mrzzapi from '../../../apimrzz/mrzzapi'

const app = getApp()

create.Page(store, {

  use: [],
  /**
   * 页面的初始数据
   */
  data: {
    oaCode:'',
    oaInfo:'',
    userName:'',        // 人员新增-姓名
    userPhone:'',       // 人员新增-手机号
    storeName:'',       // 门店新增-门店名称
    storeProvince:'',   // 门店新增-省
    storeCity:'',       // 门店新增-市
    storeArea:'',       // 门店新增-区
    storeAddress:'',    // 门店新增-详细地址
    storeContact:'',    // 门店新增-联系人
    storeContactPhone:'', // 门店新增-联系人手机号
    sortName:'',        // 组织架构-名称
  },

  getOaInfo() {
    let that = this
    let odata = {
      oa_code: that.data.oaCode
    }
    mrzzapi.fans.getOaDetail(odata).then(res => {
      if (res.code == 200) {
        if(res.data.type == '1' || res.data.type == '2' || res.data.type == '5'){
          that.setData({
            oaInfo: res.data,
            userName: res.data.relationInfo.name,
            userPhone: res.data.relationInfo.phone,
          })
          return
        } 
        if(res.data.type == '3'){
          that.setData({
            oaInfo: res.data,
            storeName: res.data.relationInfo.name,
            storeProvince: res.data.relationInfo.province,
            storeCity: res.data.relationInfo.city,
            storeArea: res.data.relationInfo.area,
            storeAddress: res.data.relationInfo.address,
            storeContact: res.data.relationInfo.linkman,
            storeContactPhone: res.data.relationInfo.telephone,
          })
        } 
        if(res.data.type == '4'){
          that.setData({
            oaInfo: res.data,
            sortName: res.data.relationInfo.sort_name,
          })
        } 
      }
    })
  },

  // 更新
  submitUpdate() {
    let that = this
    let type = that.data.oaInfo.type
    if(that.data.oaInfo.type == '1' || that.data.oaInfo.type == '2' || that.data.oaInfo.type == '5'){
      let odata = {
        oaCode: that.data.oaCode,
        result: '1',
        node: that.data.oaInfo.node,
        phone: that.data.oaInfo.handle_phone,
        userName: that.data.userName,
        userPhone: that.data.userPhone,
      }
      // console.log(odata)
      mrzzapi.fans.updateOaByUser(odata).then(res => {
        if (res.code == 200) {
          wx.showToast({
            title: '提交成功',
            icon: 'success',
            duration: 2000
          })
          wx.navigateTo({
            url: '/packagePerson/pages/ma/index',
          })
        }
      })
    }
    if(that.data.oaInfo.type == '3'){
      let odata = {
        oaCode: that.data.oaCode,
        result: '1',
        node: that.data.oaInfo.node,
        phone: that.data.oaInfo.handle_phone,
        name: that.data.storeName,
        province: that.data.storeProvince,
        city: that.data.storeCity,
        area: that.data.storeArea,
        address: that.data.storeAddress,
        linkman: that.data.storeContact,
        telephone: that.data.storeContactPhone,
      }
      // console.log(odata)

      mrzzapi.fans.updateOaByUser(odata).then(res => {
        if (res.code == 200) {
          wx.showToast({
            title: '提交成功',
            icon: 'success',
            duration: 2000
          })
          wx.navigateTo({
            url: '/packagePerson/pages/ma/index',
          })
        }
      })
    }

    if(that.data.oaInfo.type == '4'){
      let odata = {
        oa_code: that.data.oaCode,
        result: '1',
        node: that.data.oaInfo.node,
        phone: that.data.oaInfo.handle_phone,
        sortName: that.data.sortName,
      }
      // console.log(odata)

      mrzzapi.fans.updateOaByUser(odata).then(res => {
        if (res.code == 200) {
          wx.showToast({
            title: '提交成功',
            icon: 'success',
            duration: 2000
          })
          wx.navigateTo({
            url: '/packagePerson/pages/ma/index',
          })
        }
      })
    }


  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    let that = this
    if(options && options.oacode){
      that.setData({
        oaCode:options.oacode
      })
    }else{
      // 获取流程发生错误
      wx.showToast({
        title: '获取失败',
        icon: 'none',
        image: '',
        duration: 1500,
        mask: false,
        success: ()=>{
          
          wx.navigateTo({
            url: '/packagePerson/pages/ma/index',
          })
        }
      });
    }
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
    let that = this
    app.checkLogin(function () {
      that.getOaInfo();
    })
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