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
    isHavingManager: false,   // 是否有管理员
    hasUserInfo: true,        // 是否有用户信息
    currentRole: {},           // 当前角色信息
    turn: 'left',             // 当前展示的部门（left：左边上级部门，right：右边下级部门）
    deptLeftInfo: {},          // 左边部门信息（即上级部门）
    userLeftlist: [],          // 左边用户列表（即上级部门的成员）
    sortlist: [],              // 中间部门列表(即下级部门)
    userList: [],              // 中间用户列表
    sortRightlist: [],         // 右边部门列表
    sortRightlistNull: false,  // 右边部门列表是否为空
    userRightlist: [],         // 右边用户列表
    userRightlistNull: false,  // 右边用户列表是否为空
    deptRightInfo: {},         // 右边当前选择部门详情
    rightParentId: '',         // 右边当前父节点id
    currentRightParentId: '',   // 右边当前父节点id   
    currentRightId: '',         // 右边当前节点
    baseParentId: '',         // 总最高父节点
    parentId: '',              // 上级部门id
    showUserInfo: false,      // 是否显示用户信息弹窗
    currentPickUser: {},      // 当前选中的用户信息
    isfrom: '',               // 进入方式
    isRoleAgent: false,       // 是否是省份角色管理代理商
    agentString: '',          // 省份角色管理代理商
    isI: false,               // 是否是I角色
    storeList: [],            // 门店列表

  },

  showLeftModal(e) {
    let that = this
    that.getUpUserAndDeptInfo()
    that.setData({
      turn: 'left',
      modalName: e.currentTarget.dataset.target
    })
  },

  showRightModal(e) {
    this.setData({
      turn: 'right',
      modalName: e.currentTarget.dataset.target
    })
  },
  hideModal(e) {
    // console.log(e);
    this.setData({
      modalName: null,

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
          console.log(res)
          let dataLength = res.data.total
          let isRoleAgent = false
          let agentString = ''
          if (dataLength > 0) {
            if (res.data.defaultRoleSortInfo.role_id.indexOf('D') != -1) {
              // 为D角色
              if (res.data.defaultRoleSortInfo.userStoreroleAgentsInfo.total > 0) {
                isRoleAgent = true
                let agentList = res.data.defaultRoleSortInfo.userStoreroleAgentsInfo.list
                agentList.forEach((v, i) => {
                  if (v.sort_id == res.data.defaultRoleSortInfo.sort_id) {
                    if (agentString != '') {
                      agentString += '、' + v.sub_sort_name
                    } else {
                      agentString += v.sub_sort_name
                    }
                  }

                })
              }
            }
            let isI = false
            isI = app.isX(res.data.defaultRoleSortInfo.role_id, 'I')
            that.setData({
              isHavingManager: true,
              currentRole: res.data.defaultRoleSortInfo,
              isRoleAgent: isRoleAgent,
              agentString: agentString,
              isI: isI
            })
            if (isI) {
              that.getStoreLsitByBranchGroup(that.data.currentRole.sort_id)
            }
            that.getUserAndDeptInfo(res.data.defaultRoleSortInfo.role_id)
          } else {
            that.goBack()
          }
        } else {
          that.goBack()
        }
      })
    }
  },

  // 获取同层级用户列表
  getUserAndDeptInfo(roleCode) {
    let that = this
    let odata = {
      roleCode: roleCode,
      phone: that.store.data.userInfo.phone
    }
    mrzzapi.fans.getUserAndDeptInfo(odata).then(res => {
      if (res.code == 200) {
        let sortlist = res.data.deptInfo.childDeptInfo.list
        let currentF = that.data.currentRole.roleSortInfo.data_authority
        if (currentF == '省份') {
          console.log('省份')
          sortlist.forEach((v, i) => {
            console.log(v.sort_name)
            // 如果v.sort_name在agentString中存在，则v.isManager = true
            if (that.data.agentString.indexOf(v.sort_name) != -1) {
              console.log('存在')
              v.isManager = true
            } else {
              v.isManager = false
            }
          })
        } else {
          sortlist.forEach((v, i) => {
            v.isManager = true
          })
        }
        that.setData({
          userList: res.data.userInfo.list,
          sortlist: res.data.deptInfo.childDeptInfo.list,
          parentId: res.data.deptInfo.parentDeptInfo ? res.data.deptInfo.parentDeptInfo.sort_id : '',
        })
      }
    })
  },


  goStoreUserList(e) {
    let that = this
    let id = e.currentTarget.dataset.id
    wx.navigateTo({
      url: '/packagePerson/pages/ma/storeUserList?id=' + id
    })
  },

  // 获取下一级门店清单
  getStoreLsitByBranchGroup(id) {
    let that = this
    let odata = {
      sort_branch_group: id
    }
    mrzzapi.store.getStoreLsitByBranchGroup(odata).then(res => {
      if (res.code == 200) {
        that.setData({
          storeList: res.data.list
        })
      }
    })
  },

  // 获取上一层级的用户列表
  getUpUserAndDeptInfo() {
    let that = this
    let odata = {
      sortId: that.data.parentId
    }
    mrzzapi.fans.getUserListBySortId(odata).then(res => {
      if (res.code == 200) {
        that.setData({
          deptLeftInfo: res.data.deptInfo,
          userLeftlist: res.data.deptUserInfo.list
        })
        return true
      } else {
        wx.showToast({
          title: res.message,
          icon: 'none',
          duration: 2000
        })
        return false
      }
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

  // 展示用户信息弹窗
  showUserInfo(e) {
    let that = this
    let user = e.currentTarget.dataset.user
    user.dept = e.currentTarget.dataset.dept
    that.setData({
      currentPickUser: user,
      showUserInfo: true
    })
  },

  // 关闭用户信息弹窗
  onCloseShowUserInfo() {
    let that = this
    that.setData({
      showUserInfo: false
    })
  },

  // 拨打电话
  callPhone(e) {
    let phone = e.currentTarget.dataset.phone
    wx.makePhoneCall({
      phoneNumber: phone
    })
  },

  // 获取下一级用户列表 12
  showNext(event) {
    let that = this
    let ism = event.currentTarget.dataset.ism
    if (ism == false) {
      // 提示无权限
      wx.showToast({
        title: '无权限查看',
        icon: 'none',
        duration: 2000
      })
      return
    }
    let odata = {
      sortId: event.currentTarget.dataset.id
    }
    console.log('获取下一级用户列表 12')
    mrzzapi.fans.getUserListBySortId(odata).then(res => {
      if (res.code == 200) {
        // 当前id是下一级的父id
        // 当前id是右侧的最高父id
        let userRightlistNull = false
        if (res.data.deptUserInfo.list.length == 0) {
          userRightlistNull = true
        }
        that.setData({
          rightParentId: event.currentTarget.dataset.id,
          currentRightParentId: event.currentTarget.dataset.id,
          userRightlist: res.data.deptUserInfo.list,
          userRightlistNull: userRightlistNull,
          deptRightInfo: res.data.deptInfo,
          turn: 'right',
          modalName: 'viewModal'
        })
        // 获取下一级部门列表
        that.getChildDeptList(event.currentTarget.dataset.id)
        console.log('获取下一级用户列表 12', res.data.deptUserInfo.type)
        if (res.data.deptInfo.type == '12') {
          that.getStoreLsitByBranchGroup(res.data.deptInfo.id)
        }
        return true
      } else {
        wx.showToast({
          title: res.message,
          icon: 'none',
          duration: 2000
        })
        return false
      }
    })
  },


  // 右侧操作
  // 获取下一级部门列表
  getChildDeptList(sortId) {
    let that = this
    let odata = {
      sortId: sortId
    }

    mrzzapi.fans.getUserListAndDeptInfoBySortId(odata).then(res => {

      if (res.code == 200) {
        let sortRightlistNull = false
        if (res.data.childDeptInfo.list.length == 0) {
          sortRightlistNull = true
        }
        that.setData({
          sortRightlist: res.data.childDeptInfo.list,
          sortRightlistNull: sortRightlistNull
        })
        return true
      } else {
        wx.showToast({
          title: res.message,
          icon: 'none',
          duration: 2000
        })
        return false
      }
    })
  },

  // 右侧操作
  // 获取下一级用户列表 13
  showRightNext(event) {
    let that = this
    let odata = {
      sortId: event.currentTarget.dataset.id
    }
    console.log(event.currentTarget.dataset.type)
    let type = event.currentTarget.dataset.type
    if (type == '2') {
      return
    }
    console.log('获取下一级用户列表 13')
    mrzzapi.fans.getUserListBySortId(odata).then(res => {
      if (res.code == 200) {
        let userRightlistNull = false
        if (res.data.deptUserInfo.list.length == 0) {
          userRightlistNull = true
        }
        that.setData({
          currentRightParentId: event.currentTarget.dataset.id,
          userRightlist: res.data.deptUserInfo.list,
          userRightlistNull: userRightlistNull,
          deptRightInfo: res.data.deptInfo
        })
        // 获取下一级部门列表
        that.getChildDeptList(event.currentTarget.dataset.id)
        if (res.data.deptInfo.type == '12') {
          that.getStoreLsitByBranchGroup(res.data.deptInfo.id)
        }
        return true
      } else {
        wx.showToast({
          title: res.message,
          icon: 'none',
          duration: 2000
        })
        return false
      }
    })
  },

  //右侧操作
  // 返回上一级 14
  rightGoBack() {
    let that = this
    if (that.data.currentRightParentId == that.data.rightParentId) {
      that.setData({
        modalName: null,
      })
      return
    }
    let odata = {
      sortId: that.data.currentRightParentId
    }
    mrzzapi.fans.getParentIdBySortId(odata).then(res => {
      console.log(res)
      if (res.code == 200) {
        that.setData({
          currentRightParentId: res.data,
        })
        console.log('currentRightParentId',res)
        let newData = {
          sortId:res.data
        }
        // 将父id作为当前id
        mrzzapi.fans.getUserListBySortId(newData).then(res => {
          if (res.code == 200) {
            let userRightlistNull = false
            if (res.data.deptUserInfo.list.length == 0) {
              userRightlistNull = true
            }
            console.log('回上一级',res)
            that.setData({
              currentRightParentId: that.data.currentRightParentId,
              userRightlist: res.data.deptUserInfo.list,
              userRightlistNull: userRightlistNull,
              deptRightInfo: res.data.deptInfo
            })
            // 获取上一级部门列表
            that.getChildDeptList(that.data.currentRightParentId)
            return true
          } else {
            wx.showToast({
              title: res.message,
              icon: 'none',
              duration: 2000
            })
            return false
          }
        })
      } else {
        wx.showToast({
          title: res.message,
          icon: 'none',
          duration: 2000
        })
        return false
      }
    })

  },
  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    console.log('userlist onShow');

    let that = this
    if (options && options.isfrom) {
      that.setData({
        isfrom: options.isfrom
      })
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