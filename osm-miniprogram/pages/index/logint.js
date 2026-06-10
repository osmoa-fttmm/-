// pages/index/logint.js
import create from '../../utils/create'
import store from '../../store/index'
import subapi from '../../api/subapi'
import util from '../../utils/util'
const mrzzapi = require('../../apimrzz/mrzzapi')

//获取应用实例
const app = getApp()
// 预设头像池，注册时根据性别随机选
var avatarPools = {
  male: [
    'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/avatars/%E7%94%B7%E6%80%A7_1.png',
    'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/avatars/%E7%94%B7%E6%80%A7_2.png',
    'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/avatars/%E7%94%B7%E6%80%A7_3.png',
    'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/avatars/%E7%94%B7%E6%80%A7_4.png',
    'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/avatars/%E7%94%B7%E6%80%A7_5.png',
  ],
  female: [
    'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/avatars/%E5%A5%B3%E6%80%A7_1.png',
    'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/avatars/%E5%A5%B3%E6%80%A7_2.png',
    'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/avatars/%E5%A5%B3%E6%80%A7_3.png',
    'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/avatars/%E5%A5%B3%E6%80%A7_4.png',
    'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/avatars/%E5%A5%B3%E6%80%A7_5_2.png',
    'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/avatars/%E5%A5%B3%E6%80%A7_6.png',
  ],
  neutral: [
    'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/avatars/%E4%B8%AD%E6%80%A7_1.png',
    'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/avatars/%E4%B8%AD%E6%80%A7_2.png',
    'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/avatars/%E4%B8%AD%E6%80%A7_3.png',
    'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/01403f76-2707-4e9e-af25-002d1a05f246/assets/img/avatars/%E4%B8%AD%E6%80%A7_4.png',
  ]
}
function pickAvatar(gender) {
  var pool = gender == 1 ? avatarPools.male : gender == 2 ? avatarPools.female : avatarPools.neutral
  return pool[Math.floor(Math.random() * pool.length)]
}
var defaultAvatarUrl = pickAvatar(0)

create.Page(store, {
  use: [
    'screenHeight',
    'topLift',
    'bottomLift',     //底部需要提升高度
    'isGuide',        //是否导购
    'isBan',          //是否封禁
    'isVip',          //是否会员
    'isLogin',        //成功获取个人信息
    'userInfo',       //个人信息
    'inviteOpenid',   //邀请人openid
    'openid',
    'siteResources'
  ],

  /**
   * 页面的初始数据
   */
  data: {
    avatarUrl: defaultAvatarUrl,
    phoneCode: '',
    phone: '',
    nickName: '',
    realName: '',             //姓名（可选填，传入POS注册）
    birthday: '',             //生日 YYYY-MM-DD（可选填，传入POS注册+个人信息）
    today: '',                //生日picker end日期
    // 自定义生日 picker 弹窗
    showBirthdayPicker: false,
    birthdayTimestamp: new Date(new Date().getFullYear() - 18, 0, 1).getTime(),
    minDate: new Date(1920, 0, 1).getTime(),
    maxDate: new Date().getTime(),
    wherefrom: '未定义来源',
    subKey: true,
    mpAuthorization: '',
    tagId: 'ccc013fda47046a1b54273af74f7b158', //2023-06-08
    showQrcode: false,        //显示弹窗
    homeDialogImg: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/0ff9def2-5522-4615-9bcc-aff898dc6ec5.png',   //弹窗图片
    homeDialogBtnImg: 'https://osm-content-miniapp1.oss-cn-hangzhou.aliyuncs.com/uploadfiles-uat/95abba09-f22f-4ba4-9069-f581b25d63dd.png',               //按钮url
    nicknameStr: '',
    alreadyVip: false,        //已是会员（智能拦截控制）
    isPOSMember: false,       //是否 POS 会员（控制字段锁定）
    // posChecking 不参与渲染，已移至 this.posChecking
    isAgreen: false,          //同意隐私条款
    isLayer: false,           //显示隐私条款弹窗
    ruleTexts: '',            //条款内容
    showAgreeSheet: false,    //底部条款弹窗（ISSUE-073：未勾选时触发）

    // Lucide icons (base64 SVG, #AEAEB2, strokeWidth=1.5)
    iconPhone: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9IiNBRUFFQjIiIHN0cm9rZS13aWR0aD0iMS41IiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0yMiAxNi45MnYzYTIgMiAwIDAgMS0yLjE4IDIgMTkuNzkgMTkuNzkgMCAwIDEtOC42My0zLjA3IDE5LjUgMTkuNSAwIDAgMS02LTYgMTkuNzkgMTkuNzkgMCAwIDEtMy4wNy04LjY3QTIgMiAwIDAgMSA0LjExIDJoM2EyIDIgMCAwIDEgMiAxLjcyIDEyLjg0IDEyLjg0IDAgMCAwIC43IDIuODEgMiAyIDAgMCAxLS40NSAyLjExTDguMDkgOS45MWExNiAxNiAwIDAgMCA2IDZsMS4yNy0xLjI3YTIgMiAwIDAgMSAyLjExLS40NSAxMi44NCAxMi44NCAwIDAgMCAyLjgxLjdBMiAyIDAgMCAxIDIyIDE2LjkyeiIvPjwvc3ZnPg==',
    iconUser: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9IiNBRUFFQjIiIHN0cm9rZS13aWR0aD0iMS41IiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik0xOSAyMXYtMmE0IDQgMCAwIDAtNC00SDlhNCA0IDAgMCAwLTQgNHYyIi8+PGNpcmNsZSBjeD0iMTIiIGN5PSI3IiByPSI0Ii8+PC9zdmc+',
    iconCalendar: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9IiNBRUFFQjIiIHN0cm9rZS13aWR0aD0iMS41IiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwYXRoIGQ9Ik04IDJ2NCIvPjxwYXRoIGQ9Ik0xNiAydjQiLz48cmVjdCB3aWR0aD0iMTgiIGhlaWdodD0iMTgiIHg9IjMiIHk9IjQiIHJ4PSIyIi8+PHBhdGggZD0iTTMgMTBoMTgiLz48L3N2Zz4=',
    iconCheck: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9IiNGRkZGRkYiIHN0cm9rZS13aWR0aD0iMi41IiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxwb2x5bGluZSBwb2ludHM9IjIwIDYgOSAxNyA0IDEyIi8+PC9zdmc+',
  },

  // 姓名输入处理
  bindNameInput(e) {
    this.setData({
      realName: e.detail.value
    })
  },

  // 生日选择处理
  bindBirthdayChange(e) {
    this.setData({
      birthday: e.detail.value
    })
  },

  // 生日 picker 弹窗
  onShowBirthdayPicker() {
    if (this.data.isPOSMember && this.data.birthday) return  // POS 会员不允许修改
    this.setData({ showBirthdayPicker: true })
  },
  onCloseBirthdayPicker() {
    this.setData({ showBirthdayPicker: false })
  },
  onConfirmBirthday(e) {
    var timestamp = e.detail;
    var date = new Date(timestamp);
    var y = date.getFullYear();
    var m = ('0' + (date.getMonth() + 1)).slice(-2);
    var d = ('0' + date.getDate()).slice(-2);
    var birthday = y + '-' + m + '-' + d;
    this.setData({
      birthday: birthday,
      birthdayTimestamp: timestamp,
      showBirthdayPicker: false,
    })
  },

  // 点击同意条款
  clickAgreen() {
    this.setData({
      isAgreen: !this.data.isAgreen
    })
  },

  // 显示隐私条款弹窗
  showLayer() {
    this.setData({
      isLayer: true
    })
  },

  // 获取条款内容
  getTexts() {
    let that = this;
    subapi.home.getPrivacy({}).then(function(res) {
      if (res.err == 0) {
        if (res.data.list.length > 0) {
          let _cont = res.data.list[0].privacy.replace(/\<p>/gi, '<p class="p-txt">');
          that.setData({
            ruleTexts: _cont || ''
          })
        }
      }
    })
  },

  //点击授权获取手机号
  getPhoneNumber(e) {
    var that = this;
    var odata = {};
    console.log(e.detail);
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
      // that.clickCancle();
    }
  },

  //获取手机号
  getMyphone(odata) {
    let that = this;
    console.log(odata);
    subapi.personal.getPhone(odata).then(function (res) {
      if (res.err == 0) {
        that.data.phoneCode = '';
        if (!res.data) {
          console.log('新手机号获取失败，请刷新重试或直接提交');
          return
        }
        that.setData({
          phone: res.data,
        })
        // ── 查询 POS 会员状态，自动填充姓名/生日 ──
        that.checkAndFillPOSMember(res.data)
      } else {
        console.log(res.msg);
      }
    })
  },

  /** 查询 POS 会员并自动填充姓名/生日 */
  checkAndFillPOSMember(phone) {
    var that = this
    that.posChecking = true
    app.checkPOSMember(phone).then(function (result) {
      if (result.isMember && result.data) {
        var d = result.data
        var updateData = { isPOSMember: true }
        that.posChecking = false
        // 填充姓名
        if (d.name) {
          updateData.realName = d.name
        }
        // 填充生日（POS: birthYear="1990", birthDay="0315" → "1990-03-15"）
        if (d.birthYear && d.birthDay) {
          var bd = String(d.birthDay).replace(/-/g, '')  // 兼容 "03-15" 或 "0315"
          var mm = bd.substring(0, 2)
          var dd = bd.substring(2, 4)
          var birthday = d.birthYear + '-' + mm + '-' + dd
          updateData.birthday = birthday
          updateData.birthdayTimestamp = new Date(
            parseInt(d.birthYear), parseInt(mm) - 1, parseInt(dd)
          ).getTime()
        }
        // 根据POS会员性别选择对应头像
        if (d.gender) {
          updateData.avatarUrl = pickAvatar(parseInt(d.gender))
        }
        that.setData(updateData)
      } else {
        that.posChecking = false
        that.setData({ isPOSMember: false })
      }
    }).catch(function (err) {
      console.warn('checkAndFillPOSMember error:', err)
      that.posChecking = false
      that.setData({ isPOSMember: false })
    })
  },

  onSave() {
    let that = this;
    // 已注册拦截
    if (that.store.data.isVip) {
      wx.showToast({ title: '您已是会员', icon: 'success' })
      setTimeout(() => that.goLink(), 800)
      return
    }
    // 手机号必填校验
    if (!that.data.phone) {
      app.myShowToast('请完善手机号快捷登录');
      return
    }
    // ISSUE-070：姓名/生日改为非必填（页面已隐藏，POS 命中时仍自动回填）
    // 若用户未填写，后端/POS 链路已全部 null-safe，可在补填入口（editMyInfo）后续补充
    // 隐私条款未勾选：弹出底部抽屉（ISSUE-073）
    if (!that.data.isAgreen) {
      that.setData({ showAgreeSheet: true })
      return
    }
    this.isGuide()
  },

  // 底部抽屉「同意并继续」（ISSUE-073）
  onAgreeAndContinue() {
    this.setData({ isAgreen: true, showAgreeSheet: false })
    // phone 校验在 onSave 前半段已通过，直接进入主流程
    this.isGuide()
  },
  onCloseAgreeSheet() {
    // 关闭抽屉不改 isAgreen，用户下次点提交仍会再次弹出
    this.setData({ showAgreeSheet: false })
  },
  /** 跳转会员政策页（保留 logint 页注册数据）*/
  onNavToMemberPolicy() {
    wx.navigateTo({
      url: '/pages/activity/memberPolicy'
    })
  },
  /** 跳转用户隐私及使用条款独立页（ISSUE-074：替代原 showLayer 弹窗）*/
  onNavToAgreement() {
    wx.navigateTo({
      url: '/pages/activity/userAgreement'
    })
  },
  //根据手机号判断是否导购
  isGuide() {
    let that = this;
    let odata = {};
    if (that.store.data.inviteOpenid) { odata.invitePeople = that.store.data.inviteOpenid };
    if (that.data.phone) { odata.phone = that.data.phone };
    subapi.personal.isGuide(odata).then(function (res) {
      if (res.err == 0) {
        if (res.data) {
          that.store.data.isGuide = res.data.isGuide == '1' ? true : false;
          if (res.data.isGuide == '2') {
            that.setData({
              guideStore: res.data.name,
              storeId: res.data.id
            })
          }
        } else {
          that.store.data.isGuide = false;
        }
        that.saveUserInfo();
      } else {
        app.myShowToast(res.msg);
      }
    })
  },
  // 取消注册
  cancelLogin() {
    // let _len = getCurrentPages().length;
    // if (_len > 1 && (!getCurrentPages()[_len - 2].options || !getCurrentPages()[_len - 2].options.inviteOpenid)) {
    //   wx.navigateBack({
    //     delta: 1
    //   })
    // } else {
 
    // }
    wx.switchTab({
      url: '/pages/home/index',
    })
  },

  //生成随机多位字符串 
  randomString() {
    let that = this;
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
    let str = sessionID.split('').sort(function () { return 0.5 - Math.random() }).join('');
    that.setData({
      nicknameStr: '珍粉' + str
    })
  },
  //保存授权信息
  saveUserInfo() {
    let that = this;
    let info = {};
    // 昵称自动生成（珍粉+随机8位），不再依赖用户输入
    info.nickName = that.data.nicknameStr;
    info.avatarUrl = that.data.avatarUrl;
    let odata = {
      avatarUrl: that.data.avatarUrl,
      city: info.city ? info.city : '',
      country: info.country ? info.country : '',
      gender: info.gender ? info.gender : 0,
      language: info.language ? info.language : 'zh_CN',
      nickName: decodeURIComponent(info.nickName),
      openId: that.store.data.openid,
      province: info.province ? info.province : '',
      storeId: that.store.data.userInfo.storeId ? that.store.data.userInfo.storeId : '',
    }
    // 生日传入 OSM 个人信息
    if (that.data.birthday) {
      odata.birthday = that.data.birthday
    }
    if (getApp().globalData.isFrom) {
      if (!odata.storeId) {
        odata.storeId = '155aa309618b45e9b3edb97dc4162d98';
      }
    }
    if (that.store.data.channelType) { odata.channelType = that.store.data.channelType };
    if (that.store.data.registerChannel) { odata.registerChannel = that.store.data.registerChannel };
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

  //注册粉丝
  subForm() {
    let that = this;
    if (!that.data.subKey) { return };
    that.data.subKey = false;
    let odata = {};
    odata.openid = that.store.data.openid;
    odata.phone = that.data.phone;
    if (that.store.data.inviteOpenid) { odata.invitePeople = that.store.data.inviteOpenid }
    if (that.store.data.activityId) { odata.activityId = that.store.data.activityId }
    if (that.data.guideStore) { odata.csStore = that.data.guideStore }
    odata.storeId = that.store.data.inviteStoreId || that.store.data.userInfo.storeId;
    odata.userType = 1;
    if (that.store.data.fmsource == 'taskCenter') { odata.distributionId = that.store.data.activityId }  //任务中心分享进入
    if (that.store.data.channelType) { odata.channelType = that.store.data.channelType };
    if (that.store.data.registerChannel) { odata.registerChannel = that.store.data.registerChannel };
    subapi.personal.register(odata).then(function (res) {
      if (res.err == 0) {
        that.store.data.userInfo = res.data;
        that.store.data.fansType = 4;
        app.setUserPower(res.data);
        if (that.store.data.inviteOpenid && that.store.data.activityId) {
          let odata2 = {
            activityId: res.data.activityId,
            invitedOpenid: res.data.invitePeople,
            openid: res.data.openid
          }
          if (res.data.storeId) { odata2.storeId = res.data.storeId }
          that.addSharePullNew(odata2)
        }

        // ── 静默注册 POS 会员（无感，不影响主流程）──
        // mobilePhone 必传；name/birthYear/birthDay 从注册表单传入
        let posOpts = {
          mobilePhone: that.data.phone,
        }
        // 传入姓名（用户填写的真实姓名）
        if (that.data.realName) {
          posOpts.name = that.data.realName
        }
        // 传入生日（从 YYYY-MM-DD 解析为 birthYear + birthDay）
        if (that.data.birthday) {
          let bParts = that.data.birthday.split('-')
          posOpts.birthYear = bParts[0]
          posOpts.birthDay = bParts[1] + bParts[2]  // MMDD
        }
        app.silentRegisterPOS(posOpts).then(posRes => {
          console.log('logint silentRegisterPOS result:', posRes)
        })

        wx.hideLoading();

        // 注册成功后重新获取完整用户信息（含珍珠币余额等字段）
        subapi.personal.getFansDetail({ id: that.store.data.openid }).then(function (detailRes) {
          if (detailRes.err == 0 && detailRes.data) {
            that.store.data.userInfo = detailRes.data;
            if (detailRes.data.nickName) {
              that.store.data.userInfo.nickName = decodeURIComponent(detailRes.data.nickName);
            }
            app.setUserPower(detailRes.data);
          }
        }).catch(function () {})

        wx.showToast({
          title: '注册成功' + (res.data.score ? (' +' + res.data.score + '币') : ''),
          icon: 'success',
          duration: 1000,
          mask: true,
          success: function () {
            that.pointerEvent();

          }
        })
        app.globalData.linkParams = {};
      } else {
        app.myShowToast(res.msg);
        if (res.err == 508) {
          setTimeout(function () {
            wx.redirectTo({
              url: '/pages/home/advert',
            })
          }, 1000)
        }
      }
      that.data.subKey = true;
    })
  },

  //跳转
  goLink() {
    let pages = getCurrentPages();
    // 找到来源页：跳过中间可能存在的 login 页
    let currPage = (pages.length > 2 && pages[pages.length - 2].route.indexOf('index/login') != -1)
      ? pages[pages.length - 3]
      : pages[pages.length - 2];

    if (pages.length > 1 && currPage) {
      let targetUrl = '/' + currPage.route;
      let queryStr = util.gstring.objToString(currPage.options);
      if (queryStr) targetUrl += '?' + queryStr + '&source=login';
      else targetUrl += '?source=login';

      // 优先 navigateBack（最自然的回跳方式）
      wx.navigateBack({
        delta: pages.length > 2 && pages[pages.length - 2].route.indexOf('index/login') != -1 ? 2 : 1,
        fail: function () {
          // navigateBack 失败 → 尝试 navigateTo
          wx.navigateTo({
            url: targetUrl,
            fail: function () {
              // navigateTo 也失败（如 tabBar 页）→ 尝试 switchTab
              wx.switchTab({
                url: '/' + currPage.route,
                fail: function () {
                  // 所有回跳方式都失败 → 去首页
                  wx.switchTab({ url: '/pages/home/index' })
                }
              })
            }
          })
        }
      })
    } else {
      // 没有上一页 → 直接去首页
      wx.switchTab({ url: '/pages/home/index' })
    }
  },

  // 新增埋点
  pointerEvent() {
    let that = this;


    if (that.store.data.inviteOpenid) {
      mrzzapi.fans.getUserId(that.store.data.inviteOpenid).then(result => {

        that.goLink();
      }).catch(err => {
        console.warn('getUserId error:', err)
        that.goLink();
      })

    } else {

      that.goLink();
    }

  },

  //新增分享拉新记录
  addSharePullNew(datas) {
    subapi.analysis.addSharePullNew(datas).then(function (res) { })
  },
  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    let that = this;
    that.randomString();
    that.getTexts();
    // 设置生日选择器的结束日期为当天
    let now = new Date()
    let pad = n => String(n).padStart(2, '0')
    that.setData({
      today: now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate())
    })
    if (options && options.wherefrom) {
      that.setData({
        wherefrom: options.wherefrom
      })
    }

    // ── 已注册用户智能拦截 ──
    // 等 checkLogin 完成后判断 isVip
    app.checkLogin(() => {
      if (that.store.data.isVip) {
        // 已是会员，显示已登录状态并自动返回
        that.setData({ alreadyVip: true })
        wx.showToast({ title: '您已是会员，正在返回…', icon: 'success', duration: 1500 })
        setTimeout(() => {
          that.goLink()
        }, 1200)
      }
    })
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
    wx.login({
      success: (res) => {
        that.data.phoneCode = res.code;
      },
      fail: (err) => {
        console.log(err)
      }
    })
    // 二次检测：从其他页面返回时 isVip 可能已变更
    if (that.store.data.isVip && !that.data.alreadyVip) {
      that.setData({ alreadyVip: true })
      wx.showToast({ title: '您已是会员，正在返回…', icon: 'success', duration: 1500 })
      setTimeout(() => {
        that.goLink()
      }, 1200)
    }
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