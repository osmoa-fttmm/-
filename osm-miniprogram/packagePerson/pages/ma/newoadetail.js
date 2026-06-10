import create from '../../../utils/create'
import store from '../../../store/index'
import mrzzapi from '../../../apimrzz/mrzzapi'

const app = getApp()

create.Page(store, {

  use: [
    'userInfo'
  ],

  /**
   * 页面的初始数据
   */
  data: {
    oaCode: '',
    oaInfo: '',
    showAddComment: false,
    commentContent: '',
    currentRole: {},
    page: 1,
    limit: 10,
    pages: 1,
    total: 0,
    isLastPage: false,
    isEmpty: true,
    commentList: [],
    approvalReason: '',
  },

  approvalFlow(e) {
    let that = this
    // 1 审核通过 2 审核不通过
    let result = e.currentTarget.dataset.result
    if (result == 1 || result == '1') {
      let odata = {
        oaCode: that.data.oaCode,
        phone: that.store.data.userInfo.phone,
        node: that.data.oaInfo.node,
        result: result
      }
      // 执行审批通过

      that.approvalReport(odata)
    } else {
      if (that.data.approvalReason == '' || that.data.approvalReason == null) {
        wx.showToast({
          title: '请填写审批理由',
          icon: 'none',
          duration: 2000
        })
        return false
      } else {
        let odata = {
          oaCode: that.data.oaCode,
          phone: that.store.data.userInfo.phone,
          node: that.data.oaInfo.node,
          result: result,
          approvalReason: that.data.approvalReason
        }
        // 执行审批不通过
        that.approvalReport(odata)
      }
    }
  },

  approvalReport(odata) {
    console.log('执行审批', odata)
    let that = this
    mrzzapi.fans.approval(odata).then(res => {
      that.approvalEnd(res.code)
    })
  },

  // 审批结束
  approvalEnd(code) {
    let that = this
    if (code == 200) {
      // 提示审批成功
      wx.showToast({
        title: '操作成功',
        icon: 'success',
        duration: 2000
      })
    } else {
      // 提示审批失败
      wx.showToast({
        title: '发生错误',
        icon: 'none',
        duration: 2000
      })
    }
    // 刷新OA详情
    that.getOaInfo();
  },

  onChangeApprovalReason(event) {
    this.setData({
      approvalReason: event.detail
    })
  },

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
            that.setData({
              currentRole: res.data.defaultRoleSortInfo,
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

  addComment() {
    let that = this
    if (that.data.commentContent == '') {
      wx.showToast({
        title: '请输入评论内容',
        icon: 'none',
        duration: 1500,
        mask: false,
      });
      return
    }
    let odata = {
      oa_code: that.data.oaCode,
      name: that.data.currentRole.role_info.name,
      phone: that.store.data.userInfo.phone,
      content: that.data.commentContent
    }
    mrzzapi.minimaOa.addComment(odata).then(res => {
      if (res.code == 200) {
        wx.showToast({
          title: '评论成功',
          icon: 'none',
          image: '',
          duration: 1500,
          mask: false,
          success: (result) => {
            that.getOaComment()
            that.setData({
              showAddComment: false,
              commentContent: ''
            })
          },
          fail: () => { },
          complete: () => { }
        });
      }
    })
  },

  getOaComment() {
    let that = this
    let odata = {
      page: that.data.page,
      limit: that.data.limit,
      oa_code: that.data.oaCode
    }
    mrzzapi.minimaOa.getCommentList(odata).then(res => {
      if (res.code == 200) {
        let list = res.data.list
        if (list.length > 0) {
          list.forEach(element => {
            element.short_time = element.create_at.substring(5)
          });
        }
        that.setData({
          commentList: list,
          total: res.data.total,
          pages: res.data.pages,
          isEmpty: res.data.total == 0 ? true : false,
          isLastPage: res.data.pages == that.data.page ? true : false
        })
      }
    })
  },

  onChangeComment(event) {
    this.setData({
      commentContent: event.detail
    })
  },

  showComment() {
    this.setData({
      showAddComment: true
    })
  },
  onCloseAddComment() {
    this.setData({
      showAddComment: false
    })
  },
  onClickTab(event) {
    console.log(event)
    let index = event.detail.index
    let that = this
    that.setData({
      active: index
    })
  },
  getOaInfo() {
    let that = this
    let odata = {
      oa_code: that.data.oaCode
    }
    mrzzapi.fans.getOaDetail(odata).then(res => {
      if (res.code == 200) {
        let short_time = res.data.update_at.substring(5)
        let oaInfo = res.data
        oaInfo.short_time = short_time
        let oaLogList = oaInfo.oaLogInfo.list
        if (oaInfo.oaLogInfo.total > 0) {
          oaLogList.forEach(element => {
            element.short_time = element.update_at.substring(5)
            element.short_time_type = that.getShortTime(element.update_at)
          });
        }
        oaInfo.oaLogInfo.list = oaLogList
        that.setData({
          oaInfo: oaInfo
        })
      }
    })
  },

  // 传入时间，计算in（今天、昨天、x天前）
  getShortTime(update_at) {
    let now = new Date()
    let time = new Date(update_at)
    let diff = now.getTime() - time.getTime()
    let days = diff / (1000 * 60 * 60 * 24)
    // day取整
    days = parseInt(days)
    if (days < 1) {
      // 如果是今天的时间，返回今天 不是的话 返回昨天

      return '一天内'
    } else if (days < 2) {
      return '一天前'
    } else if (days >= 2 && days < 7) {
      return days + '天前'
    } else if (days >= 7 && days < 30) {
      return parseInt(days / 7) + '周前'
    } else if (days >= 30 && days < 365) {
      return parseInt(days / 30) + '月前'
    } else {
      return parseInt(days / 365) + '年前'
    }
  },

  copyText(e) {
    let text = e.currentTarget.dataset.text
    app.copyText(text)
  },

  goBack() {
    wx.navigateBack({
      delta: 1,
      fail: () => {
        wx.navigateTo({
          url: '/packagePerson/pages/ma/flow',
        });
      }
    });
  },

  unReady(){
    app.unReady()
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    let that = this
    if (options && options.oacode) {
      that.setData({
        oaCode: options.oacode
      })
    } else {
      // 获取流程发生错误
      wx.showToast({
        title: '获取失败',
        icon: 'none',
        image: '',
        duration: 1500,
        mask: false,
        success: () => {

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
      that.getFansRoleByPhone();
      that.getOaComment();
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