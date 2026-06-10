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
    currentRole:{},
    isShowStoreAdd: false,            // 是否显示门店新增按钮
    isShowUserAdd: false,             // 是否显示人员新增按钮

    isHaveUnbindUserManager: false,   // 是否有解绑人员权限
    isShowUnbindUser: false,          // 是否显示人员解绑按钮

    isHaveUnbindManager: false,       // 是否有解绑组织架构权限
    isShowUnbindStore: false,         // 是否显示门店解绑按钮
    isShowUnbindBranchGroup: false,   // 是否显示解绑分店组按钮
    
    isShowWriteOffStore: false,       // 是否显示注销门店按钮
    
  },

  // 调整到人员新增页面
  userJoin(){
    wx.navigateTo({
      url: '/packagePerson/pages/ma/userjoin',
    })
  },

  // 调整到门店新增页面
  storeJoin(){
    wx.navigateTo({
      url: '/packagePerson/pages/ma/storeJoin',
    })
  },

  // 跳转到申请记录页面
  applyLog(){
    wx.navigateTo({
      url: '/packagePerson/pages/ma/applyLog',
    })
  },

  // 获取用户全部关联角色信息（管理侧）
  getFansRoleByPhone() {
    let that = this
    let phone = that.store.data.userInfo.phone
    if (phone != null && phone != '') {
      let odata = {
        phone: that.store.data.userInfo.phone
      }
      mrzzapi.fans.getFansRoleByPhone(odata).then(res => {
        if (res.code == 200) {
          let dataLength = res.data.total
          if (dataLength > 0) {
            let currentRole = res.data.defaultRoleSortInfo
            let role_id = currentRole.role_id
            let isShowStoreAdd = true
            // H12、I12、J1、J11、J12 isShowStoreAdd false
            if (role_id == 'J1' || role_id == 'J11' || role_id == 'J12'){
              isShowStoreAdd = false
            }
            that.setData({
              currentRole: currentRole,
              isShowStoreAdd:isShowStoreAdd,
              isShowUserAdd:true,

            })
          }
        } 
      })
    }
  },
  
  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {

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
    app.checkLogin(function () {
      that.getFansRoleByPhone()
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
})