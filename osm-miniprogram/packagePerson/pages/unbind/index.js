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
    phoneOrMember:"",
    unbindList: [],
    isOnSearch:false,
    isEmpty:true,

    // tab
    active: 0,

    // 加载
    loadding: false,

    // 管理员
    maUserList: [],
    maUserListIsEmpyt: true,
    addFormName: "",
    addFormPhone: "",
    unbindIcon: "https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/b9883119-39b5-44f4-b2d5-b2e8b0ba7bcc.png"

  },

  unbindOfficialMember(e) {
    let that = this;
    let odata = {
      id: e.currentTarget.dataset.id,
      phone: e.currentTarget.dataset.phone,
      member_code: e.currentTarget.dataset.member_code
    }
    mrzzapi.unbindOfficialMember.upBindMember(odata).then(res => {
      if (res.code == 200) {
        app.myShowToast('解绑成功');
        that.onSearch()
      } else {
        app.myShowToast(res.msg);
      }
    })
  },

  // 搜索
  setQueryText(e) {
    this.setData({
      phoneOrMember: e.detail
    })
  },
  onSearch(){
    let that = this;
    // 检查表单完整性
    if (that.data.phoneOrMember == "") {
      app.myShowToast('请输入手机号或会员号')
      return
    }
    that.setData({
      isOnSearch: true
    })
    let params = {
      querytext: that.data.phoneOrMember
    }
    mrzzapi.unbindOfficialMember.selectRecord(params).then(res => {
      if (res.code == 200) {
        that.setData({
          unbindList: res.data.list,
          isEmpty: res.data.total == 0
        })
      }else{
        that.setData({
          isEmpty: true
        })
        app.myShowToast(res.msg)
      }
    })
  },

  // 切换tab
  onChangeActive(event) {
    console.log('onChangeActive')
    this.setData({
      active: event.detail.name
    });
    if (event.detail.name == 1) {
      this.getMaUserList()
    }
  },

  // 获取全部管理员
  getMaUserList() {
    console.log('getMaUserList')
    let that = this;
    that.setData({
      loadding: true
    })
    mrzzapi.unbindOfficialMember.getMaUserAllList({}).then(res => {
      if (res.code == 200) {
        that.setData({
          maUserList: res.data.list,
          maUserListIsEmpyt: res.data.total == 0,
          loadding: false
        })
      }else{
        that.setData({
          loadding: false,
          maUserListIsEmpyt: true
        })
        app.myShowToast(res.msg)
      }
    })
  },

  // 新增管理员
  setName(e) {
    this.setData({
      addFormName: e.detail
    })
  },
  setPhone(e) {
    this.setData({
      addFormPhone: e.detail
    })
  },
  addMaUser() {
    let that = this;
    // 先检查表单完整性
    if (that.data.addFormName == "" || that.data.addFormPhone == "") {
      app.myShowToast('请填写完整信息')
      return
    }
    let params = {
      name: that.data.addFormName,
      phone: that.data.addFormPhone
    }
    that.setData({
      loadding: true
    })
    mrzzapi.unbindOfficialMember.addMaUser(params).then(res => {
      if (res.code == 200) {
        that.setData({
          addFormName: "",
          addFormPhone: "",
          loadding: false
        },()=>{
          that.getMaUserList()
        })
      }else{
        that.setData({
          loadding: false
        })
        app.myShowToast(res.msg)
      }
    })
  },

  // 删除管理员
  delMa(e){
    let that = this;
    let phone = e.currentTarget.dataset.phone
    wx.showModal({
      title: '提示',
      content: '确定删除该管理员？',
      success(res) {
        if (res.confirm) {
          that.delMaUser(phone)
        }
      }
    })
  },
  delMaUser(phone) {
    let that = this;
    let params = {
      phone: phone
    }
    that.setData({
      loadding: true
    })
    mrzzapi.unbindOfficialMember.delMaUser(params).then(res => {
      if (res.code == 200) {
        that.setData({
          loadding: false
        },()=>{
          that.getMaUserList()
        })
      }else{
        that.setData({
          loadding: false
        })
        app.myShowToast(res.msg)
      }
    })
  },


  onShow() {
    let that = this;
    app.checkLogin(function () {
      if (app.showDialog('公众号会员解绑管理')) { return };
      that.checkPermission()
    });
  },

  checkPermission() {
    let that = this;
    let params = {
      phone: that.store.data.userInfo.phone
    }
    mrzzapi.unbindOfficialMember.isMaExistRecord(params).then(res => {
      if (res.code == 200) {
        // that.handleActive()
      }else{
        app.backToPage('没有相关权限')
      }
    })
  },

})