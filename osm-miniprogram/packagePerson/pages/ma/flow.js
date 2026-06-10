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
    active: 0,
    unDopage: 1,                       // 当前页码
    unDototal: 0,                      // 当页条数
    unDolimit: 10,                     // 每页显示数量
    unDolist: [],                      // 列表数据
    unDototalPage: 1,                  // 总页数
    unDototalCount: 0,                 // 总条数
    unDoisLastPages: false,
    page: 1,                       // 当前页码
    total: 0,                      // 当页条数
    limit: 10,                     // 每页显示数量
    list: [],                      // 列表数据
    totalPage: 1,                  // 总页数
    totalCount: 0,                 // 总条数
    isLastPages: false,
    show: false,
    currentPickOaCode: '',         //当前选择的oaCode
    currentPickHandlephone: '',    //当前选择的处理人手机号
    currentPickNode: '',           //当前选择的节点
    isShowApproval: false,         //是否显示审批理由填写
    approvalReason: '',            //审批理由
    applyPage: 1,                  // 当前页码
    applyLimit: 10,                // 每页显示数量
    isApplyLastPages: false,       // 是否是最后一页
    applyTotalPage: 1,             // 总页数
    applyTotalCount: 0,            // 总条数
    applyTotal: 0,                 // 当页条数
    applyList: [],                 // 列表数据

  },

  onChange(event) {
    let that = this
    let index = event.detail.index
    if (index == 0) {
      that.backTop()
      that.getUndoApplyLog(1);
    }else if(index == 1){
      that.backTop()
      that.getDoApplyLog(1);
    } 
    else {
      that.backTop()
      that.getApplyLog(1);
    }
    that.setData({
      active: index
    })
    // console.log(that.data.active)
  },

  // 查看OA详情
  goOaDetail(e) {
    let oaCode = e.currentTarget.dataset.oacode
    // console.log(oaCode)
    wx.navigateTo({
      url: '/packagePerson/pages/ma/newoadetail?oacode=' + oaCode
    })
  },

  // 回到顶部
  backTop() {
    wx.pageScrollTo({
      scrollTop: 0
    })
  },

  // 获取用户待办记录
  getUndoApplyLog(type) {
    // console.log('getUndoApplyLog')
    let that = this
    if(type == 1 && that.data.unDototal >= 1){
      // 说明是切换tab
      return false  
    }
    // console.log(that.store.data.userInfo.phone)
    let odata = {
      phone: that.store.data.userInfo.phone,
      page: that.data.unDopage,
      limit: that.data.unDolimit
    }
    // console.log(odata)
    mrzzapi.fans.getUnDoOaPageList(odata).then(res => {
      if (res.code == 200) {
        let unDoisLastPages = false
        // 判断是否是最后一页
        if (that.data.unDopage >= that.data.unDototalPage) {
          unDoisLastPages = true;
        }
        let list = res.data.list
        list.forEach(element => {
          // 去除create_at的前5个字符,只保留时间

          element.short_time = element.create_at.substring(5)
        });
        let oldList = that.data.unDolist
        that.setData({
          unDolist: oldList.concat(list),
          unDototalPage: res.data.totalPage,
          unDototalCount: res.data.totalCount,
          unDototal: res.data.total,
          unDoisLastPages: unDoisLastPages
        })
      }
    })
  },

  // 获取用户发起记录
  getApplyLog(type) {
    let that = this
    if(type == 1 && that.data.applyTotal >= 1){
      // 说明是切换tab
      return false  
    }
    let odata = {
      phone: that.store.data.userInfo.phone,
      page: that.data.applyPage,
      limit: that.data.applyLimit
    }

    // console.log(odata)
    mrzzapi.fans.getOaPageList(odata).then(res => {
      if (res.code == 200) {
        let isApplyLastPages = false
        // 判断是否是最后一页
        if (that.data.applyPage >= that.data.applyTotalPage) {
          isApplyLastPages = true;
        }
        let list = res.data.list
        list.forEach(element => {
          // 去除create_at的前5个字符,只保留时间

          element.short_time = element.create_at.substring(5)
        });
        let oldList = that.data.applyList
        that.setData({
          applyList: oldList.concat(list),
          applyTotalPage: res.data.totalPage,
          applyTotalCount: res.data.totalCount,
          applyTotal: res.data.total,
          isApplyLastPages: isApplyLastPages
        })
      }
    })
  },

  // 获取用户已办记录
  getDoApplyLog(type) {
    let that = this
    if(type == 1 && that.data.total >= 1){
      // 说明是切换tab
      return false  
    }
    let odata = {
      phone: that.store.data.userInfo.phone,
      page: that.data.page,
      limit: that.data.limit
    }
    mrzzapi.fans.getDoOaPageList(odata).then(res => {
      if (res.code == 200) {
        let isLastPages = false
        // 判断是否是最后一页
        if (that.data.page >= that.data.totalPage) {
          isLastPages = true;
        }
        let list = res.data.list
        list.forEach(element => {
          // 去除create_at的前5个字符,只保留时间

          element.short_time = element.create_at.substring(5)
        });
        let oldList = that.data.list
        that.setData({
          list: oldList.concat(list),
          totalPage: res.data.totalPage,
          totalCount: res.data.totalCount,
          total: res.data.total,
          isLastPages: isLastPages
        })
      }
    })
  },

  // 审批理由填写
  onChangeApprovalReason(event) {
    let that = this
    // event.detail 为当前输入的值
    console.log(event.detail);
    that.setData({
      approvalReason: event.detail
    })
  },

  // 审批流程
  approvalFlow(e) {
    let that = this
    // 1 审核通过 2 审核不通过
    let result = e.currentTarget.dataset.result
    if (result == 1 || result == '1') {
      let currentPickOaCode = that.data.currentPickOaCode
      let currentPickHandlephone = that.data.currentPickHandlephone
      let currentPickNode = that.data.currentPickNode
      let odata = {
        oaCode: currentPickOaCode,
        phone: currentPickHandlephone,
        node: currentPickNode,
        result: result
      }
      // 执行审批通过
      that.approvalReport(odata)
    } else {
      let isShowApproval = that.data.isShowApproval
      if(isShowApproval == true){
        let approvalReason = that.data.approvalReason
        if (approvalReason == '' || approvalReason == null) {
          wx.showToast({
            title: '请填写审批理由',
            icon: 'none',
            duration: 2000
          })
          return false
        }else{
          let currentPickOaCode = that.data.currentPickOaCode
          let currentPickHandlephone = that.data.currentPickHandlephone
          let currentPickNode = that.data.currentPickNode
          let odata = {
            oaCode: currentPickOaCode,
            phone: currentPickHandlephone,
            node: currentPickNode,
            result: result,
            approvalReason: approvalReason
          }
          // console.log(odata)
          // 执行审批不通过
          that.approvalReport(odata)
        }
      }else{
      // 显示审批理由填写
      that.setData({
        isShowApproval: true
      })
      return false
    }

    }
  },

  // 审批结果上报
  approvalReport(odata) {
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
    // 关闭弹窗
    that.onClose()
    // 刷新待办
    that.getUndoApplyLog();
  },

  // 选择审批结果
  chooseResult(e) {
    let that = this
    let oastatus = e.currentTarget.dataset.oastatus
    let oaCode = e.currentTarget.dataset.oacode
    if(oastatus == '7' || oastatus == 7){
      wx.navigateTo({
        url: '/packagePerson/pages/ma/editOa?oacode=' + oaCode
      })
    }else{
      let handlephone = e.currentTarget.dataset.handlephone
      let node = e.currentTarget.dataset.node
      that.setData({
        show: true,
        currentPickOaCode: oaCode,
        currentPickHandlephone: handlephone,
        currentPickNode: node
      })
    }

  },

  // 关闭弹窗
  onClose() {
    let that = this
    that.setData({
      show: false,
      isShowApproval: false,
      approvalReason: ''
    })
  },

  unReady(){
    app.unReady()
  },

  goUserJoin() {
    wx.navigateTo({
      url: '/packagePerson/pages/ma/apply'
    })
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    // console.log('onLoad')

  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady() {
    // console.log('onReady')

  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {
    let that = this
    // console.log('onShow')
    app.checkLogin(function () {
      // console.log(that.store.data.userInfo.phone)
      that.getUndoApplyLog();


    })
  },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide() {
    // console.log('onHide')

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
    let that = this;
    let active = that.data.active
    if (active == 0) {
      // 判断当前页数是否小于等于总页数
      let unDopage = that.data.unDopage;
      let unDototalPage = that.data.unDototalPage;
      if (unDopage < unDototalPage) {
        // console.log('加载下一页')
        unDopage++;
        that.setData({
          unDopage: unDopage
        });
        that.getUndoApplyLog(2);
      } else {
        // console.log('已经是最后一页了')
        that.setData({
          unDoisLastPages: true
        });
      }
    } else if(active == 1) {
      // 判断当前页数是否小于等于总页数
      let page = that.data.page;
      let totalPage = that.data.totalPage;
      if (page < totalPage) {
        // console.log('加载下一页')
        page++;
        that.setData({
          page: page
        });
        that.getDoApplyLog(2);
      } else {
        // console.log('已经是最后一页了')
        that.setData({
          isLastPages: true
        });
      }
    }else{
      // 判断当前页数是否小于等于总页数
      let applyPage = that.data.applyPage;
      let applyTotalPage = that.data.applyTotalPage;
      if (applyPage < applyTotalPage) {
        // console.log('加载下一页')
        applyPage++;
        that.setData({
          applyPage: applyPage
        });
        that.getApplyLog(2);
      } else {
        // console.log('已经是最后一页了')
        that.setData({
          isApplyLastPages: true
        });
      }
    }



  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {

  }
})