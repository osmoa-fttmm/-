import create from '../../../utils/create'
import store from '../../../store/index'
import mrzzapi from '../../../apimrzz/mrzzapi'
import subapi from '../../../api/subapi'
const app = getApp()

create.Page(store, {
  use: [
    'isVip',          //是否会员
    'isLogin',        //成功获取个人信息
    'userInfo',       //个人信息
    'openid',
    'isTapShare',
  ],

  /**
   * 页面的初始数据
   */
  data: {

    // image
    bgUrl: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhfto/infoput/bg.png',
    clearUrl: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhfto/infoput/clear.png',
    card1Url: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhfto/infoput/card1.png',
    card2Url: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhfto/infoput/card2.png',
    shanziUrl: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhfto/infoput/shanzi.png',
    bxt1Url: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhfto/infoput/bxt1.png',
    bxt2Url: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/bhfto/infoput/bxt2.png',

    // data
    checkResult: false,  // 是否有操作权限
    phone: "",  // 当前登录用户手机号
    adminiInfo: {},  // 管理员信息

    // 城市库存
    gift1Nums: 0,
    gift2Nums: 0,
    gift3Nums: 0,
    gift4Nums: 0,
    gift5Nums: 0,

    // input
    showAcInput: false, // 是否显示活动选择弹窗
    isSetAc: false, // 是否已经设置好了活动
    isPickAc: false, // 是否已经领取了活动
    acText: "", // 当前选择的活动
    showAcSelect: false, // 是否显示活动选择
    columnsAcT: [], // 活动选择
    columnsAc: [], // 元数据
    chooseAc:{} , // 当前选择的活动


    // 二维码
    showQrCode: false, // 是否显示二维码
    currentQrcode: '', // 当前二维码的base64




  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {
    let that = this;
    app.checkLogin(function () {
      if (app.showDialog('百货2025年3月周边抽奖活动')) { return };
      // 检查操作权限
      that.checkPhone();
    });
  },

  // init

  // 第一步：检查手机号是否有权限
  checkPhone() {
    let that = this;
    let odata = {}
    if (that.store.data.userInfo.phone) {
      // 已注册
      odata.phone = that.store.data.userInfo.phone
    } else {
      // 未注册
      wx.showToast({
        title: '请先注册',
        icon: 'none',
        duration: 2000
      })
      that.setData({
        checkResult: false,
      })
      return;
    }

    // 查询手机号是否有权限
    mrzzapi.bhftsignin.checkAdministratorPhone(odata).then(res => {
      if (res.code == 200) {
        if (res.data.status == 'ok') {
          // 有权限
          // 库存限制采用的是城市库存总和
          that.setData({
            checkResult: true,  // 有操作权限
            phone: res.data.phone,  // 手机号
            adminiInfo: res.data.remark,  // 管理员信息
          })
        } else {
          // 无权限
          wx.showToast({
            title: '无权限',
            icon: 'none',
            duration: 2000
          })
          that.setData({
            checkResult: false,
          })
        }
      } else {
        // 接口错误
        wx.showToast({
          title: '数据获取失败',
          icon: 'none',
          duration: 2000
        })
        that.setData({
          checkResult: false,
        })
      }
    })
  },

  // 显示底部选择弹窗
  showAcInput() {
    // 先去检查活动清单
    let that = this
    let odata = {}
    if (that.store.data.userInfo.phone) {
      // 已注册
      odata.phone = that.store.data.userInfo.phone
    } else {
      // 未注册
      wx.showToast({
        title: '请先注册',
        icon: 'none',
        duration: 2000
      })
      that.setData({
        checkResult: false,
      })
      return;
    }
    mrzzapi.bhftsignin.getAdminAcSelectList(odata).then(res => {
      if (res.code == 200) {
        if (res.data.status == 'ok') {
          if (res.data.remark.total > 0) {
            that.setData({
              columnsAc: res.data.remark.list,
              columnsAcT: res.data.remark.list.map(item => {
                return item.name
              }),
            })
            // 有数据
            this.setData({
              showAcInput: true,
            })
          } else {
            wx.showToast({
              title: '未配置活动权限',
              icon: 'none',
              duration: 2000
            })
            that.setData({
              showAcInput: false,
            })
          }
        }
      } else {
        // 接口错误
        wx.showToast({
          title: '数据获取失败',
          icon: 'none',
          duration: 2000
        })
        that.setData({
          showAcInput: false,
        })
      }
    })

  },
  // 关闭底部选择弹窗
  onCloseAcInput() {
    this.setData({
      showAcInput: false,
    })
  },
  // 显示顶部picker列表
  showAcSelect(){
    this.setData({
      showAcSelect: true,
    })
  },
  // 关闭顶部picker列表
  onCloseAcSelect() {
    this.setData({
      showAcSelect: false,
    })
  },
  // 
  clearAc(){},
  // 关闭二维码显示
  closeQrCode() {
    let that = this;
    that.setData({
      showQrCode: false
    })
  },

  // value change

  // 选择活动
  onChangeAc(event) {
    const { picker, value, index } = event.detail;
    console.log(`当前值：${value}, 当前索引：${index}`);
    this.setData({
      acText: value,
      isPickAc: true,
      showAcSelect: false,
    })
  },
  // operation

  // 提交数量
  confirmAc() {
    // 去匹配名字活动当前选择的活动
    let that = this;
    that.onCloseAcInput()
    let obi = {}
    // 在columnsAc中找到对应的obj
    for (let i = 0; i < that.data.columnsAc.length; i++) {
      if (that.data.columnsAc[i].name == that.data.acText) {
        obi = that.data.columnsAc[i]
      }
    }
    that.setData({
      isSetAc: true,
      chooseAc: obi
    })
  },
  // 保存二维码
  saveQrCode() {
    let that = this;
    console.log(that.data.currentQrcode)
    app.saveImgInner(that.data.currentQrcode);
  },

  // 生成二维码 链路1
  createSend(e) {
    let that = this;
    let acid = that.data.chooseAc.id;
    if (!acid) {
      wx.showToast({
        title: '请先选择活动',
        icon: 'none',
        duration: 2000
      })
      return;
    }
    that.creatQrScene(52, 'saleAct/pages/bhftsignin/acmain', acid);
  },
  // 生成二维码 链路2
  creatQrScene(type, path, id) {
    let that = this;
    let odata = {
      openid: that.store.data.openid,
      recordId: id,
      storeId: that.store.data.userInfo.storeId,
      type: type
    };
    subapi.home.creatQrScene(odata).then(function (res) {
      if (res.err == 0) {
        if (res.data) {
          that.getQrcode(res.data.id, path);
        }
      } else {
        app.myShowToast(res.msg);
      }
    })
  },
  // 获取生成的二维码，反显
  getQrcode(scene, path) {
    let that = this;
    let odata = {
      path: path,
      scene: scene
    };
    subapi.home.createQrCode(odata).then(function (res) {
      let qr = res.data ? ('data:image/png;base64,' + res.data) : that.store.data.siteResources.qrcode;
      let _odata = {
        img: qr
      }
      mrzzapi.qr.uploadImg(_odata).then(function (result) {
        if (result.code == 200) {
          that.setData({
            showQrCode: true,
            currentQrcode: result.data
          })

          // 门店活动二维码上报
        } else {
          app.myShowToast('生成二维码失败，请联系客服');
        }
      })
    })
  },

  // go
  goRecord() {
    wx.navigateTo({
      url: '/saleAct/pages/bhfto/bacrecord',
    })
  }

})