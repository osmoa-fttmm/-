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
    list: [
      {
        label:'管理',
        value:'1',
      },
      {
        label:'经营',
        value:'2',
      },
    ],
    result: ['1', '2'],
    isHavingManager: false, // 是否有管理员
    roleInfo: {},  // 角色信息
    currentRole: {}, // 当前角色信息
    roleNum: 0, // 角色数量
    isJ: false, // 是否是J角色
  },

  // 获取用户全部关联角色信息（管理侧）
  getFansRoleByPhone() {
    console.log('获取用户全部关联角色信息（管理侧）')
    let that = this
    let phone = that.store.data.userInfo.phone
    if (phone != null && phone != '') {
      let odata = {
        phone: that.store.data.userInfo.phone
      }
      mrzzapi.fans.getFansRoleByPhone(odata).then(res => {
        console.log(res)
        if (res.code == 200) {
          let dataLength = res.data.total
          let isJ = false
          isJ = app.isX(res.data.defaultRoleSortInfo.roleSortInfo.role_code,'J')
          if (dataLength > 0) {
            that.setData({
              isHavingManager: true,
              roleNum: res.data.total,
              roleInfo: res.data, 
              currentRole: res.data.defaultRoleSortInfo,
              isJ: isJ,
            })
          } else {
            that.goBack()
          }
        } else {
          that.goBack()
        }
      })
    }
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


  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    let that = this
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

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {

  }
})