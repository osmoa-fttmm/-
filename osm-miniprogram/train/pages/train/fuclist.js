import create from '../../../utils/create'
import store from '../../../store/index'
import subapi from '../../../api/subapi'
import mrzzapi from '../../../apimrzz/mrzzapi'

//获取应用实例
const app = getApp()

create.Page(store, {
  use: [

  ],

  /**
   * 页面的初始数据
   */
  data: {
    goContactsLink: '/packagePerson/pages/ma/userlist',
  },

    // 前往通讯录
    goContacts() {

      wx.navigateTo({
        url: this.data.goContactsLink,
      })
      return
  
  
    },

      // 获取用户全部关联角色信息（管理侧）
  getFansRoleByPhone() {
    let that = this
    let odata = {
      phone: that.store.data.userInfo.phone
    }
    mrzzapi.fans.getFansRoleByPhone(odata).then(res => {
      if (res.code == 200) {
        let dataLength = res.data.total
        if (dataLength > 0) {
          let goContactsLink = '/packagePerson/pages/ma/userlist'
          // res.data.defaultRoleSortInfo.role_id 包含J
          if (res.data.defaultRoleSortInfo.role_id.indexOf('J') != -1) {
            let id = res.data.defaultRoleSortInfo.storeSortInfo.id
            goContactsLink = '/packagePerson/pages/ma/storeUserList?&id=' + id
          } 

          that.setData({

            goContactsLink: goContactsLink
          })
        }
      }
    })

  },

    // 前往打卡界面
    goClockIn() {
      wx.navigateTo({
        url: '/train/pages/clockin/list',
      })
      return
    },
  
    // 前往考试界面
    goExam() {
      wx.navigateTo({
        url: '/train/pages/exam/list',
      })
      return
    },
  
    // 前往朋友圈
    goFriend() {
      wx.navigateTo({
        url: '/train/pages/friend/index',
      })
      return
    },

    goRanking() {
      wx.navigateTo({
        url: '/train/pages/user/ranking'
      })
    },

      // 前往签到
  goSignin() {
    wx.navigateTo({
      url: '/train/pages/signin/list',
    })
    return
  },

    // 前往打卡界面
    goClockIn() {
      wx.navigateTo({
        url: '/train/pages/clockin/list',
      })
      return
    },

      // 前往考试界面
  goExam() {
    wx.navigateTo({
      url: '/train/pages/exam/list',
    })
    return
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
  // console.log('train onShow');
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