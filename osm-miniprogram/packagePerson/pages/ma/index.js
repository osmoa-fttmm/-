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
    isHavingManager: false,           // 是否有关联角色
    roleNum: 0,                       // 用户全部角色数量，用于确认用户是否具备切换角色权限
    roleInfo: {},                     // 用户全部角色关联信息
    currentRole: {},                  // 当前角色信息
    showChangeRole: false,            // 是否显示切换角色弹窗
    roleRadio: '',                    // 切换角色弹窗单选框
    fansCount: 0,                     // 当前部门下的消费者数量
    unDoNum: 0,                       // 待办数量
    isJ: false,                       // 是否是J角色
    belongDept:''                     // 所属部门
  },

  sortInstruct(){
    wx.navigateTo({
      url: '/packagePerson/pages/ma/sortInstruct'
    })
  },
  // 敬请期待
  ready() {
    wx.showToast({
      title: '敬请期待',
      icon: 'none',
      duration: 2000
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
            let isJ = false
            let belongDept = ''
            isJ = app.isX(res.data.defaultRoleSortInfo.role_id,'J')
            if (isJ) {
              belongDept = res.data.defaultRoleSortInfo.storeSortInfo.name
            }else{
              belongDept = res.data.defaultRoleSortInfo.storeSortInfo.sort_name
            }
            that.setData({
              isHavingManager: true,
              roleNum: res.data.total,
              roleInfo: res.data,
              roleRadio:  res.data.defaultRoleSortInfo.userrole_id,
              currentRole: res.data.defaultRoleSortInfo,
              isJ: isJ,
              belongDept: belongDept
            })
            that.getFansCountByDeptId()
          } else {
            that.goBack()
          }
        } else {
          that.goBack()
        }
      })
    }
  },

  // 查询当前部门下的消费者数量
  getFansCountByDeptId() {
    let that = this
    let odata = {
      sortId: that.data.currentRole.sort_id
    }

    mrzzapi.fans.getFansCount(odata).then(res => {
      if (res.code == 200) {
       that.setData({
          fansCount: res.data
        })
      }
    })
  },

  // 切换角色弹窗
  changeRole() {
    let that = this
    that.setData({
      showChangeRole: true
    })
  },

  // 关闭切换角色弹窗
  onCloseChangeRole() {
    let that = this
    that.setData({
      showChangeRole: false
    })
  },

  // 切换角色选择
  onChangeRole(event) {
    let that = this
    let roleCode = event.detail
    that.setData({
      roleRadio: roleCode
    })
  },

  // 确认切换角色
  confirmChangeRole() {
    let that = this
    let userStoreroleId = that.data.roleRadio
    let phone = that.store.data.userInfo.phone
    let odata = {
      userStoreroleId: userStoreroleId,
      phone: phone
    }
    mrzzapi.fans.addOrUpdateDefaultRole(odata).then(res => {
      if (res.code == 200) {
        that.getFansRoleByPhone()
        that.setData({
          showChangeRole: false
        })
      } else {
        wx.showToast({
          title: res.message,
          icon: 'none',
          duration: 2000
        })
      }
    })
  },

  // 查询待办数量
  getUnDoOaNumByPhone() {
    let that = this
    let phone = that.store.data.userInfo.phone
    let odata = {
      phone: phone
    }
    mrzzapi.fans.getUnDoOaNumByPhone(odata).then(res => {
      if (res.code == 200) {
        that.setData({
          unDoNum: res.data
        })
      }
    })
  },

  // 跳转用户详情
  goUserInfo() {
    wx.navigateTo({
      url: '/packagePerson/pages/ma/userinfo'
    })
  },

  // 跳转成员与部门管理
  goUserList() {
    wx.navigateTo({
      url: '/packagePerson/pages/ma/userlist'
    })
  },

  storeUserList(e){
    let that = this
    let id = e.currentTarget.dataset.id
    wx.navigateTo({
      url: '/packagePerson/pages/ma/storeUserList?id='+id
    })
  },

  // 跳转流程
  goFlow(){
    wx.navigateTo({
      url: '/packagePerson/pages/ma/flow'
    })
  },

  // 获取数据失败，返回我的页面
  goBack() {
    wx.showToast({
      title: '获取失败',
      icon: 'none',
      duration: 2000
    })
    wx.switchTab({
      url: '/pages/personal/index',
    })
  },

  // 跳转发起流程
  goUserJoin() {
    wx.navigateTo({
      url: '/packagePerson/pages/ma/apply'
    })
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
      that.getUnDoOaNumByPhone()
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