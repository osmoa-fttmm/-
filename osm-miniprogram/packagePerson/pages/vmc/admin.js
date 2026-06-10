import create from '../../../utils/create'
import store from '../../../store/index'
import mrzzapi from '../../../apimrzz/mrzzapi'
const app = getApp()

create.Page(store, {
  use: [
    'screenHeight',
    'topLift',
    'bottomLift',     //底部需要提升高度
    'isBan',          //是否封禁
    'isVip',          //是否会员
    'isLogin',        //成功获取个人信息
    'userInfo',       //个人信息
    'userIdentity',   //用户身份
    'isGuide',        //是否导购
    'inviteOpenid',   //邀请人openid
    'openid',
    'deviceModel',     //设备型号
    'isTapShare',
  ],
  /**
   * 页面的初始数据
   */
  data: {
    // 是否为管理员
    isAdmin: false,
    // 管理员信息
    adminInfo: {},

    // 界面图片
    adminicon1: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/vmc/admin-icon1.png',
    adminicon2: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/vmc/admin-icon2.png',
    adminicon3: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/vmc/admin-icon3.png',
    adminicon4: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/vmc/admin-icon4.png',
    adminicon5: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/vmc/admin-icon5.png',

    // 活动选择
    showAcChoose: false,
    acActions: [],
    currentChoose: {},

    showVer: false,
    verCode: '',
    showCreate: false,
    showConfig: false,

    createCode: '',

    showStart: false,
    showEnd: false,

    scanInfo: {},
    showScanResult: false,
  },
  showAcChoosePopup() {
    this.setData({
      showAcChoose: true
    });
  },
  onCloseAcChoose() {
    this.setData({
      showAcChoose: false
    });
  },
  onCloseScanResult() {
    this.setData({
      showScanResult: false
    })
  },

  scanCode() {
    let that = this;
    wx.scanCode({
      onlyFromCamera: false,
      success(res) {
        console.log(res);
        if (res.path) {
          let path = res.path;
          // 检查是否含有 packagePerson/pages/vmc/index
          if (path.indexOf('packagePerson/pages/vmc/index') != -1) {
            let arr = path.split('?');
            // packagePerson/pages/vmc/index?id=1
            if (arr.length > 1) {
              let arr2 = arr[1].split('=');
              if (arr2.length > 1) {
                let id = arr2[1];
                console.log(id);
                let acActions = that.data.acActions;
                let currentChoose = {};
                acActions.forEach(item => {
                  if (item.id == id) {
                    currentChoose = item;
                  }
                })
                if (currentChoose.id) {
                  that.setData({
                    scanInfo: currentChoose,
                    showScanResult: true
                  })
          
                } else {
                  app.myShowToast('该活动已下线，请上线再扫码');
                  that.setData({
                    scanInfo: {},
                    showScanResult: false
                  })
                }
              }
            }
          } else {
            app.myShowToast('非派样机活动小程序码');
            that.setData({
              scanInfo: {},
              showScanResult: false
            })
          }
        } else {
          app.myShowToast('非小程序二维码');
          that.setData({
            scanInfo: {},
            showScanResult: false
          })
        }
      }
    })
  },

  // checkVer
  checkVer() {
    let that = this;
    let odata = {};
    odata.sessioncode = that.data.verCode;
    console.log(odata);
    // 进行检查，首先必须要相应活动，然后不能为空，然后必须是6位的数字
    if (that.data.currentChoose.machineid == undefined || that.data.currentChoose.machineid == '') {
      wx.showToast({
        title: '请选择活动',
        icon: 'none',
        duration: 2000
      })
      return;
    }
    if (that.data.verCode == '') {
      wx.showToast({
        title: '请输入取货码',
        icon: 'none',
        duration: 2000
      })
      return;
    }
    if (that.data.verCode.length != 6) {
      wx.showToast({
        title: '取货码必须为6位',
        icon: 'none',
        duration: 2000
      })
      return;
    }
    odata.machine_id = that.data.currentChoose.machineid;
    that.checkVerCode(odata);
  },
  checkVerCode(odata) {
    let that = this;
    mrzzapi.vmc.isExistOrder(odata).then(res => {
      if (res.code == 200) {
        if (res.data) {
          // 核销
          that.verification(odata);
        } else {
          wx.showToast({
            title: '取货码不存在',
            icon: 'none',
            duration: 2000
          })
        }
      }
    })
  },
  verification(odata) {
    let that = this;
    mrzzapi.vmc.inputOrder(odata).then(res => {
      if (res.code == 200) {
        wx.showToast({
          title: '核销成功',
          icon: 'none',
          duration: 2000
        })
        that.setData({
          verCode: ''
        })
        that.onCloseVerPopup();
      } else {
        wx.showToast({
          title: res.msg,
          icon: 'none',
          duration: 2000
        })
      }
    })
  },
  onSelectAc(event) {
    // 在acActions中选择name = event.detail,然后将对象赋值给currentChoose
    let that = this;
    let acActions = that.data.acActions;
    let currentChoose = {};
    acActions.forEach(item => {
      if (item.name == event.detail.name) {
        currentChoose = item;
      }
    })
    that.setData({
      currentChoose: currentChoose
    })
  },

  createOrderSystem() {
    let that = this;
    let odata = {};
    odata.machine_id = that.data.currentChoose.machineid;
    odata.ex_limit = that.data.currentChoose.limit_time;
    if (that.data.currentChoose.machineid == undefined || that.data.currentChoose.machineid == '') {
      wx.showToast({
        title: '请选择活动',
        icon: 'none',
        duration: 2000
      })
      return;
    }
    mrzzapi.vmc.createOrderSystem(odata).then(res => {
      if (res.code == 200) {
        that.setData({
          createCode: res.data
        }, () => {
          that.showCreatePopup();
        })
        wx.showToast({
          title: '生成成功',
          icon: 'none',
          duration: 2000
        })
      } else {
        wx.showToast({
          title: res.msg,
          icon: 'none',
          duration: 2000
        })
      }
    })
  },
  copyCode() {
    app.copyText(this.data.createCode);
  },
  goRecord() {
    wx.navigateTo({
      url: '/packagePerson/pages/vmc/record',
    })
  },
  showVerPopup() {
    this.setData({
      showVer: true,
      showCreate: false,
      showConfig: false
    });
  },

  showCreatePopup() {
    this.setData({
      showVer: false,
      showCreate: true,
      showConfig: false
    });
  },
  showConfigPopup() {
    this.setData({
      showVer: false,
      showCreate: false,
      showConfig: true
    });
  },
  onCloseVerPopup() {
    this.setData({
      showVer: false
    });
  },
  onCloseCreatePopup() {
    this.setData({
      showCreate: false,
      createCode: ''
    });
  },
  onChangeVerCode(event) {
    this.setData({
      verCode: event.detail
    });
  },
  onCloseConfigPopup() {
    this.setData({
      showConfig: false
    });
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {
    let that = this;
    app.checkLogin(function () {
      that.isAdmin();
      that.getAcSelectList();
    });
  },

  // 获得全部活动列表
  getAcSelectList() {
    let that = this;
    let odata = {};
    mrzzapi.vmc.getAcSelectList(odata).then(res => {
      if (res.code == 200) {
        let list = res.data;
        let acActions = [];
        list.forEach(item => {
          let obj = {};
          obj.name = item.name + '[ ' + item.status + ' ]';
          obj.machineid = item.machineid;
          obj.store_id = item.store_id;
          obj.limit_time = item.limit_time;
          obj.store_name = item.store_name;
          obj.start_at = item.start_at;
          obj.end_at = item.end_at;
          obj.id = item.id;
          acActions.push(obj);
        })
        that.setData({
          acActions: acActions,
          currentChoose: acActions[0]
        })
      }
    })
  },

  // 判断是否为管理员
  isAdmin() {
    let that = this;
    let odata = {};
    console.log(that.store.data.userInfo.phone);
    odata.phone = that.store.data.userInfo.phone;
    mrzzapi.vmc.isAdmin(odata).then(res => {
      if (res.code == 200) {
        that.setData({
          isAdmin: res.data
        })
        if (res.data) {
          that.getAdminInfo();
        } else {
          that.setData({
            isAdmin: false
          })
        }
      } else {
        that.setData({
          isAdmin: false
        })
      }
    })
  },

  // 获取管理员信息
  getAdminInfo() {
    let that = this;
    let odata = {};
    odata.phone = that.store.data.userInfo.phone;
    mrzzapi.vmc.adminDetail(odata).then(res => {
      if (res.code == 200) {
        that.setData({
          adminInfo: res.data
        })
      }
    })
  },

})