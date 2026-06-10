import create from '../../../utils/create'
import store from '../../../store/index'
import mrzzapi from '../../../apimrzz/mrzzapi'
import subapi from '../../../api/subapi'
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

  data: {
    // 页面加载完成
    loading: true,

    // 活动id
    id: '',
    // 是否正常进入
    isSuccessIn: false,
    // 活动数据是否加载完成
    isSuccessLoadAc: false,
    acDetail: {},
    // 活动正常进行
    isInTime: false,
    // 用户登录完成
    loading: true,

    // 默认头像
    defaultAvatar: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/vmc/unregisterhead.png',
    mode: '1', // 1 未授权手机号 2 已注册且没有相关记录 3 已注册且有相关记录且待使用 4 已注册且有相关记录且已使用
    
    // expirationStatus 
    expirationStatus:'1', // 1未过期 2已过期
    expirateNums:0,

    orderInfo:{},
    expirateNumsData:{}
  },



  onLoad(options) {
    // 活动id
    if (options.id) {
      this.setData({
        id: options.id,
        isSuccessIn: true
      })
    }else{
      this.setData({
        loading: false
      })
    }
  },

  onShow() {
    let that = this;
    app.checkLogin(function () {
      if (that.data.isSuccessIn) {
        // 获得获得详情
        that.acDetail();
        // 判断当前应该所处的mode模式
        that.checkMode();
      }else{
        that.setData({
          loading: false
        })
      }
    });
  },
  // 获取活动详情
  acDetail() {
    let that = this;
    let odata = {};
    odata.id = that.data.id;
    mrzzapi.vmc.acDetail(odata).then(res => {
      if (res.code == 200) {
        that.setData({
          acDetail: res.data,
          isSuccessLoadAc: true,
          loading: false
        }, () => {
          // 检查活动时间限制
          that.checkTimeLimit();
        })
      }
    })
  },
  // 检查活动时间限制
  checkTimeLimit() {
    let that = this;
    let acDetail = that.data.acDetail;
    let now = new Date().getTime();
    // acDetail.start_at 格式为 2021-08-01 00:00:00
    let startTime = new Date(acDetail.start_at).getTime();
    let endTime = new Date(acDetail.end_at).getTime();
    console.log('当前时间：', now);
    console.log('活动开始时间：', startTime);
    console.log('活动结束时间：', endTime);
    if (now < startTime || now > endTime) {
    } else{
      that.setData({
        isInTime: true
      })
    }
  },


  // 判断当前应该所处的mode模式
  checkMode() {
    let that = this;
    let odata = {};
    odata.openid = that.store.data.openid;
    mrzzapi.vmc.isExistPhone(odata).then(res => {
      if (res.code == 200) {
        if (res.data) {
           // 去获得是否有相关派样机取货码发放记录
           console.log('当前已经授权手机号，去判断是否存在派样机取货码记录');
           that.checkVmcSessionCode();
        } else {
       
           console.log('当前未授权手机号');
           // 情况1：未授权手机号
           that.setData({
             mode: '1'
           })
        }
      }
    })
  },

  // 查询是否存在派样机取货码记录
  checkVmcSessionCode() {
    let that = this;
    let odata = {};
    odata.openid = that.store.data.openid;
    mrzzapi.vmc.isExistVmcRecord(odata).then(res => {
      if (res.code == 200) {
        if (res.data) {
          console.log('当前存在派样机取货码记录');
          that.isUsed();
        } else {
          console.log('当前不存在派样机取货码记录');
          that.setData({
            mode: '2'
          })
        }
      }
    })
  },

  // 查询派样机取货码是否已经使用
  isUsed() {
    let that = this;
    let odata = {};
    odata.openid = that.store.data.openid;
    mrzzapi.vmc.isUsed(odata).then(res => {
      if (res.code == 200) {
        if (res.data) {
          console.log('当前派样机取货码未使用');
          that.setData({
            mode: '3'
          })
          that.orderDetail()
        } else {
          console.log('当前派样机取货码已使用');
          that.setData({
            mode: '4'
          })
        }
      }
    })
  },

  orderDetail(){
    let that = this;
    let odata = {};
    odata.openid = that.store.data.openid;
    mrzzapi.vmc.orderDetail(odata).then(res => {
      if (res.code == 200) {
        that.setData({
          orderInfo:res.data
        })
        that.isExpire()
      }
    })
  },

  isExpire(){
    let that = this;
    let odata = {};
    odata.openid = that.store.data.openid;
    mrzzapi.vmc.isExpire(odata).then(res => {
      if (res.code == 200) {
        that.setData({
          expirationStatus:res.data.status,
          expirateNums:res.data.expired * 1000
        })
      }
    })
  },
  // 注册流程
  // 1、点击授权获取手机号
  getPhoneNumber(e) {
    var that = this;
    var odata = {};
    if (e.detail.iv) {
      if (that.data.phoneCode) {
        odata = {
          "encryptedData": e.detail.encryptedData,
          "iv": e.detail.iv,
          "code": that.data.phoneCode
        };
        that.getMyphone(odata);
      } else {
        wx.login({
          success: (res) => {
            odata = {
              "encryptedData": e.detail.encryptedData,
              "iv": e.detail.iv,
              "code": res.code
            };
            that.getMyphone(odata);
          }
        })
      }
    } else {
      console.log('授权失败，请重新授权');
    }
  },

  // 2、解码获得获取手机号
  getMyphone(odata) {
    let that = this;
    subapi.personal.getPhone(odata).then(function (res) {
      if (res.err == 0) {
        that.data.phoneCode = '';
        if (!res.data) {
          console.log('手机号获取失败，请刷新重试或直接提交');
          return
        }
        that.setData({
          phone: res.data,
        },()=>{
          that.saveUserInfo();
        })

      } else {
        console.log('手机号解码失败');
        console.log(res.msg);
      }
    })
  },

  // 3、保存手机号
  saveUserInfo() {
    let that = this;
    let info = {};
    let length = 8;
    let numbers = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', 'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z', 'a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k', 'l', 'm', 'n', 'o', 'p', 'q', 'r', 's', 't', 'u', 'v', 'w', 'x', 'y', 'z'];
    let keys = [];
    let sessionID = '';
    while (keys.length < length) {
      let randomNumber = Math.floor(Math.random() * numbers.length);
      if (keys.indexOf(randomNumber) === -1) {
        keys.push(randomNumber);
      }
    }
    for (let i = 0; i < length; i++) {
      if (i == 0 && keys[i] === 0) {
        sessionID += numbers[keys[i + 1]];
      } else {
        sessionID += numbers[keys[i]];
      }
    }
    // 昵称
    let str = sessionID.split('').sort(function () { return 0.5 - Math.random() }).join('');
    info.nickName = '用户' + str;
    // todo 临时头像
    info.avatarUrl = that.data.defaultAvatar;
    let odata = {
      avatarUrl: info.avatarUrl,
      city: '',
      country: '',
      gender: 0,
      language: 'zh_CN',
      nickName: decodeURIComponent(info.nickName),
      openId: that.store.data.openid,
      province: '',
      storeId: that.data.acDetail.store_id,
      phone: that.data.phone,
    }
    subapi.personal.saveInfos(odata).then(function (res) {
      if (res.err == 0) {
        that.store.data.userInfo = res.data;
        that.store.data.userInfo.nickName = decodeURIComponent(that.store.data.userInfo.nickName);
        that.store.data.fansType = 3;
        app.setUserPower(res.data);
        that.subForm();
      } else {
        app.myShowToast(res.msg);
      }
    })
  },
  subForm() {
    let that = this;
    let odata = {};
    odata.openid = that.store.data.openid;
    odata.phone = that.data.phone;
    odata.storeId = that.data.acDetail.store_id;
    odata.userType = 1;
    subapi.personal.register(odata).then(function (res) {
      if (res.err == 0) {
        that.store.data.userInfo = res.data;
        that.store.data.fansType = 4;
        app.setUserPower(res.data);
        wx.showToast({
          title: '注册成功' + (res.data.score ? (' +' + res.data.score + '币') : ''),
          icon: 'success',
          duration: 1000,
          mask: true,
          success: function () {
            // 调用派样机取货码发放接口
            console.log('调用派样机取货码发放接口');
            that.createOrder();
            that.setData({
              mode:'3'
            })
          }
        })
      } else {
        app.myShowToast(res.msg);
      }
      that.data.subKey = true;
    })
  },

  createOrder() {
    let that = this;
    let odata = {};
    odata.openid = that.store.data.openid;
    odata.machine_id = that.data.acDetail.machineid;
    odata.ex_limit = 30;
    mrzzapi.vmc.createOrder(odata).then(res => {
      if (res.err == 0) {
        console.log('派样机取货码发放成功');
        that.setData({
          mode: '3'
        })
        // 重新去拉取是否存在派样机取货码记录
        that.checkVmcSessionCode();
      }
    })
  },

  backPage() {
    wx.navigateBack({
      delta: 1,
      fail: () => {
        wx.switchTab({
          url: '/pages/home/index',
        });
      }
    });
  },

  onChangeTime(e) {
    this.setData({
      expirateNumsData: e.detail,
    });
  },
})